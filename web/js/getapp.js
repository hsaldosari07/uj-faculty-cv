/* "Get the app" section: one panel per device (phone, tablet, computer) with a QR code and direct downloads.
   window.GETAPP.html(lang, ctx) returns the markup; app.js handles the clicks. */
(function () {
  const SITE = window.APP_URL;                    // the hosted app: downloads always come from there
  const OPEN = SITE + '#app';                     // what the QR code opens: this section, on the scanning device
  // Files published under /downloads/ by scripts/package_zips.py, which stops if a size here is out of date.
  const FILES = {
    win: { name: 'UJ-Faculty-CV-Windows.zip', mb: 76 },
    web: { name: 'UJ-Faculty-CV-Web.zip', mb: 2 },
    linux: { name: 'UJ-Faculty-CV-Linux.zip', mb: 97 },
    macArm: { name: 'UJ-Faculty-CV-Mac-Apple-Silicon.zip', mb: 99 },
    macIntel: { name: 'UJ-Faculty-CV-Mac-Intel.zip', mb: 105 },
  };
  const QR = { n: 29, d: 'M0 0h7v1h-7zM8 0h8v1h-8zM18 0h3v1h-3zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM13 1h1v1h-1zM16 1h3v1h-3zM20 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM9 2h3v1h-3zM16 2h1v1h-1zM18 2h1v1h-1zM20 2h1v1h-1zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h1v1h-1zM10 3h3v1h-3zM14 3h2v1h-2zM17 3h1v1h-1zM19 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM11 4h1v1h-1zM14 4h1v1h-1zM16 4h1v1h-1zM18 4h3v1h-3zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM9 5h1v1h-1zM12 5h2v1h-2zM15 5h2v1h-2zM19 5h1v1h-1zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM8 7h2v1h-2zM12 7h1v1h-1zM15 7h3v1h-3zM19 7h1v1h-1zM0 8h1v1h-1zM2 8h2v1h-2zM5 8h3v1h-3zM11 8h3v1h-3zM15 8h6v1h-6zM22 8h1v1h-1zM25 8h1v1h-1zM27 8h2v1h-2zM2 9h1v1h-1zM4 9h1v1h-1zM10 9h1v1h-1zM12 9h4v1h-4zM18 9h7v1h-7zM28 9h1v1h-1zM0 10h1v1h-1zM4 10h3v1h-3zM8 10h1v1h-1zM10 10h2v1h-2zM13 10h1v1h-1zM17 10h1v1h-1zM23 10h2v1h-2zM26 10h2v1h-2zM0 11h1v1h-1zM3 11h1v1h-1zM5 11h1v1h-1zM7 11h1v1h-1zM11 11h2v1h-2zM16 11h1v1h-1zM18 11h1v1h-1zM21 11h3v1h-3zM28 11h1v1h-1zM4 12h3v1h-3zM8 12h2v1h-2zM12 12h1v1h-1zM14 12h4v1h-4zM25 12h2v1h-2zM0 13h1v1h-1zM2 13h3v1h-3zM8 13h3v1h-3zM14 13h3v1h-3zM19 13h1v1h-1zM22 13h1v1h-1zM26 13h3v1h-3zM0 14h1v1h-1zM2 14h1v1h-1zM4 14h3v1h-3zM10 14h4v1h-4zM16 14h1v1h-1zM18 14h3v1h-3zM22 14h2v1h-2zM26 14h3v1h-3zM3 15h3v1h-3zM8 15h3v1h-3zM12 15h1v1h-1zM14 15h2v1h-2zM20 15h1v1h-1zM22 15h2v1h-2zM27 15h1v1h-1zM0 16h3v1h-3zM5 16h2v1h-2zM11 16h1v1h-1zM14 16h1v1h-1zM16 16h1v1h-1zM18 16h4v1h-4zM23 16h3v1h-3zM27 16h1v1h-1zM1 17h2v1h-2zM4 17h2v1h-2zM8 17h4v1h-4zM14 17h2v1h-2zM18 17h1v1h-1zM21 17h1v1h-1zM25 17h3v1h-3zM0 18h1v1h-1zM4 18h1v1h-1zM6 18h1v1h-1zM8 18h1v1h-1zM10 18h7v1h-7zM18 18h1v1h-1zM20 18h1v1h-1zM26 18h1v1h-1zM3 19h2v1h-2zM7 19h2v1h-2zM10 19h1v1h-1zM12 19h3v1h-3zM17 19h1v1h-1zM20 19h2v1h-2zM23 19h2v1h-2zM26 19h1v1h-1zM1 20h3v1h-3zM5 20h10v1h-10zM16 20h3v1h-3zM20 20h7v1h-7zM8 21h1v1h-1zM11 21h2v1h-2zM16 21h5v1h-5zM24 21h5v1h-5zM0 22h7v1h-7zM8 22h1v1h-1zM14 22h1v1h-1zM16 22h5v1h-5zM22 22h1v1h-1zM24 22h2v1h-2zM27 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h9v1h-9zM20 23h1v1h-1zM24 23h2v1h-2zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM9 24h3v1h-3zM15 24h1v1h-1zM17 24h1v1h-1zM20 24h5v1h-5zM26 24h2v1h-2zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h4v1h-4zM13 25h1v1h-1zM15 25h1v1h-1zM17 25h1v1h-1zM20 25h2v1h-2zM23 25h3v1h-3zM28 25h1v1h-1zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h5v1h-5zM18 26h1v1h-1zM23 26h1v1h-1zM26 26h1v1h-1zM28 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM10 27h1v1h-1zM13 27h2v1h-2zM16 27h1v1h-1zM19 27h2v1h-2zM22 27h4v1h-4zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h1v1h-1zM15 28h1v1h-1zM19 28h2v1h-2zM25 28h1v1h-1zM27 28h1v1h-1z' }; // made by scripts/make_qr.js from OPEN
  const qr = () => `<svg class="qr" viewBox="-4 -4 ${QR.n + 8} ${QR.n + 8}" role="img" aria-label="QR ${OPEN}" shape-rendering="crispEdges"><rect x="-4" y="-4" width="${QR.n + 8}" height="${QR.n + 8}" fill="#fff"/><path d="${QR.d}" fill="#0A1C2E"/></svg>`;

  const ICON = {
    iphone: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm3 17h2',
    ipad: 'M5 2h14a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm6 17h2',
    android: 'M7 9h10v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9Zm1-1a4 4 0 0 1 8 0M9 4l1 2m5-2-1 2M4 10v5m16-5v5',
    windows: 'M3 5l8-1v8H3zM13 3.7 21 3v9h-8zM3 14h8v7l-8-1zM13 14h8v8l-8-1z',
    mac: 'M5 5h14v10H5zM2 19h20',
    linux: 'M3 4h18v16H3zM7 9l3 3-3 3M12 15h5',
    web: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18Z',
    down: 'M12 3v12m0 0-5-5m5 5 5-5M4 21h16',
  };
  const ic = (k) => `<svg viewBox="0 0 24 24"><path d="${ICON[k]}"/></svg>`;

  const T = {
    ar: {
      devs: { iphone: 'iPhone', ipad: 'iPad', android: 'أندرويد', windows: 'ويندوز', mac: 'ماك', linux: 'لينكس', web: 'ملف ويب' },
      pick: 'اختر جهازك', qrT: 'على الجوال أو الآيباد', qrS: 'وجّه كاميرا الجهاز إلى الرمز. يفتح البرنامج مع خطوات تثبيته على ذلك الجهاز.',
      qrTm: 'أرسله لزميل', qrSm: 'دع زميلك يوجّه كاميرا جهازه إلى هذا الرمز، أو أرسل له الرابط.',
      copy: 'نسخ الرابط', wa: 'إرسال عبر واتساب', install: 'ثبّت الآن على هذا الجهاز', dl: 'تنزيل ZIP',
      ios: 'افتح الرمز أو الرابط في Safari، ثم:', share26: 'لم تجد زر المشاركة؟ اضغط ••• في شريط Safari أولًا، ثم «مشاركة».',
      and: 'افتح الرمز أو الرابط في Chrome، ثم:',
      stay: 'يعمل بعد التثبيت بدون إنترنت، وبيانات كل جهاز محفوظة عليه. لنقل سيرتك إلى جهاز آخر نزّلها PDF وارفعها هناك.',
      win: ['افتح الملف المنزّل واضغط <b>استخراج الكل</b> (Extract all).', 'شغّل <b>UJ Faculty CV Setup</b> وأكمل التثبيت.', 'إذا ظهر «Windows protected your PC» فاضغط <b>More info</b> ثم <b>Run anyway</b>. تظهر لأن البرنامج غير موقّع رقميًا.'],
      winAlt: 'بدون تنزيل: افتح الموقع في Edge أو Chrome واضغط أيقونة التثبيت في شريط العنوان.',
      macEasy: 'الأسهل: بدون تنزيل', macSteps: ['افتح الموقع في <b>Safari</b> (macOS Sonoma 14 أو أحدث).', 'من القائمة العلوية: <b>ملف ← إضافة إلى Dock</b> <bdi>(File → Add to Dock)</bdi>.', 'في Chrome بدلًا من ذلك: اضغط أيقونة التثبيت في شريط العنوان.'],
      macZip: 'أو نزّل التطبيق', macArm: 'ماك M1 أو أحدث', macIntel: 'ماك Intel', macThen: ['فك الضغط واسحب <b>UJ Faculty CV</b> إلى مجلد <b>التطبيقات</b>.', 'افتح Terminal والصق السطرين مرة واحدة، لأن التطبيق غير موقّع من Apple:'],
      linux: ['فك الضغط وافتح الطرفية داخل المجلد.', 'شغّله مباشرة: <code>./uj-faculty-cv</code>', 'أو أضفه إلى قائمة التطبيقات: <code>sh install.sh</code>'],
      webT: 'البرنامج كاملًا في ملف واحد، يعمل في أي متصفح وبدون تثبيت أو إنترنت.', web: ['فك ضغط الملف.', 'اضغط مرتين على <b>UJ-Faculty-CV.html</b>.'], webTip: 'هذا الملف للكمبيوتر. على الجوال والآيباد استخدم الرمز.',
    },
    en: {
      devs: { iphone: 'iPhone', ipad: 'iPad', android: 'Android', windows: 'Windows', mac: 'Mac', linux: 'Linux', web: 'Web file' },
      pick: 'Choose your device', qrT: 'On a phone or iPad', qrS: 'Point the device’s camera at the code. The app opens with the steps to install it on that device.',
      qrTm: 'Pass it to a colleague', qrSm: 'Have them point their camera at this code, or send them the link.',
      copy: 'Copy link', wa: 'Send via WhatsApp', install: 'Install on this device now', dl: 'Download ZIP',
      ios: 'Open the code or link in Safari, then:', share26: 'No Share button? Tap ••• in Safari’s bar first, then “Share”.',
      and: 'Open the code or link in Chrome, then:',
      stay: 'Once installed it works offline, and each device keeps its own details. To move your CV, download it as PDF and upload it on the other device.',
      win: ['Open the downloaded file and choose <b>Extract all</b>.', 'Run <b>UJ Faculty CV Setup</b> and finish installing.', 'If “Windows protected your PC” appears, click <b>More info</b>, then <b>Run anyway</b>. It appears because the app isn’t digitally signed.'],
      winAlt: 'Without a download: open the site in Edge or Chrome and click the install icon in the address bar.',
      macEasy: 'Easiest: no download', macSteps: ['Open the site in <b>Safari</b> (macOS Sonoma 14 or later).', 'In the menu bar choose <b>File → Add to Dock</b>.', 'In Chrome instead: click the install icon in the address bar.'],
      macZip: 'Or download the app', macArm: 'Mac with M1 or later', macIntel: 'Mac with Intel', macThen: ['Unzip it and drag <b>UJ Faculty CV</b> into <b>Applications</b>.', 'Open Terminal and paste both lines once, because the app isn’t signed by Apple:'],
      linux: ['Unzip it and open a terminal in the folder.', 'Run it directly: <code>./uj-faculty-cv</code>', 'Or add it to your applications menu: <code>sh install.sh</code>'],
      webT: 'The whole app in one file. Works in any browser, with nothing to install and no internet.', web: ['Unzip the file.', 'Double-click <b>UJ-Faculty-CV.html</b>.'], webTip: 'This file is for computers. On a phone or iPad, use the code.',
    },
  };

  const steps = (list) => `<ol class="ga-steps">${list.map((x) => `<li>${x}</li>`).join('')}</ol>`;
  const tip = (s) => `<p class="htip">${s}</p>`;
  const fileBtn = (f, label, primary = true) => `<a class="b ${primary ? 'primary' : 'quiet'} ga-dl" href="${SITE}downloads/${FILES[f].name}" download>${ic('down')}<em>${label}</em><small dir="ltr">${FILES[f].mb} MB</small></a>`;
  const MAC_CMD = 'xattr -cr "/Applications/UJ Faculty CV.app"\ncodesign --force --deep --sign - "/Applications/UJ Faculty CV.app"';

  const PANEL = {
    iphone: (x, lang, ctx) => `${now(x, ctx, 'iphone')}<p>${x.ios}</p>${HELPKIT.installSteps('ios', lang)}${tip(x.share26)}${tip(x.stay)}`,
    ipad: (x, lang, ctx) => `${now(x, ctx, 'ipad')}<p>${x.ios}</p>${HELPKIT.installSteps('ipad', lang)}${tip(x.share26)}${tip(x.stay)}`,
    android: (x, lang, ctx) => `${now(x, ctx, 'android')}<p>${x.and}</p>${HELPKIT.installSteps('android', lang)}${tip(x.stay)}`,
    windows: (x, lang, ctx) => `<p>${fileBtn('win', x.dl)}</p>${steps(x.win)}${tip(x.winAlt)}${now(x, ctx, 'windows')}`,
    mac: (x, lang, ctx) => `<h3>${x.macEasy}</h3>${now(x, ctx, 'mac')}${steps(x.macSteps)}<h3>${x.macZip}</h3><p class="ga-row">${fileBtn('macArm', x.macArm)}${fileBtn('macIntel', x.macIntel, false)}</p>${steps(x.macThen)}<pre class="ga-cmd" dir="ltr">${MAC_CMD}</pre>`,
    linux: (x) => `<p>${fileBtn('linux', x.dl)}</p>${steps(x.linux)}`,
    web: (x) => `<p>${x.webT}</p><p>${fileBtn('web', x.dl)}</p>${steps(x.web)}${tip(x.webTip)}`,
  };
  const now = (x, ctx, dev) => (ctx.canInstall && ctx.device === dev ? `<p><button type="button" class="b primary" data-act="install">${x.install}</button></p>` : '');

  window.GETAPP = {
    FILES, OPEN, devices: Object.keys(PANEL),
    html(lang, ctx) {
      const x = T[lang], dev = PANEL[ctx.sel] ? ctx.sel : 'windows', m = ctx.mobile;
      const code = `<div class="panel ga-qr"><div class="ga-code">${qr()}</div><div><h2>${m ? x.qrTm : x.qrT}</h2><p>${m ? x.qrSm : x.qrS}</p>
        <p class="ga-link" dir="ltr">${SITE.replace(/^https:\/\/|\/$/g, '')}</p>
        <div class="ga-row"><button type="button" class="b sm" data-act="copylink">${x.copy}</button><button type="button" class="b sm" data-act="whatsapp">${x.wa}</button></div></div></div>`;
      const pick = `<div class="ga-devs" role="group" aria-label="${x.pick}">${this.devices.map((d) => `<button type="button" class="${d === dev ? 'on' : ''}" aria-pressed="${d === dev}" data-dev="${d}">${ic(d)}<span>${x.devs[d]}</span></button>`).join('')}</div>
        <div class="panel ga-panel" data-panel="${dev}">${PANEL[dev](x, lang, ctx)}</div>`;
      return m ? pick + code : code + pick;
    },
  };
})();
