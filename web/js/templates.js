/* CV templates: the photo-sidebar layout × 10 palettes, all drawn from the University of Jeddah identity guide. */
(function () {
  /* p: header/sidebar fill · on: text on fill · a: accent marks · s: soft tint · h: headings on paper · logo: logo variant on fill */
  const PALETTES = [
    { key: 'navy',   name: ['كحلي', 'Navy'],              p: '#004F6E', on: '#FFFFFF', a: '#83CCEA', s: '#EAF6FC', h: '#004F6E', logo: 'white' },
    { key: 'sky',    name: ['سماوي', 'Sky'],              p: '#83CCEA', on: '#003A52', a: '#004F6E', s: '#EEF8FD', h: '#004F6E', logo: 'white' },
    { key: 'slate',  name: ['أزرق رمادي', 'Slate'],       p: '#6E96A2', on: '#FFFFFF', a: '#004F6E', s: '#EEF4F6', h: '#3F6773', logo: 'white' },
    { key: 'char',   name: ['فحمي', 'Charcoal'],          p: '#3B3B39', on: '#FFFFFF', a: '#83CCEA', s: '#F0F3F4', h: '#3B3B39', logo: 'white' },
    { key: 'deep',   name: ['كحلي عميق', 'Deep navy'],    p: '#00384F', on: '#FFFFFF', a: '#6E96A2', s: '#EDF3F6', h: '#00384F', logo: 'white' },
    { key: 'paper',  name: ['أبيض', 'White'],             p: '#FFFFFF', on: '#004F6E', a: '#83CCEA', s: '#F2F8FB', h: '#004F6E', logo: 'color' },
    { key: 'gold',   name: ['كحلي وذهبي', 'Navy & gold'], p: '#004F6E', on: '#FFFFFF', a: '#B39256', s: '#F6F1E8', h: '#004F6E', logo: 'white' },
    { key: 'mist',   name: ['ضبابي', 'Mist'],             p: '#E4F3FA', on: '#004F6E', a: '#6E96A2', s: '#F2F9FC', h: '#004F6E', logo: 'color' },
    { key: 'duo',    name: ['كحلي ورمادي', 'Navy & slate'], p: '#004F6E', on: '#FFFFFF', a: '#6E96A2', s: '#EFF4F6', h: '#2E5866', logo: 'white' },
    { key: 'mono',   name: ['أحادي للطباعة', 'Print mono'], p: '#4A4A48', on: '#FFFFFF', a: '#A3A3A0', s: '#F3F3F2', h: '#3B3B39', logo: 'white' },
  ];

  const SAILS = '<svg class="sails" viewBox="0 0 330 160" preserveAspectRatio="none" aria-hidden="true"><g fill="currentColor"><path d="M40 170 C 60 90 90 20 140 -10 L 100 170 Z"/><path d="M130 170 C 150 90 180 20 230 -10 L 190 170 Z"/><path d="M220 170 C 240 80 280 10 340 -10 L 290 170 Z"/></g></svg>';

  const nameBlock = (c, cls = '') => `<div class="h-txt ${cls}">
      <div class="h-kick">${c.kicker}</div>
      <div class="h-name">${c.name}</div>
      ${c.rank ? `<div class="h-rank">${c.rank}</div>` : ''}
      ${c.dept ? `<div class="h-dept">${c.dept}</div>` : ''}
    </div>`;
  const contactsRow = (c, cls = '') => (c.contacts ? `<div class="h-contacts ${cls}">${c.contacts}</div>` : '');
  const asideInterests = (c) => (c.interests ? `<div class="a-sec"><div class="a-title">${c.interestsTitle}</div>${c.interests}</div>` : '');

  /* photo: default shape for the layout (user can override).
     v1 ships one layout only — the photo sidebar (formerly template 11) — in every identity colour. */
  const LAYOUTS = [
    { key: 'sidebar', name: ['عمود جانبي', 'Sidebar'], photo: 'circle', aside: 'start', asideInterests: true,
      head: () => '',
      aside: (c, first) => first ? `<img class="a-logo" src="${c.logoP}" alt="">${c.photo}${nameBlock(c, 'in-aside')}
          ${c.contactsList ? `<div class="a-sec"><div class="a-title">${c.contactTitle}</div><div class="a-contacts">${c.contactsList}</div></div>` : ''}${asideInterests(c)}` : '' },
  ];

  const TEMPLATES = [];
  LAYOUTS.forEach((l, li) => PALETTES.forEach((p, pi) => {
    TEMPLATES.push({ id: `${l.key}-${p.key}`, n: li * PALETTES.length + pi + 1, layout: l, palette: p });
  }));

  window.CV_LAYOUTS = LAYOUTS;
  window.CV_PALETTES = PALETTES;
  window.TEMPLATES = TEMPLATES;
  window.getTemplate = (id) => TEMPLATES.find((x) => x.id === id) || TEMPLATES[0];
})();
