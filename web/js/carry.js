/* Puts the CV's data inside the exported PDF or PNG, and reads it back when that file is uploaded again.
   PDF: a standard incremental update adds one extra data object; readers ignore it and show the same pages.
   PNG: one private ancillary chunk before IEND. Used by the page (window.CARRY) and by electron/main.js. */
(function (root) {
  const MARK = '/Type/UJCVData/Length ';
  const PNG_SIG = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];
  const enc = (s) => new TextEncoder().encode(s);
  const bin = (u8) => new TextDecoder('latin1').decode(u8); // one character per byte, so offsets match
  const join = (parts) => {
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
    return out;
  };
  const isPdf = (b) => b.length > 8 && bin(b.subarray(0, 5)) === '%PDF-';
  const isPng = (b) => b.length > 20 && PNG_SIG.every((v, i) => b[i] === v);

  // Returns the file unchanged when its structure is not the plain kind jsPDF and Chromium write.
  function embedPdf(bytes, text) {
    const all = bin(bytes);
    const prev = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(all.slice(-200));
    if (!prev || !all.startsWith('xref', +prev[1])) return bytes;
    const trailer = all.slice(all.indexOf('trailer', +prev[1]));
    const size = /\/Size\s+(\d+)/.exec(trailer), rootRef = /\/Root\s+(\d+\s+\d+\s+R)/.exec(trailer), info = /\/Info\s+(\d+\s+\d+\s+R)/.exec(trailer);
    if (!size || !rootRef) return bytes;
    const id = /\/ID\s*(\[\s*<[0-9A-Fa-f]*>\s*<[0-9A-Fa-f]*>\s*\])/.exec(trailer);
    const n = +size[1], data = enc(text);
    const start = bytes.length + 1;
    const obj = join([enc(`${n} 0 obj\n<<${MARK}${data.length}>>\nstream\n`), data, enc('\nendstream\nendobj\n')]);
    const tail = `xref\n0 1\n0000000000 65535 f \n${n} 1\n${String(start).padStart(10, '0')} 00000 n \ntrailer\n<</Size ${n + 1}/Root ${rootRef[1]}${info ? `/Info ${info[1]}` : ''}${id ? `/ID ${id[1]}` : ''}/Prev ${prev[1]}>>\nstartxref\n${start + obj.length}\n%%EOF\n`;
    return join([bytes, enc('\n'), obj, enc(tail)]);
  }

  function crc32(u8) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < u8.length; i++) { c ^= u8[i]; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xEDB88320 : c >>> 1; }
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  const be32 = (n) => new Uint8Array([n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
  function chunks(bytes) { // [{type, at, len}]
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), out = [];
    for (let p = 8; p + 12 <= bytes.length;) { const len = v.getUint32(p); out.push({ type: bin(bytes.subarray(p + 4, p + 8)), at: p, len }); p += 12 + len; }
    return out;
  }
  function embedPng(bytes, text) {
    if (!isPng(bytes)) return bytes;
    const end = chunks(bytes).find((c) => c.type === 'IEND'); if (!end) return bytes;
    const data = enc(text), body = join([enc('ujCv'), data]);
    return join([bytes.subarray(0, end.at), be32(data.length), body, be32(crc32(body)), bytes.subarray(end.at)]);
  }

  // The stored text, or null when the file was not made by this app (or was re-saved by another program).
  function extract(bytes) {
    if (isPdf(bytes)) {
      const all = bin(bytes), i = all.lastIndexOf(MARK);
      const m = i < 0 ? null : /^(\d+)>>\nstream\n/.exec(all.slice(i + MARK.length, i + MARK.length + 40));
      if (!m) return null;
      const from = i + MARK.length + m[0].length;
      return from + +m[1] <= bytes.length ? new TextDecoder().decode(bytes.subarray(from, from + +m[1])) : null;
    }
    if (isPng(bytes)) {
      const c = chunks(bytes).find((x) => x.type === 'ujCv');
      return c ? new TextDecoder().decode(bytes.subarray(c.at + 8, c.at + 8 + c.len)) : null;
    }
    return null;
  }

  const api = { embedPdf, embedPng, extract, isPdf, isPng };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.CARRY = api;
})(typeof window === 'object' ? window : this);
