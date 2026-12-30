
/* =====================================================================
   3. 地形:東(+x)の故郷から西(-x)の伊勢へ。南(+z)に海、北に山
   ===================================================================== */
const WORLD = 2048, HN = 1025, CELL = 2;
const coastZ = x => 400 + 30 * Math.sin(x * 0.006 + 1) + 14 * Math.sin(x * 0.017);
const RIVERS = [
  { name: '宮川', x: z => -300 + 26 * Math.sin(z * 0.006) + 60 * sstep(-350, -950, z), hw: 24, bed: 2.3, bank: 16 },
  { name: '五十鈴川', x: z => -645 + 22 * Math.sin((z + 130) * 0.008), hw: 13, bed: 0.95, bank: 9 },
];
const GLSL_COAST = 'float coastZ(float x){ return 400.+30.*sin(x*.006+1.)+14.*sin(x*.017); }\nfloat riv1(float z){ return -300.+26.*sin(z*.006)+60.*smoothstep(-350.,-950.,z)*step(z,-350.); }\nfloat riv2(float z){ return -645.+22.*sin((z+130.)*.008); }\n';

/* 街道の道筋 */
const ROUTE = [[838, -66], [800, -40], [735, -8], [660, 30], [585, 62], [510, 92], [440, 118], [375, 160], [320, 195], [262, 216], [200, 228], [138, 240], [80, 268], [20, 306], [-45, 336], [-110, 340], [-165, 312], [-215, 262], [-250, 232], [-300, 226], [-352, 222], [-400, 192], [-440, 150], [-478, 98], [-505, 44], [-530, -20], [-556, -80], [-585, -122], [-615, -130], [-645, -130], [-680, -130], [-702, -158], [-712, -210], [-706, -262], [-712, -305], [-748, -348], [-796, -388], [-826, -424], [-838, -456]];
const roadCurve = new THREE.CatmullRomCurve3(ROUTE.map(p => V3(p[0], 0, p[1])), false, 'centripetal');
const ROADLEN = roadCurve.getLength();
const roadPts = roadCurve.getSpacedPoints(Math.round(ROADLEN));      // 1mごと
const sAt = (x, z, hint = -1) => { let b = 1e9, bi = 0; const n = roadPts.length, a = hint < 0 ? 0 : Math.max(0, hint - 60), e = hint < 0 ? n : Math.min(n, hint + 60); for (let i = a; i < e; i += 2) { const d = (roadPts[i].x - x) ** 2 + (roadPts[i].z - z) ** 2; if (d < b) { b = d; bi = i; } } return bi; };
const S = {};
for (const [k, x, z] of [['home', 838, -66], ['field', 600, 56], ['town0', 285, 210], ['town1', 118, 246], ['beach', -75, 340], ['ferryE', -262, 230], ['ferryW', -340, 224], ['oh0', -470, 110], ['oh1', -580, -118], ['bridgeE', -617, -130], ['bridgeW', -673, -130], ['mitarashi', -706, -268], ['stairs', -838, -456]]) S[k] = sAt(x, z);

const TEMPLE = { x: -840, z: -496, y: 0 };
const HOUSE = { x: 430, z: -362 }, FOXINN = { x: -160, z: 150 };          // 地図にない場所
const TRAILS = [[[332, 186], [345, 130], [322, 62], [360, -20], [338, -100], [385, -170], [365, -240], [412, -300], [430, -342]], [[-165, 308], [-150, 262], [-172, 218], [-160, 168]]];
const trailD = new Float32Array(1025 * 1025).fill(99);
const PADS = [
  { ...HOUSE, r: 19, b: 36, wild: 1 }, { ...FOXINN, r: 15, b: 24, wild: 1 },
  { x: 842, z: -78, r: 44, b: 46 }, { x: TEMPLE.x, z: TEMPLE.z, r: 34, b: 26, up: 4.6 }, { x: -720, z: -180, r: 26, b: 30 }, { x: -722, z: -285, r: 16, b: 26 },
];
const H = new Float32Array(HN * HN), GRAV = new Float32Array(HN * HN), ctl = new Uint8Array(HN * HN * 4), roadD = new Float32Array(HN * HN).fill(999);
const idx = (i, j) => j * HN + i;

function baseHeight(x, z) {
  const sd = coastZ(x) - z;                          // 陸側が正
  let h;
  if (sd < 0) h = Math.max(-9, sd * 0.045 - Math.max(0, -sd - 60) * 0.03);
  else h = sd < 45 ? sd * 0.052 : 2.34 + (1 - Math.exp(-(sd - 45) * 0.01)) * 1.6;
  const land = sstep(10, 90, sd);
  h += land * (fbm(x * 0.012, z * 0.012, 4) * 2.2 + 0.4);
  const mline = z + 95 * Math.sin(x * 0.0042 + 0.6) + 60 * fbm(x * 0.004, 3.3, 3);
  let m = sstep(-110, -560, mline);
  m = Math.max(m, sstep(870, 1040, Math.abs(x)) * land * 0.7);
  const hill = sstep(0.06, 0.42, fbm(x * 0.0042 + 5, z * 0.0042, 3)) * land * 24;
  const rg = ridged(x * 0.0032 + 2, z * 0.0032, 6);
  return { h, relief: m * (30 + 190 * rg * rg) + hill * (0.6 + 0.5 * rg), sd };
}
{
  // 1) 素地形
  for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) {
    const x = i * CELL - 1024, z = j * CELL - 1024, b = baseHeight(x, z);
    let valley = 1;
    for (const r of RIVERS) valley *= sstep(r.hw + 14, r.hw + 190, Math.abs(x - r.x(z)));
    H[idx(i, j)] = b.h + b.relief * valley; ctl[idx(i, j) * 4 + 3] = Math.round(valley * 255);  // 一時利用
  }
  // 2) 街道からの距離
  const prof = roadPts.map(p => { const i = Math.round((p.x + 1024) / 2), j = Math.round((p.z + 1024) / 2); return Math.max(2.2, H[idx(i, j)]); });
  let sm = prof; for (let k = 0; k < 5; k++) { const a = sm; sm = a.map((_, i) => { let s = 0, n = 0; for (let d = -14; d <= 14; d += 2) if (a[i + d] !== undefined) { s += a[i + d]; n++; } return s / n; }); }
  roadPts.forEach((p, i) => p.y = sm[i]);
  for (let i = S.ferryE - 40; i <= S.ferryW + 40; i++) { const e = Math.min(i - S.ferryE + 40, S.ferryW + 40 - i); roadPts[i].y = lerp(roadPts[i].y, 1.35, sstep(0, 34, e)); }
  for (let i = S.bridgeE - 24; i <= S.bridgeW + 24; i++) roadPts[i].y = 2.5;
  const roadH = new Float32Array(HN * HN), roadS = new Int16Array(HN * HN);
  roadPts.forEach((p, s) => {
    const ci = Math.round((p.x + 1024) / 2), cj = Math.round((p.z + 1024) / 2);
    for (let j = cj - 17; j <= cj + 17; j++) for (let i = ci - 17; i <= ci + 17; i++) {
      if (i < 0 || j < 0 || i >= HN || j >= HN) continue; const d = Math.hypot(i * 2 - 1024 - p.x, j * 2 - 1024 - p.z), k = idx(i, j);
      if (d < roadD[k]) { roadD[k] = d; roadH[k] = p.y; roadS[k] = s; }
    }
  });
  const isTown = s => (s > S.town0 - 6 && s < S.town1 + 6) || (s > S.oh0 - 6 && s < S.oh1 + 4);
  for (let k = 0; k < H.length; k++) if (roadD[k] < 40) {
    const t = isTown(roadS[k]), w0 = t ? 17 : 3.2, w1 = t ? 34 : 15; H[k] = lerp(roadH[k], H[k], sstep(w0, w1, roadD[k]));
  }
  for (const t of TRAILS) { // 獣道
    const pts = new THREE.CatmullRomCurve3(t.map(p => V3(p[0], 0, p[1]))).getSpacedPoints(400); let h = pts.map(p => Math.max(2, H[idx(Math.round((p.x + 1024) / 2), Math.round((p.z + 1024) / 2))])); for (let k = 0; k < 6; k++) { const a = h; h = a.map((_, i) => { let s = 0, n = 0; for (let d = -14; d <= 14; d += 2) if (a[i + d] !== undefined) { s += a[i + d]; n++; } return s / n; }); }
    const th = new Map(); pts.forEach((p, s) => { const ci = Math.round((p.x + 1024) / 2), cj = Math.round((p.z + 1024) / 2); for (let j = cj - 8; j <= cj + 8; j++) for (let i = ci - 8; i <= ci + 8; i++) { const d = Math.hypot(i * 2 - 1024 - p.x, j * 2 - 1024 - p.z), k = idx(i, j); if (d < 16 && d < trailD[k]) { trailD[k] = d; th.set(k, h[s]); } } });
    for (const [k, y] of th) if (roadD[k] > 7) H[k] = lerp(y, H[k], sstep(1.8, 14, trailD[k])); t.y = h[h.length - 1];
  }
  PADS[0].wy = TRAILS[0].y; PADS[1].wy = TRAILS[1].y;
  // 3) 屋敷地・神域の平場
  for (const p of PADS) {
    const s = sAt(p.x, p.z), y = p.wild ? p.wy : roadPts[s].y + (p.up || 0); p.y = y; if (p.up) TEMPLE.y = y;
    const R = Math.ceil((p.r + p.b) / 2), ci = Math.round((p.x + 1024) / 2), cj = Math.round((p.z + 1024) / 2);
    for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) {
      if (i < 0 || j < 0 || i >= HN || j >= HN) continue; const d = Math.hypot(i * 2 - 1024 - p.x, j * 2 - 1024 - p.z), k = idx(i, j);
      let w = 1 - sstep(p.r, p.r + p.b, d); if (p.up && j * 2 - 1024 > p.z + 21) w *= 1 - sstep(p.z + 21, p.z + 25, j * 2 - 1024); H[k] = lerp(H[k], y, w);
    }
  }
}
/* 4) 田んぼと菜の花畑(街道の両脇の平地を区画に) */
const FIELDS = [];
{
  const CW = 26, CD = 18, r = rng(5);
  for (let gx = 0; gx < 17; gx++) for (let gz = 0; gz < 15; gz++) {
    const x = 405 + gx * CW, z = -30 + gz * CD; if (coastZ(x) - z < 75) continue;
    const s = sAt(x, z), d = Math.hypot(roadPts[s].x - x, roadPts[s].z - z); if (d < 19 || d > 118) continue;
    if (Math.hypot(x - 842, z + 78) < 78) continue;
    const i = Math.round((x + 1024) / 2), j = Math.round((z + 1024) / 2); let mn = 1e9, mx = -1e9, av = 0;
    for (let b = -4; b <= 4; b += 2) for (let a = -6; a <= 6; a += 2) { const h = H[idx(i + a, j + b)]; mn = Math.min(mn, h); mx = Math.max(mx, h); av += h / 35; }
    if (mx - mn > 3.4) continue;
    const kind = fbm(x * 0.013 + 3, z * 0.013, 2) > -0.02 ? 'paddy' : 'nano';
    const lv = Math.round(av / 0.45) * 0.45; FIELDS.push({ x, z, w: CW, d: CD, y: lv, kind });
    for (let b = -5; b <= 5; b++) for (let a = -7; a <= 7; a++) {
      const wx = (i + a) * 2 - 1024 - x, wz = (j + b) * 2 - 1024 - z, e = Math.min(CW / 2 - Math.abs(wx), CD / 2 - Math.abs(wz)), k = idx(i + a, j + b); if (e < -1) continue;
      if (kind === 'paddy') H[k] = e > 1.6 ? lv - 0.16 : lv + 0.22; else H[k] = lerp(H[k], lv + 0.1, sstep(-1, 2, e));
      ctl[k * 4 + 2] = e > 1.6 ? (kind === 'paddy' ? 128 : 255) : 0;
    }
  }
}
/* 5) 川を刻む */
for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) {
  const x = i * 2 - 1024, z = j * 2 - 1024, k = idx(i, j); if (z > coastZ(x) + 30) continue;
  for (const r of RIVERS) {
    const d = Math.abs(x - r.x(z)); if (d > r.hw + r.bank + 26) continue;
    const wob = fbm(x * 0.06, z * 0.06, 3) * 3; const e = d + wob;
    if (e < r.hw) { const b = -r.bed * (1 - (e / r.hw) ** 2) - 0.12 + fbm(x * 0.09, z * 0.09, 2) * 0.3; H[k] = Math.min(H[k], b); GRAV[k] = 1; ctl[k * 4 + 2] = 0; }
    else { const t = (e - r.hw) / r.bank, target = -0.12 + 1.5 * sstep(0, 1.15, t); H[k] = lerp(Math.min(H[k], target), H[k], sstep(0.75, 2.3, t)); GRAV[k] = Math.max(GRAV[k], 1 - sstep(0.55, 1.05, t)); }
  }
}
/* 山の一つ家と、そこへのぼる道。ほかの森の並びを変えないよう、もとの地形を覚えておいてから、ならす */
const YAMA = { x: -492, z: -284 }, YTRAIL = [[-572, -128], [-561, -146], [-543, -170], [-530, -198], [-536, -224], [-518, -248], [-500, -266]], yamaD = new Float32Array(HN * HN).fill(99), OLD = new Map(), inKuma = (x, z) => x > -900 && x < -690 && z > -176 && z < -30, inYama = (x, z) => x > -600 && x < -430 && z > -350 && z < -100 || inKuma(x, z);
/* 熊野みち:宇治橋の先から南西の山へ。切通しが、山くずれでふさがっている */
const KTRAIL = [[-689, -139], [-704, -126], [-726, -112], [-750, -103], [-774, -100], [-798, -103], [-816, -104], [-832, -101]], KUMA = { x: -809, z: -104, a: 0, y: 0 }, kumaScar = new Float32Array(HN * HN);
{
  for (let j = Math.round((-352 + 1024) / 2); j <= Math.round((-98 + 1024) / 2); j++) for (let i = Math.round((-602 + 1024) / 2); i <= Math.round((-428 + 1024) / 2); i++) { const k = idx(i, j); OLD.set(k, [H[k], 0, 0, 0, 0]); }
  const pts = new THREE.CatmullRomCurve3(YTRAIL.map(p => V3(p[0], 0, p[1]))).getSpacedPoints(300); let h = pts.map(p => Math.max(2, H[idx(Math.round((p.x + 1024) / 2), Math.round((p.z + 1024) / 2))])); for (let n = 0; n < 14; n++) { const a = h; h = a.map((_, i) => { let s = 0, c = 0; for (let d = -14; d <= 14; d += 2) if (a[i + d] !== undefined) { s += a[i + d]; c++; } return s / c; }); }
  const th = new Map(); pts.forEach((p, s) => { const ci = Math.round((p.x + 1024) / 2), cj = Math.round((p.z + 1024) / 2); for (let j = cj - 8; j <= cj + 8; j++) for (let i = ci - 8; i <= ci + 8; i++) { const d = Math.hypot(i * 2 - 1024 - p.x, j * 2 - 1024 - p.z), k = idx(i, j); if (d < 16 && d < yamaD[k]) { yamaD[k] = d; th.set(k, h[s]); } } });
  for (const [k, y] of th) if (roadD[k] > 7) H[k] = lerp(y, H[k], sstep(1.8, 14, yamaD[k])); const y = h[h.length - 1], KY = new Set(OLD.keys());
  { // 熊野みち
    for (let j = Math.round((-178 + 1024) / 2); j <= Math.round((-28 + 1024) / 2); j++) for (let i = Math.round((-902 + 1024) / 2); i <= Math.round((-688 + 1024) / 2); i++) { const k = idx(i, j), X = i * 2 - 1024, Z = j * 2 - 1024; OLD.set(k, [H[k], 0, 0, 0, 0]); H[k] += (25 + 9 * noise2(X * .045, Z * .045) + 3 * noise2(X * .13, Z * .13)) * sstep(-776, -826, X + 7 * noise2(Z * .05, 4)) * sstep(-899, -862, X) * sstep(-174, -132, Z) * sstep(-32, -70, Z); }
    const P = new THREE.CatmullRomCurve3(KTRAIL.map(p => V3(p[0], 0, p[1]))).getSpacedPoints(320), n = P.length, y0 = H[idx(Math.round((P[0].x + 1024) / 2), Math.round((P[0].z + 1024) / 2))], hs = P.map((p, i) => Math.min(Math.max(2, H[idx(Math.round((p.x + 1024) / 2), Math.round((p.z + 1024) / 2))]), y0 + 2.6 * sstep(.25, 1, i / n) + .5)), near_ = new Map();
    let s = hs; for (let q = 0; q < 12; q++) { const a = s; s = a.map((_, i) => { let t = 0, c = 0; for (let d = -14; d <= 14; d += 2) if (a[i + d] !== undefined) { t += a[i + d]; c++; } return t / c; }); }
    P.forEach((p, i) => { const ci = Math.round((p.x + 1024) / 2), cj = Math.round((p.z + 1024) / 2); for (let b = cj - 8; b <= cj + 8; b++) for (let a = ci - 8; a <= ci + 8; a++) { const d = Math.hypot(a * 2 - 1024 - p.x, b * 2 - 1024 - p.z), k = idx(a, b); if (d < 16 && d < yamaD[k]) { yamaD[k] = d; near_.set(k, s[i]); } } });
    for (const [k, v] of near_) if (roadD[k] > 4) H[k] = lerp(H[k], lerp(v, H[k], sstep(2.8, 12.5, yamaD[k])), sstep(4, 9, roadD[k]));
    // くずれた土:切通しを埋めて、上の斜面へつづく
    KUMA.y = s[Math.round(n * .86)]; for (let j = Math.round((-150 + 1024) / 2); j <= Math.round((-60 + 1024) / 2); j++) for (let i = Math.round((-860 + 1024) / 2); i <= Math.round((-790 + 1024) / 2); i++) { const X = i * 2 - 1024, Z = j * 2 - 1024, k = idx(i, j), u = KUMA.x - X, v = Z - KUMA.z, w = noise2(X * .21, Z * .21) * 1.3; const f = KUMA.y + 7.2 * sstep(-6.5, 6.5, u + w - Math.abs(v) * .16) + Math.max(0, u - 5) * .75 + w * .35 * sstep(-6, 0, u); (KUMA.h0 ||= []).push([k, H[k]]); if (u > -7 && Math.abs(v) < 15) H[k] = Math.max(H[k], lerp(H[k], f, sstep(15, 9, Math.abs(v)))); kumaScar[k] = sstep(-7.5, -4, u + w) * sstep(10.5, 6.5, Math.abs(v + u * .12) + w) * sstep(34, 22, u); }
  }
  for (const k of KY) { const i = k % HN, j = (k - i) / HN, d = Math.hypot(i * 2 - 1024 - YAMA.x, j * 2 - 1024 - YAMA.z); H[k] = lerp(H[k], y, 1 - sstep(16, 40, d)); }
}
const yamaClear = (x, z, r = 3.0) => inYama(x, z) && (sampleGrid(kumaScar, x, z) > .12 || Math.hypot(x - YAMA.x, z - YAMA.z) < 17 || sampleGrid(yamaD, x, z) < r);
/* 6) 塗り分け */
for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) {
  const x = i * 2 - 1024, z = j * 2 - 1024, k = idx(i, j), sd = coastZ(x) - z, d = roadD[k];
  const holy = x < -680 && z < -100;
  let road = 1 - sstep(1.7, 3.6, d);
  if ((x > 118 && x < 290 && z > 180 && z < 275) || (x > -590 && x < -465 && z > -125 && z < 115)) road = Math.max(road, 1 - sstep(5.6, 8.4, d));
  if ((x > 112 && x < 296 && z > 176 && z < 280) || (x > -596 && x < -455 && z > -122 && z < 122)) road = Math.max(road, sstep(12, 14, d) * (1 - sstep(17.8, 20.2, d)) * (.62 + .30 * fbm(x * .16, z * .16, 2)));
  if (Math.hypot(x - 846, z + 82) < 15) road = Math.max(road, 0.75);
  if (trailD[k] < 6) road = Math.max(road, (1 - sstep(.8, 2.8, trailD[k])) * .72);
  const dr = Math.min(...RIVERS.map(r => Math.abs(x - r.x(z)) - r.hw)); if (dr < 3) road *= sstep(0, 3, dr);
  if (holy) { GRAV[k] = Math.max(GRAV[k], 1 - sstep(3.4, 5.2, d)); road = 0; if (Math.abs(x - TEMPLE.x) < 24 && z - TEMPLE.z < 27 && z - TEMPLE.z > -21) GRAV[k] = 1; }
  const sand = sd < 70 ? 1 - sstep(24, 40, sd + fbm(x * 0.03, z * 0.03, 3) * 16) : 0;
  const n = fbm(x * 0.009 + 40, z * 0.009, 4), slopeH = H[k];
  let forest = sstep(-0.02, 0.16, n + sstep(7, 26, slopeH) * 0.55 - 0.12);
  if (holy || (x < -600 && z < -170)) forest = 1;
  forest *= sstep(6, 13, d) * (1 - sand) * (1 - GRAV[k]) * (ctl[k * 4 + 2] ? 0 : 1) * sstep(1.2, 2.2, slopeH);
  if (Math.hypot(x - 842, z + 78) < 46) forest *= 0.05;
  if (x > 60 && x < 330 && d < 38) forest *= 0.04; if (x > -600 && x < -455 && z > -130 && z < 125 && d < 38) forest *= 0.05;
  forest *= sstep(2.4, 6, trailD[k]); const dHs = Math.hypot(x - HOUSE.x, z - HOUSE.z), dFx = Math.hypot(x - FOXINN.x, z - FOXINN.z); if (dHs < 60) forest = Math.max(forest, .85) * sstep(17, 22, dHs) * sstep(2.4, 6, trailD[k]); if (dFx < 15) forest = 0;
  if (Math.abs(x - TEMPLE.x) < 27 && Math.abs(z - TEMPLE.z) < 24) forest = 0;
  if (inYama(x, z)) { const o = OLD.get(k); o[1] = road * 255 | 0; o[2] = clamp(sand) * 255 | 0; o[3] = ctl[k * 4 + 2]; o[4] = forest * 255 | 0; const dy = Math.hypot(x - YAMA.x, z - YAMA.z - 3); if (d > 3) road = Math.max(road, (1 - sstep(.8, 2.8, yamaD[k])) * .72, (1 - sstep(5, 11, dy)) * .66); forest *= sstep(2.4, 6, yamaD[k]); if (dy < 60) forest = Math.max(forest, .8 * sstep(2.4, 6, yamaD[k])) * sstep(15, 20, dy); }
  if (kumaScar[k]) { (KUMA.c0 ||= []).push([k, road * 255, forest * 255]); road = Math.max(road, kumaScar[k] * .92); forest *= 1 - kumaScar[k]; } ctl[k * 4] = road * 255; ctl[k * 4 + 1] = clamp(sand) * 255; ctl[k * 4 + 3] = forest * 255;
}
function sampleGrid(A, x, z) {
  const fx = clamp((x + 1024) / 2, 0, HN - 1.001), fz = clamp((z + 1024) / 2, 0, HN - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * HN + i;
  return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + HN] * (1 - u) + A[k + HN + 1] * u) * v;
}
const groundH = (x, z) => sampleGrid(H, x, z);
const ctlAt = (x, z, c) => { const i = clamp(Math.round((x + 1024) / 2), 0, HN - 1), j = clamp(Math.round((z + 1024) / 2), 0, HN - 1); return ctl[(j * HN + i) * 4 + c] / 255; };
const oldG = (x, z) => { if (!inYama(x, z)) return groundH(x, z); const fx = (x + 1024) / 2, fz = (z + 1024) / 2, i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, h = k => { const o = OLD.get(k); return o ? o[0] : H[k]; }, k = j * HN + i; return (h(k) * (1 - u) + h(k + 1) * u) * (1 - v) + (h(k + HN) * (1 - u) + h(k + HN + 1) * u) * v; }, oldC = (x, z, c) => { const i = clamp(Math.round((x + 1024) / 2), 0, HN - 1), j = clamp(Math.round((z + 1024) / 2), 0, HN - 1), o = OLD.get(j * HN + i); return o && inYama(i * 2 - 1024, j * 2 - 1024) ? o[c + 1] / 255 : ctlAt(x, z, c); }, oldS = (x, z) => Math.hypot(oldG(x + 2, z) - oldG(x - 2, z), oldG(x, z + 2) - oldG(x, z - 2)) / 4;
const slopeAt = (x, z) => Math.hypot(groundH(x + 2, z) - groundH(x - 2, z), groundH(x, z + 2) - groundH(x, z - 2)) / 4;
{
  const d = new Uint16Array(HN * HN * 4), hf = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) {
    const k = idx(i, j), a = H[idx(Math.min(i + 1, HN - 1), j)] - H[idx(Math.max(i - 1, 0), j)], b = H[idx(i, Math.min(j + 1, HN - 1))] - H[idx(i, Math.max(j - 1, 0))];
    d[k * 4] = hf(H[k]); d[k * 4 + 1] = hf(-a / 4); d[k * 4 + 2] = hf(-b / 4); d[k * 4 + 3] = hf(GRAV[k]);
  }
  const t = new THREE.DataTexture(d, HN, HN, THREE.RGBAFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; U.uHgt.value = t;
  const c = new THREE.DataTexture(ctl, HN, HN, THREE.RGBAFormat); c.magFilter = c.minFilter = THREE.LinearFilter; c.needsUpdate = true; U.uCtl.value = c;
}
const GLSL_HGT = 'uniform sampler2D uHgt; uniform sampler2D uCtl; vec2 huv(vec2 p){ return ((p+1024.)*.5+.5)/1025.; }\n';
const GLSL_TINT = /* glsl */`
vec3 grassTint(vec2 p){ float a=textureLod(uNoise,p*.0045,0.).g,b=textureLod(uNoise,p*.021,0.).b,c=textureLod(uNoise,p*.09,0.).r;
  vec3 g=mix(vec3(.088,.150,.022),vec3(.185,.225,.042),a); g=mix(g,vec3(.250,.225,.085),smoothstep(.58,.92,b)*.5); return g*(.76+.5*c); }
`;
/* 波打ち際の水位 */
const GLSL_SWASH = /* glsl */`
float swash(float x){ return .10*sin(uT*.62+sin(x*.05)*1.3)+.07*sin(uT*.97+x*.031)+.03; }
`;
const terrainMat = hook(new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }), { nocut: 1,
  uniforms: { gA: { value: groundA.texture }, gN: { value: groundN.texture }, uWN: { value: waterN.texture } },
  vPars: 'varying vec3 vW;', vs: 'vW=position;', vNormal: 'objectNormal=vec3(0.,1.,0.);',
  fPars: 'precision highp sampler2DArray; uniform sampler2DArray gA; uniform sampler2DArray gN; uniform sampler2D uWN; uniform vec4 uPaw[4]; varying vec3 vW;\n' + GLSL_HGT + GLSL_COAST + GLSL_TINT + GLSL_SWASH + /* glsl */`
    vec3 tN; float tR; float tAO;
    void lay(int i,float w,vec2 u,vec2 dx,vec2 dy,inout vec4 c,inout vec3 n,inout float tw){
      if(w<.01) return; vec4 a=textureGrad(gA,vec3(u,float(i)),dx,dy); float k=w*(.18+a.a*a.a*3.); vec3 m=textureGrad(gN,vec3(u,float(i)),dx,dy).xyz*2.-1.;
      c+=vec4(a.rgb*a.rgb,a.a)*k; n+=m*k; tw+=k; }`,
  map: /* glsl */`
    vec2 P=vW.xz; float dist=length(vFogV);
    float nz=texture2D(uNoise,P*.031).r,nz2=texture2D(uNoise,P*.21).g;
    vec2 jit=(vec2(nz2,texture2D(uNoise,P*.19+.4).b)-.5)*3.2;
    vec4 hg=texture2D(uHgt,huv(P)),hj=texture2D(uHgt,huv(P+jit)),ct=texture2D(uCtl,huv(P+jit));
    vec3 mN=normalize(vec3(hg.y,1.,hg.z));
    float wRoad=smoothstep(.25,.75,ct.r+(nz2-.5)*.25),wSand=ct.g,wGr=smoothstep(.3,.7,hj.a);
    float wF=ct.a, wRock=smoothstep(.62,1.05,length(hg.yz)+(nz-.5)*.45);
    wRock=max(wRock*(1.-wGr)*(1.-wSand),0.);
    float field=ct.b; float mud=smoothstep(.2,.45,field)*(1.-smoothstep(.55,.8,field));
    float wB=max(wRoad,mud*.9); wB*=(1.-wGr);
    float wG=(1.-smoothstep(.3,.7,wB+(nz2-.5)*.3))*(1.-wSand)*(1.-wGr)*(1.-wRock); float wFl=wG*wF; wG*=1.-wF;
    vec2 u=P*.36;
    // 水中:さざ波による屈折の揺らぎ
    float under=clamp(-vW.y*2.,0.,1.);
    if(vW.y<.05){ vec2 wv=texture2D(uWN,P*.12+uT*.03).xy+texture2D(uWN,P*.17-uT*.026).yx; u+=wv*.05*under; }
    vec2 dx=dFdx(P*.36),dy=dFdy(P*.36);
    vec4 c=vec4(0); vec3 n=vec3(0); float tw=1e-4;
    lay(0,wG,u,dx,dy,c,n,tw); lay(1,wB,u*.8,dx*.8,dy*.8,c,n,tw); lay(2,wSand,u*.7,dx*.7,dy*.7,c,n,tw); lay(3,wGr,u*1.7,dx*1.7,dy*1.7,c,n,tw); lay(4,wRock,u*.35,dx*.35,dy*.35,c,n,tw); lay(5,wFl,u,dx,dy,c,n,tw);
    c/=tw; n/=tw; vec3 alb=c.rgb;
    vec3 gt=grassTint(P); float fa=smoothstep(12.,60.,dist);
    alb=mix(alb,gt*(.62+c.a*.75),wG*mix(.62,.93,fa));
    alb=mix(alb,mix(vec3(.030,.052,.014),gt*.45,nz),wFl*smoothstep(50.,190.,dist)*.85);
    alb=mix(alb,vec3(.62,.50,.03)*(.55+.6*nz2),smoothstep(.75,.95,field)*smoothstep(22.,60.,dist)*.85);   // 遠くの菜の花
    alb*=.80+.42*nz; alb*=mix(vec3(1.),vec3(1.34,1.20,.98),wGr*(1.-under));
    alb=mix(alb,alb*vec3(.55,.5,.45),mud);
    // 濡れ
    float sd=P.y-coastZ(P.x);
    float wl=sd>-60.?swash(P.x)+.10:.06;
    float wet=(1.-smoothstep(wl,wl+.17,vW.y))*(1.-under);
    wet=max(wet,mud*.8); alb*=mix(1.,.55,max(wet,under*.35));
    if(vW.y<0.){                                                                                             // 水底の光の網と吸収
      vec2 q=P*.42; float a=texture2D(uWN,q+vec2(uT*.035,uT*.02)).z,b=texture2D(uWN,q*1.13-vec2(uT*.03,-uT*.026)+.3).z;
      float ca=pow(clamp(1.35-abs(a-b)*1.6,0.,1.6),5.); alb*=1.+ca*.55*exp(vW.y*.9)*smoothstep(0.,-.08,vW.y)*exp(-dist*.02);
      float path=-vW.y*(1.+1./max(.22,-vFogV.y/dist)); alb*=exp(-path*vec3(.42,.12,.10)); }
    tN=normalize(vec3(n.x*1.1,n.z,-n.y*1.1)); tN=normalize(vec3(mN.xy/mN.y*vec2(1.,0.)+tN.xy*vec2(1.,0.),0.)+vec3(0.,1.,0.)*tN.y+vec3(0.,0.,mN.z/mN.y+tN.z));
    tAO=mix(.55,1.,smoothstep(.0,.55,c.a))*mix(1.,.66,wF*(1.-wRoad));
    tR=mix(.96,.26,max(wet,0.)*.9); tR=mix(tR,.94,wGr*(1.-wet));
    if(dist<16.){ float cs=1.; for(int i=0;i<4;i++){ vec3 q=vW-uPaw[i].xyz; float hh=max(-q.y,0.); cs*=1.-.72*exp(-dot(q.xz,q.xz)/(.0042+hh*.05))*exp(-hh*9.); } vec2 q=vW.xz-uDog.xz; cs*=1.-.42*exp(-dot(q,q)*7.)*exp(-max(uDog.y-vW.y,0.)*3.); tAO*=mix(cs,1.,under); }
    diffuseColor.rgb=alb*tAO;`,
  rough: 'roughnessFactor=tR;',
  normal: 'normal=normalize((viewMatrix*vec4(tN,0.)).xyz);',
});
/* タイル分割+3段階LOD(同じ頂点・違う索引)。継ぎ目はスカートで隠す */
const terrain = new THREE.Group(); scene.add(terrain);
{
  const T = 64, n = T + 1, mk = st => {
    const a = []; for (let j = 0; j < T; j += st) for (let i = 0; i < T; i += st) { const p = j * n + i, q = p + st, r = p + st * n, s = r + st; if (((i + j) / st) & 1) a.push(p, r, q, q, r, s); else a.push(p, r, s, p, s, q); }
    const sk = (k, m, s0, flip) => { flip ? a.push(k, m, s0, m, s0 + st, s0) : a.push(k, s0, m, m, s0, s0 + st); };
    for (let i = 0; i < T; i += st) { sk(i, i + st, n * n + i, 0); sk(T * n + i, T * n + i + st, n * n + n + i, 1); sk(i * n, (i + st) * n, n * n + 2 * n + i, 1); sk(i * n + T, (i + st) * n + T, n * n + 3 * n + i, 0); }
    return new THREE.BufferAttribute(new Uint16Array(a), 1);
  };
  const IDX = [mk(1), mk(2), mk(8)];
  for (let cz = 0; cz < 16; cz++) for (let cx = 0; cx < 16; cx++) {
    const pos = new Float32Array((n * n + 4 * n) * 3); let mn = 1e9, mx = -1e9;
    const put = (o, i, j, dy) => { const h = H[idx(cx * T + i, cz * T + j)]; mn = Math.min(mn, h); mx = Math.max(mx, h); pos[o * 3] = (cx * T + i) * 2 - 1024; pos[o * 3 + 1] = h - dy; pos[o * 3 + 2] = (cz * T + j) * 2 - 1024; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) put(j * n + i, i, j, 0);
    for (let i = 0; i < n; i++) { put(n * n + i, i, 0, 5); put(n * n + n + i, i, T, 5); put(n * n + 2 * n + i, 0, i, 5); put(n * n + 3 * n + i, T, i, 5); }
    const attr = new THREE.BufferAttribute(pos, 3), c = V3(cx * 128 - 1024 + 64, (mn + mx) / 2, cz * 128 - 1024 + 64), sph = new THREE.Sphere(c, Math.hypot(91, (mx - mn) / 2 + 5));
    const lods = IDX.map(ix => { const g = new THREE.BufferGeometry(); g.setAttribute('position', attr); g.setAttribute('normal', attr); g.setIndex(ix); g.boundingSphere = sph; return g; });
    const m = new THREE.Mesh(lods[2], terrainMat); m.receiveShadow = true; m.userData = { lods, c }; m.matrixAutoUpdate = false; terrain.add(m);
  }
}
function updateTerrain(p) { for (const m of terrain.children) { const d = Math.hypot(m.userData.c.x - p.x, m.userData.c.z - p.z); m.geometry = m.userData.lods[d < 200 ? 0 : d < 420 ? 1 : 2]; } }

/* 遠景の山並みと、海の彼方の富士 */
{
  const A = 220, R = 7, pos = [], ix = [];
  for (let r = 0; r < R; r++) for (let a = 0; a <= A; a++) {
    const th = Math.PI * (0.93 + 1.14 * a / A), rad = 1150 + r * 330, x = Math.cos(th) * rad, z = Math.sin(th) * rad, edge = Math.min(sstep(0, 0.12, a / A), sstep(0, 0.12, 1 - a / A));
    pos.push(x, r === 0 ? -20 : (50 + 330 * ridged(x * 0.0016 + 4, z * 0.0016, 6) * (0.25 + r / R)) * edge - 12, z);
  }
  for (let r = 0; r < R - 1; r++) for (let a = 0; a < A; a++) { const p = r * (A + 1) + a, q = p + A + 1; ix.push(p, p + 1, q, p + 1, q + 1, q); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, hook(new THREE.MeshStandardMaterial({ color: 0x2c4220, roughness: 1, side: THREE.DoubleSide }), { nocut: 1 })));
  const f = new THREE.ConeGeometry(1, 1, 96, 40, true), p = f.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) {
    const t = clamp(0.5 - p.getY(i)), th = Math.atan2(p.getZ(i), p.getX(i)), rr = lerp(0.075, 1, Math.pow(t, 1.65)), y = 1 - t, rib = noise2(Math.cos(th) * 9, Math.sin(th) * 9) * 0.02 * sstep(0, .3, t);
    p.setXYZ(i, Math.cos(th) * rr, y * 0.98 + rib, Math.sin(th) * rr); const sn = sstep(0.52, 0.66, y + noise2(th * 7, 1) * 0.16 + noise2(th * 23, 4) * 0.09); col.push(lerp(0.10, 0.9, sn), lerp(0.14, 0.92, sn), lerp(0.20, 0.98, sn));
  }
  f.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); f.computeVertexNormals();
  const m = new THREE.Mesh(f, hook(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), { nocut: 1, end: 'reflectedLight.directDiffuse*=.8;' }));
  m.scale.set(1500, 640, 1500); m.position.set(3100, -30, 2050); scene.add(m);
}
