"""Builds the four release ZIPs (Web, Windows, Linux, macOS) into release/, and the per-device ZIPs that the
"Get the app" section links to into release/downloads/ (publish that folder as /downloads/ on the site).

Usage: python scripts/package_zips.py <electron-darwin-arm64.zip> <electron-darwin-x64.zip>
(run `node scripts/fetch-mac-electron.js` to get those paths; Windows/Linux come from dist/ after electron-builder.)
Unix permissions and macOS symlinks are written explicitly, so the Linux and macOS apps run even though
the ZIPs are produced on Windows.
"""
import io
import json
import os
import re
import shutil
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / 'web'
DIST = ROOT / 'dist'
OUT = ROOT / 'release'
VER = '1.0'
D = zipfile.ZIP_DEFLATED

FILE, EXE, DIR = 0o100644, 0o100755, 0o40755


def add_bytes(z, name, data, mode=FILE, date=(2026, 12, 11, 12, 0, 0)):
    zi = zipfile.ZipInfo(name, date_time=date)
    zi.create_system = 3
    zi.external_attr = (mode << 16) | (0x10 if name.endswith('/') else 0)
    zi.compress_type = zipfile.ZIP_STORED if name.endswith('/') else D
    z.writestr(zi, data)


def add_tree(z, src: Path, prefix: str, exe_names=(), skip=()):
    for p in sorted(src.rglob('*')):
        rel = p.relative_to(src).as_posix()
        if any(rel == s or rel.startswith(s + '/') for s in skip):
            continue
        if p.is_dir():
            add_bytes(z, f'{prefix}{rel}/', b'', DIR)
        else:
            add_bytes(z, f'{prefix}{rel}', p.read_bytes(), EXE if p.name in exe_names else FILE)


def txt(s):  # UTF-8 with BOM so Arabic shows correctly in Windows Notepad
    return ('﻿' + s.strip() + '\n').encode('utf-8')


CREDIT = ('من تطوير وتأسيس حسام سعد الدوسري — Founded and developed by Husam Saad Al-Dosari\n'
          'الإصدار الأول 1.0 — First release, version 1.0\n'
          'LinkedIn: https://www.linkedin.com/in/husam-al-dosari-950721383/\n\n'
          'رابط البرنامج على الإنترنت (للجوال وللإرسال عبر واتساب) — Online link (phones / WhatsApp):\n'
          'https://uj-faculty-cv.example\n\n'
          'ملاحظة مهمة: السيرة الذاتية بالإنجليزية فقط. اكتب كل البيانات بالإنجليزية، وواجهة البرنامج بالعربية.\n'
          'Note: the CV is in English only. Type all details in English.')

README_WEB = f"""
منشئ السيرة الذاتية – جامعة جدة (نسخة الويب)
{CREDIT}

على الكمبيوتر (الأسهل):
  اضغط مرتين على الملف UJ-Faculty-CV.html — هذا هو البرنامج كاملًا في ملف واحد.
  يعمل في Chrome أو Edge أو Safari أو Firefox، وبدون إنترنت، ويمكن نقله أو إرساله كملف واحد.

على الجوال (iPhone / Android):
  1) ارفع محتويات مجلد for-hosting كما هي على أي استضافة HTTPS، مثل:
     - خادم الجامعة، أو GitHub Pages، أو Netlify (اسحب المجلد إلى app.netlify.com/drop).
  2) افتح الرابط في الجوال.
     - iPhone (Safari): زر المشاركة ← «إضافة إلى الشاشة الرئيسية».
     - Android (Chrome): القائمة ⋮ ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».
  3) سيظهر كتطبيق بأيقونة الجامعة ويعمل بعدها حتى بدون إنترنت.

ملاحظة: البيانات تُحفظ على نفس الجهاز والمتصفح. استخدم زر «حفظ» لأخذ نسخة (.json) ونقلها لجهاز آخر.

---
Web version. On a computer: double-click UJ-Faculty-CV.html — the whole app in one file (works offline).
On a phone: host the for-hosting folder on any HTTPS site, open the link, then "Add to Home Screen" (Safari) or "Install app" (Chrome).
"""

README_WIN = f"""
منشئ السيرة الذاتية – جامعة جدة (ويندوز 10/11)
{CREDIT}

يوجد ملفان، اختر أحدهما:
  - UJ Faculty CV Setup 1.0.0.exe : مثبّت، يضيف البرنامج لقائمة ابدأ وسطح المكتب.
  - UJ Faculty CV 1.0.0.exe       : نسخة محمولة تعمل مباشرة بدون تثبيت.

إذا ظهرت رسالة «Windows protected your PC» (لأن البرنامج غير موقّع رقميًا):
  اضغط «More info» ثم «Run anyway».

---
Two options: the Setup installer, or the portable exe (no install). If SmartScreen warns, click More info > Run anyway.
"""

README_LINUX = f"""
منشئ السيرة الذاتية – جامعة جدة (لينكس 64-بت)
{CREDIT}

التشغيل المباشر:
  افتح الطرفية داخل هذا المجلد واكتب:
    ./uj-faculty-cv

التثبيت في قائمة التطبيقات:
    sh install.sh

إذا لم يعمل البرنامج بسبب رسالة عن sandbox (يحدث في Ubuntu 24.04 وما بعده)، نفّذ مرة واحدة:
    sudo chown root:root chrome-sandbox && sudo chmod 4755 chrome-sandbox
  (أو داخل مجلد التثبيت: ~/.local/opt/uj-faculty-cv)

---
Run ./uj-faculty-cv, or `sh install.sh` to add it to your applications menu.
If it fails with a sandbox error: sudo chown root:root chrome-sandbox && sudo chmod 4755 chrome-sandbox
"""

INSTALL_SH = r"""#!/bin/sh
# Installs UJ Faculty CV for the current user and adds it to the applications menu.
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
DEST="$HOME/.local/opt/uj-faculty-cv"
mkdir -p "$DEST" "$HOME/.local/share/applications"
cp -r "$DIR"/. "$DEST"/
chmod +x "$DEST/uj-faculty-cv" "$DEST/chrome_crashpad_handler"
cat > "$HOME/.local/share/applications/uj-faculty-cv.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=UJ Faculty CV
Name[ar]=منشئ السيرة الذاتية – جامعة جدة
Comment=Faculty CV builder – University of Jeddah
Exec="$DEST/uj-faculty-cv" %U
Icon=$DEST/icon.png
Terminal=false
Categories=Office;
EOF
echo "Installed. Open 'UJ Faculty CV' from your applications menu."
echo "If it does not start because of the sandbox, run:"
echo "  sudo chown root:root \"$DEST/chrome-sandbox\" && sudo chmod 4755 \"$DEST/chrome-sandbox\""
"""

README_MAC = f"""
منشئ السيرة الذاتية – جامعة جدة (macOS 11 وما بعده)
{CREDIT}

اختر المجلد المناسب لجهازك (قائمة Apple ← حول هذا الماك):
  - Apple Silicon : أجهزة M1 / M2 / M3 / M4
  - Intel         : أجهزة ماك بمعالج Intel

1) اسحب «UJ Faculty CV.app» إلى مجلد «التطبيقات» (Applications).
2) لأن البرنامج غير موقّع من Apple، افتح تطبيق Terminal وانسخ هذين السطرين مرة واحدة:
     xattr -cr "/Applications/UJ Faculty CV.app"
     codesign --force --deep --sign - "/Applications/UJ Faculty CV.app"
3) افتح البرنامج من مجلد التطبيقات.

---
Pick Apple Silicon (M1–M4) or Intel, drag the app to Applications, then run the two Terminal lines above once
(the app is not notarized by Apple), and open it.
"""


def web_zip():
    sys.path.insert(0, str(ROOT / 'scripts'))
    import build_single
    single = build_single.build().encode('utf-8')
    (OUT / build_single.OUT_NAME).write_bytes(single)
    path = OUT / f'UJ-Faculty-CV-{VER}-Web.zip'
    with zipfile.ZipFile(path, 'w', D) as z:
        root = 'UJ-Faculty-CV-Web/'
        add_bytes(z, root, b'', DIR)
        add_bytes(z, root + build_single.OUT_NAME, single)
        add_bytes(z, root + 'README - اقرأني.txt', txt(README_WEB))
        add_bytes(z, root + 'for-hosting/', b'', DIR)
        add_tree(z, WEB, root + 'for-hosting/', skip=('vendor/fonts',))
    return path


def win_zip(path=OUT / f'UJ-Faculty-CV-{VER}-Windows.zip', exes=('UJ Faculty CV Setup 1.0.0.exe', 'UJ Faculty CV 1.0.0.exe'), readme=README_WIN):
    with zipfile.ZipFile(path, 'w', D) as z:
        root = 'UJ-Faculty-CV-Windows/'
        add_bytes(z, root, b'', DIR)
        for f in exes:
            add_bytes(z, root + f, (DIST / f).read_bytes())
        add_bytes(z, root + 'README - اقرأني.txt', txt(readme))
    return path


def linux_zip():
    path = OUT / f'UJ-Faculty-CV-{VER}-Linux-x64.zip'
    src = DIST / 'linux-unpacked'
    with zipfile.ZipFile(path, 'w', D) as z:
        root = 'UJ-Faculty-CV-Linux-x64/'
        add_bytes(z, root, b'', DIR)
        add_tree(z, src, root, exe_names=('uj-faculty-cv', 'chrome_crashpad_handler', 'chrome-sandbox'))
        add_bytes(z, root + 'icon.png', (WEB / 'assets' / 'icon-512.png').read_bytes())
        add_bytes(z, root + 'install.sh', INSTALL_SH.encode('utf-8'), EXE)
        add_bytes(z, root + 'README - اقرأني.txt', txt(README_LINUX))
    return path


def set_plist(plist, key, value):
    pat = re.compile(r'(<key>' + re.escape(key) + r'</key>\s*<string>)[^<]*(</string>)')
    if pat.search(plist):
        return pat.sub(lambda m: m.group(1) + value + m.group(2), plist, count=1)
    return plist.replace('</dict>\n</plist>', f'\t<key>{key}</key>\n\t<string>{value}</string>\n</dict>\n</plist>')


def icns_bytes():
    return (ROOT / 'build' / 'icon.icns').read_bytes()  # made by scripts/make_icon.py


def mac_app(z, src_zip, prefix, icns):
    app = prefix + 'UJ Faculty CV.app/'
    with zipfile.ZipFile(src_zip) as s:
        for info in s.infolist():
            if not info.filename.startswith('Electron.app/'):
                continue
            rest = info.filename[len('Electron.app/'):]
            if rest.startswith('Contents/Resources/default_app.asar'):
                continue
            data = s.read(info)
            if rest == 'Contents/Info.plist':
                pl = data.decode('utf-8')
                for k, v in (('CFBundleDisplayName', 'UJ Faculty CV'), ('CFBundleName', 'UJ Faculty CV'),
                             ('CFBundleIdentifier', 'sa.uj.facultycv'), ('CFBundleShortVersionString', '1.0.0'),
                             ('CFBundleVersion', '1.0.0'), ('NSHumanReadableCopyright', 'Husam Saad Al-Dosari')):
                    pl = set_plist(pl, k, v)
                data = pl.encode('utf-8')
            elif rest == 'Contents/Resources/electron.icns':
                data = icns
            zi = zipfile.ZipInfo(app + rest, date_time=info.date_time)
            zi.create_system = 3
            zi.external_attr = info.external_attr
            zi.compress_type = zipfile.ZIP_STORED if zi.filename.endswith('/') else D
            z.writestr(zi, data)
    res = app + 'Contents/Resources/app/'
    add_bytes(z, res, b'', DIR)
    pkg = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))
    slim = {k: pkg[k] for k in ('name', 'productName', 'version', 'description', 'main', 'author')}
    add_bytes(z, res + 'package.json', json.dumps(slim, ensure_ascii=False, indent=2).encode('utf-8'))
    add_bytes(z, res + 'electron/', b'', DIR)
    for f in ('main.js', 'preload.js'):
        add_bytes(z, res + 'electron/' + f, (ROOT / 'electron' / f).read_bytes())
    add_bytes(z, res + 'web/', b'', DIR)
    add_tree(z, WEB, res + 'web/', skip=('vendor/fonts',))


def mac_zip(builds, path=OUT / f'UJ-Faculty-CV-{VER}-macOS.zip'):
    icns = icns_bytes()
    with zipfile.ZipFile(path, 'w', D) as z:
        root = 'UJ-Faculty-CV-macOS/'
        add_bytes(z, root, b'', DIR)
        for label, src in builds:
            add_bytes(z, f'{root}{label}/', b'', DIR)
            mac_app(z, src, f'{root}{label}/', icns)
        add_bytes(z, root + 'README - اقرأني.txt', txt(README_MAC))
    return path


README_WIN_SETUP = README_WIN.replace("""يوجد ملفان، اختر أحدهما:
  - UJ Faculty CV Setup 1.0.0.exe : مثبّت، يضيف البرنامج لقائمة ابدأ وسطح المكتب.
  - UJ Faculty CV 1.0.0.exe       : نسخة محمولة تعمل مباشرة بدون تثبيت.
""", "شغّل UJ Faculty CV Setup 1.0.0.exe وأكمل التثبيت. يُضاف البرنامج لقائمة ابدأ وسطح المكتب.\n").replace(
    "Two options: the Setup installer, or the portable exe (no install).", "Run the Setup installer.")


def site_downloads(web, linux, arm, x64):
    """release/downloads/: one ZIP per device. Stops if a size written in web/js/getapp.js is out of date."""
    out = OUT / 'downloads'
    out.mkdir(exist_ok=True)
    assert 'Setup 1.0.0.exe وأكمل' in README_WIN_SETUP
    shutil.copyfile(web, out / 'UJ-Faculty-CV-Web.zip')
    shutil.copyfile(linux, out / 'UJ-Faculty-CV-Linux.zip')
    win_zip(out / 'UJ-Faculty-CV-Windows.zip', ('UJ Faculty CV Setup 1.0.0.exe',), README_WIN_SETUP)
    mac_zip((('Apple Silicon', arm),), out / 'UJ-Faculty-CV-Mac-Apple-Silicon.zip')
    mac_zip((('Intel', x64),), out / 'UJ-Faculty-CV-Mac-Intel.zip')
    listed = dict(re.findall(r"name: '([^']+\.zip)', mb: (\d+)", (WEB / 'js' / 'getapp.js').read_text(encoding='utf-8')))
    real = {p.name: p.stat().st_size / 1e6 for p in out.glob('*.zip')}
    for n, mb in sorted(real.items()):
        print(f'downloads/{n}  {mb:.1f} MB  (shown as {listed.get(n)})')
    if set(listed) != set(real) or any(abs(int(listed[n]) - mb) > 1 for n, mb in real.items()):
        sys.exit('sizes in web/js/getapp.js do not match: update them, rebuild, and package again')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    OUT.mkdir(exist_ok=True)
    arm, x64 = sys.argv[1:]
    made = web_zip(), win_zip(), linux_zip(), mac_zip((('Apple Silicon', arm), ('Intel', x64)))
    for p in made:
        print(f'{p.name}  {p.stat().st_size / 1048576:.1f} MB')
    site_downloads(made[0], made[2], arm, x64)
