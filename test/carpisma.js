// Her park türünde aracın yol boyunca diğer araçlara, kaldırıma ya da duvara çarpmadığını denetler.
// Çalıştır: node test/carpisma.js
const KP = require('../data.js');
const { CAR, move } = KP;
function corners(p, g = 0) {
  const c = Math.cos(p.th), s = Math.sin(p.th);
  return [[-CAR.RO - g, -CAR.HW - g], [CAR.FO + g, -CAR.HW - g], [CAR.FO + g, CAR.HW + g], [-CAR.RO - g, CAR.HW + g]]
    .map(([a, b]) => [p.x + a * c - b * s, p.y + a * s + b * c]);
}
function overlap(A, B) {
  for (const P of [A, B]) for (let i = 0; i < 4; i++) {
    const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % 4], nx = y2 - y1, ny = x1 - x2;
    const pa = A.map(([x, y]) => x * nx + y * ny), pb = B.map(([x, y]) => x * nx + y * ny);
    if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) return false;
  }
  return true;
}
const LIMIT = {
  'paralel': (x) => x > 9.0,                      // kaldırım
  'geri-dik': (x) => x > 11 || x < -0.3,          // duvar ve karşı sıradaki araçlar
  'ileri-dik': (x) => x > 11 || x < -0.3,
  'acili': (x) => x < 0
};
let bad = 0;
for (const m of KP.PARKS) {
  let p = { ...m.start }, minGap = Infinity;
  for (const st of m.steps) for (const g of st.segs) {
    const n = Math.max(1, Math.ceil(Math.abs(g.d) / 0.02));
    for (let i = 0; i < n; i++) {
      p = move(p, g.s, g.d / n);
      for (const o of m.parked) {
        const oc = corners(o);
        if (overlap(corners(p), oc)) { console.log(`✗ ${m.name}: "${st.title}" adımında çarpışma`); bad++; }
        let lo = 0, hi = 1; for (let k = 0; k < 10; k++) { const mid = (lo + hi) / 2; if (overlap(corners(p, mid), oc)) hi = mid; else lo = mid; }
        minGap = Math.min(minGap, lo);
      }
      if (corners(p).some(([x]) => LIMIT[m.id](x))) { console.log(`✗ ${m.name}: "${st.title}" adımında kaldırım/duvar`); bad++; break; }
    }
  }
  const f = m.final, e = m.steps[m.steps.length - 1].p1;
  console.log(`${bad ? '?' : '✓'} ${m.name}: en yakın mesafe ${(minGap * 100).toFixed(0)} cm, son konum (${f.x.toFixed(2)}, ${f.y.toFixed(2)}, ${(f.th * 180 / Math.PI).toFixed(0)}°)`);
}
process.exit(bad ? 1 : 0);
