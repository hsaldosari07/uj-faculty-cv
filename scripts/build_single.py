"""Builds one self-contained HTML file from web/ (all CSS, JS, fonts and images inlined).
It works however it is opened: double-clicked from disk, opened from inside a ZIP, emailed, or hosted.
Output: release/منشئ السيرة الذاتية - جامعة جدة.html  (also returned by build()).
"""
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / 'web'
OUT_NAME = 'UJ-Faculty-CV.html'


def data_uri(rel):
    return 'data:image/png;base64,' + base64.b64encode((WEB / rel).read_bytes()).decode()


def safe_js(src):
    return src.replace('</script', '<\\/script')


def build():
    html = (WEB / 'index.html').read_text(encoding='utf-8')

    # drop the PWA manifest (a hosted copy of the folder version provides it)
    html = re.sub(r'\s*<link rel="manifest"[^>]*>', '', html)

    # stylesheets → <style>
    def css(m):
        return '<style>\n' + (WEB / m.group(1)).read_text(encoding='utf-8') + '\n</style>'
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css, html)

    # scripts → inline. The two big export libraries are stored as inert text and only run on the first
    # export (app.js ensureVendor), so the app opens fast on phones.
    def js(m):
        src = safe_js((WEB / m.group(1)).read_text(encoding='utf-8'))
        if m.group(1).startswith('vendor/'):
            return '<script type="text/x-lazy">\n' + src + '\n</script>'
        return '<script>\n' + src + '\n</script>'
    html = re.sub(r'<script src="([^"]+)"(?: defer)?></script>', js, html)

    # help screenshots → window.HELP_IMG, placed before help.js reads them
    shots = sorted((WEB / 'help').glob('*.webp'))
    imgs = ',\n'.join(f"  '{p.stem}': 'data:image/webp;base64,{base64.b64encode(p.read_bytes()).decode()}'" for p in shots)
    html = html.replace('<script>\n/* Help centre:', '<script>window.HELP_IMG = {\n' + imgs + '\n};</script>\n<script>\n/* Help centre:', 1)

    # images → data URIs
    html = re.sub(r'(src|href)="(assets/[^"]+\.png)"', lambda m: f'{m.group(1)}="{data_uri(m.group(2))}"', html)

    markup = re.sub(r'<(script|style)(?: type="text/x-lazy")?>.*?</\1>', '', html, flags=re.S)
    left = re.findall(r'(?:src|href)="(?!data:|https?:|#)([^"]+)"', markup)
    if left:
        raise SystemExit(f'unresolved local references: {left}')
    return html


if __name__ == '__main__':
    out = ROOT / 'release'
    out.mkdir(exist_ok=True)
    p = out / OUT_NAME
    p.write_text(build(), encoding='utf-8')
    print(p.name, f'{p.stat().st_size / 1048576:.2f} MB')
