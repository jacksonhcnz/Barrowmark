// Draws the world map from the ground itself, square by square, and writes js/mapart.js. Run it after any change to the land, roads, towns or fields:
//   node tools/bakemap.js            (needs Playwright)
//   node tools/bakemap.js big.webp   (also saves a large picture, two paces to a pixel)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), root = path.dirname(__dirname);
const draw = big => {
  newGame('Map'); for (let y = 0; y < MN; y++) for (let x = 0; x < MN; x++) fill(x, y);
  const ROCK = { vale: [126, 116, 122], mire: [92, 88, 92], dune: [176, 118, 88], frost: [176, 190, 216], ash: [104, 84, 94] }, mul = (c, k) => c.map(v => Math.min(255, Math.round(v * k))), roofs = [];
  for (const v of VILS) for (const h of buildTown(v.t).houses) roofs.push([v.ox + h.x, v.oy + h.y, h.w || 4, h.h || 4, h.roof[2]]);
  const blur = (a, S, r) => { for (const [s, l] of [[1, S], [S, 1]]) for (let j = 0; j < S; j++) { const b = new Float32Array(S); let q = 0; for (let i = -r; i < S; i++) { if (i + r < S) q += a[j * l + (i + r) * s]; if (i - r - 1 >= 0) q -= a[j * l + (i - r - 1) * s]; if (i >= 0) b[i] = q / (2 * r + 1); } for (let i = 0; i < S; i++) a[j * l + i * s] = b[i]; } return a; };
  const pic = K => { // K paces to a pixel
    const S = N / K, A = K * K, T_ = new Uint8Array(S * S), R_ = new Uint8Array(S * S), m = new Float32Array(S * S), f = new Float32Array(S * S), way = new Uint8Array(S * S), c = mkCanvas(S, S), k = c.getContext('2d'), im = k.createImageData(S, S), n = new Uint16Array(16), steps = K > 2 ? 7 : 24, rows = Math.max(2, Math.round(20 / K));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const p = y * S + x; n.fill(0); let M = 0, F_ = 0, road = 0, br = 0; for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { const q = wi(x * K + i, y * K + j), t = w.t[q], o = w.o[q]; if (t === T.ROAD || t === T.STONE) road++; else if (t === T.BRIDGE) br++; else n[t]++; if (o === 2) M++; else if (o === 1) F_++; if (i === K >> 1 && j === K >> 1) R_[p] = w.r[q]; }
      let b = 0; for (let t = 1; t < 16; t++) if (n[t] > n[b]) b = t; T_[p] = b; m[p] = M / A; f[p] = F_ / A; const need = Math.max(1, A * Math.min(.34, 1.6 / K)); way[p] = br >= need ? 2 : road + br >= need ? 1 : 0; }
    if (K < 4) { const o = way.slice(); for (let p = S; p < S * S - S; p++) if (!o[p]) way[p] = o[p - 1] || o[p + 1] || o[p - S] || o[p + S]; } // a little wider than life, to be seen from far out
    const rock = m.slice(), wood = blur(blur(f.slice(), S, Math.ceil(12 / K)), S, Math.ceil(8 / K)), hi = blur(blur(m.slice(), S, Math.ceil(16 / K)), S, Math.ceil(10 / K));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const p = y * S + x; hi[p] = hi[p] * (.5 + 1.5 * Math.abs(fbm(x * K / 46, y * K / 46, 700, 4) - .5) * 2.4); }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const p = y * S + x, t = T_[p], r = RK[R_[p]], q = (i, j) => hi[Math.min(S - 1, Math.max(0, y + j)) * S + Math.min(S - 1, Math.max(0, x + i))]; let col = GP[t][2];
      if (t > 1) { const g_ = fbm(x * K / 60, y * K / 60, 710, 3); col = mul(col, g_ > .56 ? 1.07 : g_ < .44 ? .95 : 1); if (t === T.FARM) col = Math.floor((x * K) / 4) % 2 ? [206, 172, 70] : [168, 134, 58]; else if (wood[p] > .16) col = mul(r === 'dune' ? [150, 140, 70] : r === 'ash' ? [74, 56, 60] : r === 'frost' ? [126, 152, 176] : GP[t][1], f[p] > .34 ? .92 : 1.12); else if (f[p] > .5) col = mul(GP[t][1], 1.1); }
      else if (t === 1) { let near = 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (T_[p + i + j * S] > 1) near = 1; if (near) col = mul(col, 1.22); }
      if (rock[p] > .5) { const s = Math.max(-1, Math.min(1, (q(1, 1) - q(-1, -1)) * 5.5 * Math.max(1, 6 / K) ** .2 * (K > 12 ? .4 : 1))), z = Math.round(s * steps / 2) / (steps / 2), top = hi[p] > .62; col = mul(top && r !== 'dune' && r !== 'ash' ? [156, 148, 156] : ROCK[r], .98 + z * .42); }
      if (way[p]) col = way[p] === 2 ? [150, 96, 54] : r === 'dune' ? [134, 92, 52] : [226, 190, 122];
      im.data.set([...col, 255], p * 4);
    }
    k.putImageData(im, 0, 0); if (K < 12) for (const [x, y, a, b, c_] of roofs) { k.fillStyle = `rgb(${mul(c_, .55)})`; k.fillRect(Math.round(x / K), Math.round(y / K), Math.max(1, Math.round(a / K)), Math.max(1, Math.round(b / K))); if (K < 4) { k.fillStyle = `rgb(${c_})`; k.fillRect(Math.round(x / K), Math.round(y / K), Math.round(a / K) - .5, Math.round(b / K) - 1); } }
    return c;
  };
  return { all: pic(24).toDataURL(), near: pic(6).toDataURL(), big: big ? pic(2).toDataURL('image/webp', .86) : '' };
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + root + '/index.html'); await p.waitForTimeout(500); const r = await p.evaluate(draw, !!process.argv[2]); await b.close();
  fs.writeFileSync(root + '/js/mapart.js', `'use strict';\n// Made by tools/bakemap.js: do not edit. The whole world, 24 paces to a pixel (all) and 6 (near).\nconst MAPART = { all: new Image(), near: new Image() };\nMAPART.all.src = '${r.all}';\nMAPART.near.src = '${r.near}';\n`);
  if (process.argv[2]) fs.writeFileSync(process.argv[2], Buffer.from(r.big.split(',')[1], 'base64')); console.log('js/mapart.js', fs.statSync(root + '/js/mapart.js').size >> 10, 'KB');
})();
