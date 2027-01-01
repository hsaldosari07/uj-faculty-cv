// Copies third-party browser files into web/vendor so the app runs fully offline.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const nm = (p) => path.join(root, 'node_modules', p);
const out = path.join(root, 'web', 'vendor');
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
fs.copyFileSync(nm('html2canvas/dist/html2canvas.min.js'), path.join(out, 'html2canvas.min.js'));
fs.copyFileSync(nm('jspdf/dist/jspdf.umd.min.js'), path.join(out, 'jspdf.umd.min.js'));
for (const s of ['arabic', 'latin']) for (const w of [400, 600, 700, 800]) {
  const f = `cairo-${s}-${w}-normal.woff2`;
  fs.copyFileSync(nm(`@fontsource/cairo/files/${f}`), path.join(out, 'fonts', f));
}
console.log('vendor files copied to', out);
