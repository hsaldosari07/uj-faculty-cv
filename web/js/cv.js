/* Section schemas + template-driven CV rendering with A4 pagination */
(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.esc = esc;

  /* ---------- schema ---------- */
  window.SECTIONS = [
    { key: 'qualifications', icon: 'cap', fields: [
      { k: 'degree', type: 'select', opts: 'degree', label: 'degree', rerender: true },
      { k: 'degreeOther', type: 'text', bi: true, label: 'degreeOther', showIf: (it) => it.degree === 'other' },
      { k: 'major', type: 'text', bi: true, label: 'major' },
      { k: 'institution', type: 'text', bi: true, label: 'institution' },
      { k: 'year', type: 'year', label: 'gradYear' },
    ] },
    { key: 'adminRoles', icon: 'badge', optional: true, fields: [
      { k: 'title', type: 'text', bi: true, label: 'roleTitle', wide: true },
      { k: 'period', type: 'period', label: 'period' },
    ] },
    { key: 'career', icon: 'steps', fields: [
      { k: 'title', type: 'text', bi: true, label: 'jobTitle' },
      { k: 'org', type: 'text', bi: true, label: 'org' },
      { k: 'period', type: 'period', label: 'period' },
    ] },
    { key: 'certificates', icon: 'cert', optional: true, fields: [
      { k: 'name', type: 'text', bi: true, label: 'certName' },
      { k: 'issuer', type: 'text', bi: true, label: 'issuer' },
      { k: 'year', type: 'year', label: 'year' },
    ] },
    { key: 'experience', icon: 'brief', fields: [
      { k: 'type', type: 'select', opts: 'expType', label: 'expType' },
      { k: 'title', type: 'text', bi: true, label: 'expTitle' },
      { k: 'period', type: 'period', label: 'period', optionalField: true },
      { k: 'details', type: 'textarea', bi: true, label: 'details', hint: 'detailsHint', wide: true },
    ] },
    { key: 'supervision', icon: 'users', optional: true, fields: [
      { k: 'title', type: 'text', bi: true, label: 'thesisTitle', wide: true },
      { k: 'level', type: 'select', opts: 'thesisLevel', label: 'thesisLevel' },
      { k: 'role', type: 'select', opts: 'thesisRole', label: 'thesisRole' },
      { k: 'student', type: 'text', bi: true, label: 'student', hint: 'optional' },
      { k: 'org', type: 'text', bi: true, label: 'institution', hint: 'optional' },
      { k: 'period', type: 'period', label: 'period', optionalField: true },
      { k: 'details', type: 'textarea', bi: true, label: 'details', hint: 'detailsHint', wide: true },
    ] },
    { key: 'service', icon: 'heart', optional: true, fields: [
      { k: 'type', type: 'select', opts: 'serviceType', label: 'serviceType' },
      { k: 'title', type: 'text', bi: true, label: 'serviceTitle' },
      { k: 'role', type: 'text', bi: true, label: 'serviceRole', hint: 'serviceRoleHint' },
      { k: 'org', type: 'text', bi: true, label: 'org', hint: 'optional' },
      { k: 'period', type: 'period', label: 'period', optionalField: true },
      { k: 'details', type: 'textarea', bi: true, label: 'details', hint: 'detailsHint', wide: true },
    ] },
    { key: 'awards', icon: 'award', optional: true, fields: [
      { k: 'name', type: 'text', bi: true, label: 'awardName', hint: 'awardHint', wide: true },
      { k: 'issuer', type: 'text', bi: true, label: 'awardIssuer', optionalField: true },
      { k: 'date', type: 'flexdate', label: 'date' },
    ] },
    { key: 'conferences', icon: 'mic', optional: true, fields: [
      { k: 'name', type: 'text', bi: true, label: 'confName', wide: true },
      { k: 'location', type: 'text', bi: true, label: 'location' },
      { k: 'participation', type: 'select', opts: 'participation', label: 'participation' },
      { k: 'date', type: 'flexdate', label: 'date' },
    ] },
    { key: 'courses', icon: 'board', optional: true, fields: [
      { k: 'name', type: 'text', bi: true, label: 'courseName' },
      { k: 'org', type: 'text', bi: true, label: 'courseOrg' },
      { k: 'date', type: 'flexdate', label: 'date' },
    ] },
    { key: 'skills', icon: 'star', compact: true, optional: true, fields: [
      { k: 'text', type: 'text', bi: true, label: 'skill', wide: true },
    ] },
    { key: 'interests', icon: 'bulb', compact: true, fields: [
      { k: 'text', type: 'text', bi: true, label: 'interest', wide: true },
    ] },
    { key: 'publications', icon: 'book', fields: [
      { k: 'text', type: 'textarea', bi: true, label: 'pubText', hint: 'pubHint', wide: true },
    ] },
    { key: 'books', icon: 'books', optional: true, fields: [
      { k: 'text', type: 'textarea', bi: true, label: 'bookText', hint: 'pubHint', wide: true },
    ] },
    // sections the user makes up: a title, a look, and the content
    { key: 'custom', icon: 'layers', optional: true, fields: [
      { k: 'title', type: 'text', bi: true, label: 'cusTitle', hint: 'cusTitleHint', wide: true },
      { k: 'style', type: 'style', label: 'cusStyle' },
      { k: 'text', type: 'textarea', bi: true, label: 'cusText', hint: (it) => 'cusHint_' + it.style, wide: true, showIf: (it) => it.style !== 'entries' },
      { k: 'entries', type: 'entries', label: 'cusEntries', showIf: (it) => it.style === 'entries' },
    ] },
  ];
  window.CUSTOM_STYLES = ['bullets', 'numbered', 'text', 'tags', 'entries'];
  window.CUSTOM_ENTRY = [
    { k: 'title', type: 'text', bi: true, label: 'expTitle' },
    { k: 'org', type: 'text', bi: true, label: 'org' },
    { k: 'period', type: 'period', label: 'period', optionalField: true },
    { k: 'details', type: 'textarea', bi: true, label: 'details', hint: 'detailsHint', wide: true },
  ];
  window.SECTION_KEYS = SECTIONS.map((s) => s.key);
  // Order of everything on the CV, hidden ones included. Each of the user's own sections has its own place: "c_<id>".
  window.fullOrder = function (state) {
    const keys = SECTION_KEYS.filter((k) => k !== 'custom').concat((state.custom || []).map((c) => 'c_' + c.id));
    const order = ((state.design && state.design.order) || []).filter((k, i, a) => keys.includes(k) && a.indexOf(k) === i);
    // a section this CV has not seen yet takes its usual place, after the one it normally follows
    keys.forEach((k, i) => {
      if (order.includes(k)) return;
      if (k.startsWith('c_')) { order.push(k); return; }
      let at = 0; for (let j = i - 1; j >= 0 && !at; j--) at = order.indexOf(keys[j]) + 1;
      order.splice(at, 0, k);
    });
    return order;
  };

  /* ---------- formatting ---------- */
  // The CV is English only. toEn() removes Arabic letters and turns Arabic digits and punctuation into Latin ones.
  const AR_LETTER = /[\u0610-\u061A\u0620-\u065F\u066E-\u06D3\u06D5-\u06EF\u06FA-\u06FF\u0750-\u077F\u0870-\u08FF\uFB50-\uFDFF\uFE70-\uFEFC]/;
  const AR_LETTERS = new RegExp(AR_LETTER.source, 'g');
  const hasArabic = (s) => AR_LETTER.test(String(s || ''));
  function toEn(s) {
    s = String(s == null ? '' : s)
      .replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, (c) => String(c.charCodeAt(0) - 0x6F0))
      .replace(/\u060C/g, ',').replace(/\u061B/g, ';').replace(/\u061F/g, '?').replace(/\u066A/g, '%').replace(/\u066B/g, '.').replace(/\u066C/g, ',')
      .replace(/[\u200E\u200F\u061C\u202A-\u202E]/g, '');
    if (!hasArabic(s)) return s;
    s = s.replace(AR_LETTERS, '').replace(/ {2,}/g, ' ');
    return /[\p{L}\p{N}]/u.test(s) ? s : '';
  }
  // Text of a field: always its English value.
  function tx(obj) { return obj == null ? '' : toEn(typeof obj === 'string' ? obj : obj.en).trim(); }
  const optLabel = (group, v, lang) => (v ? t(OPT_PREFIX[group] + v, lang) : '');
  function fmtPeriod(p, lang) {
    if (!p) return '';
    if (p.mode === 'year') return String(p.year || '').trim();
    const from = String(p.from || '').trim();
    const to = p.current ? t('current', lang) : String(p.to || '').trim();
    return from && to ? `${from} – ${to}` : from || to;
  }
  function fmtDate(d, lang) {
    if (!d || !d.y) return '';
    const m = parseInt(d.m, 10);
    const mon = m >= 1 && m <= 12 ? MONTHS[lang][m - 1] : '';
    if (d.p === 'ym' && mon) return `${mon} ${d.y}`;
    if (d.p === 'ymd' && mon) return d.d ? `${parseInt(d.d, 10)} ${mon} ${d.y}` : `${mon} ${d.y}`;
    return String(d.y);
  }
  // The WhatsApp number is shown only when it was given as a different number; otherwise the CV has one number.
  const digits = (s) => { const d = toEn(s).replace(/\D/g, ''); return d.length >= 9 ? d.slice(-9) : d; };
  const waNumber = (p) => (p.waDiff && digits(p.whatsapp) && digits(p.whatsapp) !== digits(p.phone) ? String(p.whatsapp).trim() : '');
  // Lists copied from Word or a PDF bring their own markers (•, -, 1.). The CV draws the bullets, so the markers go.
  const BULLET = '[\u2022\u25CF\u25AA\u25A0\u25E6\u2023\u2219\u2043\u27A2\uF0B7\uF0A7\uF0D8\uF0FC]';
  const LEAD = new RegExp('^\\s*(?:' + BULLET + '\\s*|[-\u2013\u2014*\u00B7]\\s+|[o\u00A7\u00D8\u00FC]\\t\\s*)');
  const LEAD_NUM = /^\s*[[(]?\d{1,3}[\].)]\s+/;
  const INNER = new RegExp('[ \\t]*' + BULLET + '\\s*', 'g');
  // Text of a list -> its points, one per line. refs: references, whose lines may be wrapped in the middle.
  function points(s, refs) {
    s = String(s || '').replace(/\r\n?|[\u000B\u2028\u2029]/g, '\n').replace(INNER, '\n\u2022 ');
    if (!refs && /^\s*1[.)]\s/.test(s)) s = s.replace(/\s+(?=\d{1,2}[.)]\s)/g, '\n'); // "1. A 2. B" on one line
    const ls = s.split('\n'), marked = (l) => LEAD.test(l) || LEAD_NUM.test(l);
    const anyMark = ls.filter(marked).length > 1, gaps = refs && ls.filter((l, i) => i && l.trim() && !ls[i - 1].trim()).length > 0;
    const out = []; let blank = true;
    for (const l of ls) {
      const v = l.replace(LEAD, '').replace(LEAD_NUM, '').trim();
      if (!v) { blank = blank || !l.trim(); continue; }
      const wrapped = refs && out.length && !marked(l) && !blank && (anyMark || gaps || /^[a-z]/.test(v));
      if (wrapped) out[out.length - 1] += ' ' + v; else out.push(v);
      blank = false;
    }
    return out;
  }
  // Profiles: takes a pasted page address or just the id. -> { v: text on the CV, href: '' when it is not recognised }
  const PROFILES = {
    orcid: { find: /^(?:https?:\/\/orcid\.org\/)?(\d{4}-\d{4}-\d{4}-\d{3}[\dX])\/?$/i, url: 'https://orcid.org/', text: (id) => id },
    linkedin: { find: /(?:linkedin\.com\/(?:in|pub)\/([^/?#\s]{3,100}))|^@?([\w-]{3,100})$/i, url: 'https://www.linkedin.com/in/', text: (id) => id },
    scholar: { find: /(?:[?&]user=([\w-]{8,20})(?![\w-]))|^([\w-]{12})$/, url: 'https://scholar.google.com/citations?user=', text: (id) => 'Scholar ' + id },
    scopus: { find: /(?:authorId=(\d{8,13})(?!\d))|^(?:scopus\s*(?:id)?[\s:]*)?(\d{8,13})$/i, url: 'https://www.scopus.com/authid/detail.uri?authorId=', text: (id) => 'Scopus ' + id },
  };
  function profile(kind, value) {
    const raw = toEn(value).trim(), P = PROFILES[kind], m = raw && P.find.exec(raw);
    if (!raw) return null;
    if (!m) return { v: raw, href: '' };
    let id = m[1] || m[2]; try { id = decodeURIComponent(id); } catch (e) { /* keep as typed */ }
    return { v: P.text(hasArabic(id) ? m[1] : id), href: P.url + encodeURIComponent(id) };
  }
  window.CVFMT = { profile, points, waNumber, tx, toEn, hasArabic, fmtPeriod, fmtDate, optLabel };

  const lines = (s) => String(s || '').split(/\r?\n/).map((x) => x.replace(LEAD, '').trim()).filter(Boolean);
  const joinSep = (arr, lang) => arr.filter(Boolean).join(lang === 'ar' ? '، ' : ', ');

  const ICON = {
    phone: '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4.2-8 5-8-5V6l8 5 8-5z"/></svg>',
    orcid: '<svg viewBox="0 0 24 24"><path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 0 1-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.562 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.025-5.325 5.025h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-2.016-1.284-3.722-4.097-3.722h-2.222z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
    scholar: '<svg viewBox="0 0 24 24"><path d="M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269zM12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"/></svg>',
    scopus: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" d="M10 7.4C9.100 6 7.700 5.500 6.200 5.500c-2.100 0-3.700 1.100-3.700 3 0 4.200 8 2.500 8 6.700 0 2.100-1.900 3.300-4.200 3.300-1.800 0-3.300-.7-4.300-2M22 8.100c-1-1.700-2.500-2.600-4.300-2.600-3 0-4.700 2.800-4.700 6.500s1.700 6.500 4.700 6.500c1.800 0 3.300-.9 4.300-2.600"/></svg>',
    flag: '<svg viewBox="0 0 24 24"><path d="M5 21V4h1v1h12l-2.5 4L18 13H6v8z"/></svg>',
  };

  window.CV_ICON = ICON;

  /* ---------- entries ---------- */
  function entry({ title, sub, date, tag, bullets }) {
    if (!title && !sub && !(bullets && bullets.length)) return '';
    return `<div class="entry">
      ${date ? `<div class="e-date"><bdi>${esc(date)}</bdi></div>` : '<div class="e-date empty"></div>'}
      <div class="e-main">
        ${title ? `<div class="e-title" dir="auto">${esc(title)}</div>` : ''}
        ${sub || tag ? `<div class="e-sub" dir="auto">${esc(sub || '')}${tag ? `<span class="e-tag">${esc(tag)}</span>` : ''}</div>` : ''}
        ${bullets && bullets.length ? `<ul class="e-bullets">${bullets.map((b) => `<li dir="auto">${esc(b)}</li>`).join('')}</ul>` : ''}
      </div>
    </div>`;
  }
  const ENTRY = {
    qualifications(it, lang) {
      const deg = it.degree === 'other' ? tx(it.degreeOther, lang) : optLabel('degree', it.degree, lang);
      const major = tx(it.major, lang), inst = tx(it.institution, lang);
      if (!major && !inst && !it.year) return '';
      return entry({ title: major ? `${deg} ${t('inWord', lang)} ${major}` : deg, sub: inst, date: String(it.year || '') });
    },
    adminRoles: (it, lang) => entry({ title: tx(it.title, lang), date: fmtPeriod(it.period, lang) }),
    career: (it, lang) => entry({ title: tx(it.title, lang), sub: tx(it.org, lang), date: fmtPeriod(it.period, lang) }),
    certificates: (it, lang) => entry({ title: tx(it.name, lang), sub: tx(it.issuer, lang), date: String(it.year || '') }),
    experience: (it, lang) => entry({ title: tx(it.title, lang), date: fmtPeriod(it.period, lang), bullets: lines(tx(it.details, lang)) }),
    supervision(it, lang) {
      const title = tx(it.title), student = tx(it.student), org = tx(it.org), bullets = lines(tx(it.details));
      if (!title && !student && !org && !bullets.length) return ''; // a chosen level or role alone is not an entry
      const level = optLabel('thesisLevel', it.level, lang);
      return entry({ title: title || student || level, sub: [title || student ? level : '', title ? student : '', org].filter(Boolean).join(', '), tag: optLabel('thesisRole', it.role, lang), date: fmtPeriod(it.period, lang), bullets });
    },
    service: (it, lang) => entry({ title: tx(it.title), sub: [tx(it.role), tx(it.org)].filter(Boolean).join(', '), date: fmtPeriod(it.period, lang), bullets: lines(tx(it.details)) }),
    awards: (it, lang) => entry({ title: tx(it.name, lang), sub: tx(it.issuer, lang), date: fmtDate(it.date, lang) }),
    conferences: (it, lang) => entry({ title: tx(it.name, lang), sub: tx(it.location, lang), tag: optLabel('participation', it.participation, lang), date: fmtDate(it.date, lang) }),
    courses: (it, lang) => entry({ title: tx(it.name, lang), sub: tx(it.org, lang), date: fmtDate(it.date, lang) }),
  };
  const GROUPED = { experience: 'expType', service: 'serviceType' }; // shown under a small heading per type
  const titleBar = (text) => `<div class="sec-title"><span>${esc(text)}</span></div>`;
  const secTitle = (key, lang) => titleBar(t('sec_' + key, lang));
  const tagOf = (v) => `<span class="tag" dir="auto">${esc(v)}</span>`;
  const numbered = (v, n) => `<div class="pub"><span class="pub-n">${n + 1}</span><div class="pub-text" dir="auto">${esc(v).replace(/\n/g, '<br>')}</div></div>`;
  const point = (v) => `<ul class="e-bullets pts"><li dir="auto">${esc(v)}</li></ul>`;
  // in groups, so a long list can flow onto the next page
  const tagGroups = (vals) => { const out = []; for (let i = 0; i < vals.length; i += 6) out.push(`<div class="interests">${vals.slice(i, i + 6).map(tagOf).join('')}</div>`); return out; };
  function customItems(c, lang) {
    if (c.style === 'entries') return (c.entries || []).map((e) => entry({ title: tx(e.title), sub: tx(e.org), date: fmtPeriod(e.period, lang), bullets: lines(tx(e.details)) }));
    const ls = lines(tx(c.text));
    if (c.style === 'tags') return tagGroups(ls.flatMap((l) => l.split(',')).map((x) => x.trim()).filter(Boolean));
    if (c.style === 'numbered') return ls.map((l) => l.replace(LEAD_NUM, '')).map(numbered);
    if (c.style === 'text') return ls.map((l) => `<p class="c-text" dir="auto">${esc(l)}</p>`);
    return ls.map((l) => `<ul class="e-bullets"><li dir="auto">${esc(l)}</li></ul>`);
  }

  function sectionOrder(state) {
    const hidden = new Set((state.design && state.design.hidden) || []);
    return fullOrder(state).filter((k) => !hidden.has(k));
  }

  const listPoints = (list, refs) => (list || []).flatMap((i) => points(tx(i.text), refs));

  function cvBlocks(state, lang, tpl, interestsInBody) {
    const blocks = [];
    const push = (key, items, title) => {
      items = items.filter(Boolean);
      if (!items.length) return;
      blocks.push((title ? titleBar(title) : secTitle(key, lang)) + items[0]);
      for (let i = 1; i < items.length; i++) blocks.push(items[i]);
    };
    for (const key of sectionOrder(state)) {
      if (key.startsWith('c_')) {
        const c = state.custom.find((x) => 'c_' + x.id === key);
        push('custom', customItems(c, lang), tx(c.title) || t('cusUntitled', lang));
        continue;
      }
      const list = state[key] || [];
      if (!list.length) continue;
      if (GROUPED[key]) {
        const flat = [];
        OPTS[GROUPED[key]].forEach((type) => {
          const items = list.filter((i) => i.type === type).map((i) => ENTRY[key](i, lang)).filter(Boolean);
          if (!items.length) return;
          flat.push(`<div class="sub-title">${esc(optLabel(GROUPED[key], type, lang))}</div>` + items[0]);
          items.slice(1).forEach((x) => flat.push(x));
        });
        push(key, flat);
      } else if (key === 'interests') {
        if (tpl.layout.asideInterests && !interestsInBody) continue;
        push('interests', listPoints(list).map(point));
      } else if (key === 'skills') {
        push('skills', listPoints(list).map(point));
      } else if (key === 'publications' || key === 'books') {
        push(key, listPoints(list, true).map(point));
      } else {
        push(key, list.map((i) => ENTRY[key](i, lang)));
      }
    }
    return blocks;
  }

  function headCtx(state, lang, tpl, noAsideInterests) {
    const p = state.personal;
    const d = state.design || {};
    const shape = d.photoShape && d.photoShape !== 'auto' ? d.photoShape : tpl.layout.photo;
    const showPhoto = p.photo && shape !== 'none';
    const contacts = [
      p.phone && { ic: 'phone', v: p.phone, ltr: true },
      waNumber(p) && { ic: 'whatsapp', v: waNumber(p), ltr: true },
      p.email && { ic: 'mail', v: p.email, ltr: true },
      ...['orcid', 'linkedin', 'scholar', 'scopus'].map((k) => { const x = profile(k, p[k]); return x && { ic: k, v: x.v, href: x.href, ltr: true }; }),
      tx(p.nationality, lang) && { ic: 'flag', v: tx(p.nationality, lang) },
    ].filter(Boolean);
    const chip = (c) => `<span class="chip" data-ic="${c.ic}">${ICON[c.ic]}<span ${c.ltr ? 'dir="ltr"' : ''}>${c.href ? `<a href="${esc(c.href)}" target="_blank" rel="noopener" tabindex="-1">${esc(c.v)}</a>` : esc(c.v)}</span></span>`;
    const hidden = new Set(d.hidden || []);
    const interests = hidden.has('interests') || noAsideInterests ? '' : listPoints(state.interests).map((v) => `<li dir="auto">${esc(v)}</li>`).join('');
    return {
      lang,
      kicker: esc(t('cvWord', lang)),
      name: esc([optLabel('honorific', p.honorific, lang), tx(p.name, lang)].filter(Boolean).join(' ') || t('yourName', lang)),
      rank: esc(optLabel('rank', p.rank, lang)),
      dept: esc(joinSep([tx(p.department, lang), tx(p.college, lang)], lang)),
      photo: showPhoto ? `<div class="h-photo shape-${shape}"><img src="${p.photo}" alt=""></div>` : '',
      contacts: contacts.map(chip).join(''),
      contactsList: contacts.map(chip).join(''),
      contactTitle: esc(t('contact', lang)),
      interests: interests ? `<ul class="e-bullets a-list">${interests}</ul>` : '',
      interestsTitle: esc(t('sec_interests', lang)),
      logoP: tpl.palette.logo === 'white' ? LOGO.white : LOGO.color,
      logoC: LOGO.color,
    };
  }

  function pageShell(state, lang, tpl, first, noAsideInterests) {
    const pal = tpl.palette;
    const L = tpl.layout;
    const c = headCtx(state, lang, tpl, noAsideInterests);
    const density = (state.design && state.design.density) || 'normal';
    const page = document.createElement('div');
    page.className = `cv-page L-${L.key} P-${pal.key} d-${density}${first ? ' first' : ''}${L.aside ? ' has-aside aside-' + L.aside + (L.asideSoft ? ' aside-soft' : '') : ''}`;
    page.dir = lang === 'ar' ? 'rtl' : 'ltr';
    page.lang = lang;
    page.style.cssText = `--p:${pal.p};--on:${pal.on};--a:${pal.a};--s:${pal.s};--h:${pal.h}`;
    const mini = `<div class="cv-mini"><img src="${LOGO.color}" alt=""><div><strong>${c.name}</strong><span>${c.kicker}</span></div></div>`;
    const head = first ? L.head(c) : mini;
    const foot = `<div class="cv-foot"><span>${esc(t('uni', lang))}</span><span class="pn"></span></div>`;
    page.innerHTML = L.aside
      ? `<div class="cv-cols"><aside class="cv-aside">${L.aside(c, first)}</aside><div class="cv-main">${first ? head : mini}<div class="cv-body"></div>${foot}</div></div>`
      : `<div class="cv-head">${head}</div><div class="cv-body"></div>${foot}`;
    return page;
  }

  /* An entry taller than a whole page (e.g. a very long description) is cut between words:
     the first part stays, the rest goes into a continuation block for the next page.
     Returns the continuation, or null when the block cannot be split. */
  function splitBlock(el, over) {
    const leaves = [...el.querySelectorAll('*')].filter((n) => ![...n.children].some((c) => c.tagName !== 'BR') && n.textContent.trim().length > 40);
    const leaf = leaves[leaves.length - 1];
    if (!leaf) return null;
    const full = leaf.innerHTML;
    const tokens = full.split(/(?<=\s)/);
    if (tokens.length < 2) return null;
    let lo = 0, hi = tokens.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; leaf.innerHTML = tokens.slice(0, mid).join(''); if (over()) hi = mid - 1; else lo = mid; }
    if (lo === 0) { leaf.innerHTML = full; return null; }
    leaf.innerHTML = tokens.slice(0, lo).join('');
    // build the continuation: same structure, only the rest of the text; headings dropped, side cells kept as blank space
    const rest = el.cloneNode(true);
    rest.classList.add('cont');
    const path = [];
    for (let n = leaf; n !== el; n = n.parentNode) path.unshift([...n.parentNode.childNodes].indexOf(n));
    let o = el, c = rest;
    for (const i of path) {
      const cs = getComputedStyle(o);
      const row = /flex|grid/.test(cs.display) && !cs.flexDirection.startsWith('column');
      const keep = c.childNodes[i]; // the clone mirrors the original, so the same index leads to the text
      [...c.childNodes].forEach((k) => {
        if (k === keep || k.nodeType !== 1) return;
        if (row && !k.matches('.sec-title,.sub-title')) k.style.visibility = 'hidden'; else k.remove();
      });
      o = o.childNodes[i];
      c = keep;
    }
    c.innerHTML = tokens.slice(lo).join('').replace(/^(\s|<br>)+/, '');
    return rest;
  }

  /** Render paginated A4 pages into container (must be laid out, not display:none). */
  window.buildPages = function (state, lang, container, opts = {}) {
    const tpl = getTemplate(opts.templateId || (state.design && state.design.template));
    container.innerHTML = '';
    let page = pageShell(state, lang, tpl, true);
    container.appendChild(page);
    // a long interests list that does not fit in the side column moves into the page body
    let interestsInBody = false;
    const aside0 = page.querySelector('.cv-aside');
    if (aside0 && aside0.scrollHeight > aside0.clientHeight + 1 && tpl.layout.asideInterests) {
      interestsInBody = true; page.remove(); page = pageShell(state, lang, tpl, true, true); container.appendChild(page);
    }
    let body = page.querySelector('.cv-body');
    const over = () => body.scrollHeight > body.clientHeight + 1;
    const newPage = () => { page = pageShell(state, lang, tpl, false); container.appendChild(page); body = page.querySelector('.cv-body'); };
    const blocks = cvBlocks(state, lang, tpl, interestsInBody);
    if (!blocks.length) body.innerHTML = `<div class="cv-empty">${esc(t('emptyCV', lang))}</div>`;
    for (const html of blocks) {
      const el = document.createElement('div');
      el.className = 'blk';
      el.innerHTML = html;
      body.appendChild(el);
      if (!over()) continue;
      // try the next page first; split only what is still too tall there
      if (body.children.length > 1) {
        body.removeChild(el);
        if (opts.maxPages === 1) break;
        newPage();
        body.appendChild(el);
      }
      let cur = el, guard = 0;
      while (over() && guard++ < 40) {
        const rest = splitBlock(cur, over);
        if (!rest || opts.maxPages === 1) break;
        newPage();
        body.appendChild(rest);
        cur = rest;
      }
      if (opts.maxPages === 1 && over()) break;
    }
    const pages = [...container.querySelectorAll('.cv-page')];
    pages.forEach((pg, i) => { pg.querySelector('.pn').textContent = `${t('page', lang)} ${i + 1} ${t('of', lang)} ${pages.length}`; });
    return pages;
  };
})();
