// Captures the real-app screenshots used in the Help centre (web/help/{ar,en}-*.webp).
// Needs: the web folder served on http://localhost:5178 and Chrome/Edge started with --remote-debugging-port=9444 (or PORT=...).
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'web', 'help');
const BASE = 'http://localhost:5178/';
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const ver = await (await fetch(`http://127.0.0.1:${process.env.PORT || 9444}/json/version`)).json();
  const ws = new WebSocket(ver.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pending = {};
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (pending[d.id]) { pending[d.id](d); delete pending[d.id]; } };
  const call = (method, params = {}, sessionId) => new Promise((r, rej) => {
    const my = ++id; pending[my] = r; ws.send(JSON.stringify({ id: my, method, params, sessionId }));
    setTimeout(() => { if (pending[my]) { delete pending[my]; rej(new Error('timeout ' + method)); } }, 25000);
  });
  const { result: { targetId } } = await call('Target.createTarget', { url: 'about:blank' });
  const { result: { sessionId: S } } = await call('Target.attachToTarget', { targetId, flatten: true });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const ev = async (expr) => { const d = await call('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, S); if (d.result.exceptionDetails) throw new Error(JSON.stringify(d.result.exceptionDetails).slice(0, 400)); return d.result.result.value; };
  const size = (width, height, mobile) => call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile }, S);
  const shot = async (name, clip, scale = 1) => {
    const p = { format: 'webp', quality: 74, captureBeyondViewport: false };
    if (clip) p.clip = Object.assign({ scale }, clip);
    if (process.env.SKIP && fs.existsSync(path.join(OUT, name + '.webp'))) return;
    let d;
    try { d = await call('Page.captureScreenshot', p, S); } catch (e) { await wait(1500); d = await call('Page.captureScreenshot', p, S); }
    fs.writeFileSync(path.join(OUT, name + '.webp'), Buffer.from(d.result.data, 'base64'));
    console.log(name, Math.round(Buffer.from(d.result.data, 'base64').length / 1024) + 'KB');
  };
  const rect = (sel, pad = 0) => ev(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return {x:Math.max(0,r.x-${pad}),y:Math.max(0,r.y-${pad}),width:r.width+${pad * 2},height:r.height+${pad * 2}}})()`);

  await call('Page.enable', {}, S);
  async function boot(lang, w, h, mobile) {
    await size(w, h, mobile);
    await call('Page.navigate', { url: BASE }, S); await wait(1500);
    await ev(`localStorage.clear(); localStorage.setItem('ujcv.installX', String(Date.now()+9e9)); 1`);
    await call('Page.navigate', { url: BASE }, S); await wait(1500);
    await ev(`(async()=>{ window.confirm=()=>true;
      document.querySelector('[data-menu=sample]').click(); await new Promise(r=>setTimeout(r,200));
      document.querySelector('[data-ui=${lang}]').click();
      if (document.documentElement.dataset.theme==='dark') { document.documentElement.dataset.theme='light'; }
      await document.fonts.ready; return 1 })()`);
    await wait(900);
  }
  const goto = (sec) => ev(`document.querySelector('[data-goto=${sec}]').click(); 1`).then(() => wait(500));

  await call('Page.bringToFront', {}, S);
  for (const lang of (process.env.ONLY || 'ar,en').split(',')) {
    // desktop
    await boot(lang, 1440, 880, false);
    await shot(`${lang}-overview`, { x: 0, y: 0, width: 1440, height: 880 }, 0.62);
    await goto('qualifications');
    await shot(`${lang}-entries`, await rect('#form .items', 6), 0.85);
    await goto('custom');
    await shot(`${lang}-custom`, await rect('#form .item', 6), 0.85);
    await goto('personal');
    await shot(`${lang}-photo`, await rect('#form .panel', 4), 0.9);
    await ev(`document.querySelector('#btnTemplates').click(); 1`); await wait(1800);
    await shot(`${lang}-gallery`, { x: 0, y: 0, width: 1440, height: 880 }, 0.62);
    await ev(`document.querySelector('#galleryClose').click(); document.querySelector('#btnDownload').click(); 1`); await wait(700);
    await shot(`${lang}-download`, await rect('#dlDialog', 12), 1);
    await ev(`document.querySelector('#dlDialog').close('cancel'); 1`);
    // phone
    await boot(lang, 390, 800, true);
    await shot(`${lang}-m-edit`, { x: 0, y: 0, width: 390, height: 800 }, 0.8);
    await ev(`document.querySelector('[data-tab=more]').click(); 1`); await wait(700);
    await shot(`${lang}-m-more`, { x: 0, y: 0, width: 390, height: 800 }, 0.8);
  }
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
