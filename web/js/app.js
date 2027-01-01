/* UJ Faculty CV Builder v1.0 – application logic. Founder & developer: Husam Saad Al-Dosari. */
(function () {
  const STORE_KEY = 'ujcv.v1';
  const UI_FIELDS = ['uiLang', 'theme', 'previewLang', 'zoom', 'activeSec'];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const uid = () => Math.random().toString(36).slice(2, 10);
  const bi = () => ({ ar: '', en: '' });
  const otherUi = () => (state.uiLang === 'ar' ? 'en' : 'ar');

  const blank = () => ({
    version: 1, mode: 'en', uiLang: 'ar', theme: 'system', previewLang: 'en', zoom: null, activeSec: 'personal',
    design: { template: 'sidebar-navy', density: 'normal', photoShape: 'auto', order: SECTION_KEYS.slice(), hidden: [] },
    personal: { photo: '', photoSrc: '', crop: { z: 1, x: 50, y: 50 }, honorific: '', name: bi(), nationality: bi(), rank: '', college: bi(), department: bi(), phone: '', waDiff: false, whatsapp: '', email: '', orcid: '', linkedin: '', scholar: '', scopus: '' },
    qualifications: [], adminRoles: [], career: [], certificates: [], experience: [], supervision: [], service: [], awards: [], conferences: [], courses: [], skills: [], interests: [], publications: [], books: [], custom: [],
  });

  /* ================= state & persistence ================= */
  const REFS = ['publications', 'books']; // references: one entry may be wrapped over several lines
  const POINT_SECS = ['skills', 'interests', ...REFS]; // shown as bullet points, one row each
  let state = load();
  function load() {
    let raw = null;
    try { raw = localStorage.getItem(STORE_KEY); if (raw) return normalize(JSON.parse(raw)); } catch (e) {
      console.error('saved CV could not be opened', e);
      try { if (raw) localStorage.setItem(STORE_KEY + '.bak', raw); } catch (e2) { /* storage full or blocked */ } // never overwrite the only copy
    }
    return blank();
  }
  function normalize(obj) {
    const b = blank();
    const out = Object.assign(b, obj || {});
    out.personal = Object.assign(blank().personal, (obj && obj.personal) || {});
    out.design = Object.assign(blank().design, (obj && obj.design) || {});
    for (const k of SECTION_KEYS) out[k] = Array.isArray(out[k]) ? out[k].filter((x) => x && typeof x === 'object') : [];
    safeValues(out);
    for (const k of POINT_SECS) out[k] = out[k].flatMap((it) => splitRow(it, REFS.includes(k)));
    moveSupervision(out);
    out.mode = 'en'; out.previewLang = 'en'; // the CV is always in English
    englishOnly(out.personal); SECTION_KEYS.forEach((k) => out[k].forEach(englishOnly));
    if (!['personal', 'getapp'].includes(out.activeSec) && !SECTION_KEYS.includes(out.activeSec)) out.activeSec = 'personal';
    return out;
  }
  // An opened file may come from someone else: keep only values of the expected kind where they end up in markup.
  function safeValues(o) {
    const p = o.personal, d = o.design, B = blank();
    for (const k of ['phone', 'whatsapp', 'email', 'orcid', 'linkedin', 'scholar', 'scopus']) if (typeof p[k] !== 'string') p[k] = '';
    p.waDiff = p.waDiff === true;
    for (const k of ['photo', 'photoSrc']) if (!/^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/.test(p[k] || '')) p[k] = '';
    if (p.photo && !p.photoSrc) { p.photoSrc = p.photo; p.crop = B.personal.crop; }
    const num = (v, lo, hi, def) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : def), c = p.crop || {};
    p.crop = { z: num(c.z, 1, 3, 1), x: num(c.x, 0, 100, 50), y: num(c.y, 0, 100, 50) };
    if (!['compact', 'normal', 'airy'].includes(d.density)) d.density = 'normal';
    if (!['auto', 'circle', 'rounded', 'square', 'none'].includes(d.photoShape)) d.photoShape = 'auto';
    if (!Array.isArray(d.order)) d.order = B.design.order;
    if (!Array.isArray(d.hidden)) d.hidden = [];
    const seen = new Set();
    for (const s of o.custom) {
      if (!/^\w{1,40}$/.test(s.id || '') || seen.has(s.id)) s.id = uid();
      seen.add(s.id);
      if (!CUSTOM_STYLES.includes(s.style)) s.style = 'bullets';
      s.entries = Array.isArray(s.entries) ? s.entries.filter((x) => x && typeof x === 'object') : [];
    }
  }
  // Arabic found in an English value (older files) moves to .ar: it stays in the file but never reaches the CV.
  function englishOnly(o) {
    for (const k of Object.keys(o || {})) {
      const v = o[k];
      if (Array.isArray(v)) { v.forEach(englishOnly); continue; }
      if (!v || typeof v !== 'object' || typeof v.en !== 'string') continue;
      if (CVFMT.hasArabic(v.en) && !v.ar) v.ar = v.en;
      v.en = CVFMT.toEn(v.en);
    }
  }
  // A list that was pasted into one row earlier becomes one row per point.
  function splitRow(it, refs) {
    const v = it.text && typeof it.text === 'object' ? it.text.en : it.text;
    if (typeof v !== 'string') return [it];
    const parts = CVFMT.points(v, refs);
    if (parts.length < 2) return [it];
    return parts.map((en, i) => (i ? { id: uid(), text: { ar: '', en } } : Object.assign(it, { text: { ar: (it.text && it.text.ar) || '', en } })));
  }
  // Supervision used to be a kind of experience; it has its own section now, so those entries move there.
  function moveSupervision(o) {
    const old = o.experience.filter((x) => x.type === 'supervision');
    if (old.length) {
      o.supervision = o.supervision.concat(old.map(({ type, ...x }) => Object.assign({ level: '', role: '', student: bi(), org: bi() }, x)));
      if (o.design.hidden.includes('experience') && !o.design.hidden.includes('supervision')) o.design.hidden = o.design.hidden.concat('supervision');
      o.experience = o.experience.filter((x) => x.type !== 'supervision');
    }
    for (const [k, opts] of [['experience', OPTS.expType], ['service', OPTS.serviceType]]) o[k].forEach((x) => { if (!opts.includes(x.type)) x.type = opts[0]; });
  }
  let saveTimer;
  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 250);
  }
  function saveNow() {
    clearTimeout(saveTimer); saveTimer = 0;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { toast(t('storageFull'), 6000); }
  }
  // closing the tab or switching apps right after typing must not lose the last words
  const flush = () => { if (saveTimer) saveNow(); };
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  const langs = () => ['en'];
  const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  function setPath(obj, path, val) {
    const keys = path.split('.'); let o = obj;
    for (let i = 0; i < keys.length - 1; i++) { if (o[keys[i]] == null || typeof o[keys[i]] !== 'object') o[keys[i]] = {}; o = o[keys[i]]; }
    o[keys[keys.length - 1]] = val;
  }

  /* ================= undo / redo ================= */
  const docSnap = () => { const c = Object.assign({}, state); UI_FIELDS.forEach((k) => delete c[k]); return JSON.stringify(c); };
  let lastSnap = docSnap(), undoStack = [], redoStack = [], histTimer;
  function changed({ form = false, rail = true } = {}) {
    persist();
    schedulePreview();
    if (rail) renderRail();
    if (form) renderForm();
    clearTimeout(histTimer);
    histTimer = setTimeout(commitHistory, 450);
  }
  function commitHistory() {
    const s = docSnap();
    if (s === lastSnap) return;
    undoStack.push(lastSnap); if (undoStack.length > 60) undoStack.shift();
    lastSnap = s; redoStack = []; updateHistBtns();
  }
  function restore(snap) {
    const ui = {}; UI_FIELDS.forEach((k) => { ui[k] = state[k]; });
    state = normalize(Object.assign(JSON.parse(snap), ui));
    lastSnap = snap; persist(); renderAll(); updateHistBtns();
  }
  function undo() { clearTimeout(histTimer); commitHistory(); if (!undoStack.length) return; redoStack.push(lastSnap); restore(undoStack.pop()); }
  function redo() { if (!redoStack.length) return; undoStack.push(lastSnap); restore(redoStack.pop()); }
  function updateHistBtns() { $('#btnUndo').disabled = !undoStack.length; $('#btnRedo').disabled = !redoStack.length; }

  /* ================= theme & UI language ================= */
  const mq = matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    const th = state.theme === 'system' ? (mq.matches ? 'dark' : 'light') : state.theme;
    document.documentElement.dataset.theme = th;
    $('#btnTheme').title = `${t('theme')}: ${t('th_' + state.theme)}`;
  }
  mq.addEventListener('change', () => state.theme === 'system' && applyTheme());
  // The new theme spreads out from the button in a growing circle until it covers the whole window.
  const THEME_BG = { light: '#F3F7FA', dark: '#0A1824' };
  $('#btnTheme').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => { state.theme = next; persist(); applyTheme(); };
    const btn = $('#btnTheme');
    const r0 = btn.getBoundingClientRect();
    const x = r0.left + r0.width / 2, y = r0.top + r0.height / 2;
    const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const from = `circle(0px at ${x}px ${y}px)`, to = `circle(${R}px at ${x}px ${y}px)`;
    btn.classList.remove('theme-pulse'); void btn.offsetWidth; btn.classList.add('theme-pulse');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return; }
    if (document.startViewTransition) {
      const vt = document.startViewTransition(apply);
      vt.ready.then(() => document.documentElement.animate({ clipPath: [from, to] },
        { duration: 700, easing: 'cubic-bezier(.45,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
      return;
    }
    // fallback for browsers without View Transitions: a wave of the new background colour, then swap
    const wave = document.createElement('div');
    wave.className = 'theme-wave'; wave.style.background = THEME_BG[next];
    document.body.appendChild(wave);
    wave.animate({ clipPath: [from, to] }, { duration: 520, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' }).finished.then(() => {
      apply();
      wave.animate({ opacity: [1, 0] }, { duration: 260, fill: 'forwards' }).finished.then(() => wave.remove());
    });
  });

  function applyUiLang() {
    window.UI_LANG = state.uiLang;
    document.documentElement.lang = state.uiLang;
    document.documentElement.dir = state.uiLang === 'ar' ? 'rtl' : 'ltr';
    document.title = `${t('appTitle')} – ${t('uni')}`;
    $$('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
    $$('[data-t-title]').forEach((el) => { el.title = t(el.dataset.tTitle); el.setAttribute('aria-label', t(el.dataset.tTitle)); });
    $$('[data-ui]').forEach((b) => b.classList.toggle('on', b.dataset.ui === state.uiLang));
    $$('[data-linkedin]').forEach((a) => { a.href = DEV_LINKEDIN; a.title = 'LinkedIn'; });
    $('#aboutFeats').innerHTML = ABOUT_FEATS[state.uiLang].map((f) => `<li>${esc(f)}</li>`).join('');
    if ($('#helpDialog').open) renderHelp(helpTopic);
    if (typeof updateInstallBar === 'function') { updateInstallBar(); renderMore(); }
  }

  /* ================= help centre ================= */
  let helpTopic = null;
  const narrowPhone = () => matchMedia('(max-width:620px)').matches;
  function renderHelp(topic) {
    const topics = HELPKIT.topics(state.uiLang, { canInstall: !!installMode(), url: appUrl() });
    if (!topic && !narrowPhone()) topic = topics[0].id;
    helpTopic = topic;
    const cur = topics.find((x) => x.id === topic);
    $('#helpNav').innerHTML = topics.map((tp) => `<button type="button" data-help="${tp.id}" class="${tp.id === topic ? 'on' : ''}">${tp.iconSvg}<span>${esc(tp.title)}</span></button>`).join('');
    $('#helpBody').innerHTML = cur ? `<h3 class="ht">${esc(cur.title)}</h3>${cur.html}` : '';
    $('#helpDialog .help').classList.toggle('topic-open', !!cur && narrowPhone());
    $('#helpBack').hidden = !(cur && narrowPhone());
    $('#helpBody').scrollTop = 0;
  }
  function openHelp(topic) { renderHelp(topic || null); if (!$('#helpDialog').open) $('#helpDialog').showModal(); }
  $('#btnHelp').addEventListener('click', () => openHelp());
  $('#helpNav').addEventListener('click', (e) => { const b = e.target.closest('[data-help]'); if (b) renderHelp(b.dataset.help); });
  $('#helpBack').addEventListener('click', () => renderHelp(null));
  $('#helpBody').addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]'); if (!a) return;
    if (a.dataset.act === 'install') doInstall();
    if (a.dataset.act === 'whatsapp') sendWhatsApp();
    if (a.dataset.act === 'copylink') copyLink();
    if (a.dataset.act === 'getapp') { $('#helpDialog').close(); openGetApp(); }
  });
  $$('[data-ui]').forEach((b) => b.addEventListener('click', () => {
    if (state.uiLang === b.dataset.ui) return;
    state.uiLang = b.dataset.ui; persist(); applyUiLang(); applyTheme(); renderAll();
    if (!$('#gallery').hidden) renderGallery();
  }));

  /* ================= icons ================= */
  const P = {
    personal: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0',
    cap: 'M2 9l10-5 10 5-10 5L2 9Zm4 2v5c3 2 9 2 12 0v-5',
    badge: 'M4 7h16v13H4zM9 7V4h6v3M4 12h16',
    steps: 'M3 20h5v-5h5v-5h5V5h3',
    cert: 'M4 4h16v12H4zM8 20l1-4m7 4-1-4M8 9h8M8 12h5',
    brief: 'M3 8h18v12H3zM8 8V5h8v3',
    award: 'M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm-3 0-2 6 5-2 5 2-2-6',
    mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3',
    board: 'M3 4h18v12H3zM8 20l4-4 4 4',
    bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5V16h8v-2.5A6 6 0 0 0 12 3Z',
    users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9a6 6 0 0 1 12 0M16 4.3a3.5 3.5 0 0 1 0 6.4M17.5 14.4A6 6 0 0 1 21 20',
    heart: 'M12 20s-8-4.8-8-10.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.4C20 15.2 12 20 12 20Z',
    books: 'M4 4h4v16H4zM8 7h4v13H8zM13 6.2l3.8-1 3.8 14-3.8 1z',
    book: 'M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zm16 0h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z',
    up: 'm6 15 6-6 6 6', down: 'm6 9 6 6 6-6', copy: 'M8 8h12v12H8zM4 16V4h12',
    trash: 'M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3', plus: 'M12 5v14M5 12h14',
    check: 'm5 12 5 5 9-10', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
    star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z', layers: 'M12 3 3 8l9 5 9-5-9-5ZM3 12.5l9 5 9-5M3 17l9 5 9-5',
    upload: 'M12 16V4m0 0L7 9m5-5 5 5M4 20h16',
    eyeOff: 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.6C3.9 8.4 2 12 2 12s4 7 10 7a9.5 9.5 0 0 0 4.4-1.1',
    cloud: 'M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 7.9M12 12v8m-3-3 3 3 3-3',
    getapp: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM12 7v7m0 0-3-3m3 3 3-3',
    camera: 'M4 7h3l2-3h6l2 3h3v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
    chevS: 'm9 6 6 6-6 6', chevE: 'm15 6-6 6 6 6',
  };
  const ic = (k) => `<svg viewBox="0 0 24 24"><path d="${P[k]}"/></svg>`;
  const ALL_SECS = [{ key: 'personal', icon: 'personal' }, ...SECTIONS, { key: 'getapp', icon: 'getapp' }]; // the last one is about the app, not the CV

  /* ================= rail ================= */
  function sectionFilled(key) {
    if (key === 'personal') { const p = state.personal; return !!(CVFMT.tx(p.name, 'ar') && p.email); }
    return state[key].length > 0;
  }
  function completion() {
    const p = state.personal;
    const pf = [CVFMT.tx(p.name, 'ar'), p.email, p.rank, p.phone, p.photo, CVFMT.tx(p.nationality, 'ar'), CVFMT.tx(p.college, 'ar'), CVFMT.tx(p.department, 'ar')];
    const core = ['qualifications', 'career', 'experience', 'interests', 'publications'];
    const a = pf.filter(Boolean).length / pf.length;
    const b = core.filter((k) => state[k].length).length / core.length;
    return Math.round((a * 0.45 + b * 0.55) * 100);
  }
  function renderRail() {
    const pct = completion();
    $('#meter').innerHTML = `<div class="meter-row"><span>${esc(t('completion'))}</span><b>${pct}%</b></div><div class="meter-track"><div class="meter-fill" style="width:${pct}%"></div></div>`;
    $('#railList').innerHTML = ALL_SECS.map((s) => {
      const n = state[s.key] && s.key !== 'personal' ? state[s.key].length : 0;
      const mark = s.key === 'personal' ? (sectionFilled('personal') ? `<span class="done">${ic('check')}</span>` : '') : (n ? `<span class="cnt">${n}</span>` : '');
      return `<button type="button" class="rail-item ${s.key === 'getapp' ? 'apart ' : ''}${state.activeSec === s.key ? 'on' : ''}" data-goto="${s.key}">${ic(s.icon)}<span class="lbl">${esc(t('sec_' + s.key))}</span>${mark}</button>`;
    }).join('');
    const tpl = getTemplate(state.design.template);
    $('#tplName').textContent = `${t('templateN')} ${tpl.n} – ${tpl.palette.name[state.uiLang === 'ar' ? 0 : 1]}`;
    $('#tplMini').innerHTML = `<i style="background:${tpl.palette.p === '#FFFFFF' ? tpl.palette.a : tpl.palette.p}"></i><b style="top:22px"></b><b style="top:29px;inset-inline-end:14px"></b><b style="top:36px"></b><b style="top:43px;inset-inline-end:18px"></b>`;
  }
  $('#rail').addEventListener('click', (e) => {
    const g = e.target.closest('[data-goto]');
    if (g) { goto(g.dataset.goto); return; }
    if (e.target.closest('#btnTemplates')) openGallery();
    if (e.target.closest('[data-menu-about]')) $('#aboutDialog').showModal();
  });
  function goto(key) {
    state.activeSec = key; persist(); renderRail(); renderForm();
    $('#formPane').scrollTop = 0; window.scrollTo({ top: 0 });
    if (narrow()) { const on = $('#railList .rail-item.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  }

  /* ================= form ================= */
  const L2 = (key) => `${esc(t(key))}<span class="alt">${esc(t(key, otherUi()))}</span>`;
  function biField(path, obj, labelKey, { textarea = false, req = false, hint = '', wide = false } = {}) {
    const v = (obj && obj.en) || '', old = !v && obj && obj.ar; // text typed in Arabic before the CV became English only
    const ctrl = textarea
      ? `<textarea data-path="${path}.en" dir="ltr" lang="en" rows="3">${esc(v)}</textarea>`
      : `<input type="text" data-path="${path}.en" dir="ltr" lang="en" value="${esc(v)}">`;
    return `<div class="field${wide ? ' wide' : ''}"><label>${L2(labelKey)}${req ? '<b class="req">*</b>' : ''}</label>
      <div class="bi"><div class="bi-cell" dir="ltr">${ctrl}<span class="ltag">EN</span></div></div>${old ? `<small class="hint old-ar">${esc(t('oldArabic'))} <bdi>${esc(old)}</bdi></small>` : ''}${hint ? `<small class="hint">${esc(t(hint))}</small>` : ''}</div>`;
  }
  function selectField(path, val, group, labelKey, { rerender = false, wide = false } = {}) {
    const opts = OPTS[group].map((v) => `<option value="${v}" ${v === (val || '') ? 'selected' : ''}>${esc(t(OPT_PREFIX[group] + v))}</option>`).join('');
    return `<div class="field${wide ? ' wide' : ''}"><label>${L2(labelKey)}</label><select data-path="${path}" ${rerender ? 'data-rerender' : ''}>${opts}</select></div>`;
  }
  const yearInput = (path, val, extra = '') => `<input type="number" inputmode="numeric" min="1950" max="2100" placeholder="YYYY" data-path="${path}" value="${esc(val)}" ${extra}>`;
  const yearField = (path, val, labelKey) => `<div class="field"><label>${L2(labelKey)}</label>${yearInput(path, val)}</div>`;
  function periodField(path, p, labelKey, optional) {
    p = p || {};
    const mode = p.mode === 'year' ? 'year' : 'range';
    const seg = `<div class="seg"><button type="button" class="${mode === 'range' ? 'on' : ''}" data-set="${path}.mode" data-val="range">${esc(t('range'))}</button><button type="button" class="${mode === 'year' ? 'on' : ''}" data-set="${path}.mode" data-val="year">${esc(t('yearOnly'))}</button></div>`;
    const body = mode === 'year'
      ? `<div class="inline"><span>${esc(t('year'))}</span>${yearInput(path + '.year', p.year)}</div>`
      : `<div class="inline"><span>${esc(t('from'))}</span>${yearInput(path + '.from', p.from)}<span>${esc(t('to'))}</span>${yearInput(path + '.to', p.current ? '' : p.to, p.current ? 'disabled' : '')}
         <label class="check"><input type="checkbox" data-path="${path}.current" data-rerender ${p.current ? 'checked' : ''}>${esc(t('current'))}</label></div>`;
    return `<div class="field wide"><label>${L2(labelKey)}${optional ? `<span class="alt">(${esc(t('optional'))})</span>` : ''}</label><div class="stack">${seg}${body}</div></div>`;
  }
  function flexDateField(path, d, labelKey) {
    d = d || {};
    const pr = ['y', 'ym', 'ymd'].includes(d.p) ? d.p : 'y';
    const seg = `<div class="seg">${['y', 'ym', 'ymd'].map((x) => `<button type="button" class="${pr === x ? 'on' : ''}" data-set="${path}.p" data-val="${x}">${esc(t('p_' + x))}</button>`).join('')}</div>`;
    const months = MONTHS[state.uiLang].map((m, i) => `<option value="${i + 1}" ${String(i + 1) === String(d.m) ? 'selected' : ''}>${esc(m)}</option>`).join('');
    const days = Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}" ${String(i + 1) === String(d.d) ? 'selected' : ''}>${i + 1}</option>`).join('');
    return `<div class="field wide"><label>${L2(labelKey)}</label><div class="stack">${seg}<div class="inline">
      ${pr === 'ymd' ? `<span>${esc(t('day'))}</span><select data-path="${path}.d"><option value="">—</option>${days}</select>` : ''}
      ${pr !== 'y' ? `<span>${esc(t('month'))}</span><select data-path="${path}.m"><option value="">—</option>${months}</select>` : ''}
      <span>${esc(t('year'))}</span>${yearInput(path + '.y', d.y)}</div></div></div>`;
  }
  // how a section the user adds will look: small pictures to choose from
  const STYLE_ART = {
    bullets: '<circle cx="6" cy="7" r="2"/><circle cx="6" cy="15" r="2"/><circle cx="6" cy="23" r="2"/><path d="M13 7h25M13 15h20M13 23h23"/>',
    numbered: '<rect x="2" y="3" width="8" height="8" rx="3"/><rect x="2" y="12" width="8" height="8" rx="3"/><rect x="2" y="21" width="8" height="8" rx="3"/><path d="M15 7h23M15 16h18M15 25h21"/>',
    text: '<path d="M3 6h34M3 12h34M3 18h34M3 24h20"/>',
    tags: '<rect class="o" x="2" y="5" width="15" height="9" rx="4.5"/><rect class="o" x="20" y="5" width="18" height="9" rx="4.5"/><rect class="o" x="2" y="18" width="20" height="9" rx="4.5"/>',
    entries: '<path d="M3 6h17M3 12h12M3 21h17M3 27h12"/><rect x="28" y="3" width="10" height="6" rx="3"/><rect x="28" y="18" width="10" height="6" rx="3"/>',
  };
  function styleField(path, v, labelKey) {
    return `<div class="field wide"><label>${L2(labelKey)}</label><div class="sty-row">${CUSTOM_STYLES.map((s) => `<button type="button" class="sty ${s === v ? 'on' : ''}" aria-pressed="${s === v}" data-set="${path}" data-val="${s}"><svg viewBox="0 0 40 32">${STYLE_ART[s]}</svg><span>${esc(t('sty_' + s))}</span></button>`).join('')}</div></div>`;
  }
  function entriesField(path, list, labelKey) {
    list = list || [];
    return `<div class="field wide"><label>${L2(labelKey)}</label><div class="sub-items">${list.map((e, i) => `<div class="sub-item"><div class="sub-head"><span class="item-n">${i + 1}</span>
        <div class="item-actions" data-sub="${path}" data-i="${i}">
          <button type="button" class="ib" data-act="sub-up" title="${esc(t('up'))}" ${i === 0 ? 'disabled' : ''}>${ic('up')}</button>
          <button type="button" class="ib" data-act="sub-down" title="${esc(t('down'))}" ${i === list.length - 1 ? 'disabled' : ''}>${ic('down')}</button>
          <button type="button" class="ib del" data-act="sub-del" title="${esc(t('remove'))}">${ic('trash')}</button></div></div>
        <div class="grid">${CUSTOM_ENTRY.map((f) => fieldHTML(`${path}.${i}`, f, e)).join('')}</div></div>`).join('')}
      <button type="button" class="add" data-act="sub-add" data-sub="${path}">${ic('plus')}${esc(t('cusAddEntry'))}</button></div></div>`;
  }
  function fieldHTML(base, f, item) {
    if (f.showIf && !f.showIf(item)) return '';
    const path = `${base}.${f.k}`;
    const v = item[f.k];
    switch (f.type) {
      case 'text': return biField(path, v, f.label, { hint: f.hint, wide: f.wide });
      case 'textarea': return biField(path, v, f.label, { textarea: true, hint: typeof f.hint === 'function' ? f.hint(item) : f.hint, wide: true });
      case 'style': return styleField(path, v, f.label);
      case 'entries': return entriesField(path, v, f.label);
      case 'select': return selectField(path, v, f.opts, f.label, { rerender: f.rerender, wide: f.wide });
      case 'year': return yearField(path, v, f.label);
      case 'period': return periodField(path, v, f.label, f.optionalField);
      case 'flexdate': return flexDateField(path, v, f.label);
    }
    return '';
  }
  function itemTitle(sec, item) {
    const { tx, optLabel } = CVFMT; const lang = state.uiLang;
    let s;
    if (sec.key === 'qualifications') s = [item.degree === 'other' ? tx(item.degreeOther, lang) : optLabel('degree', item.degree, lang), tx(item.major, lang)].filter(Boolean).join(' – ');
    else if (sec.key === 'experience' || sec.key === 'service') s = [optLabel(sec.key === 'service' ? 'serviceType' : 'expType', item.type, lang), tx(item.title, lang)].filter(Boolean).join(' – ');
    else { const f = sec.fields.find((x) => x.type === 'text' || x.type === 'textarea'); s = f ? tx(item[f.k], lang) : ''; }
    return s.length > 70 ? s.slice(0, 70) + '…' : s;
  }

  const fi = (k) => `<span class="fi">${CV_ICON[k]}</span>`;
  const PROFILE_FIELDS = ['linkedin', 'scholar', 'scopus'], PROFILE_EG = { linkedin: 'linkedin.com/in/your-name', scholar: 'scholar.google.com/citations?user=…', scopus: '57200000000' };
  const profileBad = (k, v) => { const x = CVFMT.profile(k, v); return !!x && !x.href; };
  function personalForm() {
    const p = state.personal;
    const orcidOk = !p.orcid || /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(p.orcid);
    const emailOk = !p.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email);
    const emailCls = emailOk ? (!p.email || /@uj\.edu\.sa$/i.test(p.email) ? '' : 'warn') : 'bad';
    const c = p.crop || { z: 1, x: 50, y: 50 };
    const upload = hasContent() ? '' : `<div class="up-card">${ic('upload')}<div><strong>${esc(t('upCardT'))}</strong><span>${esc(t('upCardS'))}</span></div><button type="button" class="b primary sm" data-act="upload">${esc(t('open'))}</button></div>`;
    return `${upload}<div class="panel photo-panel">
        <label class="drop ${p.photo ? 'has' : ''}" id="photoDrop">${p.photo ? `<img src="${p.photo}" alt="">` : ic('camera')}<input type="file" accept="image/*" id="photoInput" hidden></label>
        <div class="photo-ctl">
          <div class="photo-title">${L2('photo')}</div>
          ${p.photoSrc ? `
            <div class="slider"><span>${esc(t('photoZoom'))}</span><input type="range" min="1" max="3" step="0.02" value="${c.z}" data-crop="z"></div>
            <div class="slider"><span>${esc(t('photoX'))}</span><input type="range" min="0" max="100" step="1" value="${c.x}" data-crop="x"></div>
            <div class="slider"><span>${esc(t('photoY'))}</span><input type="range" min="0" max="100" step="1" value="${c.y}" data-crop="y"></div>
            <div class="row"><button type="button" class="b sm" data-act="pickPhoto">${esc(t('changePhoto'))}</button><button type="button" class="b sm danger" data-act="removePhoto">${esc(t('removePhoto'))}</button></div>`
          : `<p>${esc(t('dropPhoto'))}</p><div class="row"><button type="button" class="b sm quiet" data-act="pickPhoto">${esc(t('choosePhoto'))}</button></div>`}
        </div>
      </div>
      <div class="panel"><div class="grid">
        ${selectField('personal.honorific', p.honorific, 'honorific', 'honorific')}
        ${selectField('personal.rank', p.rank, 'rank', 'rank')}
        ${biField('personal.name', p.name, 'name', { req: true, wide: true })}
        ${biField('personal.nationality', p.nationality, 'nationality')}
        ${biField('personal.college', p.college, 'college')}
        ${biField('personal.department', p.department, 'department')}
      </div></div>
      <div class="panel"><div class="grid">
        <div class="field"><label>${fi('phone')}${L2('phone')}</label><input type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="+966 5X XXX XXXX" data-path="personal.phone" value="${esc(p.phone)}">
          <label class="check"><input type="checkbox" data-path="personal.waDiff" data-rerender ${p.waDiff ? 'checked' : ''}>${esc(t('waDiff'))}</label>${p.waDiff ? '' : `<small class="hint">${esc(t('waSame'))}</small>`}</div>
        ${p.waDiff ? `<div class="field"><label>${fi('whatsapp')}${L2('whatsapp')}</label><input type="tel" inputmode="tel" dir="ltr" placeholder="+966 5X XXX XXXX" data-path="personal.whatsapp" value="${esc(p.whatsapp)}"><small class="hint">${esc(t('waHint'))}</small></div>` : ''}
        <div class="field"><label>${fi('mail')}${L2('email')}<b class="req">*</b></label><input type="email" dir="ltr" placeholder="name@uj.edu.sa" data-path="personal.email" data-validate="email" value="${esc(p.email)}">
          <small class="hint ${emailCls}" data-msg="email">${esc(t(emailOk ? 'emailHint' : 'emailBad'))}</small></div>
      </div></div>
      <div class="panel"><div class="panel-t">${esc(t('profiles'))} <small>(${esc(t('optional'))})</small></div><div class="grid">
        <div class="field"><label>${fi('orcid')}${L2('orcid')}</label><input type="text" dir="ltr" placeholder="0000-0000-0000-0000" data-path="personal.orcid" data-validate="orcid" value="${esc(p.orcid)}">
          <small class="hint ${orcidOk ? '' : 'bad'}" data-msg="orcid">${esc(t(orcidOk ? 'orcidHint' : 'orcidBad'))}</small></div>
        ${PROFILE_FIELDS.map((k) => `<div class="field"><label>${fi(k)}${L2('pf_' + k)}</label><input type="text" inputmode="${k === 'scopus' ? 'text' : 'url'}" autocapitalize="off" autocomplete="off" spellcheck="false" dir="ltr" placeholder="${PROFILE_EG[k]}" data-path="personal.${k}" data-validate="${k}" value="${esc(p[k])}">
          <small class="hint${profileBad(k, p[k]) ? ' warn' : ''}" data-msg="${k}">${esc(t(k + (profileBad(k, p[k]) ? 'Bad' : 'Hint')))}</small></div>`).join('')}
      </div></div>`;
  }

  function listForm(sec) {
    const list = state[sec.key];
    const head = sec.key === 'publications'
      ? `<div class="sec-tools"><button type="button" class="b sm quiet" data-act="orcid">${ic('cloud')}<span>${esc(t('importOrcid'))}</span></button></div>` : '';
    const items = list.map((item, idx) => {
      const title = itemTitle(sec, item);
      return `<div class="item ${sec.compact ? 'compact' : ''}" data-sec="${sec.key}" data-idx="${idx}">
        <div class="item-head">
          <span class="item-n">${idx + 1}</span>
          <span dir="auto" class="item-title ${title ? '' : 'ph'}">${esc(title || t('sec_' + sec.key))}</span>
          <div class="item-actions">${actions(idx, list.length)}</div>
        </div>
        <div class="item-body"><div class="grid">${sec.fields.map((f) => fieldHTML(`${sec.key}.${idx}`, f, item)).join('')}</div></div>
        ${sec.compact ? `<div class="item-actions">${actions(idx, list.length, true)}</div>` : ''}
      </div>`;
    }).join('');
    const tip = POINT_SECS.includes(sec.key) ? `<p class="pts-tip">${esc(t(REFS.includes(sec.key) ? 'ptsTip_' + sec.key : 'ptsTip'))}</p>` : '';
    return `${head}${tip}${list.length ? `<div class="items">${items}</div>` : `<div class="empty"><strong>${esc(t('emptySection'))}</strong>${sec.key === 'custom' ? esc(t('cusEmpty')) : sec.optional ? esc(t('optionalSec')) : ''}</div>`}
      <button type="button" class="add" data-act="add" data-sec="${sec.key}">${ic('plus')}${esc(t(sec.key === 'custom' ? 'cusAdd' : 'add'))}</button>`;
  }
  function actions(idx, n, compact) {
    return `${compact ? '' : `<button type="button" class="ib" data-act="dup" title="${esc(t('duplicate'))}">${ic('copy')}</button>`}
      <button type="button" class="ib" data-act="up" title="${esc(t('up'))}" ${idx === 0 ? 'disabled' : ''}>${ic('up')}</button>
      <button type="button" class="ib" data-act="down" title="${esc(t('down'))}" ${idx === n - 1 ? 'disabled' : ''}>${ic('down')}</button>
      <button type="button" class="ib del" data-act="remove" title="${esc(t('remove'))}">${ic('trash')}</button>`;
  }

  function renderForm() {
    const key = state.activeSec;
    const sec = ALL_SECS.find((s) => s.key === key);
    const i = ALL_SECS.indexOf(sec);
    const prev = ALL_SECS[i - 1], next = ALL_SECS[i + 1];
    const chevNext = state.uiLang === 'ar' ? 'chevE' : 'chevS', chevPrev = state.uiLang === 'ar' ? 'chevS' : 'chevE';
    $('#form').innerHTML = `
      <div class="f-head"><div><h1>${esc(t('sec_' + key))}</h1><span class="alt">${esc(t('sec_' + key, otherUi()))}</span></div></div>
      ${key === 'getapp' ? GETAPP.html(state.uiLang, { sel: getDev || DEVICE, device: DEVICE, mobile: IS_MOBILE, canInstall: !!installMode() })
        : `<p class="en-note" role="note"><b>EN</b><span><strong>${esc(t('enNoteT'))}</strong> ${esc(t('enNoteS'))}</span></p>${key === 'personal' ? personalForm() : listForm(sec)}`}
      <div class="f-nav">
        ${prev ? `<button type="button" class="b" data-goto="${prev.key}">${ic(chevPrev)}<span>${esc(t('sec_' + prev.key))}</span></button>` : '<span></span>'}
        ${next ? `<button type="button" class="b" data-goto="${next.key}"><span>${esc(t('sec_' + next.key))}</span>${ic(chevNext)}</button>` : '<span></span>'}
      </div>`;
  }

  /* ---------- "Get the app" section ---------- */
  let getDev = ''; // device picked by hand; otherwise the one in use
  function openGetApp() { getDev = ''; if (narrow()) setTab('edit'); goto('getapp'); }

  function newItem(sec) {
    const it = { id: uid() };
    for (const f of sec.fields) {
      if (f.type === 'style') { it[f.k] = CUSTOM_STYLES[0]; continue; }
      if (f.type === 'entries') { it[f.k] = [newItem({ fields: CUSTOM_ENTRY })]; continue; }
      if (f.type === 'text' || f.type === 'textarea') it[f.k] = bi();
      else if (f.type === 'select') it[f.k] = OPTS[f.opts][0];
      else if (f.type === 'period') it[f.k] = { mode: 'range', from: '', to: '', current: false, year: '' };
      else if (f.type === 'flexdate') it[f.k] = { p: 'y', y: '', m: '', d: '' };
      else it[f.k] = '';
    }
    return it;
  }

  /* ---------- English only: Arabic letters are refused as they are typed or pasted ---------- */
  let enTimer;
  function guardEnglish(el) {
    const raw = el.value, clean = CVFMT.toEn(raw);
    if (clean === raw) { if (el.classList.contains('en-bad')) clearEnWarn(); return; }
    const caret = el.selectionStart; // null for e-mail fields
    el.value = clean;
    if (caret != null) { const p = Math.min(clean.length, CVFMT.toEn(raw.slice(0, caret)).length); el.setSelectionRange(p, p); }
    if (CVFMT.hasArabic(raw)) warnEnglish(el);
  }
  function clearEnWarn() { clearTimeout(enTimer); $$('.en-warn').forEach((x) => x.remove()); $$('.en-bad').forEach((x) => x.classList.remove('en-bad')); }
  function warnEnglish(el) {
    clearTimeout(enTimer);
    if (!el.classList.contains('en-bad')) {
      clearEnWarn();
      el.classList.add('en-bad');
      el.closest('.field').insertAdjacentHTML('beforeend', `<small class="hint bad en-warn" role="alert">${esc(t('enWarn'))}</small>`);
    }
    enTimer = setTimeout(clearEnWarn, 6000);
  }

  /* ---------- form events ---------- */
  const pane = $('#formPane');
  pane.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.crop) { state.personal.crop = Object.assign({ z: 1, x: 50, y: 50 }, state.personal.crop, { [el.dataset.crop]: +el.value }); scheduleCrop(); return; }
    const path = el.dataset.path;
    if (!path) return;
    if (el.matches('input[type=text],input[type=tel],input[type=email],textarea')) guardEnglish(el);
    let val = el.type === 'checkbox' ? el.checked : el.value;
    if (el.dataset.validate === 'orcid') {
      const digits = val.toUpperCase().replace(/[^\dX]/g, '').slice(0, 16);
      const f = digits.replace(/(.{4})(?=.)/g, '$1-');
      if (f !== val) { el.value = f; val = f; }
      const ok = !val || val.length < 19 || /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(val);
      const m = $('[data-msg="orcid"]'); m.className = 'hint' + (ok ? '' : ' bad'); m.textContent = t(ok ? 'orcidHint' : 'orcidBad');
    }
    if (PROFILE_FIELDS.includes(el.dataset.validate)) {
      const k = el.dataset.validate, bad = profileBad(k, val), m = $(`[data-msg="${k}"]`);
      m.className = 'hint' + (bad ? ' warn' : ''); m.textContent = t(k + (bad ? 'Bad' : 'Hint'));
    }
    if (el.dataset.validate === 'email') {
      const ok = !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      const m = $('[data-msg="email"]'); m.className = 'hint' + (ok ? (!val || /@uj\.edu\.sa$/i.test(val) ? '' : ' warn') : ' bad'); m.textContent = t(ok ? 'emailHint' : 'emailBad');
    }
    setPath(state, path, val);
    const item = el.closest('.item');
    if (item) {
      const sec = SECTIONS.find((s) => s.key === item.dataset.sec);
      const ttl = item.querySelector('.item-title');
      if (ttl) { const s = itemTitle(sec, state[sec.key][+item.dataset.idx]); ttl.textContent = s || t('sec_' + sec.key); ttl.classList.toggle('ph', !s); }
    }
    changed({ form: el.hasAttribute('data-rerender') });
    if (path === 'personal.waDiff' && val) $('[data-path="personal.whatsapp"]').focus();
  });
  /* ---------- lists: one row per point ---------- */
  const pointRow = (el) => { const m = /^(skills|interests|publications|books)\.(\d+)\.text\.en$/.exec((el.dataset && el.dataset.path) || ''); return m && { key: m[1], idx: +m[2] }; };
  function putRows(el, row, texts, focusIdx, caret) {
    clearTimeout(histTimer); commitHistory(); // so one undo takes the whole step back
    const list = state[row.key];
    list[row.idx].text = Object.assign({ ar: '' }, list[row.idx].text, { en: texts[0] });
    list.splice(row.idx + 1, 0, ...texts.slice(1).map((en) => ({ id: uid(), text: { ar: '', en } })));
    changed({ form: true });
    const f = $(`[data-path="${row.key}.${row.idx + focusIdx}.text.en"]`);
    f.focus({ preventScroll: true }); f.setSelectionRange(caret, caret); f.scrollIntoView({ block: 'nearest' });
  }
  // A one-line field would glue the lines of a pasted list together, so each line gets its own row.
  pane.addEventListener('paste', (e) => {
    const el = e.target, row = pointRow(el), raw = row && e.clipboardData && e.clipboardData.getData('text/plain');
    if (!raw) return;
    const parts = CVFMT.points(raw, REFS.includes(row.key)).map(CVFMT.toEn).map((x) => x.trim()).filter(Boolean);
    if (parts.length < 2) return;
    e.preventDefault();
    const tail = el.value.slice(el.selectionEnd), last = parts.length - 1;
    parts[0] = el.value.slice(0, el.selectionStart) + parts[0];
    const caret = parts[last].length; parts[last] += tail;
    putRows(el, row, parts, last, caret);
    if (CVFMT.hasArabic(raw)) warnEnglish(document.activeElement);
    toast(t('ptsAdded').replace('#', parts.length));
  });
  // Enter ends this point and starts the next one
  pane.addEventListener('keydown', (e) => {
    const row = e.key === 'Enter' && !e.isComposing && !e.shiftKey && e.target.matches('input') && pointRow(e.target);
    if (!row) return;
    e.preventDefault();
    const el = e.target;
    if (!el.value.trim()) return;
    putRows(el, row, [el.value.slice(0, el.selectionStart).trim(), el.value.slice(el.selectionEnd).trim()], 1, 0);
  });
  pane.addEventListener('click', (e) => {
    const setBtn = e.target.closest('[data-set]');
    if (setBtn) { setPath(state, setBtn.dataset.set, setBtn.dataset.val); changed({ form: true }); return; }
    const g = e.target.closest('[data-goto]');
    if (g) { goto(g.dataset.goto); return; }
    const dev = e.target.closest('[data-dev]');
    if (dev) { getDev = dev.dataset.dev; renderForm(); return; }
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === 'install') { doInstall(); return; }
    if (act === 'whatsapp') { sendWhatsApp(); return; }
    if (act === 'copylink') { copyLink(); return; }
    if (act === 'pickPhoto') { $('#photoInput').click(); return; }
    if (act === 'removePhoto') { Object.assign(state.personal, { photo: '', photoSrc: '', crop: { z: 1, x: 50, y: 50 } }); changed({ form: true }); return; }
    if (act === 'orcid') { importOrcid(); return; }
    if (act === 'upload') { $('#fileOpen').click(); return; }
    if (act.startsWith('sub-')) { // entries inside one of the user's own sections
      const box = btn.closest('[data-sub]'), list = getPath(state, box.dataset.sub), i = +box.dataset.i;
      if (act === 'sub-add') list.push(newItem({ fields: CUSTOM_ENTRY }));
      if (act === 'sub-del') list.splice(i, 1);
      const j = act === 'sub-up' ? i - 1 : act === 'sub-down' ? i + 1 : -1;
      if (j >= 0 && j < list.length) [list[i], list[j]] = [list[j], list[i]];
      changed({ form: true });
      return;
    }
    if (act === 'add') {
      const sec = SECTIONS.find((s) => s.key === btn.dataset.sec);
      state[sec.key].push(newItem(sec));
      changed({ form: true });
      const items = $$('#form .item'); const last = items[items.length - 1];
      if (last) { last.scrollIntoView({ behavior: 'smooth', block: 'center' }); const f = last.querySelector('input[type=text],textarea'); if (f) f.focus({ preventScroll: true }); }
      return;
    }
    const item = btn.closest('.item'); if (!item) return;
    const list = state[item.dataset.sec]; const idx = +item.dataset.idx;
    if (act === 'remove') list.splice(idx, 1);
    if (act === 'dup') list.splice(idx + 1, 0, Object.assign(JSON.parse(JSON.stringify(list[idx])), { id: uid() }));
    if (act === 'up' && idx > 0) [list[idx - 1], list[idx]] = [list[idx], list[idx - 1]];
    if (act === 'down' && idx < list.length - 1) [list[idx + 1], list[idx]] = [list[idx], list[idx + 1]];
    changed({ form: true });
  });
  pane.addEventListener('change', (e) => { if (e.target.id === 'photoInput' && e.target.files[0]) readPhoto(e.target.files[0]); });
  pane.addEventListener('dragover', (e) => { const d = e.target.closest('#photoDrop'); if (d) { e.preventDefault(); d.classList.add('over'); } });
  pane.addEventListener('dragleave', (e) => { const d = e.target.closest('#photoDrop'); if (d) d.classList.remove('over'); });
  pane.addEventListener('drop', (e) => {
    const d = e.target.closest('#photoDrop'); if (!d) return;
    e.preventDefault(); d.classList.remove('over');
    const f = e.dataTransfer.files[0]; if (f && f.type.startsWith('image/')) readPhoto(f);
  });

  /* ---------- photo ---------- */
  function readPhoto(file) {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, 1400 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        state.personal.photoSrc = c.toDataURL('image/jpeg', 0.9);
        state.personal.crop = { z: 1, x: 50, y: 50 };
        cropPhoto().then(() => changed({ form: true }));
      };
      img.onerror = () => toast(t('photoErr'));
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }
  function cropPhoto() {
    return new Promise((res) => {
      const p = state.personal; if (!p.photoSrc) return res();
      const img = new Image();
      img.onload = () => {
        const S = 640, c = p.crop || { z: 1, x: 50, y: 50 };
        const base = Math.min(img.width, img.height) / c.z;
        const sx = (img.width - base) * (c.x / 100), sy = (img.height - base) * (c.y / 100);
        const cv = document.createElement('canvas'); cv.width = cv.height = S;
        cv.getContext('2d').drawImage(img, sx, sy, base, base, 0, 0, S, S);
        p.photo = cv.toDataURL('image/jpeg', 0.9);
        const dropImg = $('#photoDrop img'); if (dropImg) dropImg.src = p.photo;
        res();
      };
      img.src = p.photoSrc;
    });
  }
  let cropRaf;
  function scheduleCrop() { cancelAnimationFrame(cropRaf); cropRaf = requestAnimationFrame(() => cropPhoto().then(() => changed({ rail: false }))); }

  /* ---------- ORCID ---------- */
  async function importOrcid() {
    const id = state.personal.orcid;
    if (!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(id || '')) { toast(t('orcidNeeded')); return; }
    busy(true, t('importing'));
    try {
      const res = await fetch(`https://pub.orcid.org/v3.0/${id}/works`, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      const existing = new Set(state.publications.map((p) => (CVFMT.tx(p.text, 'en') || '').toLowerCase()));
      let added = 0, arabic = 0;
      for (const g of data.group || []) {
        const w = (g['work-summary'] || [])[0]; if (!w) continue;
        const title = w.title && w.title.title && w.title.title.value; if (!title) continue;
        const journal = w['journal-title'] && w['journal-title'].value;
        const year = w['publication-date'] && w['publication-date'].year && w['publication-date'].year.value;
        const doiObj = ((w['external-ids'] || {})['external-id'] || []).find((x) => x['external-id-type'] === 'doi');
        const doi = doiObj && doiObj['external-id-value'];
        const text = `${title}${journal ? `. ${journal}` : ''}${year ? ` (${year})` : ''}.${doi ? ` https://doi.org/${doi}` : ''}`;
        if (CVFMT.hasArabic(title)) { arabic++; continue; }
        if ([...existing].some((e) => e.includes(title.toLowerCase()))) continue;
        state.publications.push({ id: uid(), text: { ar: '', en: CVFMT.toEn(text) } });
        existing.add(text.toLowerCase()); added++;
      }
      changed({ form: true });
      toast((added ? `${t('orcidImported')} ${added}` : t('orcidNone')) + (arabic ? ` (${t('orcidArabic')} ${arabic})` : ''));
    } catch (err) { toast(t('orcidFail')); } finally { busy(false); }
  }

  /* ================= preview ================= */
  let pvTimer, pvDirty = false;
  const narrow = () => matchMedia('(max-width:980px)').matches;
  const previewHidden = () => narrow() && !document.body.classList.contains('show-preview');
  // On phones the preview is a separate tab: skip rendering it until it is shown.
  function schedulePreview() {
    clearTimeout(pvTimer);
    if (previewHidden()) { pvDirty = true; return; }
    pvTimer = setTimeout(() => requestAnimationFrame(renderPreview), 120);
  }
  const ZOOMS = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.15, 1.3, 1.5];
  let sessZoom = null; // phones: zoom chosen in this visit only; the page always starts fitted to the screen
  function fitZoom() {
    const el = $('#pagesScroll');
    const w = (el.clientWidth || innerWidth) - (narrow() ? 20 : 40);
    const fit = Math.max(0.25, Math.min(1, w / 794));
    const manual = narrow() ? sessZoom : state.zoom;
    return typeof manual === 'number' && manual > 0 ? manual : fit;
  }
  function applyZoom() { const z = fitZoom(); $('#pages').style.zoom = z; $('#zoomLabel').textContent = Math.round(z * 100) + '%'; }
  function renderPreview() {
    pvDirty = false;
    $('#previewTabs').innerHTML = '<span class="tab-label">English</span>';
    applyZoom();
    const pages = buildPages(state, 'en', $('#pages'));
    $('#pageCount').textContent = pages.length === 1 ? t('pageOne') : `${pages.length} ${t('pages')}`;
  }
  $$('[data-zoom]').forEach((b) => b.addEventListener('click', () => {
    const dir = +b.dataset.zoom;
    if (!dir) { if (narrow()) sessZoom = null; else state.zoom = null; persist(); applyZoom(); return; }
    const cur = fitZoom();
    const next = dir > 0 ? ZOOMS.find((z) => z > cur + 0.001) : [...ZOOMS].reverse().find((z) => z < cur - 0.001);
    if (narrow()) sessZoom = next || cur; else state.zoom = next || cur;
    persist(); applyZoom();
  }));
  let rzTimer;
  window.addEventListener('resize', () => { clearTimeout(rzTimer); rzTimer = setTimeout(() => { applyZoom(); scaleThumbs(); }, 80); });

  /* ================= template gallery ================= */
  let gFilter = { layout: '', palette: '' };
  let thumbObserver;
  function openGallery() { $('#gallery').hidden = false; renderGallery(); const on = $('.tcard.on'); if (on) on.scrollIntoView({ block: 'center' }); }
  function closeGallery() { $('#gallery').hidden = true; $('#gallery').classList.remove('cust-open'); if (thumbObserver) thumbObserver.disconnect(); $('#galleryGrid').innerHTML = ''; }
  $('#galleryClose').addEventListener('click', closeGallery);
  $('#custToggle').addEventListener('click', (e) => { e.stopPropagation(); $('#gallery').classList.toggle('cust-open'); });
  $('#gallery').addEventListener('click', (e) => {
    if ($('#gallery').classList.contains('cust-open') && !e.target.closest('#customize') && !e.target.closest('#custToggle')) { $('#gallery').classList.remove('cust-open'); e.stopImmediatePropagation(); }
  }, true);
  function renderGallery() {
    const ui = state.uiLang === 'ar' ? 0 : 1;
    const oneLayout = CV_LAYOUTS.length < 2;
    $('#layoutChips').hidden = oneLayout;
    $('#layoutChips').innerHTML = oneLayout ? '' : `<button type="button" data-fl="" class="${gFilter.layout ? '' : 'on'}">${esc(t('allLayouts'))}</button>` +
      CV_LAYOUTS.map((l) => `<button type="button" data-fl="${l.key}" class="${gFilter.layout === l.key ? 'on' : ''}">${esc(l.name[ui])}</button>`).join('');
    $('#paletteSwatches').innerHTML = `<button type="button" class="all ${gFilter.palette ? '' : 'on'}" data-fp="">${esc(t('allColors'))}</button>` +
      CV_PALETTES.map((p) => `<button type="button" data-fp="${p.key}" class="${gFilter.palette === p.key ? 'on' : ''}" title="${esc(p.name[ui])}"><i style="background:${p.p}"></i><i style="background:${p.a}"></i></button>`).join('');
    const list = TEMPLATES.filter((x) => (!gFilter.layout || x.layout.key === gFilter.layout) && (!gFilter.palette || x.palette.key === gFilter.palette));
    $('#galleryGrid').innerHTML = list.map((x) => `<button type="button" class="tcard ${x.id === state.design.template ? 'on' : ''}" data-tpl="${x.id}">
        <div class="tthumb">${x.id === state.design.template ? `<span class="badge">${esc(t('inUse'))}</span>` : ''}<div class="tpage"></div></div>
        <div class="tcap"><strong>${esc(t('templateN'))} ${x.n}</strong><span>${oneLayout ? '' : esc(x.layout.name[ui]) + '، '}${esc(x.palette.name[ui])}</span></div>
      </button>`).join('');
    renderCustomize();
    if (thumbObserver) thumbObserver.disconnect();
    thumbObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { drawThumb(en.target); thumbObserver.unobserve(en.target); } });
    }, { root: $('#galleryGrid'), rootMargin: '300px' });
    $$('#galleryGrid .tcard').forEach((c) => thumbObserver.observe(c));
  }
  // Gallery previews always show a photo, so every colour shows where the picture sits.
  const AVATAR = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#DCE8EE"/><circle cx="100" cy="78" r="38" fill="#9FB7C2"/><path d="M28 200c6-44 36-70 72-70s66 26 72 70z" fill="#9FB7C2"/></svg>');
  function thumbData() {
    const hasData = CVFMT.tx(state.personal.name, 'ar') || state.qualifications.length;
    const s = hasData ? Object.assign({}, state) : Object.assign(SAMPLE_CV(), { design: state.design });
    s.personal = Object.assign({}, hasData ? state.personal : s.personal, { photo: state.personal.photo || AVATAR });
    if (s.design && s.design.photoShape === 'none') s.design = Object.assign({}, s.design, { photoShape: 'auto' });
    return s;
  }
  function drawThumb(card) {
    const host = card.querySelector('.tpage');
    buildPages(thumbData(), 'en', host, { templateId: card.dataset.tpl, maxPages: 1 });
    scaleThumb(card);
  }
  function scaleThumb(card) {
    const th = card.querySelector('.tthumb'), host = card.querySelector('.tpage');
    host.style.transform = `scale(${th.clientWidth / 793.7})`;
  }
  function scaleThumbs() { if (!$('#gallery').hidden) $$('#galleryGrid .tcard').forEach(scaleThumb); }
  $('#gallery').addEventListener('click', (e) => {
    const fl = e.target.closest('[data-fl]'); if (fl) { gFilter.layout = fl.dataset.fl; renderGallery(); return; }
    const fp = e.target.closest('[data-fp]'); if (fp) { gFilter.palette = fp.dataset.fp; renderGallery(); return; }
    const card = e.target.closest('[data-tpl]');
    if (card) {
      state.design.template = card.dataset.tpl;
      $$('#galleryGrid .tcard').forEach((c) => { c.classList.toggle('on', c === card); const b = c.querySelector('.badge'); if (b) b.remove(); });
      card.querySelector('.tthumb').insertAdjacentHTML('afterbegin', `<span class="badge">${esc(t('inUse'))}</span>`);
      changed();
    }
  });

  function renderCustomize() {
    const d = state.design;
    const seg = (key, vals) => `<div class="seg">${vals.map((v) => `<button type="button" class="${d[key] === v ? 'on' : ''}" data-design="${key}" data-val="${v}">${esc(t((key === 'density' ? 'd_' : 'shape_') + v))}</button>`).join('')}</div>`;
    const order = fullOrder(state);
    const hidden = new Set(d.hidden);
    const nameOf = (k) => (k.startsWith('c_') ? CVFMT.tx(state.custom.find((c) => 'c_' + c.id === k).title) || t('cusUntitled') : t('sec_' + k));
    $('#customize').innerHTML = `<h3>${esc(t('customize'))}</h3>
      <div class="grp"><label>${esc(t('density'))}</label>${seg('density', ['compact', 'normal', 'airy'])}</div>
      <div class="grp"><label>${esc(t('photoShape'))}</label>${seg('photoShape', ['auto', 'circle', 'rounded', 'square', 'none'])}</div>
      <div class="grp"><label>${esc(t('secOrder'))}</label><div class="order">${order.map((k, i) => `
        <div class="order-row ${hidden.has(k) ? 'off' : ''}" data-ok="${k}">
          <span>${esc(nameOf(k))}</span>
          <button type="button" class="ib" data-ord="vis" title="${esc(t(hidden.has(k) ? 'hiddenLbl' : 'shown'))}">${ic(hidden.has(k) ? 'eyeOff' : 'eye')}</button>
          <button type="button" class="ib" data-ord="up" ${i === 0 ? 'disabled' : ''}>${ic('up')}</button>
          <button type="button" class="ib" data-ord="down" ${i === order.length - 1 ? 'disabled' : ''}>${ic('down')}</button>
        </div>`).join('')}</div></div>`;
  }
  $('#customize').addEventListener('click', (e) => {
    const b = e.target.closest('[data-design]');
    const d = state.design;
    if (b) { d[b.dataset.design] = b.dataset.val; afterDesign(); return; }
    const o = e.target.closest('[data-ord]'); if (!o) return;
    const key = o.closest('[data-ok]').dataset.ok;
    const order = fullOrder(state);
    const i = order.indexOf(key);
    if (o.dataset.ord === 'vis') d.hidden = d.hidden.includes(key) ? d.hidden.filter((k) => k !== key) : [...d.hidden, key];
    if (o.dataset.ord === 'up' && i > 0) [order[i - 1], order[i]] = [order[i], order[i - 1]];
    if (o.dataset.ord === 'down' && i < order.length - 1) [order[i + 1], order[i]] = [order[i], order[i + 1]];
    d.order = order; afterDesign();
  });
  function afterDesign() {
    renderCustomize(); changed();
    // redraw visible thumbnails with the new settings
    $$('#galleryGrid .tcard').forEach((c) => { const r = c.getBoundingClientRect(); if (r.bottom > -300 && r.top < innerHeight + 300) drawThumb(c); else { c.querySelector('.tpage').innerHTML = ''; thumbObserver.observe(c); } });
  }

  /* ================= toolbar actions ================= */
  let collect = null; // phones: exported files are gathered and offered in the "files ready" sheet
  function download(blob, name) {
    if (collect) { collect.push(new File([blob], name, { type: blob.type || 'application/octet-stream' })); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  function baseName(lang) {
    const n = CVFMT.tx(state.personal.name, lang || 'en') || 'CV';
    return ('CV_' + n).replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '_').slice(0, 80);
  }
  function saveFile() {
    const data = Object.assign({}, state, { app: 'uj-faculty-cv', appVersion: '1.0', savedAt: new Date().toISOString() });
    download(new Blob([JSON.stringify(data)], { type: 'application/json' }), baseName() + '.json');
    toast(t('saved'));
  }
  $('#btnSave').addEventListener('click', saveFile);
  $('#btnUndo').addEventListener('click', undo);
  $('#btnRedo').addEventListener('click', redo);

  const more = $('#moreMenu');
  $('#btnMore').addEventListener('click', (e) => { e.stopPropagation(); more.hidden = !more.hidden; });
  document.addEventListener('click', () => { more.hidden = true; });
  more.addEventListener('click', (e) => {
    const b = e.target.closest('[data-menu]'); if (!b) return;
    more.hidden = true;
    const m = b.dataset.menu;
    if (m === 'open') $('#fileOpen').click();
    if (m === 'about') $('#aboutDialog').showModal();
    if (m === 'help') openHelp();
    if (m === 'getapp') openGetApp();
    if (m === 'sample' && confirm(t('sampleConfirm'))) replaceDoc(normalize(Object.assign(SAMPLE_CV(), { design: state.design })));
    if (m === 'reset' && confirm(t('resetConfirm'))) replaceDoc(blank());
  });
  function replaceDoc(next) {
    UI_FIELDS.forEach((k) => { if (k !== 'activeSec') next[k] = state[k]; });
    commitHistory(); undoStack.push(lastSnap); redoStack = [];
    state = next; lastSnap = docSnap(); persist(); renderAll(); updateHistBtns();
  }
  /* ---------- upload a CV made here (PDF, PNG or .json) and carry on editing ---------- */
  function hasContent() {
    const p = state.personal;
    return SECTION_KEYS.some((k) => state[k].length) || !!(p.photo || p.phone || p.whatsapp || p.email || p.orcid || p.linkedin || p.scholar || p.scopus || p.rank || p.honorific || [p.name, p.nationality, p.college, p.department].some((x) => CVFMT.tx(x) || (x && x.ar)));
  }
  // What travels inside an exported file: only what the CV shows. Hidden sections, the uncropped photo and old Arabic
  // text stay out, because the file is usually sent to other people. The .json copy keeps everything.
  function carried() {
    const c = JSON.parse(JSON.stringify(state));
    UI_FIELDS.forEach((k) => delete c[k]);
    const hidden = new Set(c.design.hidden);
    SECTION_KEYS.forEach((k) => { if (hidden.has(k)) c[k] = []; });
    c.custom = c.custom.filter((s) => !hidden.has('c_' + s.id));
    c.design.hidden = [];
    delete c.personal.photoSrc; delete c.personal.crop;
    if (!CVFMT.waNumber(c.personal)) { c.personal.waDiff = false; c.personal.whatsapp = ''; }
    if (c.design.photoShape === 'none') c.personal.photo = '';
    (function strip(o) { for (const v of Object.values(o)) if (v && typeof v === 'object') { if ('ar' in v && 'en' in v) v.ar = ''; strip(v); } })(c);
    return JSON.stringify(Object.assign(c, { app: 'uj-faculty-cv', appVersion: '1.0', savedAt: new Date().toISOString() }));
  }
  $('#btnOpen').addEventListener('click', () => $('#fileOpen').click());
  $('#fileOpen').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      const exported = CARRY.isPdf(bytes) || CARRY.isPng(bytes);
      const txt = exported ? CARRY.extract(bytes) : new TextDecoder().decode(bytes);
      if (exported && !txt) { toast(t('openNoData'), 9000); return; }
      const obj = JSON.parse(txt);
      if (!obj || typeof obj !== 'object' || !obj.personal) throw new Error('bad');
      const next = normalize(obj);
      if (hasContent() && !confirm(t('openConfirm'))) return;
      next.activeSec = 'personal';
      replaceDoc(next); toast(t('loaded'), 4500);
    } catch (err) { toast(t('openErr'), 5000); } finally { e.target.value = ''; }
  });

  /* ---------- print ---------- */
  async function fillPrintArea(ls) {
    await document.fonts.ready;
    const area = $('#printArea'); area.innerHTML = '';
    for (const l of ls) { const w = document.createElement('div'); area.appendChild(w); buildPages(state, l, w); }
    await waitImages(area);
    document.body.classList.add('printing');
  }
  function clearPrintArea() { document.body.classList.remove('printing'); $('#printArea').innerHTML = ''; }
  async function doPrint() { await fillPrintArea(langs()); window.print(); }
  $('#btnPrint').addEventListener('click', doPrint);
  // printing from the browser's own menu: without this the page would come out blank
  window.addEventListener('beforeprint', () => { if (document.body.classList.contains('printing')) return; buildPages(state, 'en', $('#printArea')); document.body.classList.add('printing'); });
  window.addEventListener('afterprint', clearPrintArea);

  /* ---------- export ---------- */
  const dlg = $('#dlDialog');
  const desktop = window.desktop && window.desktop.savePDF ? window.desktop : null;
  $('#btnDownload').addEventListener('click', () => {
    $('#vecRow').hidden = !desktop;
    dlg.showModal();
  });
  dlg.addEventListener('close', async () => {
    if (dlg.returnValue !== 'ok') return;
    const fmt = dlg.querySelector('input[name=fmt]:checked').value;
    try { await exportCV(fmt, langs()); toast(t('done')); } catch (err) { console.error(err); toast(t('exportErr') + ': ' + err.message); }
  });
  const waitImages = (root) => Promise.all($$('img', root).map((img) => (img.complete ? 0 : new Promise((r) => { img.onload = img.onerror = r; }))));
  // html2canvas + jsPDF are only parsed when first needed (single-file build stores them as inert text)
  function ensureVendor() {
    if (window.html2canvas && window.jspdf) return Promise.resolve();
    $$('script[type="text/x-lazy"]').forEach((s) => { const n = document.createElement('script'); n.textContent = s.textContent; s.replaceWith(n); });
    if (window.html2canvas && window.jspdf) return Promise.resolve();
    // hosted build: the deferred scripts are still loading, or one was lost to a weak connection, so fetch it again
    const libs = [['html2canvas', 'vendor/html2canvas.min.js'], ['jspdf', 'vendor/jspdf.umd.min.js']];
    const get = (src) => new Promise((res, rej) => { const n = document.createElement('script'); n.src = src; n.onload = res; n.onerror = () => { n.remove(); rej(new Error(t('needNet'))); }; document.head.appendChild(n); });
    const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => window.addEventListener('load', r, { once: true }));
    return loaded.then(() => Promise.all(libs.filter(([k]) => !window[k]).map(([, src]) => get(src).catch(() => get(src)))));
  }
  async function canvases(lang, scale) {
    await ensureVendor();
    const stage = $('#exportStage');
    const pages = buildPages(state, lang, stage);
    await waitImages(stage);
    const out = [];
    for (const p of pages) {
      const box = p.getBoundingClientRect(); // the page becomes a picture, so remember where its links were
      const links = $$('a[href]', p).flatMap((a) => [...a.getClientRects()].map((r) => ({ url: a.href, x: (r.left - box.left) / box.width, y: (r.top - box.top) / box.height, w: r.width / box.width, h: r.height / box.height })));
      const c = await html2canvas(p, { scale, backgroundColor: '#ffffff', logging: false });
      c.cvLinks = links; out.push(c);
    }
    stage.innerHTML = '';
    return out;
  }
  async function exportCV(fmt, ls) {
    busy(true, t('exporting'));
    collect = IS_MOBILE || narrowPhone() ? [] : null;
    try {
      await document.fonts.ready;
      for (const lang of ls) {
        const name = baseName(lang);
        const wantPdf = fmt === 'pdf' || fmt === 'both', wantPng = fmt === 'png' || fmt === 'both';
        if (wantPdf && desktop && $('#vecPdf').checked) {
          await fillPrintArea([lang]);
          try { await desktop.savePDF(name + '.pdf', carried()); } finally { clearPrintArea(); }
        } else if (wantPdf) {
          const cs = await canvases(lang, 2);
          const { jsPDF } = window.jspdf;
          const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
          cs.forEach((c, i) => { if (i) pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, 210, 297, undefined, 'FAST'); c.cvLinks.forEach((l) => pdf.link(l.x * 210, l.y * 297, l.w * 210, l.h * 297, { url: l.url })); });
          pdf.setProperties({ title: name, creator: 'UJ Faculty CV 1.0' });
          download(new Blob([CARRY.embedPdf(new Uint8Array(pdf.output('arraybuffer')), carried())], { type: 'application/pdf' }), name + '.pdf');
        }
        if (wantPng) {
          // keep the stitched image under ~14 MP so phones (iOS Safari caps canvas size) can export long CVs
          const n = buildPages(state, lang, $('#exportStage')).length;
          const pngScale = Math.min(2, Math.sqrt(14e6 / (794 * 1123 * n)));
          const cs = await canvases(lang, pngScale);
          const gap = cs.length > 1 ? 24 : 0, W = cs[0].width;
          const H = cs.reduce((s, c) => s + c.height, 0) + gap * (cs.length - 1);
          const out = document.createElement('canvas'); out.width = W; out.height = H;
          const ctx = out.getContext('2d'); ctx.fillStyle = '#E3EAEE'; ctx.fillRect(0, 0, W, H);
          let y = 0; cs.forEach((c) => { ctx.drawImage(c, 0, y); y += c.height + gap; });
          const png = await new Promise((r) => out.toBlob(r, 'image/png'));
          download(new Blob([CARRY.embedPng(new Uint8Array(await png.arrayBuffer()), carried())], { type: 'image/png' }), name + '.png');
        }
        if (!collect) await new Promise((r) => setTimeout(r, 300));
      }
    } finally {
      busy(false);
      const files = collect; collect = null;
      if (files && files.length) showReady(files);
    }
  }

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === 'Escape' && !$('#gallery').hidden) { closeGallery(); return; }
    if (!mod) return;
    const k = e.key.toLowerCase();
    const inField = /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
    if (k === 'z' && !e.shiftKey && !inField) { e.preventDefault(); undo(); }
    else if ((k === 'y' || (k === 'z' && e.shiftKey)) && !inField) { e.preventDefault(); redo(); }
    else if (k === 's') { e.preventDefault(); saveFile(); }
    else if (k === 'p') { e.preventDefault(); doPrint(); }
  });

  /* ---------- misc ui ---------- */
  /* ---------- phone tab bar ---------- */
  function setTab(tab) {
    if (tab === 'templates') { openGallery(); return; }
    if (tab === 'download') { $('#btnDownload').click(); return; }
    if (tab === 'more') { openMore(); return; }
    const pv = tab === 'preview';
    document.body.classList.toggle('show-preview', pv);
    $$('#tabbar [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    window.scrollTo({ top: 0 });
    if (pv) { sessZoom = null; renderPreview(); }
  }
  $('#tabbar').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); });
  window.addEventListener('resize', () => { if (!narrow() && pvDirty) renderPreview(); });

  /* ---------- More sheet (phones) ---------- */
  const MS_ICON = {
    install: 'M12 3v12m0 0-5-5m5 5 5-5M5 21h14', whatsapp: 'M4 20l1.4-4A8 8 0 1 1 8.6 19L4 20Zm5-11c0 4 2 6 6 6l1.5-1.5-2-1-1 1c-1 0-2.5-1.5-2.5-2.5l1-1-1-2L9 9Z',
    copy: 'M8 8h12v12H8zM4 16V4h12', save: 'M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 0v6h9V3M7 21v-7h10v7',
    open: 'M3 7V5a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z', print: 'M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2M6 14h12v7H6z',
    undo: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3', redo: 'm15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',
    sample: 'M9 3h6M10 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2L14 9V3', help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-2.4-11.7a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4M12 17h.01',
    getapp: P.getapp,
    about: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-5v-5m0-3h.01', reset: 'M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3',
  };
  function renderMore() {
    const items = [
      installMode() && ['install', 'installApp', 'hl'], appUrl() && ['whatsapp', 'sendWhatsApp'],
      ['save', 'save'], ['open', 'open'], ['print', 'print'], ['undo', 'undo'], ['redo', 'redo'],
      ['getapp', 'sec_getapp'], ['help', 'help'], ['about', 'about'], ['sample', 'sample'], ['reset', 'reset', 'danger'],
    ].filter(Boolean);
    $('#msGrid').innerHTML = items.map(([k, label, cls]) => `<button type="button" data-ms="${k}" class="${cls || ''}" ${(k === 'undo' && !undoStack.length) || (k === 'redo' && !redoStack.length) ? 'disabled' : ''}><svg viewBox="0 0 24 24"><path d="${MS_ICON[k]}"/></svg><span>${esc(t(label))}</span></button>`).join('');
  }
  function openMore() { renderMore(); $('#moreSheet').showModal(); }
  $('#msGrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-ms]'); if (!b) return;
    const k = b.dataset.ms;
    if (k === 'undo') { undo(); renderMore(); return; }
    if (k === 'redo') { redo(); renderMore(); return; }
    $('#moreSheet').close();
    if (k === 'install') doInstall();
    else if (k === 'whatsapp') sendWhatsApp();
    else if (k === 'save') saveFile();
    else if (k === 'print') doPrint();
    else if (k === 'help') openHelp();
    else if (k === 'getapp') openGetApp();
    else { const m = more.querySelector(`[data-menu="${k}"]`); if (m) m.click(); }
  });
  // tap on the dimmed backdrop closes any sheet
  $$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

  /* ---------- install / open in the right browser ---------- */
  const UA = navigator.userAgent;
  const IS_IOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const IS_ANDROID = /Android/i.test(UA);
  const IS_MOBILE = IS_IOS || IS_ANDROID;
  const IS_IPAD = IS_IOS && !/iPhone|iPod/.test(UA);
  const DEVICE = IS_IPAD ? 'ipad' : IS_IOS ? 'iphone' : IS_ANDROID ? 'android' : /Mac/.test(navigator.platform) ? 'mac' : /Linux|X11/.test(navigator.platform) ? 'linux' : 'windows';
  const STANDALONE = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  // in-app browsers (WhatsApp, Instagram, Facebook, Telegram, Snapchat, TikTok…) and Android web views
  const IN_APP = /WhatsApp|FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|Twitter|TikTok|musical_ly|Telegram|GSA\/|; wv\)/i.test(UA) || (IS_IOS && !/Safari\//.test(UA));
  const IOS_SAFARI = IS_IOS && !IN_APP && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(UA);
  const HOSTED = /^https?:$/.test(location.protocol);
  const LOCALHOST = /^(localhost|127\.|\[::1\])/.test(location.hostname);
  function appUrl() { return HOSTED && !LOCALHOST ? location.origin + location.pathname : (window.APP_URL || ''); }
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; updateInstallBar(); });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; updateInstallBar(); toast(t('installed')); });

  function installMode() {
    if (STANDALONE || window.desktop) return null;
    if (!HOSTED) return IS_MOBILE && window.APP_URL ? 'online' : null;
    if (IS_IOS && !IOS_SAFARI) return 'safari';
    if (IS_ANDROID && IN_APP) return 'chrome';
    if (deferredPrompt) return 'prompt';
    if (IS_IOS) return IS_IPAD ? 'ipad' : 'ios';
    if (IS_ANDROID) return 'android';
    return null;
  }
  function updateInstallBar() {
    const m = installMode();
    const snoozed = +(localStorage.getItem('ujcv.installX') || 0) > Date.now();
    const show = !!m && (IS_MOBILE || m === 'prompt') && !snoozed;
    $('#installBar').hidden = !show;
    if (!show) return;
    const k = m === 'ipad' ? 'ios' : m;
    $('#installTitle').textContent = t(`ins_${k}_t`);
    $('#installSub').textContent = t(`ins_${k}_s`);
    $('#installGo').textContent = k === 'ios' || m === 'android' ? t('ins_how') : t(`ins_${k}_b`);
  }
  $('#installGo').addEventListener('click', () => doInstall());
  $('#installX').addEventListener('click', () => { localStorage.setItem('ujcv.installX', Date.now() + 3 * 864e5); updateInstallBar(); });

  async function doInstall() {
    const m = installMode() || (IS_IPAD ? 'ipad' : IS_IOS ? 'ios' : IS_ANDROID ? 'android' : 'desktop');
    const url = appUrl() || location.href;
    if (m === 'safari') {
      location.href = 'x-safari-' + url; // iOS 17+: opens Safari from in-app browsers
      setTimeout(() => { if (!document.hidden) showInstallGuide('copy'); }, 1200);
      return;
    }
    if (m === 'chrome') {
      const u = new URL(url);
      location.href = `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(u.href)};end`;
      return;
    }
    if (m === 'online') { location.href = window.APP_URL; return; }
    if (m === 'prompt' && deferredPrompt) { deferredPrompt.prompt(); try { await deferredPrompt.userChoice; } catch (e) {} deferredPrompt = null; updateInstallBar(); return; }
    showInstallGuide(m);
  }
  function showInstallGuide(kind) {
    const lang = state.uiLang;
    let html;
    if (kind === 'copy') {
      html = `<h2>${esc(t('ins_copy_t'))}</h2><p>${esc(t('ins_copy_s'))}</p>
        <div class="copy-row"><input type="text" readonly value="${esc(appUrl() || location.href)}"><button type="button" class="b primary" data-copy>${esc(t('copyLink'))}</button></div>
        ${HELPKIT.installSteps(IS_IPAD ? 'ipad' : 'ios', lang)}`;
    } else if (kind === 'ios' || kind === 'ipad' || kind === 'android') {
      html = `<h2>${esc(t('ins_guide_' + kind))}</h2><p>${esc(t('ins_guide_' + (kind === 'ipad' ? 'ios' : kind) + '_s'))}</p>${HELPKIT.installSteps(kind, lang)}`;
    } else {
      html = `<h2>${esc(t('ins_guide_desktop'))}</h2><p>${esc(t('ins_guide_desktop_s'))}</p>`;
    }
    $('#installBody').innerHTML = html;
    $('#installDialog').showModal();
  }
  $('#installBody').addEventListener('click', (e) => { if (e.target.closest('[data-copy]')) copyLink(); });
  async function copyLink() {
    const url = appUrl() || location.href;
    try { await navigator.clipboard.writeText(url); } catch (e) { const i = document.createElement('input'); i.value = url; document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove(); }
    toast(t('linkCopied'));
  }
  function sendWhatsApp() {
    const url = appUrl(); if (!url) return;
    window.open(`https://wa.me/?text=${encodeURIComponent(t('shareMsg') + '\n' + url)}`, '_blank', 'noopener');
  }

  /* ---------- files ready (phones): share to WhatsApp / Files, or save ---------- */
  let readyFiles = [];
  const canShareFiles = (files) => { try { return !!(navigator.canShare && navigator.canShare({ files })); } catch (e) { return false; } };
  const fmtSize = (n) => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  function showReady(files) {
    readyFiles = files;
    const all = files.length > 1 && canShareFiles(files);
    $('#readyList').innerHTML = (all ? `<button type="button" class="b primary ready-all" data-rshare="all">${esc(t('shareAll'))}</button>` : '') +
      files.map((f, i) => { const ext = f.name.split('.').pop().toUpperCase(); return `<div class="ready-row"><span class="ft ${ext.toLowerCase()}">${ext}</span>
        <span class="fn">${esc(f.name)}<small>${fmtSize(f.size)}</small></span>
        ${canShareFiles([f]) ? `<button type="button" class="b primary sm" data-rshare="${i}">${esc(t('share'))}</button>` : ''}
        <button type="button" class="b sm" data-rsave="${i}">${esc(t('saveToDevice'))}</button></div>`; }).join('');
    $('#readySheet').showModal();
  }
  $('#readyList').addEventListener('click', async (e) => {
    const s = e.target.closest('[data-rshare]'), v = e.target.closest('[data-rsave]');
    if (s) {
      const files = s.dataset.rshare === 'all' ? readyFiles : [readyFiles[+s.dataset.rshare]];
      try { await navigator.share({ files, title: files[0].name }); } catch (err) { if (err.name !== 'AbortError') toast(t('exportErr') + ': ' + err.message); }
    }
    if (v) { const f = readyFiles[+v.dataset.rsave]; const c = collect; collect = null; download(f, f.name); collect = c; }
  });
  let toastTimer;
  function toast(msg, ms = 2800) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), ms); }
  function busy(on, text) { $('#busy').hidden = !on; if (text) $('#busyText').textContent = text; }

  function renderAll() { renderRail(); renderForm(); if (previewHidden()) pvDirty = true; else renderPreview(); }

  /* ---------- host badge ----------
     Netlify pins a small "Powered by Netlify" badge to the bottom corner of hosted pages.
     Measure it and expose its height as --hb so the tab bar, side menu, toasts and gallery
     keep clear of it. Without a badge (HTML file, desktop apps) --hb stays 0. */
  let badgeRO;
  function fitHostBadge() {
    const f = document.getElementById('nl-badge-frame');
    let h = 0;
    const cs = f && getComputedStyle(f);
    if (cs && cs.display !== 'none' && cs.visibility !== 'hidden' && cs.position === 'fixed') {
      // its own height plus its distance from the bottom edge (independent of the window height mid-resize)
      const r = f.getBoundingClientRect(), bottom = parseFloat(cs.bottom);
      if (r.width > 0 && r.height > 0 && bottom >= 0 && bottom < 40) h = Math.min(120, Math.ceil(r.height + bottom));
      if (window.ResizeObserver && !badgeRO) { badgeRO = new ResizeObserver(fitHostBadge); badgeRO.observe(f); }
    }
    document.documentElement.style.setProperty('--hb', h + 'px');
    document.body.classList.toggle('has-host-badge', h > 0);
  }
  new MutationObserver(fitHostBadge).observe(document.body, { childList: true });
  window.addEventListener('resize', fitHostBadge);
  fitHostBadge();

  /* ---------- boot ---------- */
  if (location.hash === '#app') { // opened from the QR code: go straight to the install steps
    state.activeSec = 'getapp'; history.replaceState(null, '', location.pathname + location.search);
  }
  applyUiLang(); applyTheme(); renderAll(); updateHistBtns();
  if (narrow() && state.activeSec !== 'personal') goto(state.activeSec);
  document.fonts.ready.then(() => { if (previewHidden()) pvDirty = true; else renderPreview(); });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
