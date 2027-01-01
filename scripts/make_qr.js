// Writes the QR code for the hosted app into web/js/getapp.js.
// Usage: node scripts/make_qr.js <folder with node_modules/qrcode-generator> [url]
// Only needed again if the app's address changes.
const fs = require('fs'), path = require('path');
const mod = require(require.resolve('qrcode-generator', { paths: [path.resolve(process.argv[2])] }));
const qrcode = mod.qrcode || mod.default || mod;
const url = process.argv[3] || 'https://uj-faculty-cv.example/#app';
const q = qrcode(0, 'M'); q.addData(url); q.make();
const n = q.getModuleCount(); let d = '';
for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) { let w = 1; while (c + w < n && q.isDark(r, c + w)) w++; d += `M${c} ${r}h${w}v1h-${w}z`; c += w; }
const f = path.join(__dirname, '..', 'web', 'js', 'getapp.js');
const src = fs.readFileSync(f, 'utf8'), out = src.replace(/const QR = \{ n: \d+, d: '[^']*' \};/, `const QR = { n: ${n}, d: '${d}' };`);
if (!out.includes(d)) throw new Error('QR line not found in getapp.js');
fs.writeFileSync(f, out); console.log(`QR ${n}x${n} for ${url}`);
