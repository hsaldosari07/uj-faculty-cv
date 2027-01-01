// End-to-end tests for the UJ Faculty CV app, driven through Chrome/Edge DevTools.
// Usage: node scripts/test-app.js <url> [desktop|iphone|whatsapp|android|ipad|ipadland] [port]
// The browser must be running with --remote-debugging-port (default 9444).
const url = process.argv[2] || 'http://localhost:5178/';
const profile = process.argv[3] || 'desktop';
const port = process.argv[4] || 9444;

const PROFILES = {
  desktop: { w: 1366, h: 820, mobile: false, ua: null },
  iphone: { w: 390, h: 844, mobile: true, ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' },
  whatsapp: { w: 390, h: 844, mobile: true, ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 WhatsApp/2.24.1' },
  android: { w: 412, h: 915, mobile: true, ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36' },
  // iPads introduce themselves as a Mac; only the touch screen gives them away
  ipad: { w: 820, h: 1180, mobile: true, platform: 'MacIntel', ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15' },
  ipadland: { w: 1180, h: 820, mobile: true, platform: 'MacIntel', ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15' },
};
const P = PROFILES[profile];

// Runs in the page before the app: captures downloads, stubs print/confirm.
const PRELUDE = `
  window.__dl = []; window.__blobs = {}; window.__printed = 0;
  const oc = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (b) => { const u = oc(b); window.__blobs[u] = b; return u; };
  const ac = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__dl.push({ name: this.download, blob: window.__blobs[this.href] }); return; } return ac.call(this); };
  window.print = () => { window.__printed++; setTimeout(() => dispatchEvent(new Event('afterprint')), 60); };
  window.confirm = () => true;
  window.open = (u) => { window.__opened = u; return null; };
`;

// The test body, evaluated inside the page. Returns [{name, ok, info}].
const SUITE = String.raw`(async (PROFILE) => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const R = [];
  const check = (name, ok, info = '') => R.push({ name, ok: !!ok, info: String(info).slice(0, 220) });
  const step = async (name, fn) => { window.__prog = { step: name, t: Date.now(), R }; try { await fn(); } catch (e) { check(name + ' (threw)', false, e && (e.stack || e.message || e)); } };
  const input = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
  const change = (el, v) => { el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); };
  const settle = (ms = 450) => sleep(ms);
  const sheet = PROFILE !== 'desktop'; // touch device: exports open the files-ready sheet
  const mobile = matchMedia('(max-width:980px)').matches; // one column with the tab bar (phones, iPad upright)
  const phone = innerWidth <= 620;
  const pvText = () => $('#pages').innerText;
  let slowest = 0; // the preview is drawn a moment after a change: wait for it, and remember the longest wait
  const shownSoon = async (fn, ms = 5000) => { const t0 = performance.now(); while (!fn() && performance.now() - t0 < ms) await sleep(30); slowest = Math.max(slowest, performance.now() - t0); return !!fn(); };
  const until = async (fn, ms = 30000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await sleep(100); } return false; };
  const head = async (b, n) => new Uint8Array(await b.slice(0, n).arrayBuffer());
  const showPreview = async () => { if (mobile) { $('[data-tab=preview]').click(); await settle(); } };
  const showEdit = async () => { if (mobile) { $('[data-tab=edit]').click(); await settle(200); } };
  const goto = async (k) => { await showEdit(); const b = $('[data-goto="' + k + '"]'); b.click(); await settle(200); };
  const exportRun = async (fmt) => {
    const before = window.__dl.length;
    $('#btnDownload').click(); await settle(200);
    $('#dlDialog input[name=fmt][value="' + fmt + '"]').checked = true;
    if (fmt === 'pdf') check('download: selectable-text option only in the desktop app', ($('#vecRow').offsetHeight > 0) === !!window.desktop);
    if (window.desktop) $('#vecPdf').checked = !!window.__vector; // desktop app: image PDF here, vector PDF tested separately
    $('#dlDialog').close('ok');
    await until(() => $('#busy').hidden && (window.__dl.length > before || (sheet && $('#readySheet').open)), 60000);
    await settle(300);
    return window.__dl.slice(before);
  };

  await document.fonts.ready;

  await step('boot', async () => {
    check('boot: 17 sections in the side list', $$('#railList .rail-item').length === 17, $$('#railList .rail-item').length);
    check('boot: form shows a heading', !!$('#form h1'));
    await showPreview();
    check('boot: preview has a page', $$('#pages .cv-page').length >= 1);
    check('boot: empty CV shows a hint', !!$('#pages .cv-empty'));
    check('boot: template 1 is the default', /1/.test($('#tplName').textContent) && $('#pages .cv-page').classList.contains('P-navy'), $('#tplName').textContent);
    await showEdit();
  });

  await step('english only', async () => {
    check('English only: no CV language choice left', !$('#modeSelect') && !$('#msMode') && !$('#dlLangs'));
    check('English only: interface is Arabic', document.documentElement.lang === 'ar' && /[\u0621-\u064A]/.test($('#form h1').textContent));
    let notes = true; for (const b of $$('#railList .rail-item').map((x) => x.dataset.goto).filter((k) => k !== 'getapp')) { await goto(b); const n = $('.en-note'); if (!n || !n.offsetHeight || !n.innerText.includes('بالإنجليزية فقط')) notes = false; }
    check('English only: note shown in every section', notes);
    await goto('personal');
    const n = $('[data-path="personal.name.en"]');
    input(n, 'سارة'); check('English only: Arabic typing is refused', n.value === '', n.value);
    check('English only: message explains why', !!n.closest('.field').querySelector('.en-warn') && n.classList.contains('en-bad'));
    input(n, 'Sara أحمد Test'); check('English only: mixed paste keeps the English', n.value === 'Sara Test', n.value);
    n.value = 'Sara بTest'; n.setSelectionRange(6, 6); n.dispatchEvent(new Event('input', { bubbles: true }));
    check('English only: cursor stays in place', n.value === 'Sara Test' && n.selectionStart === 5, n.value + '@' + n.selectionStart);
    input(n, 'José Müller'); check('English only: accented names allowed', n.value === 'José Müller', n.value);
    check('English only: message clears', !$('.en-warn'));
    const ph = $('[data-path="personal.phone"]'); input(ph, '٠٥٠١٢٣'); check('English only: Arabic digits become Latin', ph.value === '050123', ph.value); input(ph, '');
  });

  await step('name', async () => {
    input($('[data-path="personal.name.en"]'), 'Sara Test'); await settle();
    await showPreview();
    check('name: preview shows the name', await shownSoon(() => pvText().includes('Sara Test')));
    check('CV is English, left to right', $('#pages .cv-page').lang === 'en' && $('#pages .cv-page').dir === 'ltr');
    await showEdit();
  });

  await step('email/orcid', async () => {
    const em = $('[data-path="personal.email"]');
    input(em, 'abc'); check('email: invalid is flagged', $('[data-msg=email]').classList.contains('bad'));
    input(em, 'a@gmail.com'); check('email: non-UJ gets a warning', $('[data-msg=email]').classList.contains('warn'));
    input(em, 'sara@uj.edu.sa'); check('email: UJ address accepted', !$('[data-msg=email]').classList.contains('bad') && !$('[data-msg=email]').classList.contains('warn'));
    const oc = $('[data-path="personal.orcid"]');
    input(oc, '000000021825009x'); check('orcid: auto-formatted', oc.value === '0000-0002-1825-009X', oc.value);
    check('orcid: valid id accepted', !$('[data-msg=orcid]').classList.contains('bad'));
    input($('[data-path="personal.phone"]'), '+966 50 000 0000');
    change($('[data-path="personal.rank"]'), 'associate'); $('[data-path="personal.rank"]').dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
  });

  await step('profiles', async () => {
    await goto('personal');
    const F = (k) => $('[data-path="personal.' + k + '"]'), chip = (k) => $$('#pages .first .chip').filter((c) => c.dataset.ic === k), warn = (k) => $('[data-msg=' + k + ']').classList.contains('warn');
    check('profiles: optional fields are there', ['orcid', 'linkedin', 'scholar', 'scopus'].every((k) => F(k)) && /اختياري/.test($$('.panel-t').map((x) => x.textContent).join()));
    ['linkedin', 'scholar', 'scopus'].forEach((k) => input(F(k), '')); await showPreview(); await settle(400);
    check('profiles: empty ones stay off the CV', !['linkedin', 'scholar', 'scopus'].some((k) => chip(k).length)); await showEdit();
    const cases = [
      ['linkedin', 'https://www.linkedin.com/in/husam-test-1a2b/?locale=ar_AE', 'husam-test-1a2b', 'https://www.linkedin.com/in/husam-test-1a2b'],
      ['linkedin', 'husam-test-1a2b', 'husam-test-1a2b', 'https://www.linkedin.com/in/husam-test-1a2b'],
      ['scholar', 'https://scholar.google.com/citations?hl=ar&user=AbC-1_2AAAAJ&view_op=list_works', 'Scholar AbC-1_2AAAAJ', 'https://scholar.google.com/citations?user=AbC-1_2AAAAJ'],
      ['scopus', 'https://www.scopus.com/authid/detail.uri?authorId=57200000001', 'Scopus 57200000001', 'https://www.scopus.com/authid/detail.uri?authorId=57200000001'],
      ['scopus', '57200000001', 'Scopus 57200000001', 'https://www.scopus.com/authid/detail.uri?authorId=57200000001'],
    ];
    for (const [k, typed, text, href] of cases) {
      input(F(k), typed); const w = warn(k); await showPreview();
      const ok = await shownSoon(() => chip(k).length === 1 && chip(k)[0].textContent === text && chip(k)[0].querySelector('a').href === href && !!chip(k)[0].querySelector('svg'));
      check('profiles: ' + k + ' from ' + (typed.includes('/') ? 'a link' : 'the id'), ok && !w, chip(k).map((c) => c.innerHTML.slice(-160)).join()); await showEdit();
    }
    input(F('scopus'), 'javascript:alert(1)'); await showPreview();
    check('profiles: an unknown value is text only, with a hint', await shownSoon(() => chip('scopus')[0] && chip('scopus')[0].textContent === 'javascript:alert(1)') && !chip('scopus')[0].querySelector('a') && warn('scopus')); await showEdit();
    input(F('orcid'), 'https://orcid.org/0000-0002-1825-0097'); check('profiles: ORCID link accepted', F('orcid').value === '0000-0002-1825-0097', F('orcid').value);
    input(F('scopus'), '57200000001'); await settle();
    await showPreview(); await settle(300);
    check('profiles: they fit in the side column', $$('#pages .first .chip').every((c) => c.getBoundingClientRect().right <= $('#pages .cv-aside').getBoundingClientRect().right + 1)); await showEdit();
    input(F('scopus'), ''); input(F('scholar'), ''); input(F('orcid'), '0000-0002-1825-009X'); await settle();
  });

  await step('contact', async () => {
    const chips = () => $$('#pages .first .chip'), by = (k) => chips().filter((c) => c.dataset.ic === k);
    const setWa = async (on) => { const c = $('[data-path="personal.waDiff"]'); if (c.checked !== on) { c.click(); await settle(150); } };
    const look = async (fn) => { await showPreview(); const ok = await shownSoon(fn); await showEdit(); return ok; };
    check('contact: one number field at first', !$('[data-path="personal.whatsapp"]'));
    check('contact: same number appears once', await look(() => by('phone').length === 1 && !by('whatsapp').length));
    await setWa(true);
    const wa = () => $('[data-path="personal.whatsapp"]');
    check('contact: ticking opens the WhatsApp field and puts the cursor in it', !!wa() && document.activeElement === wa());
    input(wa(), '0500000000'); check('contact: the same number written another way still appears once', await look(() => by('phone').length === 1 && !by('whatsapp').length));
    input(wa(), '+966 55 111 2222'); check('contact: a different WhatsApp number appears with its icon', await look(() => by('whatsapp').length === 1 && by('whatsapp')[0].textContent.includes('55 111 2222')));
    await showPreview();
    const t = chips().map((c) => c.textContent).join(' | ');
    check('contact: icons instead of labels', chips().every((c) => c.querySelector('svg')) && !/e-?mail|phone|whatsapp|orcid|:/i.test(t), t);
    await showEdit();
    input(wa(), 'واتس٠٥٥'); check('contact: Arabic digits become Latin here too', wa().value === '055', wa().value); input(wa(), '+966 55 111 2222');
    await settle();
  });

  await step('get the app', async () => {
    const cut = $$('#railList .lbl').filter((x) => x.scrollWidth > x.clientWidth + 1 || x.scrollHeight > x.clientHeight + 3).map((x) => x.textContent);
    check('side list: no section name is cut', !cut.length, cut.join(', '));
    check('app section: last in the list', $$('#railList .rail-item').pop().dataset.goto === 'getapp');
    await goto('getapp');
    const own = { desktop: 'windows', iphone: 'iphone', whatsapp: 'iphone', android: 'android', ipad: 'ipad', ipadland: 'ipad' }[PROFILE];
    check('app section: opens on this device', $('.ga-panel').dataset.panel === own, $('.ga-panel').dataset.panel);
    check('app section: QR code and link', $('.ga-code svg').getBoundingClientRect().width >= 140 && $('.ga-link').textContent === 'uj-faculty-cv.example');
    const bad = [], links = new Set();
    for (const d of $$('.ga-devs [data-dev]').map((b) => b.dataset.dev)) {
      $('[data-dev=' + d + ']').click(); await settle(60);
      $$('.ga-panel a').forEach((a) => links.add(a.href));
      const phoneLike = ['iphone', 'ipad', 'android'].includes(d);
      if ($('.ga-panel').dataset.panel !== d || $('.ga-panel').innerText.length < 80 || (phoneLike ? $$('.ga-panel .hstep').length !== 3 : !$('.ga-panel a[download], .ga-panel ol')) || /undefined|NaN/.test($('.ga-panel').innerText)) bad.push(d);
      if (document.documentElement.scrollWidth > innerWidth || $('.ga-panel').scrollWidth > $('.ga-panel').clientWidth + 1) bad.push(d + ' too wide');
    }
    check('app section: all seven devices explained', $$('.ga-devs [data-dev]').length === 7 && !bad.length, bad.join(', '));
    check('app section: five download files', links.size === 5 && [...links].every((l) => /^https:\/\/uj-faculty-cv\.example\/downloads\/[\w-]+\.zip$/.test(l)), [...links].join(' '));
    $('#form [data-act=whatsapp]').click(); check('app section: send via WhatsApp', /wa\.me/.test(window.__opened || '') && decodeURIComponent(window.__opened).includes('uj-faculty-cv.example'));
    const wide = [];
    for (const k of $$('#railList .rail-item').map((b) => b.dataset.goto)) { await goto(k); if (document.documentElement.scrollWidth > innerWidth) wide.push(k); }
    check('layout: no section is wider than the screen', !wide.length, wide.join(','));
    if (sheet) { await goto('personal'); check('touch: fields are 16px (no zoom on tap)', parseFloat(getComputedStyle($('[data-path="personal.phone"]')).fontSize) >= 16); }
    await goto('personal');
    const n = $('[data-path="personal.name.en"]'); input(n, 'Last Words'); dispatchEvent(new Event('pagehide'));
    check('saving: closing right after typing keeps the last words', JSON.parse(localStorage.getItem('ujcv.v1')).personal.name.en === 'Last Words'); input(n, 'Sara Test');
    dispatchEvent(new Event('beforeprint')); check('print from the browser menu: CV is there', $$('#printArea .cv-page').length > 0 && document.body.classList.contains('printing'));
    dispatchEvent(new Event('afterprint')); check('print from the browser menu: cleans up', !$('#printArea').innerHTML);
    await settle();
  });

  await step('points', async () => {
    const keep = localStorage.getItem('ujcv.v1');
    const rows = () => $$('#form .item [data-path$=".text.en"]'), vals = () => rows().map((x) => x.value).join('|');
    const paste = async (el, text) => { el.focus(); const d = new DataTransfer(); d.setData('text/plain', text); const ev = new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true }); el.dispatchEvent(ev); await settle(200); return ev.defaultPrevented; };
    const clear = async () => { while ($('#form .item [data-act=remove]')) { $('#form .item [data-act=remove]').click(); await settle(30); } $('#form [data-act=add]').click(); await settle(150); };
    const cases = [
      ['Word bullets', '\u2022\tLeadership\r\n\u2022\tTeam work\r\n\u2022\tTime management\r\n', 'Leadership|Team work|Time management'],
      ['Word symbol bullets', '\uF0B7\tLeadership\r\n\uF0B7\tTeam work', 'Leadership|Team work'],
      ['second-level bullets and dashes', 'o\tLeadership\n- Team work\n\n* Self-motivated', 'Leadership|Team work|Self-motivated'],
      ['numbers', '1. Leadership\n2) Team work\n3.\tC++ 17', 'Leadership|Team work|C++ 17'],
      ['plain lines', 'Leadership\nTeam work', 'Leadership|Team work'],
      ['bullets glued on one line', '\u2022 Leadership \u2022 Team work', 'Leadership|Team work'],
    ];
    for (const key of ['skills', 'interests']) {
      await goto(key);
      for (const [name, text, want] of key === 'skills' ? cases : cases.slice(0, 1)) { await clear(); await paste(rows()[0], text); check(key + ': paste ' + name, vals() === want, vals()); }
      await clear(); check(key + ': pasting one phrase is left to the browser', !(await paste(rows()[0], 'Problem solving - teams')));
      await clear(); input(rows()[0], 'First'); rows()[0].setSelectionRange(5, 5);
      rows()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await settle(150);
      check(key + ': Enter starts a new point', rows().length === 2 && document.activeElement === rows()[1]);
      await paste(rows()[1], 'Second\nThird'); check(key + ': pasting into the second row keeps the first', vals() === 'First|Second|Third', vals());
      if ($('#btnUndo')) { $('#btnUndo').click(); await settle(300); check(key + ': one undo takes the paste back', vals() === 'First|', vals()); $('#btnRedo').click(); await settle(300); }
    }
    await goto('publications'); await clear();
    await paste(rows()[0], '1.\tAlo, S. (2023). A long paper title that\ncontinues here. Journal, 3(4), 1.\n2.\tAlo, S. (2020). Second paper. Journal.');
    check('publications: a wrapped reference stays whole', rows().length === 2 && rows()[0].value.includes('title that continues here'), vals());
    await showPreview();
    const secOf = (n) => { const b = $$('#pages .blk'), i = b.findIndex((x) => x.querySelector('.sec-title') && x.querySelector('.sec-title').textContent === n); let j = i + 1; while (b[j] && !b[j].querySelector('.sec-title')) j++; return i < 0 ? [] : b.slice(i, j); };
    await shownSoon(() => pvText().includes('Second paper'));
    const li = (n) => secOf(n).flatMap((b) => [...b.querySelectorAll('.pts li')]);
    check('publications: bullets, no numbers', li('Publications').length === 2 && !$('#pages .pub-n') && !/^\d/.test(li('Publications')[0].textContent), li('Publications').length);
    const lined = (els) => els.length === 3 && els.every((e, i) => !i || e.getBoundingClientRect().top >= els[i - 1].getBoundingClientRect().bottom - 1);
    check('skills: one under the other on the CV', lined(li('Personal Skills')), li('Personal Skills').length);
    check('interests: one under the other on the CV', lined($$('#pages .a-list li')), $$('#pages .a-list li').length);
    check('points: no tags left in these sections', !$$('#pages .tag').length);
    await showEdit();
    const old = JSON.parse(keep); old.skills = [{ id: 's1', text: { ar: '', en: '\u2022 One \u2022 Two' } }]; old.interests = []; old.publications = [];
    const d = new DataTransfer(); d.items.add(new File([JSON.stringify(old)], 'o.json', { type: 'application/json' })); $('#fileOpen').files = d.files; $('#fileOpen').dispatchEvent(new Event('change', { bubbles: true })); await settle(900);
    await goto('skills'); check('older CV: skills glued with bullets open as separate rows', vals() === 'One|Two', vals());
    for (const k of ['skills', 'interests', 'publications']) { await goto(k); while ($('#form .item [data-act=remove]')) { $('#form .item [data-act=remove]').click(); await settle(30); } }
    await goto('personal');
  });

  await step('new sections', async () => {
    const wipe = async (k) => { await goto(k); while ($('#form .item [data-act=remove]')) { $('#form .item [data-act=remove]').click(); await settle(30); } };
    const addOne = async (k) => { await goto(k); $('#form [data-act=add]').click(); await settle(150); return (f) => $('[data-path="' + k + '.' + ($$('#form .item').length - 1) + '.' + f + '"]'); };
    const pick = async (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); await settle(100); };
    const titles = () => $$('#pages .sec-title').map((x) => x.textContent), subs = () => $$('#pages .sub-title').map((x) => x.textContent);
    const keepOld = localStorage.getItem('ujcv.v1');
    let f = await addOne('supervision'); await pick(f('level'), 'phd'); await pick(f('role'), 'co');
    f = await addOne('service'); await pick(f('type'), 'team'); await addOne('books'); await addOne('awards');
    await showPreview(); await settle(500);
    check('optional sections: empty ones stay off the CV', !titles().some((x) => /Supervision|Service|Books|Honors/.test(x)) && !subs().includes('Working Groups'), titles().join(','));
    await showEdit();
    await goto('supervision'); input($('[data-path="supervision.0.title.en"]'), 'My thesis');
    for (const [i, ty, name] of [[0, 'team', 'Team A'], [1, 'committee', 'Committee B'], [2, 'member', 'Society C'], [3, 'volunteer', 'Volunteer D']]) { if (i) f = await addOne('service'); else await goto('service'); await pick($('[data-path="service.' + i + '.type"]'), ty); input($('[data-path="service.' + i + '.title.en"]'), name); }
    await goto('books'); input($('[data-path="books.0.text.en"]'), 'Book one'); await goto('awards'); input($('[data-path="awards.0.name.en"]'), 'Top 2% Scientists');
    for (const [ty, name] of [['admin', 'Admin E'], ['research', 'Research E'], ['teaching', 'Teaching E']]) { f = await addOne('experience'); await pick(f('type'), ty); input(f('title.en'), name); }
    await showPreview();
    check('new sections: all on the CV once filled', await shownSoon(() => ['Thesis Supervision', 'University and Community Service', 'Books and Authored Works', 'Honors, Awards, and Research Recognition'].every((x) => titles().includes(x))), titles().join(','));
    check('service and experience: each type under its own heading', await shownSoon(() => subs().join('|') === 'Teaching Experience|Research and Analytical Experience|Administrative Experience|Committees|Working Groups|Scientific Memberships|Volunteer Work'), subs().join('|'));
    check('supervision: level and role shown', pvText().includes('Ph.D. thesis') && pvText().includes('Co-supervisor'));
    check('new sections: titles fit on one line', $$('#pages .sec-title span').every((x) => x.getClientRects().length === 1 && x.offsetHeight < 34));
    await showEdit();
    // a CV saved by the previous version
    const old = JSON.parse(keepOld), e = (en) => ({ ar: '', en }); delete old.supervision; delete old.service; delete old.books;
    old.design.order = ['publications', 'qualifications', 'experience', 'awards', 'custom'];
    old.experience = [{ id: 'e1', type: 'supervision', title: e('Old supervision'), period: { mode: 'year', year: '2019' }, details: e('Nine theses') }, { id: 'e2', type: 'teaching', title: e('Old teaching'), period: {}, details: e('') }];
    const d = new DataTransfer(); d.items.add(new File([JSON.stringify(old)], 'o.json', { type: 'application/json' })); $('#fileOpen').files = d.files; $('#fileOpen').dispatchEvent(new Event('change', { bubbles: true })); await settle(900);
    await goto('supervision'); check('older CV: supervision moves to its own section with everything', $$('#form .item').length === 1 && $('[data-path="supervision.0.title.en"]').value === 'Old supervision' && $('[data-path="supervision.0.details.en"]').value === 'Nine theses' && $('[data-path="supervision.0.period.year"]').value === '2019');
    await goto('experience'); check('older CV: other experience stays', $$('#form .item').length === 1 && $('[data-path="experience.0.title.en"]').value === 'Old teaching');
    const o = fullOrder({ design: { order: old.design.order }, custom: [] });
    check('older CV: own order kept, new sections in their usual place', o.indexOf('publications') === 0 && o.indexOf('books') === 1 && o.indexOf('supervision') === o.indexOf('experience') + 1 && o.length === 14, o.join(','));
    for (const k of ['supervision', 'experience', 'service', 'books', 'awards']) await wipe(k);
    const back = new DataTransfer(); back.items.add(new File([keepOld], 'k.json', { type: 'application/json' })); $('#fileOpen').files = back.files; $('#fileOpen').dispatchEvent(new Event('change', { bubbles: true })); await settle(900);
    await goto('personal');
  });

  await step('sections', async () => {
    const keys = $$('#railList .rail-item').map((b) => b.dataset.goto).filter((k) => k !== 'personal' && k !== 'getapp');
    for (const k of keys) {
      await goto(k);
      const n0 = $$('#form .item').length;
      $('#form [data-act=add]').click(); await settle(200);
      const items = $$('#form .item');
      if (items.length !== n0 + 1) { check('section ' + k + ': add entry', false, n0 + '→' + items.length); continue; }
      const last = items[items.length - 1];
      const f = last.querySelector('input[type=text], textarea');
      if (f) input(f, 'Test-' + k);
      if (k === 'custom') input(last.querySelector('textarea'), 'Some content'); // a section needs content to show
      // some sections need a year to show in the CV
      $$('input[type=number]', last).slice(0, 1).forEach((y) => input(y, '2020'));
      await settle();
      const cnt = $('[data-goto="' + k + '"] .cnt');
      check('section ' + k + ': counter in side list', cnt && +cnt.textContent === n0 + 1, cnt && cnt.textContent);
      last.querySelector('[data-act=dup]') && last.querySelector('[data-act=dup]').click(); await settle(150);
      const afterDup = $$('#form .item').length;
      const lastNow = $$('#form .item')[afterDup - 1]; lastNow.querySelector('[data-act=up]').click(); await settle(150);
      $$('#form .item')[afterDup - 1].querySelector('[data-act=remove]').click(); await settle(150);
      check('section ' + k + ': duplicate/move/remove', $$('#form .item').length === n0 + 1 && (k === 'publications' || k === 'books' || k === 'interests' || k === 'skills' || afterDup === n0 + 2), afterDup + ' then ' + $$('#form .item').length);
      await showPreview();
      check('section ' + k + ': entry appears in CV', await shownSoon(() => $$('#pages .cv-page').some((p) => p.textContent.includes('Test-' + k))), k);
      await showEdit();
    }
  });

  await step('period/date fields', async () => {
    for (const k of $$('#railList .rail-item').map((b) => b.dataset.goto)) {
      await goto(k);
      const yr = $('#form .seg [data-val=year]');
      if (yr) {
        yr.click(); await settle(200);
        check('period: "year only" mode works (' + k + ')', $$('#form [data-path$=".year"]').length > 0);
        $('#form .seg [data-val=range]').click(); await settle(200);
        const cur = $('#form input[type=checkbox][data-path$=".current"]');
        if (cur) { cur.checked = true; cur.dispatchEvent(new Event('input', { bubbles: true })); await settle(200);
          check('period: "until now" disables end year', $('#form [data-path$=".to"]').disabled);
          const c2 = $('#form input[type=checkbox][data-path$=".current"]'); c2.checked = false; c2.dispatchEvent(new Event('input', { bubbles: true })); await settle(150); }
        break;
      }
    }
    for (const k of $$('#railList .rail-item').map((b) => b.dataset.goto)) {
      await goto(k);
      const d = $('#form .seg [data-val=ymd]');
      if (d) { d.click(); await settle(200); check('date: day/month/year mode works (' + k + ')', !!$('#form select[data-path$=".d"]') && !!$('#form select[data-path$=".m"]'));
        change($('#form select[data-path$=".m"]'), '3'); $('#form select[data-path$=".m"]').dispatchEvent(new Event('input', { bubbles: true })); await settle(200);
        break; }
    }
  });

  await step('undo/redo', async () => {
    await goto('personal');
    const el = $('[data-path="personal.name.en"]'); const v0 = el.value;
    await settle(600);
    input(el, v0 + ' edited'); await settle(700);
    $('#btnUndo').click(); await settle(300);
    check('undo: restores the previous text', $('[data-path="personal.name.en"]').value === v0, $('[data-path="personal.name.en"]').value);
    $('#btnRedo').click(); await settle(300);
    check('redo: re-applies the change', $('[data-path="personal.name.en"]').value === v0 + ' edited');
    $('#btnUndo').click(); await settle(300);
  });

  await step('ui language', async () => {
    $('[data-ui=en]').click(); await settle();
    check('UI English: left-to-right', document.documentElement.dir === 'ltr' && /Faculty/.test(document.title), document.title);
    check('UI English: no untranslated keys', !/\b[a-z]+_[a-z_]+\b/.test($('#form').innerText.replace(/Test-\w+/g, '')), ($('#form').innerText.match(/\b[a-z]+_[a-z_]+\b/) || [''])[0]);
    $('[data-ui=ar]').click(); await settle();
    check('UI Arabic: right-to-left', document.documentElement.dir === 'rtl');
  });

  await step('theme', async () => {
    const t0 = document.documentElement.dataset.theme;
    $('#btnTheme').click(); await settle(1000);
    check('theme: switches light/dark', document.documentElement.dataset.theme !== t0, t0 + '→' + document.documentElement.dataset.theme);
    $('#btnTheme').click(); await settle(1000);
  });

  await step('gallery', async () => {
    (mobile ? $('[data-tab=templates]') : $('#btnTemplates')).click(); await settle(1200);
    check('gallery: 10 templates', $$('#galleryGrid .tcard').length === 10, $$('#galleryGrid .tcard').length);
    check('gallery: design filter hidden (one layout)', $('#layoutChips').hidden);
    check('gallery: 10 colour swatches', $$('#paletteSwatches [data-fp]:not([data-fp=""])').length === 10);
    const sw = $$('#paletteSwatches [data-fp]:not([data-fp=""])');
    let filt = true; for (const s of sw) { s.click(); await settle(80); if ($$('#galleryGrid .tcard').length !== 1) filt = false; }
    check('gallery: colour filter shows one each', filt);
    $('#paletteSwatches [data-fp=""]').click(); await settle(800);
    await until(() => $$('#galleryGrid .h-photo img').length >= 2, 8000);
    check('gallery: previews show a photo', $$('#galleryGrid .h-photo img').length >= 2, $$('#galleryGrid .h-photo img').length);
    const cards = $$('#galleryGrid .tcard'); let okAll = true, bad = '';
    for (const c of cards) { c.click(); await settle(250); const n = c.querySelector('strong').textContent.replace(/\D/g, ''); if (!$('#tplName').textContent.includes(n)) { okAll = false; bad = n; } }
    check('gallery: every template can be chosen', okAll, bad);
    cards[6].click(); await settle(300); // navy & gold
    check('gallery: chosen template is marked in use', cards[6].classList.contains('on') && $$('#galleryGrid .badge').length === 1);
    if (mobile) { $('#custToggle').click(); await settle(300); check('gallery (phone): customize panel opens', $('#gallery').classList.contains('cust-open')); }
    // customize
    $('#customize [data-design=density][data-val=compact]').click(); await settle(300);
    $('#customize [data-design=photoShape][data-val=square]').click(); await settle(300);
    const intRow = $('#customize [data-ok=interests] [data-ord=vis]'); intRow.click(); await settle(300);
    $('#customize [data-ok=publications] [data-ord=up]').click(); await settle(300);
    if (mobile) { document.querySelector('#galleryGrid').click(); await settle(200); check('gallery (phone): tapping outside closes customize', !$('#gallery').classList.contains('cust-open')); }
    $('#galleryClose').click(); await settle(300);
    check('gallery: closes', $('#gallery').hidden);
    await showPreview();
    const pg = $('#pages .cv-page');
    check('design: compact density applied', pg.classList.contains('d-compact'));
    check('design: template colour applied', pg.classList.contains('P-gold'));
    check('design: hidden section left out', await shownSoon(() => !pvText().includes('Test-interests')));
    await showEdit();
    (mobile ? $('[data-tab=templates]') : $('#btnTemplates')).click(); await settle(600);
    $('#customize [data-ok=interests] [data-ord=vis]').click(); $('#customize [data-design=density][data-val=normal]').click(); $('#customize [data-design=photoShape][data-val=auto]').click(); await settle(300);
    $('#galleryClose').click(); await settle(300);
  });

  await step('photo', async () => {
    await goto('personal');
    const c = document.createElement('canvas'); c.width = 900; c.height = 600; const x = c.getContext('2d');
    x.fillStyle = '#4a7'; x.fillRect(0, 0, 900, 600); x.fillStyle = '#fff'; x.beginPath(); x.arc(450, 260, 140, 0, 7); x.fill();
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9));
    const dt = new DataTransfer(); dt.items.add(new File([blob], 'me.jpg', { type: 'image/jpeg' }));
    const fi = $('#photoInput'); fi.files = dt.files; fi.dispatchEvent(new Event('change', { bubbles: true }));
    await until(() => $('#photoDrop img'), 5000); await settle();
    check('photo: upload shows in the form', !!$('#photoDrop img'));
    const z = $('[data-crop=z]'); if (z) { z.value = 1.6; z.dispatchEvent(new Event('input', { bubbles: true })); await settle(); }
    check('photo: crop sliders available', !!z);
    await showPreview();
    check('photo: shows in the CV', await shownSoon(() => !!$('#pages .h-photo img')));
    await showEdit();
  });

  await step('long CV pagination', async () => {
    await goto('publications');
    for (let i = 0; i < 22; i++) { $('#form [data-act=add]').click(); }
    await settle(300);
    const tas = $$('#form textarea[lang=en]');
    tas.forEach((t, i) => input(t, 'Paper no ' + (i + 1) + ' on a fairly long topic in computer science, artificial intelligence and its uses in higher education, published in a peer-reviewed international journal.'));
    await goto('interests');
    for (let i = 0; i < 18; i++) $('#form [data-act=add]').click();
    await settle(300);
    $$('#form input[type=text][lang=en]').forEach((t, i) => input(t, 'A long research interest no ' + (i + 1)));
    await settle(600); await showPreview(); await settle(400);
    const pages = $$('#pages .cv-page');
    check('long CV: splits into pages, every entry shown', pages.length >= 2 && [1, 11, 22].every((n) => pvText().includes('Paper no ' + n + ' ')), pages.length + ' pages');
    const over = pages.map((p, i) => { const b = p.querySelector('.cv-body'), a = p.querySelector('.cv-aside');
      return [i + 1, b.scrollHeight - b.clientHeight, a ? a.scrollHeight - a.clientHeight : 0]; }).filter(([, b, a]) => b > 2 || a > 2);
    check('long CV: nothing spills past a page edge', !over.length, JSON.stringify(over));
    await showEdit();
  });

  await step('very long single entry', async () => {
    await goto('publications');
    const t = $$('#form textarea[lang=en]')[0];
    input(t, ('A very long paragraph repeated to overflow the page on purpose. ').repeat(260)); await settle(600);
    await showPreview(); await settle(400);
    const over = $$('#pages .cv-page').map((p) => { const b = p.querySelector('.cv-body'); return b.scrollHeight - b.clientHeight; }).filter((d) => d > 2);
    check('huge entry: still fits on pages', !over.length, JSON.stringify(over));
    const words = (pvText().match(/overflow/g) || []).length;
    check('huge entry: continues on the next page, no words lost', words === 260, words);
    await showEdit();
    input($$('#form textarea[lang=en]')[0], 'Short paper'); await settle(400);
    await goto('interests');
    for (let i = 0; i < 25; i++) $('#form [data-act=add]').click();
    await settle(300);
    $$('#form input[type=text][lang=en]').forEach((t, i) => input(t, 'A very long research interest that describes a narrow field no ' + (i + 1)));
    await settle(600); await showPreview(); await settle(400);
    await shownSoon(() => pvText().includes('no 43'));
    const a = $('#pages .cv-page .cv-aside');
    check('many interests: side column does not spill', a.scrollHeight - a.clientHeight <= 2 && pvText().includes('no 43'), (a.scrollHeight - a.clientHeight) + 'px');
    await showEdit();
    await goto('interests');
    for (let i = 0; i < 25; i++) { const it = $$('#form .item'); it[it.length - 1].querySelector('[data-act=remove]').click(); }
    await settle(400);
  });

  await step('unsafe text', async () => {
    await goto('personal');
    input($('[data-path="personal.nationality.en"]'), '<img src=x onerror="window.__xss=1"><b>x</b>'); await settle(600);
    await showPreview(); const asText = await shownSoon(() => pvText().includes('<img src=x')); await settle(300);
    check('safety: HTML typed in a field is shown as text', !window.__xss && !$('#pages img[src="x"]') && asText, 'ran ' + !!window.__xss + ', as text ' + asText);
    await showEdit();
    input($('[data-path="personal.nationality.en"]'), 'Saudi'); await settle(300);
  });

  const stored = async () => { await settle(500); const s = JSON.parse(localStorage.getItem('ujcv.v1')); ['uiLang', 'theme', 'previewLang', 'zoom', 'activeSec', 'app', 'appVersion', 'savedAt'].forEach((k) => delete s[k]); delete s.personal.photoSrc; delete s.personal.crop; return s; };
  const canon = (o) => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((x) => [x, v[x]])) : v));
  const upload = async (blob, name) => { const d = new DataTransfer(); d.items.add(new File([blob], name)); const fo = $('#fileOpen'); fo.files = d.files; fo.dispatchEvent(new Event('change', { bubbles: true })); await settle(900); };
  const reset = async () => { $('#moreMenu [data-menu=reset]').click(); await settle(400); };

  await step('other sections', async () => {
    await goto('custom');
    const cusOf = () => $$('#form .item')[0];
    input(cusOf().querySelector('input[type=text]'), 'Languages');
    check('other: five looks to choose from', cusOf().querySelectorAll('.sty').length === 5);
    const body = 'Arabic native line\nEnglish fluent line\nFrench, basic';
    input(cusOf().querySelector('textarea'), body);
    const secOf = () => $$('#pages .blk').filter((b) => b.querySelector('.sec-title') && b.querySelector('.sec-title').textContent === 'Languages')[0];
    for (const [style, sel, n] of [['bullets', '.e-bullets li', 1], ['numbered', '.pub-n', 1], ['text', '.c-text', 1], ['tags', '.tag', 4]]) {
      cusOf().querySelector('.sty[data-val=' + style + ']').click(); await showPreview();
      const seen = await shownSoon(() => secOf() && secOf().querySelectorAll(sel).length === n && pvText().includes('Arabic native line'));
      check('other: shown as ' + style, seen, secOf() && secOf().innerHTML.slice(0, 160));
      await showEdit();
    }
    cusOf().querySelector('.sty[data-val=entries]').click(); await settle(200);
    const path = 'custom.0.entries.';
    input($('[data-path="' + path + '0.title.en"]'), 'First role'); input($('[data-path="' + path + '0.org.en"]'), 'Some club'); input($('[data-path="' + path + '0.period.from"]'), '2020'); input($('[data-path="' + path + '0.period.to"]'), '2023');
    $('[data-act=sub-add]').click(); await settle(150); input($('[data-path="' + path + '1.title.en"]'), 'Second role');
    $$('[data-act=sub-up]')[1].click(); await settle(150);
    check('other: entries can be added and moved', $('[data-path="' + path + '0.title.en"]').value === 'Second role');
    $('[data-act=sub-add]').click(); await settle(150); $$('[data-act=sub-del]')[2].click(); await settle(200);
    await showPreview(); await settle(250);
    check('other: dated entries on the CV', await shownSoon(() => secOf() && pvText().includes('First role') && pvText().includes('Some club') && pvText().includes('2020 – 2023') && pvText().includes('Second role')));
    await showEdit();
    input($('[data-path="' + path + '1.title.en"]'), 'سارة'); check('other: Arabic refused here too', $('[data-path="' + path + '1.title.en"]').value === '');
    input($('[data-path="' + path + '1.title.en"]'), 'First role');
    $('#form [data-act=add]').click(); await settle(200);
    const two = $$('#form .item')[1]; input(two.querySelector('input[type=text]'), 'Hobbies'); input(two.querySelector('textarea'), 'Reading'); await settle(200);
    (mobile ? $('[data-tab=templates]') : $('#btnTemplates')).click(); await settle(500);
    const row = () => $$('#customize [data-ok]').filter((r) => r.textContent.includes('Hobbies'))[0];
    const pos = () => $$('#customize [data-ok]').indexOf(row());
    const p0 = pos(); row().querySelector('[data-ord=up]').click(); await settle(150);
    check('other: each has its own place in the order', p0 > 0 && pos() === p0 - 1, p0 + ' to ' + pos());
    row().querySelector('[data-ord=vis]').click(); await settle(200); $('#galleryClose').click(); await settle(200);
    await showPreview(); check('other: can be hidden', await shownSoon(() => !pvText().includes('Hobbies') && pvText().includes('Languages'))); await showEdit();
    await goto('skills'); await showPreview();
    check('skills: shown as points under their own title', $$('#pages .blk').some((b) => b.querySelector('.sec-title') && b.querySelector('.sec-title').textContent === 'Personal Skills' && b.querySelector('.pts li')));
    await showEdit();
  });

  await step('upload a downloaded CV', async () => {
    const before = await stored();
    const n0 = window.__dl.length;
    let got = await exportRun('both');
    if (sheet) { $$('#readyList [data-rsave]').forEach((b) => b.click()); await settle(200); got = window.__dl.slice(n0); $('#readySheet').close(); }
    const files = { pdf: got.find((f) => /\.pdf$/.test(f.name)), png: got.find((f) => /\.png$/.test(f.name)) };
    // hidden sections are left out of files that get sent around
    const expect = JSON.parse(JSON.stringify(before)); const hid = new Set(expect.design.hidden);
    expect.custom = expect.custom.filter((c) => !hid.has('c_' + c.id)); Object.keys(expect).forEach((k) => { if (hid.has(k)) expect[k] = []; });
    expect.design.hidden = []; expect.design.order = expect.design.order.filter((k) => !hid.has(k));
    for (const kind of ['pdf', 'png']) {
      await reset(); await goto('personal');
      check('upload ' + kind + ': starts empty', $('[data-path="personal.name.en"]').value === '' && !!$('.up-card'));
      await upload(files[kind].blob, 'my cv.' + kind);
      const after = await stored(); after.design.order = after.design.order.filter((k) => !hid.has(k));
      const a = canon(after), b = canon(expect); let i = 0; while (i < a.length && a[i] === b[i]) i++;
      check('upload ' + kind + ': every detail comes back', a === b, 'got ' + a.slice(Math.max(0, i - 40), i + 50) + ' / want ' + b.slice(Math.max(0, i - 40), i + 50));
      check('upload ' + kind + ': fields are filled and photo is there', $('[data-path="personal.name.en"]').value === 'Sara Test' && !!$('#photoDrop img') && !!$('[data-crop=z]'));
      const raw = new TextDecoder('latin1').decode(new Uint8Array(await files[kind].blob.arrayBuffer()));
      check('upload ' + kind + ': hidden section is not inside the file', !raw.includes('Hobbies') && raw.includes('Languages'));
    }
    const nPub = $('[data-goto=publications] .cnt').textContent; await goto('publications');
    $('#form [data-act=add]').click(); await settle(200); input($$('#form textarea').pop(), 'Added after the upload'); await settle(400);
    await showPreview(); await settle(300);
    const shown = await shownSoon(() => pvText().includes('Added after the upload'));
    check('preview: follows a change within 1.5 s', slowest < 1500, Math.round(slowest) + ' ms');
    check('upload: can add to it afterwards', shown && +$('[data-goto=publications] .cnt').textContent === +nPub + 1); await showEdit();
    const again = exportRun('pdf'); let re = await again;
    if (sheet) { const n1 = window.__dl.length; $('#readyList [data-rsave]').click(); await settle(200); re = window.__dl.slice(n1); $('#readySheet').close(); }
    await reset(); await upload(re[0].blob, 'cv2.pdf'); await goto('publications');
    check('upload: download, edit, download, upload again', $$('#form textarea').some((x) => x.value === 'Added after the upload'));
    $$('#form .item').pop().querySelector('[data-act=remove]').click(); await settle(300);
    await goto('personal');
    await upload(new Blob(['%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<</Size 1>>\nstartxref\n9\n%%EOF']), 'other.pdf');
    check('upload: a PDF from elsewhere explains itself and keeps data', $('#toast').classList.contains('on') && $('#toast').textContent.length > 40 && $('[data-path="personal.name.en"]').value === 'Sara Test', $('#toast').textContent);
    const evil = await stored(); const good = JSON.stringify(evil);
    evil.personal.photo = 'x" onerror="window.__xss=1'; evil.design.photoShape = '"><img src=x onerror="window.__xss=1">'; evil.design.density = evil.design.photoShape; evil.custom = [{ id: '"><b>', title: { en: '<img src=x onerror="window.__xss=1">' }, style: 'nope', text: { en: 'hi' } }, null]; evil.personal.crop = { z: '"><i>' };
    await upload(new Blob([JSON.stringify(evil)]), 'evil.json'); await goto('custom'); await showPreview(); await settle(400);
    check('upload: a tampered file cannot run code', !window.__xss && !$('#pages img[src="x"]') && !$('#form img[src="x"]') && pvText().includes('<img src=x')); await showEdit();
    await upload(new Blob([good]), 'good.json'); await goto('personal');
    check('upload: .json still works', $('[data-path="personal.name.en"]').value === 'Sara Test');
  });

  await step('no Arabic in the CV', async () => {
    await showPreview(); await settle(300);
    const ar = ($('#pages').textContent.match(/[\u0600-\u06FF]+/g) || []);
    check('CV: not one Arabic letter on any page', !ar.length, ar.slice(0, 5).join(' '));
    await showEdit();
  });

  await step('export', async () => {
    if (!window.desktop && location.protocol !== 'file:') { // (the single web file has them built in) a library lost to a weak connection is fetched again
      delete window.jspdf; window.jspdf = undefined; const n = window.__dl.length; const got = await exportRun('pdf');
      check('export: recovers when a library did not load', sheet ? $('#readySheet').open : got.length === 1, $('#toast').textContent); if (sheet) $('#readySheet').close();
    }
    let files = await exportRun('pdf');
    if (!sheet) {
      check('export PDF: one English file', files.length === 1 && files[0].name === 'CV_Sara_Test.pdf', files.map((f) => f.name).join(','));
      const okPdf = await Promise.all(files.map(async (f) => new TextDecoder().decode(await head(f.blob, 5)) === '%PDF-' && f.blob.size > 30000));
      const pdfText = await files[0].blob.text(); check('export PDF: profile links can be clicked', pdfText.includes('/URI (https://www.linkedin.com/in/') && pdfText.includes('/URI (https://orcid.org/'));
      check('export PDF: valid files', okPdf.every(Boolean), files.map((f) => f.blob.size).join(','));
      files = await exportRun('png');
      const h = files[0] && await head(files[0].blob, 4);
      check('export PNG: valid image', files.length === 1 && h[0] === 0x89 && h[1] === 0x50 && files[0].blob.size > 50000, files[0] && files[0].blob.size);
      files = await exportRun('both');
      check('export both: PDF + PNG', files.length === 2, files.map((f) => f.name).join(','));
    } else {
      check('export (phone): files-ready sheet opens', $('#readySheet').open && $$('#readyList .ready-row').length === 1, $$('#readyList > *').length);
      $('#readySheet').close();
    }
  });

  await step('save/open', async () => {
    if (mobile) return;
    const before = window.__dl.length;
    $('#btnSave').click(); await settle(300);
    const f = window.__dl[before];
    check('save: downloads a .json file', f && /\.json$/.test(f.name), f && f.name);
    const txt = await f.blob.text(); const obj = JSON.parse(txt);
    check('save: file holds the CV', obj.personal.name.en === 'Sara Test' && obj.publications.length > 10);
    $('#btnMore').click(); await settle(100); $('#moreMenu [data-menu=reset]').click(); await settle(500);
    await goto('personal');
    check('clear: all data cleared', $('[data-path="personal.name.en"]').value === '' && !$('[data-goto=publications] .cnt'));
    const dt = new DataTransfer(); dt.items.add(new File([txt], 'cv.json', { type: 'application/json' }));
    const fo = $('#fileOpen'); fo.files = dt.files; fo.dispatchEvent(new Event('change', { bubbles: true }));
    await settle(800); await goto('personal');
    check('open: saved file restores the CV', $('[data-path="personal.name.en"]').value === 'Sara Test' && !!$('[data-goto=publications] .cnt'));
    // a file saved by the earlier bilingual version
    const old = JSON.parse(txt); old.mode = 'both'; old.previewLang = 'ar';
    old.personal.name = { ar: 'سارة القديمة', en: '' }; old.personal.college = { ar: '', en: 'كلية الحاسب' }; old.publications = [{ id: 'p1', text: { ar: 'بحث عربي', en: '' } }, { id: 'p2', text: { ar: 'نص', en: 'English paper' } }];
    const od = new DataTransfer(); od.items.add(new File([JSON.stringify(old)], 'old.json', { type: 'application/json' }));
    fo.files = od.files; fo.dispatchEvent(new Event('change', { bubbles: true })); await settle(900); await goto('personal');
    check('old file: Arabic text offered as a reference', $$('.old-ar').length === 2 && $('.old-ar').textContent.includes('سارة القديمة'), $$('.old-ar').length);
    await shownSoon(() => pvText().includes('English paper'));
    check('old file: no Arabic reaches the CV', pvText().includes('English paper') && !/[\u0600-\u06FF]/.test($('#pages').textContent));
    const again = new DataTransfer(); again.items.add(new File([txt], 'cv.json', { type: 'application/json' }));
    fo.files = again.files; fo.dispatchEvent(new Event('change', { bubbles: true })); await settle(800); await goto('personal');
    const bad = new DataTransfer(); bad.items.add(new File(['not json'], 'x.json'));
    fo.files = bad.files; fo.dispatchEvent(new Event('change', { bubbles: true })); await settle(500);
    check('open: a broken file shows an error, keeps data', $('#toast').classList.contains('on') && $('[data-path="personal.name.en"]').value === 'Sara Test');
    const b2 = window.__dl.length;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true })); await settle(300);
    check('keyboard: Ctrl+S saves', window.__dl.length === b2 + 1);
  });

  await step('print', async () => {
    if (mobile) return;
    $('#btnPrint').click(); await settle(400);
    check('print: opens print with the CV', window.__printed === 1);
    await settle(300);
    check('print: cleans up afterwards', $('#printArea').innerHTML === '' && !document.body.classList.contains('printing'));
  });

  await step('zoom', async () => {
    if (mobile) return;
    const z0 = $('#zoomLabel').textContent;
    $('[data-zoom="1"]').click(); await settle(200);
    check('zoom: in', $('#zoomLabel').textContent !== z0, z0 + '→' + $('#zoomLabel').textContent);
    $('[data-zoom="0"]').click(); await settle(200);
    check('zoom: reset to fit', $('#zoomLabel').textContent === z0);
  });

  await step('help', async () => {
    $('#btnHelp').click(); await settle(400);
    const topics = $$('#helpNav [data-help]').map((b) => b.dataset.help);
    check('help: 13 topics', topics.length === 13, topics.length);
    let bad = [];
    for (const tp of topics) {
      if (phone && $('#helpBack') && !$('#helpBack').hidden) { $('#helpBack').click(); await settle(100); }
      $('#helpNav [data-help="' + tp + '"]').click(); await settle(150);
      const imgs = $$('#helpBody img'); await Promise.all(imgs.map((i) => i.decode().catch(() => 0)));
      if (!$('#helpBody h3') || $('#helpBody').innerText.length < 60 || imgs.some((i) => !i.naturalWidth)) bad.push(tp);
    }
    check('help: every topic has text and pictures load', !bad.length, bad.join(','));
    if (phone) { check('help (phone): back button shown in a topic', !$('#helpBack').hidden); $('#helpBack').click(); await settle(100); check('help (phone): back returns to the list', !$('#helpDialog .help').classList.contains('topic-open')); }
    $('#helpDialog').close();
  });

  await step('about', async () => {
    if (mobile) { $('[data-tab=more]').click(); await settle(300); $('#msGrid [data-ms=about]').click(); }
    else $('[data-menu-about]').click();
    await settle(300);
    check('about: opens with LinkedIn link', $('#aboutDialog').open && $$('#aboutDialog a').some((a) => a.href.includes('linkedin.com/in/husam-al-dosari')));
    $('#aboutDialog').close();
  });

  if (mobile) await step('phone', async () => {
    check('phone: bottom tab bar visible', getComputedStyle($('#tabbar')).display !== 'none');
    $('[data-tab=preview]').click(); await settle(400);
    const w = $('#pages .cv-page').getBoundingClientRect().width;
    check('phone: CV page fits the screen width', w <= innerWidth && w > innerWidth * 0.8, Math.round(w) + '/' + innerWidth);
    $('[data-tab=edit]').click(); await settle(200);
    const fs = parseFloat(getComputedStyle($('[data-path="personal.phone"]') || $('#form input')).fontSize);
    check('phone: inputs are 16px (no zoom on tap)', fs >= 16, fs);
    $('[data-tab=more]').click(); await settle(300);
    check('phone: More sheet opens', $('#moreSheet').open && $$('#msGrid [data-ms]').length >= 9);
    $('#moreSheet').close();
    const bar = $('#installBar');
    window.__bar = { shown: !bar.hidden, title: $('#installTitle').textContent, go: $('#installGo').textContent };
    check('phone: install bar shown', !bar.hidden, window.__bar.title);
  });

  // Filled sections, because an empty one always fits. Measured against the real screen: innerWidth grows with a page that is too wide.
  await step('filled sections fit', async () => {
    const ask = window.confirm; window.confirm = () => true; $('[data-menu=sample]').click(); window.confirm = ask; await settle(300);
    const was = document.documentElement.lang, long = 'International Collaborative Programme for Curriculum Development and Academic Accreditation';
    for (const lang of ['ar', 'en']) {
      $('[data-ui=' + lang + ']').click(); await settle(200); const wide = []; let filled = 0;
      for (const k of $$('#railList .rail-item').map((b) => b.dataset.goto)) {
        await goto(k); const f = $('#form .item input[lang=en], #form .item textarea[lang=en]'); if (f) { input(f, long); filled++; await settle(60); }
        const p = $('.form-pane').getBoundingClientRect(), L = Math.max(0, p.left) - 1, W = Math.min(document.documentElement.clientWidth, p.right) + 1;
        const out = $$('#form *').find((e) => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 && (b.right > W || b.left < L); });
        if (out) wide.push(k + ' (' + out.tagName.toLowerCase() + ' ' + String(out.className.baseVal ?? out.className) + ')');
      }
      check('layout: filled sections fit the screen (' + lang + ')', filled >= 12 && !wide.length, filled + ' filled; ' + wide.join(', '));
    }
    $('[data-ui=' + was + ']').click(); await goto('personal'); input($('[data-path="personal.name.en"]'), 'Sara Test'); await settle(600);   // the reload check looks for this name
  });

  return R;
})`;

(async () => {
  // ATTACH=1: drive an app window that is already open (the desktop app), instead of opening a tab
  const attach = !!process.env.ATTACH;
  const wsUrl = attach
    ? (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page').webSocketDebuggerUrl
    : (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl;
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pending = {}; const errors = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.method === 'Runtime.exceptionThrown') errors.push('exception: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).slice(0, 300));
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push('console.error: ' + d.params.args.map((a) => a.value || a.description || '').join(' ').slice(0, 300));
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push('log: ' + d.params.entry.text.slice(0, 200) + ' ' + (d.params.entry.url || ''));
    if (pending[d.id]) { pending[d.id](d); delete pending[d.id]; }
  };
  const call = (method, params = {}, sessionId) => new Promise((r, rej) => { const my = ++id; pending[my] = r; ws.send(JSON.stringify({ id: my, method, params, sessionId })); setTimeout(() => { if (pending[my]) { delete pending[my]; rej(new Error('no answer to ' + method + ' within 4 min')); } }, 240000); });
  let targetId, S;
  if (!attach) {
    ({ result: { targetId } } = await call('Target.createTarget', { url: 'about:blank' }));
    ({ result: { sessionId: S } } = await call('Target.attachToTarget', { targetId, flatten: true }));
  }
  await call('Runtime.enable', {}, S); await call('Page.enable', {}, S); await call('Log.enable', {}, S);
  await call('Network.enable', {}, S); await call('Network.setCacheDisabled', { cacheDisabled: true }, S);
  if (P.ua) await call('Emulation.setUserAgentOverride', { userAgent: P.ua, platform: P.platform || (/Android/.test(P.ua) ? 'Android' : 'iPhone') }, S);
  await call('Emulation.setDeviceMetricsOverride', { width: P.w, height: P.h, deviceScaleFactor: P.mobile ? 2 : 1, mobile: P.mobile }, S);
  if (P.mobile) await call('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }, S);
  // keep the page in front: browsers slow down timers in background pages
  await call('Page.bringToFront', {}, S); await call('Emulation.setFocusEmulationEnabled', { enabled: true }, S);
  await call('Page.addScriptToEvaluateOnNewDocument', { source: PRELUDE }, S);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const ev = async (expr) => { const d = await call('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, S); if (d.result.exceptionDetails) throw new Error(d.result.exceptionDetails.exception?.description || d.result.exceptionDetails.text); return d.result.result.value; };

  // fresh start
  await call('Page.navigate', { url }, S); await wait(1500);
  await ev(`(async () => { localStorage.clear(); localStorage.setItem('ujcv.uiLang.test', '1'); const tmo = (p) => Promise.race([p, new Promise((r) => setTimeout(r, 1500))]); try { if (navigator.serviceWorker) for (const r of (await tmo(navigator.serviceWorker.getRegistrations())) || []) await tmo(r.unregister()); if (window.caches) for (const k of (await tmo(caches.keys())) || []) await tmo(caches.delete(k)); } catch (e) {} return 1; })()`);
  errors.length = 0;
  const t0 = Date.now();
  await call('Page.navigate', { url }, S); await wait(2500);
  // start only when the app has really loaded; a dropped connection is reported as that, not as 20 failed checks
  let up = false;
  for (let i = 0; i < 240 && !up; i++) { up = await ev("document.readyState === 'complete' && document.querySelectorAll('#railList .rail-item').length === 17"); if (!up) await wait(250); }
  if (!up) throw new Error('app did not load in 60 s: ' + await ev("JSON.stringify({ url: location.href, state: document.readyState, scripts: document.scripts.length, rail: document.querySelectorAll('#railList .rail-item').length, loaded: performance.getEntriesByType('resource').map((r) => r.name.split('/').pop() + ' ' + Math.round(r.duration)) })") + ' ' + [...new Set(errors)].join(' | ').slice(0, 600));
  const loadMs = await ev(`Math.round(performance.getEntriesByType('navigation')[0]?.loadEventEnd || 0)`);
  if (profile === 'whatsapp' || profile === 'android') {
    const bar = await ev(`JSON.stringify({ shown: !document.querySelector('#installBar').hidden, title: document.querySelector('#installTitle').textContent, go: document.querySelector('#installGo').textContent })`);
    console.log(`[${profile}] install bar: ${bar}`);
  }
  // watch progress: if one step runs longer than 90 s, say where it stopped instead of waiting
  let done = false;
  const watch = (async () => {
    let silent = 0;
    while (!done) {
      await wait(2000); if (done) return;
      const s = await Promise.race([ev(`JSON.stringify(window.__prog ? { step: __prog.step, sec: Math.round((Date.now() - __prog.t) / 1000), n: __prog.R.length, last: (__prog.R[__prog.R.length - 1] || {}).name, failed: __prog.R.filter((r) => !r.ok), vis: document.visibilityState, busy: !document.querySelector('#busy').hidden, dialogs: [...document.querySelectorAll('dialog[open]')].map((d) => d.id), topic: (document.querySelector('#helpNav .on') || {}).textContent, imgs: [...document.querySelectorAll('#helpBody img')].map((i) => i.currentSrc.slice(-40) + ' ' + i.complete + ' ' + i.naturalWidth) } : null)`).catch(() => null), wait(10000).then(() => 'frozen')]);
      if (s === 'frozen') { if (++silent >= 6) throw new Error('page frozen for 60 s'); continue; }
      silent = 0; const p = s && JSON.parse(s);
      if (p && p.sec > 90) throw new Error('STALLED: ' + s + ' page errors: ' + [...new Set(errors)].join(' | '));
    }
  })();
  const results = await Promise.race([ev(`${SUITE}(${JSON.stringify(profile)})`), watch.then(() => new Promise(() => {}))]);
  done = true;
  // persistence: reload and check the CV is still there
  await wait(500);
  await call('Page.navigate', { url }, S); await wait(2500);
  const kept = await ev(`(() => { const s = JSON.parse(localStorage.getItem('ujcv.v1') || '{}'); return !!(s.personal && s.personal.name && s.personal.name.en === 'Sara Test'); })()`);
  const back = await ev(`(async () => { for (let i = 0; i < 150 && !document.querySelector('[data-goto=personal]'); i++) await new Promise((r) => setTimeout(r, 200)); document.querySelector('[data-goto=personal]').click(); await new Promise((r) => setTimeout(r, 300)); return document.querySelector('[data-path="personal.name.en"]').value + '|' + document.querySelectorAll('#railList .cnt').length + '|' + (localStorage.getItem('ujcv.v1.bak') ? 'could not open' : 'ok'); })()`);
  results.push({ name: 'reload: the form shows the saved CV again', ok: /^Sara Test\|[1-9]\d*\|ok$/.test(back), info: back });
  results.push({ name: 'reload: CV kept after closing and reopening', ok: kept, info: '' });
  // the QR code's address opens the install section of this device
  await call('Page.navigate', { url: 'about:blank' }, S); await call('Page.navigate', { url: url + '#app' }, S);
  let qr = ''; for (let i = 0; i < 60 && !qr; i++) { await wait(250); qr = await ev(`document.querySelector('.ga-panel') ? document.querySelector('.ga-panel').dataset.panel + location.hash : ''`).catch(() => ''); }
  results.push({ name: 'QR address: opens the app section', ok: !!qr && !qr.includes('#'), info: qr });
  if (attach && process.env.UJCV_PDF_OUT) {
    // desktop app: vector PDF straight from the print layout
    const fs = require('fs'); const path = require('path');
    const out = process.env.UJCV_PDF_OUT; fs.readdirSync(out).forEach((f) => fs.unlinkSync(path.join(out, f)));
    await ev(`(async () => { window.__vector = true; document.querySelector('#btnDownload').click(); await new Promise(r => setTimeout(r, 200));
      document.querySelector('#dlDialog input[name=fmt][value=pdf]').checked = true; document.querySelector('#vecPdf').checked = true;
      document.querySelector('#dlDialog').close('ok'); return 1; })()`);
    for (let i = 0; i < 60 && fs.readdirSync(out).filter((f) => f.endsWith('.pdf')).length < 1; i++) await wait(500);
    await wait(800);
    const pdfs = fs.readdirSync(out).filter((f) => f.endsWith('.pdf'));
    const okPdf = pdfs.length >= 1 && pdfs.every((f) => fs.readFileSync(path.join(out, f)).slice(0, 5).toString() === '%PDF-' && fs.statSync(path.join(out, f)).size > 20000);
    results.push({ name: 'desktop app: vector PDF saved', ok: okPdf, info: pdfs.map((f) => f + ' ' + fs.statSync(path.join(out, f)).size).join(', ') });
    const CARRY = require('../web/js/carry.js');
    const inside = pdfs.length ? CARRY.extract(new Uint8Array(fs.readFileSync(path.join(out, pdfs[0])))) : null;
    results.push({ name: 'desktop app: vector PDF carries the CV details', ok: !!inside && JSON.parse(inside).personal.name.en === 'Sara Test', info: String(inside).slice(0, 80) });
    const printLeft = await ev(`document.querySelector('#printArea').innerHTML === '' && !document.body.classList.contains('printing')`);
    results.push({ name: 'desktop app: screen restored after vector PDF', ok: printLeft, info: '' });
  }
  const pass = results.filter((r) => r.ok).length;
  console.log(`\n=== ${profile} @ ${url}  (load ${loadMs} ms) ===`);
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? '' : '  -> ' + r.info}`);
  const errs = [...new Set(errors)];
  console.log(`\n${pass}/${results.length} passed; page errors: ${errs.length}`);
  errs.forEach((e) => console.log('  ' + e));
  if (!attach) await call('Target.closeTarget', { targetId });
  process.exit(pass === results.length && !errs.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
