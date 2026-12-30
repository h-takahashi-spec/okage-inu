
/* =====================================================================
   8. おかげ犬:距離関数で造形 → メッシュ化 → 骨と足のIK → 毛並み(シェル法)
   ===================================================================== */
const COATS = {
  aka:   { name: '赤毛', base: [.52, .245, .085], dark: [.30, .13, .05], light: [.88, .77, .62] },
  shiro: { name: '白毛', base: [.86, .79, .67], dark: [.76, .64, .48], light: [.95, .92, .86] },
  kin:   { name: 'こがね', base: [.86, .52, .12], dark: [.60, .31, .05], light: [1.0, .86, .52] },
  kuro:  { name: '黒毛', base: [.038, .032, .030], dark: [.020, .018, .018], light: [.78, .60, .42] },
};
/* 骨: 名前, 親, 位置 */
const BONES = [['root', -1, [0, .40, -.20]], ['spine', 0, [0, .415, -.03]], ['chest', 1, [0, .405, .13]], ['neck', 2, [0, .465, .225]], ['head', 3, [0, .605, .315]], ['jaw', 4, [0, .575, .355]], ['earL', 4, [.055, .665, .315]], ['earR', 4, [-.055, .665, .315]], ['tail1', 0, [0, .455, -.285]], ['tail2', 8, [0, .56, -.335]], ['tail3', 9, [.012, .635, -.265]],
  ['fuL', 2, [.075, .36, .165]], ['flL', 11, [.082, .235, .125]], ['fpL', 12, [.074, .085, .15]], ['fuR', 2, [-.075, .36, .165]], ['flR', 14, [-.082, .235, .125]], ['fpR', 15, [-.074, .085, .15]],
  ['huL', 0, [.07, .375, -.215]], ['hlL', 17, [.082, .245, -.135]], ['hmL', 18, [.076, .125, -.265]], ['huR', 0, [-.07, .375, -.215]], ['hlR', 20, [-.082, .245, -.135]], ['hmR', 21, [-.076, .125, -.265]]];
const BI = {}; BONES.forEach((b, i) => BI[b[0]] = i);
/* 肉付け: 骨, a, b, 半径a, 半径b, なじみ */
const FLESH = [];
{
  const f = (bn, a, b, ra, rb, k = .05) => FLESH.push({ i: BI[bn], a: V3(...a), b: V3(...b), ra, rb, k });
  f('root', [0, .392, -.235], [0, .40, -.12], .098, .092); f('spine', [0, .395, -.12], [0, .392, .03], .090, .102); f('chest', [0, .385, .03], [0, .385, .175], .110, .112); f('chest', [0, .345, .10], [0, .375, .235], .085, .075);
  f('neck', [0, .43, .20], [0, .555, .285], .094, .080, .06); f('head', [0, .600, .318], [0, .598, .330], .089, .086, .035); f('head', [0, .565, .37], [0, .556, .445], .049, .031, .034); f('head', [.040, .562, .345], [.036, .560, .352], .046, .042, .04); f('head', [-.040, .562, .345], [-.036, .560, .352], .046, .042, .04); f('jaw', [0, .540, .365], [0, .531, .425], .028, .020, .012);
  for (const s of [1, -1]) {
    const L = s > 0 ? 'L' : 'R'; f('ear' + L, [s * .054, .650, .312], [s * .070, .730, .322], .031, .004, .014); f('ear' + L, [s * .036, .655, .312], [s * .067, .722, .321], .024, .004, .012);
    f('fu' + L, [s * .070, .365, .160], [s * .080, .250, .130], .060, .037, .045); f('fl' + L, [s * .081, .235, .127], [s * .074, .090, .150], .034, .021, .02); f('fp' + L, [s * .074, .080, .152], [s * .074, .026, .172], .021, .025, .015); f('fp' + L, [s * .074, .021, .172], [s * .075, .019, .195], .026, .021, .015);
    f('hu' + L, [s * .062, .370, -.205], [s * .080, .262, -.150], .084, .054, .05); f('hl' + L, [s * .081, .250, -.140], [s * .077, .135, -.255], .044, .023, .025); f('hm' + L, [s * .076, .128, -.264], [s * .076, .034, -.240], .021, .020, .015); f('hm' + L, [s * .076, .021, -.232], [s * .077, .019, -.205], .025, .021, .015);
  }
  f('tail1', [0, .445, -.275], [0, .545, -.330], .036, .044, .03); f('tail2', [0, .560, -.335], [.010, .630, -.275], .046, .047, .03); f('tail3', [.012, .635, -.265], [.030, .600, -.185], .046, .022, .03);
}
const _pa = V3(), _ba = V3();
function capD(p, f) { _pa.copy(p).sub(f.a); _ba.copy(f.b).sub(f.a); const h = clamp(_pa.dot(_ba) / _ba.lengthSq()); return _pa.addScaledVector(_ba, -h).length() - lerp(f.ra, f.rb, h); }
function dogSDF(p) { let d = 1e3; for (const f of FLESH) { const e = capD(p, f), h = Math.max(f.k - Math.abs(d - e), 0) / f.k; d = Math.min(d, e) - h * h * f.k * .25; } return d; }
/* ナイーブ・サーフェスネット */
function surfaceNets(sdf, mn, mx, cell) {
  const n = mn.map((m, i) => Math.ceil((mx[i] - m) / cell) + 1), N = n[0] * n[1] * n[2], G = new Float32Array(N), p = V3(), id = (i, j, k) => i + n[0] * (j + n[1] * k); for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) G[id(i, j, k)] = sdf(p.set(mn[0] + i * cell, mn[1] + j * cell, mn[2] + k * cell));
  const V = new Int32Array(N).fill(-1), pos = [], ix = [], E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) { const g = []; let m = 0; for (let c = 0; c < 8; c++) { const v = G[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; g.push(v); if (v < 0) m |= 1 << c; } if (m === 0 || m === 255) continue; let x = 0, y = 0, z = 0, q = 0; for (const [a, b] of E) if ((g[a] < 0) !== (g[b] < 0)) { const t = g[a] / (g[a] - g[b]); x += lerp(a & 1, b & 1, t); y += lerp(a >> 1 & 1, b >> 1 & 1, t); z += lerp(a >> 2, b >> 2, t); q++; } V[id(i, j, k)] = pos.length / 3; pos.push(mn[0] + (i + x / q) * cell, mn[1] + (j + y / q) * cell, mn[2] + (k + z / q) * cell); }
  const Q4 = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; fl ? ix.push(a, c, b, a, d, c) : ix.push(a, b, c, a, c, d); };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const s = G[id(i, j, k)] < 0; if (s !== G[id(i + 1, j, k)] < 0) Q4(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], !s); if (s !== G[id(i, j + 1, k)] < 0) Q4(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], !s); if (s !== G[id(i, j, k + 1)] < 0) Q4(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], !s); }
  return { pos, ix };
}
const EYE = V3(.0375, .6085, .3995); { const g = V3(), e = .002, q = EYE; for (let k = 0; k < 4; k++) { g.set(dogSDF(V3(q.x + e, q.y, q.z)) - dogSDF(V3(q.x - e, q.y, q.z)), dogSDF(V3(q.x, q.y + e, q.z)) - dogSDF(V3(q.x, q.y - e, q.z)), dogSDF(V3(q.x, q.y, q.z + e)) - dogSDF(V3(q.x, q.y, q.z - e))).normalize(); q.addScaledVector(g, -dogSDF(q)); } }
const dog = { group: new THREE.Group(), pos: V3(), vel: V3(), yaw: 0, speed: 0, vy: 0, phase: 0, pose: 'stand', bones: [], sitK: 0, sniff: 0, bark: 0, wag: 0, shake: 0, swim: 0, wet: 0, blink: 0, look: 0, grounded: true };
{
  const m = surfaceNets(dogSDF, [-.17, -.03, -.42], [.17, .77, .52], .0095), nV = m.pos.length / 3, nor = [], sI = [], sW = [], fur = [], comb = [], p = V3(), e = .003, g = V3();
  for (let i = 0; i < nV; i++) {
    p.fromArray(m.pos, i * 3); const gr = () => g.set(dogSDF(V3(p.x + e, p.y, p.z)) - dogSDF(V3(p.x - e, p.y, p.z)), dogSDF(V3(p.x, p.y + e, p.z)) - dogSDF(V3(p.x, p.y - e, p.z)), dogSDF(V3(p.x, p.y, p.z + e)) - dogSDF(V3(p.x, p.y, p.z - e))).normalize();
    for (let k = 0; k < 2; k++) { gr(); p.addScaledVector(g, -dogSDF(p) * .8); } gr(); p.toArray(m.pos, i * 3); nor.push(g.x, g.y, g.z);
    const w = new Map(); let mn = 9; for (const f of FLESH) { const d = capD(p, f); mn = Math.min(mn, d); w.set(f.i, Math.min(w.get(f.i) ?? 9, d)); } const l = [...w].map(([b, d]) => [b, Math.exp(-(d - mn) * 62)]).sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((a, b) => a + b[1], 0); for (let k = 0; k < 4; k++) { sI.push(l[k] ? l[k][0] : 0); sW.push(l[k] ? l[k][1] / s : 0); }
    // 毛の長さと流れ
    let L = .017; const legY = p.y < .27 && Math.abs(p.x) > .03 && (p.z < -.09 || p.z > .05) ? 1 : 0; if (legY) L = lerp(.005, .013, sstep(.05, .27, p.y)); if (p.z > .33 && p.y > .5) L = lerp(.012, .0025, sstep(.33, .41, p.z)); if (p.y > .665) L = .004; else if (p.y > .62 && p.z > .24) L = .008; if (p.z > .16 && p.z < .30 && p.y > .36 && p.y < .60) L = .030; if (p.z < -.25 && p.y > .44) L = .038; if (Math.abs(p.x) > .055 && p.y > .52 && p.y < .60 && p.z > .29 && p.z < .37) L = .020; { const e = Math.hypot(Math.abs(p.x) - EYE.x, p.y - EYE.y, p.z - EYE.z); L *= sstep(.009, .027, e); if (p.z > .455) L *= .3; } fur.push(L);
    let c = V3(0, -.35, -1); if (legY) c = V3(0, -1, -.1); if (p.z > .33 && p.y > .5) c = V3(Math.sign(p.x) * .4, .1, -1); if (p.z < -.25 && p.y > .44) c = p.y > .56 ? V3(0, .1, 1) : V3(0, 1, -.3); if (p.z > .14 && p.z < .30 && p.y < .5 && g.z > .2) c = V3(0, -1, -.2); c.addScaledVector(g, -c.dot(g)).normalize(); comb.push(c.x, c.y, c.z);
  }
  const base = { position: new THREE.Float32BufferAttribute(m.pos, 3), normal: new THREE.Float32BufferAttribute(nor, 3), skinIndex: new THREE.Uint16BufferAttribute(sI, 4), skinWeight: new THREE.Float32BufferAttribute(sW, 4), aFur: new THREE.Float32BufferAttribute(fur, 1), aComb: new THREE.Float32BufferAttribute(comb, 3), color: new THREE.Float32BufferAttribute(new Float32Array(nV * 3), 3) };
  dog.paint = id => {
    const ct = COATS[id], a = base.color; for (let i = 0; i < nV; i++) {
      const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2], ny = nor[i * 3 + 1], nz = nor[i * 3 + 2], ax = Math.abs(x), j = noise2(x * 40, y * 40 + z * 31) * .10; let l = 0, dk = 0;
      const head = y > .48 && z > .27; if (!head) { l = Math.max(sstep(.05, -.55, ny + j) * sstep(.40, .30, y - (z > .1 ? .06 : 0)), z > .17 ? sstep(.25, .7, nz + j) * sstep(.52, .40, y) : 0); if (y < .20) l = Math.max(l, .55 + .45 * sstep(.13, .05, y)); if (y < .30 && ax < .065) l = Math.max(l, .8); if (z < -.24 && y > .50) { const inn = z > -.315 && y > .53 && y < .62 ? 1 : 0; l = Math.max(l, inn * .9, sstep(-.235, -.195, z)); } dk = sstep(.55, .95, ny) * sstep(.42, .48, y) * (z < .2 ? .75 : .3); }
      else { const ch = sstep(.585, .560, y + j * .1) * sstep(.02, .05, ax + (z - .36) * .5); l = Math.max(ch, sstep(.548, .538, y), z > .385 ? sstep(.004, .018, ax) * sstep(.585, .565, y) : 0); const br = Math.hypot(ax - .036, (y - .642) * 1.2, z - .388); l = Math.max(l, sstep(.021, .012, br) * .9); if (y > .67) { dk = .4; if (nz > .35 && ax > .045 && ax < .075) l = Math.max(l, .55); } dk = Math.max(dk, z > .42 && y > .555 ? .45 : 0); }
      const q = [0, 1, 2].map(k => lerp(lerp(ct.base[k], ct.dark[k], clamp(dk + j)), ct.light[k], clamp(l)) * (1 + j)); a.setXYZ(i, ...q);
    } a.needsUpdate = true;
  };
  const bones = BONES.map(() => new THREE.Bone()); BONES.forEach(([, pa, q], i) => { const b = bones[i]; if (pa >= 0) { bones[pa].add(b); const w = BONES[pa][2]; b.position.set(q[0] - w[0], q[1] - w[1], q[2] - w[2]); } else b.position.set(...q); b.userData.rest = b.position.clone(); }); dog.bones = bones; const sk = new THREE.Skeleton(bones), root = dog.group; root.add(bones[0]); root.updateMatrixWorld(true); sk.calculateInverses();
  const uWet = dog.uWet = { value: 0 }, uFw = dog.uFw = { value: V3() };
  const mk = (geo, mat) => { const s = new THREE.SkinnedMesh(geo, mat); s.bind(sk, new THREE.Matrix4()); s.frustumCulled = false; root.add(s); return s; };
  const G = new THREE.BufferGeometry(); for (const k in base) G.setAttribute(k, base[k]); G.setIndex(m.ix);
  const skin = mk(G, hook(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), { nocut: 1, color: 'diffuseColor.rgb*=.55;' })); skin.castShadow = skin.receiveShadow = true; skin.customDepthMaterial = hook(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), { vPars: 'attribute float aFur;', vCommon: false, vs: 'transformed+=normal*aFur*.55;' });
  const FG = new THREE.InstancedBufferGeometry(); for (const k in base) FG.setAttribute(k, base[k]); FG.setIndex(m.ix); FG.setAttribute('aSh', new THREE.InstancedBufferAttribute(new Float32Array(Q.shells).map((_, i) => (i + 1) / Q.shells), 1)); FG.instanceCount = Q.shells;
  const fm = hook(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 }), { nocut: 1,
    uniforms: { uWet, uFw }, trans: .55, vPars: 'attribute float aFur; attribute vec3 aComb; attribute float aSh; uniform float uWet; uniform vec3 uFw; varying vec3 vR0; varying float vS; varying float vL;',
    vs: `{ float cl=(texture2D(uNoise,position.zy*2.3+position.x).r-.5); float L=aFur*(1.-uWet*.45)*(.9+cl*.5); vec3 cb=normalize(aComb+vec3(cl*1.1,cl*.5,0.)); float bn=aSh*aSh; vec3 wob=uFw*(.5+.5*sin(uT*6.+position.z*30.+position.y*20.))*bn; transformed+=normal*L*aSh*(1.-.25*bn)+(cb*(.95+uWet*.4)+wob)*L*bn; vR0=position+cb*bn*L*.15; vS=aSh; vL=aFur; }`,
    fPars: `varying vec3 vR0; varying float vS; varying float vL; uniform float uWet; float h13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float vn3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z); }`,
    map: `float px=length(fwidth(vR0)); float fq=mix(520.,300.,smoothstep(.01,.03,vL)); float s1=vn3(vR0*fq+7.),s2=vn3(vR0*fq*.42+3.); float st=mix(s1*.72+s2*.28,.5+.0*s1,smoothstep(.0012,.006,px)*.6); float th=.18+vS*.62*(1.+uWet*.25); if(st<th) discard; diffuseColor.rgb=vec3(1.);`,
    color: `diffuseColor.rgb*=(.42+.72*vS)*(.80+.45*s2)*mix(1.,.70,uWet);`, rough: 'roughnessFactor=mix(.62,.28,uWet);',
    end: `{ float rim=pow(1.-saturate(dot(normalize(vNormal),normalize(vViewPosition))),3.); reflectedLight.indirectDiffuse*=(.45+.7*vS)*(1.+rim*.5); }`,
  }); const fr = mk(FG, fm); fr.receiveShadow = true; dog.fur = fr; dog.skin = skin;
  /* 目・鼻・口・舌 */
  const hb = bones[BI.head], hr = BONES[BI.head][2], add = (geo, mat, x, y, z, sx, sy, sz, par = hb, pr = hr, rx = 0, ry = 0, rz = 0) => { const q = new THREE.Mesh(geo, mat); q.position.set(x - pr[0], y - pr[1], z - pr[2]); q.scale.set(sx, sy, sz); q.rotation.set(rx, ry, rz); q.castShadow = false; par.add(q); return q; };
  const sp = new THREE.SphereGeometry(1, 20, 14), blk = hook(new THREE.MeshStandardMaterial({ color: 0x060404, roughness: .42 }), { nocut: 1 }), eye = hook(new THREE.MeshPhysicalMaterial({ color: 0x140804, roughness: .04, clearcoat: 1, clearcoatRoughness: .02 })), wht = hook(new THREE.MeshBasicMaterial({ color: 0xffffff })), ton = hook(new THREE.MeshStandardMaterial({ color: 0xc4525a, roughness: .35 }));
  dog.eyes = []; for (const s of [1, -1]) { add(sp, blk, s * (EYE.x + .0005), EYE.y + .0005, EYE.z, .0162, .0112, .0072, hb, hr, 0, s * .62, s * .30); dog.eyes.push(add(sp, eye, s * EYE.x, EYE.y, EYE.z + .0005, .0122, .0100, .0102, hb, hr, 0, s * .5, 0)); add(sp, wht, s * EYE.x + .0035, EYE.y + .0042, EYE.z + .0092, .0017, .0017, .0012); }
  add(sp, blk, 0, .571, .474, .0165, .0125, .012); add(sp, blk, 0, .5405, .449, .0145, .0022, .022, hb, hr, .1); dog.tongue = add(sp, ton, 0, .533, .443, .013, .0035, .030, bones[BI.jaw], BONES[BI.jaw][2], .35);
  /* 首のしめ縄・鈴・木札・銭袋。帰路は背にお札 */
  const nb = bones[BI.neck], nr = BONES[BI.neck][2], b = new Batch(), cc = V3(0, .482, .240), ax = V3(0, .80, .60).normalize(), u = V3(1, 0, 0), v = V3().crossVectors(ax, u); b.at(0, 0, 0);
  const ringP = (a, R = .116) => cc.clone().addScaledVector(u, Math.cos(a) * R).addScaledVector(v, Math.sin(a) * R * 1.06); for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i < 72; i++) { const a = i / 72 * 6.2832, t = i / 72 * 6.2832 * 13 + k * 2.094, d = ringP(a).sub(cc).normalize(); pts.push(ringP(a).addScaledVector(d, Math.cos(t) * .0085).addScaledVector(ax, Math.sin(t) * .0085)); } b.push('thatch', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 200, .0098, 6, true), C(2.2, 1.85, 1.2)); }
  for (const a of [-.9, -2.24]) { const q = ringP(a, .13); for (let i = 0; i < 3; i++) b.box('plaster', q.x + (i % 2 ? .008 : -.002), q.y - .02 - i * .022, q.z + .012 - i * .003, .022, .024, .002, C(1.25, 1.25, 1.22), .15, 0, i % 2 ? .25 : -.25); }
  { const q = ringP(-1.5708, .128); b.ball('cloth', q.x, q.y - .052, q.z + .010, .034, .032, .028, C(.10, .16, .36), 16); b.cyl('cloth', [q.x, q.y - .026, q.z + .008], [q.x, q.y - .004, q.z + .004], .012, .022, C(.10, .16, .36), 12); b.cyl('cloth', [q.x, q.y - .024, q.z + .008], [q.x, q.y - .019, q.z + .008], .0145, .0145, C(.85, .3, .12), 12); b.box('wood', q.x + .052, q.y - .036, q.z + .004, .030, .056, .006, COL.hinoki, 0, .3, .12); b.plane('sign', 12, q.x + .0532, q.y - .036, q.z + .0085, .026, .050, .3); b.ball('metal', q.x - .048, q.y - .022, q.z + .002, .014, .014, .014, C(1, .75, .25), 14); }
  const o = new THREE.Group(); o.position.set(-nr[0], -nr[1], -nr[2]); o.add(b.build()); nb.add(o);
  const b2 = new Batch(); b2.at(0, 0, 0); b2.box('plaster', 0, .535, .03, .072, .036, .16, C(1.15, 1.13, 1.05)); b2.plane('sign', 11, 0, .555, .03, .05, .13); b2.cyl('cloth', [0, .535, -.02], [0, .535, -.012], .042, .042, COL.red, 4); b2.cyl('cloth', [0, .535, .075], [0, .535, .083], .042, .042, COL.red, 4); b2.box('cloth', 0, .45, .03, .245, .17, .02, COL.red); const of = new THREE.Group(), sr = BONES[BI.spine][2]; of.position.set(-sr[0], -sr[1], -sr[2]); of.add(b2.build()); of.visible = false; bones[BI.spine].add(of); dog.ofuda = of;
  root.scale.setScalar(1.12); scene.add(root);
}
/* --- 動き --- */
const LEGS = ['L', 'R'].flatMap(s => [{ f: 1, s, b: ['fu', 'fl', 'fp'].map(k => BI[k + s]) }, { f: 0, s, b: ['hu', 'hl', 'hm'].map(k => BI[k + s]) }]).map(l => { const q = l.b.map(i => BONES[i][2]), paw = l.f ? [.02, .172] : [.02, -.232], P0 = q.map(a => [a[1], a[2]]); P0.push(paw); l.P = P0; l.len = [0, 1, 2].map(i => Math.hypot(P0[i + 1][0] - P0[i][0], P0[i + 1][1] - P0[i][1])); l.ang = [0, 1, 2].map(i => Math.atan2(P0[i + 1][1] - P0[i][1], P0[i + 1][0] - P0[i][0])); l.bend = l.f ? 1 : -1; return l; });
const PH = { walk: { L1: 0, R1: .5, L0: .75, R0: .25, duty: .64 }, trot: { L1: 0, R1: .5, L0: .5, R0: 0, duty: .48 }, gallop: { L1: .12, R1: 0, L0: .55, R0: .64, duty: .30 } };
const B = n => dog.bones[BI[n]];
function animateDog(dt, t) {
  const sp = dog.speed / 1.12, d = dog, sw = d.swim, gk = sstep(5.6, 8.2, sp), tk = sstep(2.0, 3.0, sp); const cyc = sw > .5 ? 1.7 : sp < .05 ? 0 : lerp(lerp(1.25 + sp * .42, 1.7 + sp * .20, tk), 1.9 + sp * .125, gk); d.phase = (d.phase + cyc * dt) % 1; const ph = d.phase, mv = sw > .5 ? 0 : sstep(.05, .7, sp);
  d.sitK = damp(d.sitK, d.pose === 'sit' ? 1 : 0, 6, dt); d.lieK = damp(d.lieK || 0, d.pose === 'lie' ? 1 : 0, 4, dt); d.sniffK = damp(d.sniffK || 0, d.sniff > 0 ? 1 : 0, 7, dt); d.bowK = damp(d.bowK || 0, d.pose === 'bow' ? 1 : 0, 5, dt); d.sniff -= dt; d.bark -= dt; d.shake -= dt; const si = d.sitK, li = d.lieK, bw = d.bowK, br = Math.sin(t * (sp > 6 ? 16 : 2.6)) * .5 + .5, air = d.grounded ? 0 : 1; d.airK = damp(d.airK || 0, air, 10, dt);
  const gal = Math.sin(ph * 6.2832), galc = Math.cos(ph * 6.2832), bob = mv * lerp(lerp(.006, .013, tk) * Math.sin(ph * 12.566), .030 * gal, gk), rt = B('root');
  const rp = -si * .58 + mv * gk * .15 * galc + sw * -.18 + bw * -.12 + d.airK * clamp(-d.vy * .06, -.3, .35), ry = .40 + bob - si * .155 - li * .265 - sw * .02 - mv * gk * .012, rz = -.20 + si * .06; rt.position.set(0, ry, rz); const shk = d.shake > 0 ? Math.sin(t * 46) * .34 * clamp(d.shake * 3) : 0; rt.rotation.set(rp, Math.sin(ph * 6.28) * .03 * mv, shk + (d.lean || 0) * .5);
  const s1 = mv * gk * -.20 * galc + si * .10 + bw * .32, c1 = mv * gk * -.14 * galc + si * .06 + bw * .22; B('spine').rotation.set(s1, 0, shk * .3); B('chest').rotation.set(c1, 0, -shk * .4); B('chest').scale.setScalar(1 + br * .012);
  const down = d.sniffK * (1 - mv * .6), lk = d.look; const np = si * .42 + down * 1.05 - gk * mv * -.16 + bw * .62 + li * .25 - sw * .25 + mv * tk * (1 - gk) * .10 + Math.sin(ph * 12.566 + 1) * .035 * mv - (d.bark > 0 ? .22 * Math.sin(clamp(1 - d.bark / .28) * 3.14) : 0); B('neck').rotation.set(np, lk * .35 + Math.sin(t * .43) * .06 * (1 - mv), shk * .4); B('head').rotation.set(-np * .55 - rp - s1 - c1 - mv * bob * 2 + down * .45 + bw * .35 + (d.headUp || 0) + Math.sin(t * .31) * .04, lk * .55 + Math.sin(t * .57) * .12 * (1 - mv), shk + Math.sin(t * .23) * .05 + (d.tilt || 0));
  const pant = sp > 4 || d.pant > 0 ? 1 : 0; d.pantK = damp(d.pantK || 0, pant, 3, dt); B('jaw').rotation.x = Math.max(d.bark > 0 ? .55 * Math.sin(clamp(1 - d.bark / .28) * 3.14) : 0, d.pantK * (.20 + .06 * Math.sin(t * 15))); d.tongue.visible = d.pantK > .25; const bl = (t * .27 + Math.sin(t * .7) * .2) % 1 < .035 ? .12 : 1; d.eyes.forEach(e => e.scale.y = .0100 * (dog.closeEyes ? .1 : bl));
  const ear = gk * mv * .55 + sw * .3; for (const s of ['L', 'R']) { const k = s === 'L' ? 1 : -1; B('ear' + s).rotation.set(-ear + Math.sin(t * 1.7 + k) * .03 + (Math.sin(t * .9 + k * 2) > .985 ? .3 : 0), 0, -k * ear * .35 + shk * .8); }
  const wg = Math.sin(t * (8 + d.wag * 5)) * (.10 + d.wag * .55); B('tail1').rotation.set(-gk * mv * .55 + sw * -.9 + Math.sin(ph * 12.5) * .05 * mv, 0, wg); B('tail2').rotation.set(-gk * mv * .4, 0, wg * .6); B('tail3').rotation.set(-gk * mv * .35, 0, wg * .5);
  // 四肢:足先の軌道を決めて2節IK
  const G = tk < .5 ? PH.walk : gk < .5 ? PH.trot : PH.gallop, rot = (y, z, a) => [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
  for (const l of LEGS) {
    const p = l.P, wob = (ph + G[l.s + l.f] + 1) % 1, du = G.duty; let py = p[3][0], pz = p[3][1], lift = 0, fa = 0; const stride = Math.min(sp / Math.max(cyc, .1) * du, .40) * mv;
    if (sw > .5) { const a = (ph + (l.f ? 0 : .5) + (l.s === 'L' ? 0 : .5)) * 6.2832; pz += Math.sin(a) * .09; py += .08 + Math.cos(a) * .05; fa = Math.sin(a) * .5; }
    else if (mv > 0) { if (wob < du) pz += stride * (.5 - wob / du); else { const u = (wob - du) / (1 - du), e = u * u * (3 - 2 * u); pz += stride * (e - .5); lift = Math.sin(u * 3.1416) * lerp(.045, .10, Math.max(tk * .6, gk)) * mv; fa = Math.sin(u * 3.1416) * (l.f ? .95 : .55) * mv; } pz += gk * (l.f ? .05 : -.02); py += lift; }
    if (d.airK > .02) { const a = d.airK; pz += (l.f ? .10 : -.12) * a; py += .08 * a; }
    if (!l.f) { pz += si * .20 + li * .20; py += 0; } else { pz += bw * .10 + li * .13 - si * .02; }
    const pr = l.f ? rp + s1 + c1 : rp; let hy, hz; if (l.f) { const C2 = BONES[BI.chest][2], S2 = BONES[BI.spine][2], R2 = BONES[0][2]; let q = rot(p[0][0] - C2[1], p[0][1] - C2[2], c1); q = [q[0] + C2[1] - S2[1], q[1] + C2[2] - S2[2]]; q = rot(q[0], q[1], s1); q = [q[0] + S2[1] - R2[1], q[1] + S2[2] - R2[2]]; q = rot(q[0], q[1], rp); hy = q[0] + ry; hz = q[1] + rz; } else { const q = rot(p[0][0] - .40, p[0][1] + .20, rp); hy = q[0] + ry; hz = q[1] + rz; }
    const pa = l.ang[2] + (l.f ? -fa * 1.1 + li * -1.25 : fa * .8 + si * .95 + li * 1.0) + clamp((p[3][1] - pz) * (l.f ? 1.2 : 1.0), -.5, .5) * (1 - fa); const ay = py - Math.cos(pa) * l.len[2], az = pz - Math.sin(pa) * l.len[2]; let dy = ay - hy, dz = az - hz, D = Math.hypot(dy, dz); const mxl = (l.len[0] + l.len[1]) * .995; D = clamp(D, Math.abs(l.len[0] - l.len[1]) + .01, mxl);
    const base = Math.atan2(dz, dy), ca = Math.acos(clamp((l.len[0] ** 2 + D * D - l.len[1] ** 2) / (2 * l.len[0] * D), -1, 1)), a0 = base + ca * l.bend, ky = Math.cos(a0) * l.len[0], kz = Math.sin(a0) * l.len[0], ey = Math.cos(base) * D, ez = Math.sin(base) * D, a1 = Math.atan2(ez - kz, ey - ky), W = [a0 - l.ang[0], a1 - l.ang[1], pa - l.ang[2]]; dog.bones[l.b[0]].rotation.x = W[0] - pr; dog.bones[l.b[1]].rotation.x = W[1] - W[0]; dog.bones[l.b[2]].rotation.x = W[2] - W[1]; if (!l.f) dog.bones[l.b[0]].rotation.z = (l.s === 'L' ? 1 : -1) * (si * .22 + li * .25); else dog.bones[l.b[0]].rotation.z = 0;
  }
}

