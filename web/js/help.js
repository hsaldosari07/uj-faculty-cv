/* Help centre: topics, real app screenshots (web/help/*.webp) and drawn phone illustrations
   for installing the app and opening it from WhatsApp. Exposes window.HELPKIT. */
(function () {
  const IMG = (n) => (window.HELP_IMG && window.HELP_IMG[n]) || `help/${n}.webp`;
  const ICON = () => (window.LOGO && window.LOGO.icon) || 'assets/icon-192.png';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- phone illustrations (SVG, 160×300) ---------- */
  const F = `font-family="Cairo,sans-serif"`;
  const ring = (x, y, r = 13) => `<circle class="hl-ring" cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#D4AF37" stroke-width="2.5"/>`;
  const ringRect = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="rgba(212,175,55,.16)" stroke="#D4AF37" stroke-width="2.2"/>`;
  const txt = (x, y, s, o = {}) => `<text x="${x}" y="${y}" ${F} font-size="${o.size || 8}" font-weight="${o.w || 700}" fill="${o.fill || '#0A1C2E'}" text-anchor="${o.anchor || 'middle'}">${esc(s)}</text>`;
  // direction:ltr keeps text-anchor geometric in RTL pages; Arabic runs still shape right-to-left
  const phone = (inner, dark) => `<svg class="phone-svg" viewBox="0 0 160 300" role="img" aria-hidden="true" direction="ltr" style="direction:ltr">
    <rect x="1" y="1" width="158" height="298" rx="24" fill="#0A1C2E"/>
    <rect x="6" y="6" width="148" height="288" rx="19" fill="${dark ? '#0F2232' : '#FFFFFF'}"/>
    <svg x="6" y="6" width="148" height="288" viewBox="0 0 148 288">${inner}</svg>
    <rect x="58" y="10" width="44" height="9" rx="4.5" fill="#0A1C2E"/></svg>`;
  // iPad frame; the background page is drawn at phone size and cropped to fill
  const fill = (inner) => `<svg x="0" y="0" width="208" height="288" viewBox="0 0 148 288" preserveAspectRatio="xMidYMin slice">${inner}</svg>`;
  const tablet = (inner) => `<svg class="phone-svg" viewBox="0 0 220 300" role="img" aria-hidden="true" direction="ltr" style="direction:ltr">
    <rect x="1" y="1" width="218" height="298" rx="16" fill="#0A1C2E"/><svg x="6" y="6" width="208" height="288" viewBox="0 0 208 288"><rect width="208" height="288" rx="10" fill="#FFFFFF"/>${inner}</svg></svg>`;
  // a mini version of the CV builder page
  const appPage = (y = 26, h = 210) => `
    <rect x="0" y="${y}" width="148" height="${h}" fill="#F3F7FA"/>
    <rect x="0" y="${y}" width="148" height="24" fill="#FFFFFF"/>
    <image href="${ICON()}" x="8" y="${y + 4}" width="16" height="16"/>
    <rect x="28" y="${y + 9}" width="46" height="6" rx="3" fill="#004F6E"/>
    <rect x="10" y="${y + 34}" width="128" height="64" rx="9" fill="#FFFFFF" stroke="#DFE8EE"/>
    <circle cx="36" cy="${y + 66}" r="17" fill="#E4F3FA" stroke="#83CCEA"/>
    <rect x="60" y="${y + 56}" width="64" height="6" rx="3" fill="#0A1C2E" opacity=".75"/>
    <rect x="60" y="${y + 68}" width="44" height="5" rx="2.5" fill="#6E96A2"/>
    <rect x="10" y="${y + 106}" width="128" height="${Math.max(30, h - 116)}" rx="9" fill="#FFFFFF" stroke="#DFE8EE"/>
    ${[0, 1, 2, 3].filter((i) => 118 + i * 20 < h - 6).map((i) => `<rect x="20" y="${y + 116 + i * 20}" width="108" height="11" rx="4" fill="#EAF1F5"/>`).join('')}`;
  const homeScreen = (label) => {
    let icons = '';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const x = 14 + c * 32, y = 40 + r * 44;
      if (r === 2 && c === 1) continue;
      icons += `<rect x="${x}" y="${y}" width="24" height="24" rx="6" fill="#FFFFFF" opacity=".22"/>`;
    }
    return `<defs><linearGradient id="wp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#004F6E"/><stop offset="1" stop-color="#0A1C2E"/></linearGradient></defs>
      <rect width="148" height="288" fill="url(#wp)"/>${icons}
      <image href="${ICON()}" x="44" y="126" width="28" height="28"/>
      ${txt(58, 165, label, { size: 6.5, fill: '#FFFFFF' })}${ring(58, 140, 19)}
      <rect x="10" y="246" width="128" height="34" rx="12" fill="#FFFFFF" opacity=".16"/>`;
  };

  const L = {
    ar: {
      share: 'مشاركة', addHome: 'إضافة إلى الشاشة الرئيسية', copy: 'نسخ', readList: 'إضافة إلى قائمة القراءة', find: 'بحث في الصفحة',
      add: 'إضافة', cancel: 'إلغاء', install: 'تثبيت', installApp: 'تثبيت التطبيق', newTab: 'علامة تبويب جديدة', history: 'السجل',
      downloads: 'التنزيلات', settings: 'الإعدادات', installQ: 'تثبيت التطبيق؟', openSafari: 'فتح في Safari', openChrome: 'فتح في Chrome',
      installTitle: 'ثبّت البرنامج', chatMsg: 'رابط منشئ السيرة الذاتية', more: 'المزيد',
    },
    en: {
      share: 'Share', addHome: 'Add to Home Screen', copy: 'Copy', readList: 'Add to Reading List', find: 'Find on Page',
      add: 'Add', cancel: 'Cancel', install: 'Install', installApp: 'Install app', newTab: 'New tab', history: 'History',
      downloads: 'Downloads', settings: 'Settings', installQ: 'Install app?', openSafari: 'Open in Safari', openChrome: 'Open in Chrome',
      installTitle: 'Install the app', chatMsg: 'CV Builder link', more: 'More',
    },
  };

  const ART = {
    // iPhone · Safari
    iosShare: (l) => phone(`${appPage(16, 222)}
      <rect x="0" y="238" width="148" height="50" fill="#F2F2F7"/>
      <rect x="14" y="242" width="120" height="16" rx="8" fill="#E3E3E8"/>${txt(74, 253, 'uj-faculty-cv.example', { size: 6.5, w: 600, fill: '#3C3C43' })}
      <path d="M18 272l-5 4 5 4M44 272l5 4-5 4" stroke="#0A84FF" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M69 272h-3v12h16v-12h-3M74 266v12M70 270l4-4 4 4" stroke="#0A84FF" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M100 270h10v12h-10zM126 270h10v10h-10z" stroke="#0A84FF" stroke-width="1.6" fill="none"/>${ring(74, 275, 12)}`),
    iosSheet: (l) => phone(`${appPage(16, 270)}<rect width="148" height="288" fill="rgba(0,0,0,.35)"/>
      <rect x="0" y="96" width="148" height="192" rx="14" fill="#F2F2F7"/>
      <image href="${ICON()}" x="12" y="106" width="20" height="20"/>${txt(38, 119, 'UJ CV', { anchor: 'start', size: 8 })}
      ${[l.copy, l.readList, l.addHome, l.find].map((s, i) => `<rect x="6" y="${134 + i * 32}" width="136" height="27" rx="7" fill="#FFFFFF"/>${txt(l === L.ar ? 136 : 12, 152 + i * 32, s, { anchor: l === L.ar ? 'end' : 'start', size: i === 2 ? 9.5 : 8.5, w: i === 2 ? 800 : 600 })}`).join('')}
      ${ringRect(4, 196, 140, 31)}`),
    iosAdd: (l) => phone(`<rect width="148" height="288" fill="#F2F2F7"/>
      ${txt(l === L.ar ? 138 : 10, 34, l.cancel, { anchor: l === L.ar ? 'end' : 'start', size: 9, w: 600, fill: '#0A84FF' })}
      ${txt(l === L.ar ? 12 : 136, 34, l.add, { anchor: l === L.ar ? 'start' : 'end', size: 10.5, w: 800, fill: '#0A84FF' })}
      ${ring(l === L.ar ? 22 : 126, 31, 14)}
      ${txt(74, 56, l.addHome, { size: 9.5 })}
      <rect x="10" y="68" width="128" height="56" rx="10" fill="#FFFFFF"/>
      <image href="${ICON()}" x="${l === L.ar ? 102 : 18}" y="82" width="28" height="28"/>
      <rect x="${l === L.ar ? 20 : 54}" y="88" width="74" height="16" rx="4" fill="#F2F2F7"/>${txt(l === L.ar ? 57 : 91, 100, 'UJ CV', { size: 9 })}`),
    home: (l) => phone(homeScreen('UJ CV'), true),
    // iPad · Safari (the bar is at the top; it is mirrored when the iPad is in Arabic)
    padShare: (l) => { const x = l === L.ar ? 24 : 184; return tablet(`${fill(appPage(22, 266))}<rect width="208" height="32" fill="#F2F2F7"/>
      <rect x="54" y="9" width="100" height="15" rx="7" fill="#E3E3E8"/>${txt(104, 19.5, 'uj-faculty-cv.example', { size: 7, w: 600, fill: '#3C3C43' })}
      <path d="M${x - 5} 15h-2v10h14v-10h-2M${x} 8v11M${x - 4} 12l4-4 4 4" stroke="#0A84FF" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${ring(x, 17, 13)}`); },
    padSheet: (l) => { const x = l === L.ar ? 8 : 70; return tablet(`${fill(appPage(22, 266))}<rect width="208" height="288" fill="rgba(0,0,0,.3)"/><rect x="${x}" y="34" width="130" height="170" rx="12" fill="#F2F2F7"/>
      <image href="${ICON()}" x="${x + 8}" y="42" width="18" height="18"/>${txt(x + 32, 54, 'UJ CV', { anchor: 'start', size: 8.5 })}
      ${[l.copy, l.readList, l.addHome, l.find].map((s, i) => `<rect x="${x + 5}" y="${68 + i * 33}" width="120" height="28" rx="7" fill="#FFFFFF"/>${txt(l === L.ar ? x + 119 : x + 11, 86 + i * 33, s, { anchor: l === L.ar ? 'end' : 'start', size: i === 2 ? 9.5 : 8.5, w: i === 2 ? 800 : 600 })}`).join('')}
      ${ringRect(x + 3, 132, 124, 32)}`); },
    padAdd: (l) => tablet(`${fill(appPage(22, 266))}<rect width="208" height="288" fill="rgba(0,0,0,.3)"/><rect x="24" y="70" width="160" height="120" rx="12" fill="#F2F2F7"/>
      ${txt(l === L.ar ? 174 : 34, 92, l.cancel, { anchor: l === L.ar ? 'end' : 'start', size: 9, w: 600, fill: '#0A84FF' })}${txt(l === L.ar ? 44 : 164, 92, l.add, { size: 11, w: 800, fill: '#0A84FF' })}${ring(l === L.ar ? 44 : 164, 88, 15)}
      <rect x="34" y="112" width="140" height="56" rx="10" fill="#FFFFFF"/><image href="${ICON()}" x="${l === L.ar ? 136 : 44}" y="126" width="28" height="28"/>${txt(l === L.ar ? 88 : 120, 144, 'UJ CV', { size: 10 })}`),
    // Android · Chrome
    andMenu: (l) => phone(`${appPage(42, 246)}
      <rect x="0" y="16" width="148" height="26" fill="#FFFFFF"/>
      <rect x="10" y="21" width="112" height="16" rx="8" fill="#EEF1F4"/>${txt(66, 32, 'uj-faculty-cv.example', { size: 6.5, w: 600, fill: '#3C4043' })}
      <circle cx="136" cy="24" r="1.6" fill="#3C4043"/><circle cx="136" cy="29" r="1.6" fill="#3C4043"/><circle cx="136" cy="34" r="1.6" fill="#3C4043"/>${ring(136, 29, 10)}`),
    andList: (l) => phone(`${appPage(42, 246)}<rect x="0" y="16" width="148" height="26" fill="#FFFFFF"/>
      <rect x="34" y="20" width="110" height="142" rx="8" fill="#FFFFFF" stroke="#DADCE0"/>
      ${[l.newTab, l.history, l.downloads, l.installApp, l.settings].map((s, i) => `${txt(l === L.ar ? 136 : 44, 44 + i * 26, s, { anchor: l === L.ar ? 'end' : 'start', size: i === 3 ? 9.5 : 8.5, w: i === 3 ? 800 : 600 })}`).join('')}
      ${ringRect(36, 103, 106, 26)}`),
    andDialog: (l) => phone(`${appPage(16, 272)}<rect width="148" height="288" fill="rgba(0,0,0,.4)"/>
      <rect x="10" y="94" width="128" height="100" rx="12" fill="#FFFFFF"/>
      <image href="${ICON()}" x="60" y="104" width="28" height="28"/>${txt(74, 150, l.installQ, { size: 10 })}
      ${txt(l === L.ar ? 42 : 106, 179, l.install, { size: 10, w: 800, fill: '#004F6E' })}${txt(l === L.ar ? 106 : 42, 179, l.cancel, { size: 9, w: 600, fill: '#5F6368' })}
      ${ring(l === L.ar ? 42 : 106, 175, 16)}`),
    // WhatsApp → open in browser
    chat: (l) => phone(`<rect width="148" height="288" fill="#ECE5DD"/>
      <rect x="0" y="16" width="148" height="30" fill="#0F2232"/><circle cx="${l === L.ar ? 128 : 20}" cy="31" r="8" fill="#6E96A2"/>
      <rect x="${l === L.ar ? 60 : 34}" y="27" width="54" height="7" rx="3" fill="#FFFFFF" opacity=".85"/>
      <rect x="${l === L.ar ? 30 : 12}" y="70" width="106" height="58" rx="10" fill="#FFFFFF"/>
      <image href="${ICON()}" x="${l === L.ar ? 106 : 18}" y="78" width="22" height="22"/>
      ${txt(l === L.ar ? 100 : 46, 92, l.chatMsg, { anchor: l === L.ar ? 'end' : 'start', size: 7.5 })}
      ${txt(l === L.ar ? 126 : 22, 119, 'uj-faculty-cv.example', { anchor: l === L.ar ? 'end' : 'start', size: 7, w: 700, fill: '#0A84FF' })}
      ${ringRect(l === L.ar ? 32 : 14, 105, 102, 20)}
      <rect x="8" y="254" width="132" height="24" rx="12" fill="#FFFFFF"/>`),
    inApp: (open) => (l) => phone(`${appPage(66, 222)}
      <rect x="0" y="16" width="148" height="22" fill="#F2F2F7"/>${txt(74, 30, 'uj-faculty-cv.example', { size: 6.5, w: 600, fill: '#3C3C43' })}
      <rect x="0" y="38" width="148" height="30" fill="#E4F3FA"/>
      <image href="${ICON()}" x="${l === L.ar ? 126 : 6}" y="45" width="16" height="16"/>
      <rect x="${l === L.ar ? 84 : 26}" y="47" width="36" height="5" rx="2.5" fill="#004F6E"/>
      <rect x="${l === L.ar ? 90 : 26}" y="56" width="30" height="4" rx="2" fill="#6E96A2"/>
      <rect x="${l === L.ar ? 4 : 70}" y="42" width="74" height="22" rx="6" fill="#004F6E"/>${txt(l === L.ar ? 41 : 107, 56.5, open === 'safari' ? l.openSafari : l.openChrome, { size: 8.5, w: 800, fill: '#FFFFFF' })}
      ${ringRect(l === L.ar ? 1 : 67, 39, 80, 28)}`),
  };

  /* ---------- content ---------- */
  const stepsF = (lang, list) => `<div class="hsteps">${list.map(([fn, text], i) => `
    <figure class="hstep"><div class="hstep-art">${fn(L[lang])}</div><figcaption><b>${i + 1}</b><span>${text}</span></figcaption></figure>`).join('')}</div>`;
  const shot = (name, cap, cls = '') => `<figure class="hfig ${cls}"><img src="${IMG(name)}" alt="" loading="lazy" decoding="async"><figcaption>${cap}</figcaption></figure>`;
  const tip = (s) => `<p class="htip">${s}</p>`;
  const act = (a, label, primary) => `<button type="button" class="b ${primary ? 'primary' : 'quiet'} sm" data-act="${a}">${label}</button>`;
  const ul = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  const ICN = {
    start: 'M5 19c2-6 6-10 14-14-4 8-8 12-14 14Zm4-4-3-3m9-3a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
    iphone: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm3 17h2',
    android: 'M7 9h10v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9Zm1-1a4 4 0 0 1 8 0M9 4l1 2m5-2-1 2M5 10v5m14-5v5',
    chat: 'M4 18l1.5-3.5A7.5 7.5 0 1 1 9 18.5L4 18Z',
    send: 'M4 12 20 4l-4 16-4-7-8-1Zm8 1 8-9',
    sections: 'M4 6h16M4 12h16M4 18h10',
    photo: 'M4 7h3l2-3h6l2 3h3v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
    templates: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    download: 'M12 3v12m0 0-5-5m5 5 5-5M4 21h16',
    save: 'M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 0v6h9V3',
    desktop: 'M3 4h18v12H3zM8 20h8M12 16v4',
    keys: 'M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M8 14h8',
    faq: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-2.4-11.7a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4M12 17h.01',
  };
  const icon = (k) => `<svg viewBox="0 0 24 24"><path d="${ICN[k]}"/></svg>`;

  const TOPICS = {
    ar: (ctx) => [
      { id: 'start', icon: 'start', title: 'البداية السريعة', html: `
        <p>تُعدّ سيرتك في أربع خطوات، وكل شيء يُحفظ تلقائيًا أثناء العمل.</p>
        ${shot('ar-overview', 'الشاشة الرئيسية: الأقسام على الجانب، الحقول في الوسط، ومعاينة السيرة مباشرة.')}
        <ol><li>اكتب كل البيانات <b>بالإنجليزية</b>: السيرة الذاتية تصدر بالإنجليزية فقط، والبرنامج نفسه بالعربية.</li>
        <li>ابدأ بـ <b>البيانات الشخصية</b> وأضف صورتك، ثم انتقل بين الأقسام.</li>
        <li>افتح <b>القوالب</b> واختر لون القالب من 10 ألوان بهوية الجامعة.</li>
        <li>اضغط <b>تنزيل</b> لحفظ السيرة PDF أو صورة PNG.</li></ol>
        ${tip('على الجوال: الشريط السفلي فيه «تعبئة» و«معاينة» و«القوالب» و«تنزيل» و«المزيد».')}
        ${shot('ar-m-edit', 'نسخة الجوال: الأقسام في الأعلى والأزرار في الأسفل.', 'phone')}` },
      { id: 'iphone', icon: 'iphone', title: 'التثبيت على iPhone وiPad', html: `
        <p>أضِف البرنامج إلى الشاشة الرئيسية ليعمل كتطبيق مستقل، بأيقونة الجامعة، وبدون إنترنت.</p>
        ${ctx.canInstall ? `<p>${act('install', 'ثبّت الآن على هذا الجهاز', true)}</p>` : ''}
        ${stepsF('ar', [[ART.iosShare, 'افتح الرابط في <b>Safari</b> واضغط زر <b>المشاركة</b> أسفل الشاشة.'],
          [ART.iosSheet, 'مرّر للأسفل واختر <b>إضافة إلى الشاشة الرئيسية</b>.'],
          [ART.iosAdd, 'اضغط <b>إضافة</b> في أعلى الشاشة.'],
          [ART.home, 'ستجد أيقونة <b>UJ CV</b> على الشاشة الرئيسية. افتحه منها دائمًا.']])}
        ${tip('على iPad الخطوات نفسها، لكن زر المشاركة <b>أعلى</b> الشاشة.')}
        ${tip('إذا فتحت الرابط من واتساب أو أي تطبيق آخر، اضغط زر <b>فتح في Safari</b> الذي يظهر أعلى البرنامج أولًا.')}` },
      { id: 'android', icon: 'android', title: 'التثبيت على أندرويد', html: `
        <p>في Chrome يمكن تثبيت البرنامج كتطبيق كامل يظهر مع تطبيقاتك.</p>
        ${ctx.canInstall ? `<p>${act('install', 'ثبّت الآن على هذا الجهاز', true)}</p>` : ''}
        ${stepsF('ar', [[ART.andMenu, 'افتح الرابط في <b>Chrome</b> واضغط القائمة <b>⋮</b> أعلى الشاشة.'],
          [ART.andList, 'اختر <b>تثبيت التطبيق</b> (أو «إضافة إلى الشاشة الرئيسية»).'],
          [ART.andDialog, 'اضغط <b>تثبيت</b> للتأكيد.'],
          [ART.home, 'افتح <b>UJ CV</b> من الشاشة الرئيسية أو قائمة التطبيقات.']])}
        ${tip('قد يظهر زر <b>تثبيت</b> مباشرة أعلى البرنامج. اضغطه وتنتهي في خطوة واحدة.')}` },
      { id: 'whatsapp', icon: 'chat', title: 'الفتح من واتساب', html: `
        <p>عند الضغط على الرابط داخل واتساب قد يفتح في متصفح واتساب الداخلي، وهذا لا يسمح بالتثبيت. البرنامج يكتشف ذلك ويعرض لك زرًا ينقلك للمتصفح الصحيح.</p>
        ${stepsF('ar', [[ART.chat, 'اضغط رابط البرنامج في المحادثة.'],
          [ART.inApp('safari'), 'اضغط <b>فتح في Safari</b> (أو <b>فتح في Chrome</b> على أندرويد) من الشريط الأعلى.'],
          [ART.iosShare, 'أكمل خطوات التثبيت من زر المشاركة.']])}
        ${tip('إذا لم يفتح Safari تلقائيًا (أنظمة iOS القديمة)، يظهر لك زر <b>نسخ الرابط</b>: الصقه في Safari.')}
        ${tip('يُفضّل إرسال <b>الرابط</b> وليس ملف HTML: الملف يُفتح في عارض واتساب ولا يحفظ عملك.')}` },
      { id: 'send', icon: 'send', title: 'إرسال البرنامج للزملاء', html: `
        <p>من <b>المزيد ← إرسال عبر واتساب</b> يفتح واتساب برسالة جاهزة فيها رابط البرنامج، فقط اختر الشخص أو المجموعة.</p>
        ${ctx.url ? `<p>${act('whatsapp', 'إرسال الرابط عبر واتساب', true)} ${act('copylink', 'نسخ الرابط')}</p>` : ''}
        ${shot('ar-m-more', 'قائمة «المزيد» على الجوال: الإرسال، الحفظ، الطباعة وغيرها.', 'phone')}
        ${tip('لإرسال سيرتك نفسها (PDF) عبر واتساب: اضغط <b>تنزيل</b>، ثم <b>مشاركة</b> واختر واتساب.')}` },
      { id: 'sections', icon: 'sections', title: 'الأقسام والحقول', html: `
        ${shot('ar-entries', 'كل عنصر له أزرار: تكرار، تحريك للأعلى أو الأسفل، وحذف.')}
        ${ul(['<b>رقم الجوال</b> يكفي وحده إذا كان هو رقم الواتساب. إذا اختلفا فعّل «رقم الواتساب مختلف» واكتب الثاني.', 'الكتابة في كل الحقول <b>بالإنجليزية فقط</b>. الحروف العربية لا تُقبل، وتظهر رسالة تذكّرك بتغيير لوحة المفاتيح.', 'التكليفات الإدارية اختيارية: سنة واحدة أو فترة من–إلى، أو «حتى الآن».',
          '<b>LinkedIn وORCID وGoogle Scholar وScopus ID</b> اختيارية، ومكانها أسفل البيانات الشخصية. الصق رابط صفحتك، ويظهر في السيرة بأيقونته ويُفتح بالضغط عليه في ملف PDF.', '<b>الخبرات</b>: اختر النوع (تدريسية، أو بحثية وتحليلية، أو إدارية). الإشراف على الرسائل له قسم مستقل.', '<b>الخدمة الجامعية والمجتمعية</b>: اللجان وفرق العمل والعضويات العلمية والعمل التطوعي، وكل نوع يظهر تحت عنوانه.', '<b>الأقسام الاختيارية</b> لا تظهر في السيرة إلا بعد تعبئتها.', 'تاريخ التكريم أو الجائزة يقبل سنة فقط، أو شهرًا وسنة، أو تاريخًا كاملًا.', 'في النشر العلمي: <b>استيراد من ORCID</b> يجلب أبحاثك تلقائيًا بعد إدخال المعرّف في البيانات الشخصية.',
          '<b>المهارات الشخصية</b>: كل مهارة تظهر كنقطة في سطر مستقل، ومثلها الاهتمامات البحثية والأبحاث. اكتب واضغط Enter، أو الصق القائمة كاملة من الوورد.', 'مؤشر <b>اكتمال السيرة</b> يوضح ما ينقص سيرتك.'])}
        <h4>أقسام أخرى من اختيارك</h4>
        <p>من <b>أقسام أخرى ← إضافة قسم جديد</b>: اكتب العنوان، واختر الشكل، ثم اكتب المحتوى.</p>
        ${shot('ar-custom', 'اختر شكل القسم: نقاط، قائمة مرقّمة، فقرة، وسوم، أو عناصر بتاريخ.')}
        ${tip('رتّب أقسامك بين بقية الأقسام أو أخفِها من <b>القوالب ← تخصيص السيرة</b>.')}` },
      { id: 'photo', icon: 'photo', title: 'الصورة الشخصية', html: `
        ${shot('ar-photo', 'اسحب الصورة إلى الدائرة أو اضغطها، ثم اضبط التكبير والموضع.')}
        ${ul(['يُفضّل صورة رسمية بخلفية فاتحة.', 'شكل الصورة (دائرة، مستدير، مربع، بدون) من <b>القوالب ← تخصيص السيرة</b>.', 'الصورة تبقى على جهازك ولا تُرفع لأي مكان.'])}` },
      { id: 'templates', icon: 'templates', title: 'القوالب والتخصيص', html: `
        ${shot('ar-gallery', 'معرض القوالب: صفِّ حسب التصميم أو اللون، والمعاينة من بياناتك.')}
        ${ul(['قالب واحد بعمود جانبي فيه صورتك، بـ10 ألوان من هوية الجامعة.', '<b>تخصيص السيرة</b>: كثافة المحتوى، شكل الصورة، ترتيب الأقسام وإخفاؤها.', 'اختر «مضغوط» لتقليل عدد الصفحات.'])}` },
      { id: 'download', icon: 'download', title: 'التنزيل والمشاركة والطباعة', html: `
        ${shot('ar-download', 'اختر الصيغة: PDF أو PNG أو الاثنين.')}
        ${ul(['على الجوال تظهر بعد التنزيل نافذة فيها <b>مشاركة</b> (واتساب، البريد، الملفات) و<b>حفظ</b>.', 'iPhone: اختر «حفظ في الملفات» من المشاركة لتجد الملف في تطبيق الملفات.',
          'الطباعة من <b>طباعة</b> أعلى البرنامج أو من «المزيد» على الجوال.', 'نسخة سطح المكتب تُنتج PDF بنص حقيقي قابل للنسخ.'])}` },
      { id: 'save', icon: 'save', title: 'الحفظ والنقل بين الأجهزة', html: `
        ${ul(['عملك يُحفظ تلقائيًا على نفس الجهاز ونفس المتصفح.', '<b>السيرة التي تنزّلها (PDF أو PNG) تحمل بياناتها</b>: اضغط <b>رفع</b> (على الجوال: <b>المزيد ← رفع سيرة محفوظة</b>) واختر الملف، وتتعبّأ كل الحقول لتعدّل وتضيف.', '<b>حفظ</b> يُنزّل ملف <b>.json</b> بكل شيء، ومنه الأقسام المخفية والصورة الأصلية قبل القص. ملف PDF يحمل ما يظهر في السيرة فقط.',
          'استخدم زر <b>تنزيل</b>: ملف PDF من <b>طباعة</b> لا يحمل البيانات، وكذلك الملفات المنزّلة قبل هذه النسخة أو المعدّلة ببرنامج آخر.', 'صورة PNG المرسلة كصورة في واتساب تُضغط وتفقد بياناتها؛ أرسلها كمستند أو استخدم PDF.',
          'مسح بيانات المتصفح يمسح العمل المحفوظ؛ احتفظ بنسخة .json دائمًا.'])}` },
      { id: 'desktop', icon: 'desktop', title: 'التنزيل على الكمبيوتر', html: `
        <p>${act('getapp', 'افتح قسم «تنزيل البرنامج»', true)}</p>
        ${ul(['<b>ويندوز</b>: فك ضغط الملف ثم شغّل «Setup». إذا ظهر «Windows protected your PC» اضغط More info ثم Run anyway.',
          '<b>ماك</b>: اسحب التطبيق إلى Applications ثم نفّذ أمري Terminal المذكورين في ملف «اقرأني».', '<b>لينكس</b>: شغّل <code>./uj-faculty-cv</code> أو <code>sh install.sh</code>.',
          'نسخة الويب: افتح ملف <b>UJ-Faculty-CV.html</b> بالضغط عليه مرتين.'])}` },
      { id: 'keys', icon: 'keys', title: 'اختصارات لوحة المفاتيح', html: `
        ${ul(['<kbd>Ctrl</kbd> + <kbd>Z</kbd> تراجع', '<kbd>Ctrl</kbd> + <kbd>Y</kbd> إعادة', '<kbd>Ctrl</kbd> + <kbd>S</kbd> حفظ ملف', '<kbd>Ctrl</kbd> + <kbd>P</kbd> طباعة', '<kbd>Esc</kbd> إغلاق معرض القوالب'])}
        ${tip('على ماك استخدم <kbd>⌘</kbd> بدل <kbd>Ctrl</kbd>.')}` },
      { id: 'faq', icon: 'faq', title: 'أسئلة وحلول', html: `
        <dl class="faq">
        <dt>فتحت الملف فظهرت صفحة فارغة</dt><dd>غالبًا فتحت ملفًا من داخل ZIP بدون فك الضغط. استخدم <b>UJ-Faculty-CV.html</b> (يعمل في كل الحالات) أو فك الضغط أولًا.</dd>
        <dt>لا يظهر خيار «إضافة إلى الشاشة الرئيسية»</dt><dd>يجب أن يكون الرابط مفتوحًا في Safari نفسه، وليس داخل واتساب أو من ملف. استخدم زر «فتح في Safari».</dd>
        <dt>أين يذهب ملف PDF على iPhone؟</dt><dd>اضغط «مشاركة» بعد التنزيل ثم «حفظ في الملفات»، أو أرسله مباشرة عبر واتساب.</dd>
        <dt>اختفت بياناتي</dt><dd>البيانات مرتبطة بالمتصفح والجهاز. ارفع سيرتك المنزّلة (PDF) أو نسخة .json من زر «رفع».</dd>
        <dt>أكتب ولا يظهر شيء في الحقل</dt><dd>لوحة المفاتيح على العربية. السيرة بالإنجليزية فقط، فغيّر اللغة إلى English (على ويندوز <kbd>Alt</kbd> + <kbd>Shift</kbd>، وعلى الجوال زر الكرة 🌐).</dd>
        <dt>كتبت بياناتي بالعربية من قبل، أين هي؟</dt><dd>يظهر نصك العربي تحت كل حقل فارغ لتكتبه بالإنجليزية. لن يظهر العربي في السيرة.</dd>
        </dl>` },
    ],
    en: (ctx) => [
      { id: 'start', icon: 'start', title: 'Quick start', html: `
        <p>Build your CV in four steps. Everything saves automatically as you go.</p>
        ${shot('en-overview', 'The main screen: sections on the side, fields in the middle, and a live CV preview.')}
        <ol><li>Type all details in <b>English</b>: the CV is in English only, while the app works in Arabic or English.</li>
        <li>Start with <b>Personal information</b> and add your photo, then move through the sections.</li>
        <li>Open <b>Templates</b> and pick one of 10 UJ identity colours.</li>
        <li>Press <b>Download</b> to save your CV as PDF or PNG.</li></ol>
        ${tip('On a phone, the bottom bar has Edit, Preview, Templates, Download and More.')}
        ${shot('en-m-edit', 'The phone version: sections at the top, actions at the bottom.', 'phone')}` },
      { id: 'iphone', icon: 'iphone', title: 'Install on iPhone and iPad', html: `
        <p>Add the app to your Home Screen so it opens like a regular app, with the UJ icon, even offline.</p>
        ${ctx.canInstall ? `<p>${act('install', 'Install on this device now', true)}</p>` : ''}
        ${stepsF('en', [[ART.iosShare, 'Open the link in <b>Safari</b> and tap <b>Share</b> at the bottom.'],
          [ART.iosSheet, 'Scroll down and choose <b>Add to Home Screen</b>.'],
          [ART.iosAdd, 'Tap <b>Add</b> at the top.'],
          [ART.home, 'Open <b>UJ CV</b> from your Home Screen from now on.']])}
        ${tip('On iPad the steps are the same, but the Share button is at the <b>top</b> of the screen.')}
        ${tip('If you opened the link from WhatsApp or another app, first tap <b>Open in Safari</b> at the top of the app.')}` },
      { id: 'android', icon: 'android', title: 'Install on Android', html: `
        <p>In Chrome the app installs like any other app on your phone.</p>
        ${ctx.canInstall ? `<p>${act('install', 'Install on this device now', true)}</p>` : ''}
        ${stepsF('en', [[ART.andMenu, 'Open the link in <b>Chrome</b> and tap the <b>⋮</b> menu.'],
          [ART.andList, 'Choose <b>Install app</b> (or “Add to Home screen”).'],
          [ART.andDialog, 'Tap <b>Install</b> to confirm.'],
          [ART.home, 'Open <b>UJ CV</b> from your Home screen or app drawer.']])}
        ${tip('An <b>Install</b> button may appear at the top of the app. Tap it and you’re done in one step.')}` },
      { id: 'whatsapp', icon: 'chat', title: 'Opening from WhatsApp', html: `
        <p>Links tapped inside WhatsApp may open in its built-in browser, which can’t install apps. The app detects this and shows a button that takes you to the right browser.</p>
        ${stepsF('en', [[ART.chat, 'Tap the app link in the chat.'],
          [ART.inApp('safari'), 'Tap <b>Open in Safari</b> (or <b>Open in Chrome</b> on Android) in the top bar.'],
          [ART.iosShare, 'Finish installing from the Share button.']])}
        ${tip('If Safari doesn’t open by itself (older iOS), a <b>Copy link</b> button appears: paste it into Safari.')}
        ${tip('Send the <b>link</b>, not the HTML file: a file opens in WhatsApp’s viewer and can’t keep your work.')}` },
      { id: 'send', icon: 'send', title: 'Send the app to colleagues', html: `
        <p><b>More → Send via WhatsApp</b> opens WhatsApp with a ready message and the app link. Just pick a person or group.</p>
        ${ctx.url ? `<p>${act('whatsapp', 'Send the link on WhatsApp', true)} ${act('copylink', 'Copy link')}</p>` : ''}
        ${shot('en-m-more', 'The More sheet on a phone: sending, saving, printing and more.', 'phone')}
        ${tip('To send your CV itself (PDF) on WhatsApp: tap <b>Download</b>, then <b>Share</b> and choose WhatsApp.')}` },
      { id: 'sections', icon: 'sections', title: 'Sections and fields', html: `
        ${shot('en-entries', 'Every entry has duplicate, move up, move down and delete buttons.')}
        ${ul(['One <b>mobile number</b> is enough if you use it for WhatsApp too. If they differ, tick “My WhatsApp number is different” and add the second.', 'Every field takes <b>English only</b>. Arabic letters are not accepted, and a message reminds you to switch your keyboard.', 'Administrative assignments are optional: a single year, a from–to range, or “present”.',
          '<b>LinkedIn, ORCID, Google Scholar and Scopus ID</b> are optional, at the end of Personal Information. Paste the link of your page: it appears on the CV with its icon and opens when clicked in the PDF.', '<b>Experience</b>: choose the type (teaching, research and analytical, or administrative). Thesis supervision has its own section.', '<b>University and Community Service</b>: committees, working groups, scientific memberships and volunteer work, each under its own heading.', '<b>Optional sections</b> appear on the CV only once you fill them in.', 'Award dates accept a year, a month and year, or a full date.', 'In Publications, <b>Import from ORCID</b> fetches your works once your ORCID iD is in Personal information.',
          '<b>Personal Skills</b>: each skill is a bullet point on its own line, and so are research interests and publications. Type and press Enter, or paste the whole list from Word.', 'The <b>CV completion</b> meter shows what is still missing.'])}
        <h4>Your own sections</h4>
        <p>In <b>Other Sections → Add a new section</b>, type a title, choose a look, then write the content.</p>
        ${shot('en-custom', 'Choose how it looks: bullets, numbered list, paragraph, tags or dated entries.')}
        ${tip('Move your sections among the others, or hide them, in <b>Templates → Customize</b>.')}` },
      { id: 'photo', icon: 'photo', title: 'Profile photo', html: `
        ${shot('en-photo', 'Drag a photo onto the circle or tap it, then adjust zoom and position.')}
        ${ul(['A formal photo on a light background works best.', 'Change the photo shape (circle, rounded, square, none) in <b>Templates → Customize</b>.', 'Your photo stays on your device and is never uploaded.'])}` },
      { id: 'templates', icon: 'templates', title: 'Templates and customizing', html: `
        ${shot('en-gallery', 'The template gallery: filter by layout or color; previews use your own details.')}
        ${ul(['One template with your photo in a side column, in 10 UJ identity colours.', '<b>Customize</b>: content density, photo shape, section order and visibility.', 'Choose “Compact” to fit your CV on fewer pages.'])}` },
      { id: 'download', icon: 'download', title: 'Download, share and print', html: `
        ${shot('en-download', 'Choose the format: PDF, PNG or both.')}
        ${ul(['On a phone, a sheet appears after downloading with <b>Share</b> (WhatsApp, Mail, Files) and <b>Save</b>.', 'iPhone: choose “Save to Files” from Share to find it in the Files app.',
          'Print with <b>Print</b> in the top bar, or from More on a phone.', 'The desktop app makes PDFs with real, selectable text.'])}` },
      { id: 'save', icon: 'save', title: 'Saving and moving devices', html: `
        ${ul(['Your work saves automatically on this device and browser.', '<b>A CV you download (PDF or PNG) carries its details</b>: press <b>Upload</b> (on a phone: <b>More → Upload saved CV</b>), pick the file, and every field fills in, ready to edit and add to.', '<b>Save</b> downloads a <b>.json</b> file with everything, including hidden sections and the photo before cropping. The PDF carries only what the CV shows.',
          'Use the <b>Download</b> button: a PDF made with <b>Print</b> has no details in it, nor do files downloaded before this version or edited in another program.', 'A PNG sent as a photo on WhatsApp is compressed and loses its details; send it as a document, or use PDF.',
          'Clearing browser data clears saved work, so keep a .json copy.'])}` },
      { id: 'desktop', icon: 'desktop', title: 'Download for computers', html: `
        <p>${act('getapp', 'Open “Get the app”', true)}</p>
        ${ul(['<b>Windows</b>: extract the ZIP, then run “Setup”. If “Windows protected your PC” appears, click More info, then Run anyway.',
          '<b>Mac</b>: drag the app into Applications, then run the two Terminal lines from the README once.', '<b>Linux</b>: run <code>./uj-faculty-cv</code> or <code>sh install.sh</code>.',
          'Web version: double-click <b>UJ-Faculty-CV.html</b>.'])}` },
      { id: 'keys', icon: 'keys', title: 'Keyboard shortcuts', html: `
        ${ul(['<kbd>Ctrl</kbd> + <kbd>Z</kbd> undo', '<kbd>Ctrl</kbd> + <kbd>Y</kbd> redo', '<kbd>Ctrl</kbd> + <kbd>S</kbd> save file', '<kbd>Ctrl</kbd> + <kbd>P</kbd> print', '<kbd>Esc</kbd> closes the template gallery'])}
        ${tip('On a Mac use <kbd>⌘</kbd> instead of <kbd>Ctrl</kbd>.')}` },
      { id: 'faq', icon: 'faq', title: 'Questions and fixes', html: `
        <dl class="faq">
        <dt>I opened the file and got a blank page</dt><dd>You probably opened a file from inside a ZIP without extracting it. Use <b>UJ-Faculty-CV.html</b> (works either way) or extract the ZIP first.</dd>
        <dt>“Add to Home Screen” is missing</dt><dd>The link has to be open in Safari itself, not inside WhatsApp or as a file. Use the “Open in Safari” button.</dd>
        <dt>Where does the PDF go on iPhone?</dt><dd>Tap Share after downloading, then “Save to Files”, or send it straight to WhatsApp.</dd>
        <dt>My details are gone</dt><dd>Details are kept per browser and device. Upload your downloaded CV (PDF) or .json copy with “Upload”.</dd>
        <dt>I type and nothing appears</dt><dd>Your keyboard is set to Arabic. The CV is in English only, so switch to English (<kbd>Alt</kbd> + <kbd>Shift</kbd> on Windows, the 🌐 key on a phone).</dd>
        <dt>I entered my details in Arabic before. Where are they?</dt><dd>Your Arabic text is shown under each empty field so you can enter it in English. It never appears in the CV.</dd>
        </dl>` },
    ],
  };

  window.HELPKIT = {
    topics(lang, ctx) { return TOPICS[lang](ctx || {}).map((tp) => Object.assign(tp, { iconSvg: icon(tp.icon) })); },
    installSteps(kind, lang) {
      if (kind === 'ipad') return stepsF(lang, lang === 'ar'
        ? [[ART.padShare, 'اضغط زر <b>المشاركة</b> أعلى Safari.'], [ART.padSheet, 'اختر <b>إضافة إلى الشاشة الرئيسية</b>.'], [ART.padAdd, 'اضغط <b>إضافة</b>.']]
        : [[ART.padShare, 'Tap <b>Share</b> at the top of Safari.'], [ART.padSheet, 'Choose <b>Add to Home Screen</b>.'], [ART.padAdd, 'Tap <b>Add</b>.']]);
      if (kind === 'ios') return stepsF(lang, lang === 'ar'
        ? [[ART.iosShare, 'اضغط زر <b>المشاركة</b> أسفل Safari.'], [ART.iosSheet, 'اختر <b>إضافة إلى الشاشة الرئيسية</b>.'], [ART.iosAdd, 'اضغط <b>إضافة</b>.']]
        : [[ART.iosShare, 'Tap <b>Share</b> at the bottom of Safari.'], [ART.iosSheet, 'Choose <b>Add to Home Screen</b>.'], [ART.iosAdd, 'Tap <b>Add</b>.']]);
      if (kind === 'android') return stepsF(lang, lang === 'ar'
        ? [[ART.andMenu, 'اضغط القائمة <b>⋮</b> في Chrome.'], [ART.andList, 'اختر <b>تثبيت التطبيق</b>.'], [ART.andDialog, 'اضغط <b>تثبيت</b>.']]
        : [[ART.andMenu, 'Tap the <b>⋮</b> menu in Chrome.'], [ART.andList, 'Choose <b>Install app</b>.'], [ART.andDialog, 'Tap <b>Install</b>.']]);
      return '';
    },
  };
})();
