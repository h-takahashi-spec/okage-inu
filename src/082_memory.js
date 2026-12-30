
/* =====================================================================
   思い出:出会った人びとの、昔のこと。雨、雪、嵐の舟と、役者の身ぶり
   ===================================================================== */
const RC = { A: {}, dog: 0, wx: '', boat: null, keep: [], cam: null };
const rcA = (k, role, seed, o) => RC.A[k] ||= (() => { const p = person(rng(seed), Object.assign({ role, hat: 0, stick: 0, pack: 0, ladle: 0, parasol: 0, wheel: 0, kago: 0, carry: 0, swords: 0 }, o)); p.visible = false; return p; })();
/* ある場所を中心にした座標:f=前、r=右、h=高さ */
const rcAt = (o, a) => (f, r, h = 0) => { const X = o.x + Math.sin(a) * f + Math.cos(a) * r, Z = o.z + Math.cos(a) * f - Math.sin(a) * r; return V3(X, standH(X, Z, 99) + h, Z); };
function rcPut(g, p, yaw, pose = 'idle', o = {}) {
  if (g.parent !== (o.on || scene)) (o.on || scene).add(g); g.visible = true; g.position.copy(p); g.rotation.order = 'XYZ'; g.rotation.set(0, yaw, 0); g.up.rotation.set(0, 0, 0); g.up.position.set(0, 0, 0); g.head.rotation.set(0, 0, 0); g.legs.forEach(l => { l.visible = pose !== 'sit' && pose !== 'lie'; l.rotation.set(0, 0, 0); }); g.arms.forEach((a, i) => { a.visible = true; a.scale.set(1, 1, 1); a.rotation.set(-.12, 0, i ? -g.z0 : g.z0); });
  g.rc = Object.assign({ p: pose, t0: T, yaw, x: p.x, z: p.z, y: p.y, hx: 0, hy: 0, v: 0, fix: !!o.on }, o); if (pose === 'sit' && !o.on) g.rc.y -= .29 * g.scale.y; return g;
}
const rcOff = g => { if (g.rc) { g.visible = false; g.rc = null; } };
/* 身ぶり */
function rcPose(g, t, dt) {
  const r = g.rc, u = t - r.t0, A = g.arms, L = g.legs; let y = r.y; const arm = (i, x, z = 0) => A[i].rotation.set(x, 0, (i ? -g.z0 : g.z0) + (i ? -z : z));
  if (r.v && (!r.till || u < r.till)) { r.x += Math.sin(r.yaw) * r.v * dt; r.z += Math.cos(r.yaw) * r.v * dt; y = r.y = standH(r.x, r.z, 99); const w = r.v > 2.4 ? 13 : 4.6 * Math.max(.8, r.v), a = Math.sin(t * w + (r.ph || 0)) * (r.v > 2.4 ? .95 : .42); L[0].rotation.x = a; L[1].rotation.x = -a; arm(0, -a * .8 - .1); arm(1, a * .8 - .1); y += Math.abs(Math.cos(t * w + (r.ph || 0))) * (r.v > 2.4 ? .06 : .02); g.up.rotation.x = r.v > 2.4 ? .16 : r.lean || 0; }
  else { L[0].rotation.x = L[1].rotation.x = 0; arm(0, -.12 + Math.sin(t * 1.1) * .03); arm(1, -.12 + Math.cos(t * 1.2) * .03); g.up.rotation.x = r.lean || 0; }
  if (r.p === 'umb') { arm(1, -.22, .06); arm(0, -.5, .2); } if (r.p === 'give') arm(r.side ?? 1, lerp(-.25, r.reach ?? -.80, sstep(.2, 1.4, u)), .05); if (r.p === 'take') { arm(0, -1.35 * sstep(.4, 1.4, u), .15); arm(1, -1.35 * sstep(.4, 1.4, u), .15); } if (r.p === 'wave') arm(0, -2.7, Math.sin(t * 7) * .3 - .5); if (r.p === 'hold') { arm(0, -1.0, .42); arm(1, -1.0, .42); }
  if (r.p === 'scoop') { const k = Math.sin(t * 3.4); g.up.rotation.x = .30 + k * .24; arm(0, -.75 - k * .75, .25); arm(1, -.75 - k * .75, .25); } if (r.p === 'row') { const k = Math.sin(t * 2.6); g.up.rotation.x = .10 + k * .14; arm(0, -1.2 + k * .35, .25); arm(1, -1.0 + k * .35, .2); } if (r.p === 'half') arm(0, -1.1 * sstep(.6, 2, u) * (1 - .75 * sstep(3.8, 5.6, u)), .1); if (r.p === 'weep') { g.up.rotation.x = .30; arm(0, -1.95, .62); arm(1, -1.95, .62); y += Math.sin(t * 9) * .004; } if (r.p === 'sit') { arm(0, -.6, .35); arm(1, -.6, .35); } if (r.p === 'nurse') { g.up.rotation.x = .30; arm(0, -1.05, .15); arm(1, -.85, .15); } if (r.p === 'pray') { arm(0, -1.30, .50); arm(1, -1.30, .50); } if (r.p === 'hand') arm(r.side ?? 1, -.18, -.32); if (r.p === 'push') { arm(0, -1.5); arm(1, -1.5); g.up.rotation.x = .35; }
  if (r.p === 'bow') { const k = sstep(0, 1, u) * (1 - sstep(2.2, 3.2, u)); bendUp(g, .88 * k); }
  g.head.rotation.set(r.hx + Math.sin(t * .9 + (r.ph || 0)) * .02, r.hy, 0); if (r.p === 'weep') g.head.rotation.x = .42;
  if (r.fix) { g.position.set(r.x, r.y, r.z); } else if (r.p !== 'lie') g.position.set(r.x, y, r.z); faceTick(g, t, !!r.shut);
}
/* 雨と雪 */
const rcSky = (() => {
  const H = 9, mk = (n, snow) => { const r = rng(snow ? 91 : 90), P = []; for (let i = 0; i < n; i++) { const x = (r() - .5) * 20, z = (r() - .5) * 20, y = r() * H; if (Math.hypot(x, z) < 1.0) { i--; continue; } for (const k of [0, H]) { P.push(x, y + k - H, z); if (!snow) P.push(x + .03, y + k - H + .34 + r() * .2, z); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const m = snow ? new THREE.Points(g, new THREE.PointsMaterial({ color: 0xf4f6ff, size: .055, transparent: true, opacity: .9, depthWrite: false })) : new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xc8d8e8, transparent: true, opacity: .34, depthWrite: false })); m.frustumCulled = false; m.visible = false; m.renderOrder = 5; scene.add(m); return m; };
  const rain = mk(620, 0), snow = mk(700, 1); let s = null;
  return { tick(p, t) { rain.visible = RC.wx === 'rain' || RC.wx === 'storm'; snow.visible = RC.wx === 'snow'; const st = RC.wx === 'storm'; if (rain.visible) { rain.position.set(p.x, p.y - 2.5 + H - (t * (st ? 19 : 14)) % H, p.z); rain.rotation.z = st ? .22 : .05; rain.material.opacity = st ? .42 : .30; } if (snow.visible) snow.position.set(p.x + Math.sin(t * .5) * .5, p.y - 2.5 + H - (t * .95) % H, p.z + Math.cos(t * .4) * .4); },
    set(k) { RC.wx = k; const c = Snd.ctx, wet = k === 'rain' || k === 'storm'; if (s && (!wet || !c)) { const o = s; s = null; o.g.gain.setTargetAtTime(0, c.currentTime, .4); setTimeout(() => o.n.stop(), 2500); } if (wet && c && !s) { const n = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); n.buffer = Snd.noiseBuf; n.loop = true; b.type = 'highpass'; b.frequency.value = k === 'storm' ? 380 : 1300; g.gain.value = 0; g.gain.setTargetAtTime(k === 'storm' ? .15 : .075, c.currentTime, .8); n.connect(b).connect(g).connect(Snd.out); n.start(); s = { n, g }; } if (!k) rain.visible = snow.visible = false; } };
})();
/* 小さな舟。灯りをひとつ、ともしている */
function rcBoat(x, z, yaw, amp) { if (!RC.boat) { const g = new THREE.Group(); boat.g.children.slice(0, 2).forEach(m => g.add(m.clone())); const b = new PB(); b.add(CYL, '#4a3020', 3.0, .95, 0, .025, 1.5, .025); b.add(latheG([[.05, -.17], [.11, -.13], [.14, 0], [.11, .13], [.05, .17]], 12), '#ffbe68', 2.75, 1.45, 0); b.add(CYL, '#4a3020', 2.88, 1.68, 0, .012, .28, .012, 0, 0, 1.57); g.add(new THREE.Mesh(b.geo(), EMI)); const l = glow(0xffa850, 1.6); l.position.set(2.75, 1.45, 0); g.add(l); scene.add(g); RC.boat = g; } Object.assign(RC.boat.userData, { x, z, yaw, amp }); RC.boat.visible = true; return RC.boat; }
/* 手にもつもの */
const rcProp = (k, f) => { if (!RC.A['_' + k]) { const b = new PB(); f(b); const m = new THREE.Mesh(b.geo(), VCM); m.castShadow = true; m.visible = false; m.isProp = 1; scene.add(m); RC.A['_' + k] = m; } return RC.A['_' + k]; };
const rcUmb = () => rcProp('umb', b => { b.add(CYL, '#6a3a24', 0, .52, 0, .011, 1.04, .011); b.add(latheG([[.012, .02], [.030, .10], [.052, .45], [.060, .62], [.050, .66], [.014, .68]], 12), '#a01c1c', 0, 0, 0); b.add(latheG([[.045, .58], [.066, .60], [.066, .635], [.045, .65]], 12), '#e8dcc0', 0, 0, 0); b.add(SPH, '#241410', 0, 1.04, 0, .018, .03, .018); });
const rcManju = () => rcProp('man', b => { b.add(new THREE.SphereGeometry(1, 20, 14, 0, Math.PI), '#fbf5ea', 0, .034, 0, .075, .046, .070); b.add(new THREE.CircleGeometry(1, 24), '#fbf5ea', 0, .034, 0, .075, .046, 1, 0, Math.PI); b.add(new THREE.CircleGeometry(1, 20), '#4a2a26', 0, .034, -.002, .052, .030, 1, 0, Math.PI); b.add(BOX, '#d8c49a', 0, -.006, 0, .24, .008, .18); });
/* 地面に積もった雪 */
function rcSnow(o) { const N = 56, R_ = 17, P = [], C_ = [], I = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const x = (i / N * 2 - 1) * R_, z = (j / N * 2 - 1) * R_, d = Math.hypot(x, z) / R_, n = noise2(x * .5 + 3, z * .5), k = .06 + n * .04 - sstep(.55, .98, d + n * .15) * .5; P.push(x, standH(o.x + x, o.z + z, 99) - o.y + k, z); const c = .86 + n * .08; C_.push(c * .95, c * .98, c); if (i < N && j < N) { const a = i * (N + 1) + j; I.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C_, 3)); g.setIndex(I); g.computeVertexNormals(); RC.A._snow?.geometry.dispose(); const m = RC.A._snow ||= Object.assign(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 })), { isProp: 1 }); m.geometry = g; m.receiveShadow = true; m.frustumCulled = false; if (!m.parent) scene.add(m); m.position.set(o.x, o.y, o.z); m.visible = true; }
/* 毎コマ */
function rcFrame() {
  const t = T, dt = clamp(T - (MEM.T ?? T), 0, .05); MEM.T = T; const D = dog.pos; for (const q of npcs) if (Math.hypot(q.g.position.x - D.x, q.g.position.z - D.z) < 110) q.g.visible = false; for (const b of beasts) if (Math.hypot(b.x - D.x, b.z - D.z) < 40) b.g.visible = false; for (const k in CAST) { const g = CAST[k].g; if (!g.rc) g.visible = false; } if (!RC.ferry) boat.g.visible = false; if (!RC.kap) kappa.g.visible = false; questG.visible = false; dog.group.visible = !!RC.dog; if (RC.dog) { dog.group.scale.setScalar(RC.dog); dog.wag = RC.wag ? 1 : 0; }
  const B_ = RC.boat; if (B_?.visible) { const u = B_.userData, a = u.amp; B_.position.set(u.x, .26 + Math.sin(t * 1.5) * a * .42, u.z); B_.rotation.set(Math.sin(t * 1.25 + 1) * a * .45, u.yaw, Math.sin(t * 1.7) * a * .32); B_.updateMatrixWorld(true); }
  for (const k in RC.A) { const g = RC.A[k]; if (g.rc && !g.isProp) rcPose(g, t, dt); } for (const k in CAST) if (CAST[k].g.rc) { CAST[k].g.visible = true; rcPose(CAST[k].g, t, dt); }
  if (RC.wx) U.uNight.value = Math.min(U.uNight.value, RC.wx === 'snow' ? .55 : 0); RC.fn?.(t, dt, t - RC.t0); const c = MEM.cut(); if (MEM.fresh) { cam.cp = cam.cl = null; cam.cutOn = 0; MEM.fresh = 0; } rcSky.tick(c.p, t); return c;
}
/* 場面を片づけて、つぎの場面へ */
function rcClear() { for (const k in RC.A) { const g = RC.A[k]; g.visible = false; g.rc = null; if (g.parent !== scene) scene.add(g); } for (const [k, o] of RC.keep) { const g = CAST[k].g; if (g.rc) { g.rc = null; rcBack(g, o); } } if (RC.boat) RC.boat.visible = false; RC.fn = null; RC.dog = 0; RC.kap = 0; RC.ferry = 0; futon.visible = false; if (RC.ds) dog.group.scale.setScalar(RC.ds); rcNeck(true); rcSky.set(''); if (RC.um) { umi.g.visible = false; umi.mh = null; umi.st = 'idle'; RC.um = 0; } }
function rcBack(g, o) { if (g.parent !== o.pa) o.pa.add(g); g.position.copy(o.p); g.rotation.order = o.ro; g.rotation.set(...o.r); g.visible = o.v; g.up.rotation.set(g.userData.o?.stoop || 0, 0, 0); g.up.position.set(0, 0, 0); g.head.rotation.set(0, 0, 0); g.legs.forEach((l, i) => { l.visible = o.l[i]; l.rotation.set(0, 0, 0); }); g.arms.forEach((a, i) => { a.visible = o.a[i]; a.rotation.set(-.12, 0, i ? -g.z0 : g.z0); }); }
const rcNeck = on => { for (const m of dog.bones[BI.neck].children) if (m.isMesh || m.isGroup) { if (!on) { m.userData.rcv = m.visible; m.visible = false; } else if (m.userData.rcv !== undefined) { m.visible = m.userData.rcv; delete m.userData.rcv; } } };
const rcScene = (h, p, wx, f) => () => { rcClear(); clock = h; updateSun(true); teleport(p.x, p.z, 0); rcSky.set(wx); RC.t0 = T; f(); };
/* 思い出をひとつ、はじめから終わりまで */
async function rcRun(id, tint, txt, fn, song = 'lullaby') {
  if (id) G.seen['m_' + id] = 1; if (G.skip) return; RC.ds = dog.group.scale.x; RC.keep = Object.keys(CAST).map(k => { const g = CAST[k].g; return [k, { p: g.position.clone(), r: [g.rotation.x, g.rotation.y, g.rotation.z], ro: g.rotation.order, v: g.visible, pa: g.parent, l: g.legs.map(l => l.visible), a: g.arms.map(a => a.visible) }]; }); const kv = kappa.g.visible, uv = umi.g.visible, us = umi.st, um = umi.mh, up = [umi.x, umi.y, umi.z], ur = umi.g.rotation.y;
  RC.back = () => { kappa.g.visible = kv; [umi.x, umi.y, umi.z] = up; umi.mh = um; umi.st = us; umi.g.visible = uv; umi.g.position.set(...up); umi.g.rotation.y = ur; }; await memRun(tint, async o => { G.song = song; await fn(o); }, txt, { frame: rcFrame });
}
function rcEnd() { rcClear(); for (const [k, o] of RC.keep) CAST[k].g.visible = o.v; boat.g.visible = true; RC.back?.(); }
const say_ = L => talk(null, L, { nocam: 1 });
/* 大きな海坊主を、昔の海に立たせる */
function rcUmi(x, z, yaw, mh) { const b = umi; RC.um = 1; b.x = x; b.z = z; b.y = -.6; b.g.position.set(x, b.y, z); b.g.rotation.set(0, yaw, 0); b.g.scale.setScalar(b.c.k); b.g.visible = true; b.dead = false; b.st = 'mem'; b.mood = 1; b.hst = null; b.ask = 0; b.fl = 0; b.hOpen = 0; b.hs = [{ st: 'idle', t: 0, open: 0 }, { st: 'idle', t: 0, open: 0 }]; b.mh = mh; b.hp_ = [mh(0), mh(1)]; b.hd = V3(...b.c.head); }

/* --- おみつ:おっかさんの傘 --- */
async function omitsuMem() {
  const H = CAST.omitsu.home, a = CAST.omitsu.a0, P = rcAt(H, a), ma = rcA('ma', 'musume', 311, { f: 4, robe: KIMONO.fuji, apron: '#f2ead8', parasol: 1, obi: '#3d6a8a' }), ch = rcA('omi', 'ko', 312, { f: 6, hair: 'okappa', robe: KIMONO.sakura, fem: 1, legs: 0, long: 1 }), tr = rcA('tab', 'tabi', 313, { f: 0, hair: 'mage', robe: KIMONO.ai, pack: 1 });
  await rcRun('omitsu', 1, '十二年まえ ・ 雨の日', async ({ go, first }) => {
    await first(rcScene(16.6, P(4, 0), 'rain', () => { rcPut(ma, P(3.0, -.10), a, 'umb', { hy: -.25, hx: .12 }); rcPut(ch, P(3.05, .42), a, 'idle', { hx: -.32, hy: .5 }); memShot(P(6.6, 1.5, 1.05), P(3.0, .1, .72), 38, .10); }));
    if (await say_([['', '茶屋の軒先には、いつも、赤い傘がひらいていた'], ['ちいさなおみつ', 'おっかさん、雨、やまないねえ。お客さん、こないねえ'], ['おっかさん', 'そうねえ。……ねえ、おみつ。傘はね、だれかをぬらさないために、生まれてきたんだよ', () => memShot(P(4.7, -.95, .95), P(3.0, .12, .90), 38, .05)]])) return;
    await go(rcScene(16.9, P(4, 0), 'rain', () => { rcPut(ma, P(3.0, .35), a - .9, 'give', { hx: .05 }); rcPut(ch, P(2.75, 1.05), a - .7, 'idle', { hx: -.25 }); rcPut(tr, P(3.45, -.62), a + 2.0, 'take', { lean: .12, hx: .1 }); memShot(P(6.3, .4, 1.0), P(3.1, 0, .74), 36, .08); }));
    if (await say_([['旅人', 'す、すまねえ。……かならず、返しにくるよ'], ['おっかさん', 'いいのよ。返ってこなくても。……だれかの上で、ひらいていれば']])) return;
    await go(rcScene(17.6, P(4, 0), 'rain', () => { rcPut(ch, P(2.6, .30), a, 'sit', { hx: .30, hy: .5 }); const u = rcUmb(); u.visible = true; u.position.copy(P(2.55, .78, .0)); u.rotation.set(-.22, a, -.20); memShot(P(5.6, -.9, .80), P(2.6, .45, .46), 34, .09); }));
    await say_([['', 'おっかさんが、いなくなって。傘は、もう、だれの上にも、ひらかなかった'], ['', '納屋のすみで、十年。……また、だれかを雨から守れる日を、待っていた']]);
  });
}
/* --- 福兵衛:出世払いのはじまり --- */
async function fukubeMem() {
  const s = S.town1 + 46, q = side(s, 2.7), a = q.t - 1.5708, P = rcAt(q, a), ko = rcA('fuku', 'ko', 321, { f: 7, hair: 'boy', robe: KIMONO.kiiro, fem: 0, legs: 0, bare: 1, fat: 1.1 }), tr = rcA('ladle', 'tabi', 322, { f: 11, hair: 'mage', robe: KIMONO.midori, ladle: 1, hat: 'kasa', legs: 1 });
  await rcRun('fukube', 1, '三十年まえ ・ 松並木', async ({ go, first }) => {
    await first(rcScene(17.2, P(2, 0), '', () => { rcPut(ko, P(0, 0), a, 'sit', { hx: .42, lean: .22 }); memShot(P(3.6, -1.6, .85), P(0, 0, .34), 36, .12); }));
    if (await say_([['福兵衛', '七つのとき、奉公先を逃げだしましてな。……腹がへって、松の下で、一歩も動けんようになった'], ['', '荷車も、かごも、みな、よけて通りすぎた。日が、暮れかけていた']])) return;
    await go(rcScene(17.6, P(2, 0), '', () => { rcPut(ko, P(0, 0), a - .2, 'take', { hx: -.38, hy: -.25 }); ko.legs.forEach(l => l.visible = false); ko.rc.y -= .29 * ko.scale.y; rcPut(tr, P(.95, -.62), a + 2.6, 'give', { lean: .34, hx: .12, side: 0, reach: -.95 }); memShot(P(2.9, 1.7, .90), P(.4, -.28, .58), 36, .06); }));
    await say_([['', '立ちどまったのは、柄杓を一本もっただけの、お蔭参りの旅人だった'], ['旅人', 'ほれ、食え。わしも、もろうた飯や'], ['福松', '……おあし、もってへん'], ['旅人', '出世払いで、ええ。……わしに返さんでもええぞ', () => memShot(P(-.55, .75, .62), P(.95, -.55, .92), 40, .03)], ['旅人', 'つぎに、腹をすかせとるやつを見つけたら、そいつに、返したれ']]);
  });
}
/* --- 海坊主:くめども、くめども --- */
const rcSea = () => { const x = -22, z = coastZ(-22); return { x, z, beach: P_(x, z - 6), P: (f, r, h = 0) => V3(x + r, h, z + f) }; };
async function umiMem() {
  const { beach, P, x, z } = rcSea(), sail = rcA('sail', 'hyakusho', 331, { f: 0, hair: 'mage', robe: KIMONO.ai, legs: 0, bare: 1 }), wife = rcA('wife', 'musume', 332, { f: 3, hair: 'bun', robe: KIMONO.kaki }), kid = rcA('kid', 'ko', 333, { f: 6, hair: 'boy', robe: KIMONO.ai, fem: 0, legs: 0, bare: 1 });
  await rcRun('umi', 1, 'ずっと、ずっと昔 ・ 嵐の海', async ({ go, first }) => {
    await first(rcScene(19.0, beach, 'storm', () => { const b = rcBoat(x, z + 24, .45, .55); rcPut(sail, V3(-.3, boat.fl(-.3), 0), 1.2, 'scoop', { on: b }); memShot(P(17.2, -2.8, 1.9), P(24, .1, .75), 42, .08); Snd.roar(.2); }), 1);
    if (await say_([['海坊主', '……わしにも、舟があった。帰る浜も、あった'], ['', 'くんでも、くんでも、海は、舟に入ってきた'], ['海坊主', 'だれか。だれか、ここに、おるぞ。……だれか']])) return;
    await go(rcScene(19.0, beach, 'storm', () => { const Q = rcAt(P_(x, z - 5), 0); rcPut(wife, Q(0, -.30), .1, 'umb', { hx: -.08 }); const l = rcLamp(); l.visible = true; l.position.copy(Q(.36, -.52, .66)); rcPut(kid, Q(.05, .32), 0, 'idle', { hx: -.12 }); memShot(Q(-2.9, 1.2, 1.15), Q(6, -.3, .75), 44, .05); }));
    await say_([['', '浜では、灯りがひとつ、朝まで、ゆれていた'], ['', '……待っていてくれる人が、いたことを。男は、とうとう、知らないままだった']]);
  }, '');
}
const rcLamp = () => { if (!RC.A._lamp) { const g = new THREE.Group(), b = new PB(); b.add(latheG([[.04, -.17], [.10, -.14], [.13, 0], [.10, .14], [.04, .17]], 12), '#ffb860', 0, 0, 0); g.add(new THREE.Mesh(b.geo(), EMI)); const s = glow(0xffa850, 1.1); g.add(s); g.isProp = 1; scene.add(g); RC.A._lamp = g; } return RC.A._lamp; };
/* --- 波平次:三日三晩、かばってくれた手 --- */
async function namiMem() {
  const { beach, P, x, z } = rcSea(), m = CAST.gyofu.g;
  await rcRun('nami', 1, '嵐の夜 ・ 沖', async ({ go, first }) => {
    await first(rcScene(19.0, beach, 'storm', () => { const b = rcBoat(x, z + 21, .12, .50); rcPut(m, V3(-.9, boat.fl(-.9), 0), 3.0, 'row', { on: b, hx: -.2 }); let k = 0; rcUmi(x - .4, z + 30, Math.PI, i => V3((i ? 1 : -1) * 4.0, 1.4, 3.2)); umi.y = -7; RC.fn = (t, dt, u) => { k = sstep(3.0, 8.5, u); umi.y = lerp(-7.4, -.9, k); umi.g.position.y = umi.y; umi.update(dt, t); umi.g.position.y = umi.y; umi.g.rotation.y = Math.PI; }; memShot(P(12.6, 1.6, 1.7), P(26, -.5, 3.3), 54, .04); }));
    if (await say_([['波平次', '舟は、もう、沈みかけておった。……そこへ、あいつが、ぬうっと、な'], ['波平次', 'もうだめだ、と思うた。けんど、くいもせん。沈めもせん。……じいっと、おれを見て、言うたんじゃ'], ['海坊主', '……待っとる子は、おるか'], ['波平次', '……お、おる! ナミという。六つじゃ!', () => { m.rc.p = 'idle'; m.rc.hx = -.42; memShot(P(16.9, -2.0, 1.5), P(21.2, -.7, 1.75), 46, .05); }]])) return;
    await go(rcScene(19.0, beach, 'rain', () => { const b = rcBoat(x, z + 21, .08, .16); rcPut(m, V3(-.9, boat.fl(-.9), 0), 3.0, 'idle', { on: b, hx: -.42 }); rcUmi(x - .2, z + 26.4, Math.PI, i => V3((i ? 1 : -1) * 4.5, .75, 5.0 + Math.sin(T * .8) * .1)); umi.y = -.9; RC.fn = (t, dt) => { umi.update(dt, t); umi.g.position.y = -.9; umi.g.rotation.y = Math.PI; }; memShot(P(7.6, -4.6, 2.5), P(24, -.1, 3.7), 54, .05); }));
    await say_([['海坊主', '……なら、帰れ。……わしのぶんも、帰ってやれ'], ['', '大きな手は、三日三晩、ちいさな舟を、波からかばいつづけた']]);
  }, '');
}
/* --- 権三と河太郎 --- */
async function gonzoMem() {
  const o = P_(bx(1) + 5, BZ), P = rcAt(o, Math.PI / 2), g = CAST.gonzo.g, son = rcA('son', 'tabi', 341, { f: 1, hair: 'tail', robe: KIMONO.asagi, pack: 1 });
  await rcRun('gonzo', 1, '十年まえ ・ 渡し場', async ({ go, first }) => {
    await first(rcScene(17.7, P(2, 0), '', () => { RC.ferry = 1; rcPut(g, P(-.6, .1), Math.PI / 2, 'idle', { hx: .10 }); rcPut(son, P(1.0, .1), -Math.PI / 2, 'idle'); memShot(P(.4, 3.4, 1.05), P(.25, 0, .84), 38, .08); }));
    if (await say_([['せがれ', 'こんな川、もう、うんざりだ! 船頭なんか、継がねえからな!'], ['', '権三は、なにか言おうとした'], ['', 'せがれは、背をむけた', () => { rcPut(son, P(1.4, .1), Math.PI / 2, 'idle', { v: .95 }); rcPut(g, P(-.6, .1), Math.PI / 2, 'half'); { const y = P(-.6, .1).y, p = P(-3.1, -.9), l = P(2.4, .1); p.y = y + 1.35; l.y = y + .95; memShot(p, l, 42, .03); } }], ['権三', '……達者でな、の、ひとことがな。……出なかった']])) return;
    const X = RIVERS[0].x(BZ);
    await go(rcScene(21.2, P(2, 0), '', () => { const b = rcBoat(X + 6, BZ, .35, .10); rcPut(g, V3(-1.1, boat.fl(-1.1), .0), 1.1, 'weep', { on: b }); RC.kap = 1; const kx = X + 2.9, kz = BZ + 2.3; RC.fn = (t, dt, u) => { kappa.g.visible = true; kappa.g.position.set(kx, -.62 + Math.sin(t * 1.3) * .04, kz); kappa.g.rotation.set(0, 2.75, 0); kappa.bd.rotation.set(0, 0, 0); kappa.head.rotation.set(-.10, 0, Math.sin(t * .8) * .05); }; memShot(V3(X + 3.4, 1.45, BZ + 6.4), V3(X + 4.5, .98, BZ + .6), 42, .06); }));
    if (await say_([['河太郎', 'おっちゃん、毎ばん、舟の上で、ひとりで泣いてたっす'], ['河太郎', 'おいら、どうしていいか、わかんなくて。……えいって、舟をゆらしてみたんす', () => { RC.boat.userData.amp = .42; Snd.step('water'); rcPut(g, V3(-1.1, boat.fl(-1.1), .0), 1.1, 'wave', { on: RC.boat, hx: .1 }); }], ['権三', 'こらっ! だれだ!'], ['河太郎', '……怒ってるときは、泣いてないっす。だから、毎ばん、ゆらしに行ったっす', () => { RC.boat.userData.amp = .22; memShot(V3(X + 4.9, .85, BZ + 5.4), V3(X + 3.4, .62, BZ + 2.0), 36, .05); kappa.yaw = 0; RC.fn = (t) => { kappa.g.visible = true; kappa.g.position.set(X + 2.9, -.62 + Math.sin(t * 1.3) * .04, BZ + 2.3); kappa.g.rotation.set(0, .55, 0); kappa.head.rotation.set(.05, 0, Math.sin(t * .8) * .08); }; }]])) return;
  });
}
/* --- 空心:半分の饅頭 --- */
async function kushinMem() {
  const yo = rcA('yk', 'tabi', 351, { f: 0, hair: 'mage', robe: KIMONO.kon || KIMONO.ai, fat: 1.12, pack: 1 }), he = rcA('hei', 'tabi', 352, { f: 1, hair: 'tail', robe: KIMONO.kaki, pack: 1 }), s1 = S.ferryW + 60, q1 = side(s1, -.2), P1 = rcAt(q1, q1.t), s2 = Math.round(S.oh1 - 4), q2 = side(s2, 1.4), P2 = rcAt(q2, q2.t);
  await rcRun('kushin', 1, '四十年まえ ・ 冬', async ({ go, first }) => {
    await first(rcScene(15.6, q1, 'snow', () => { rcSnow(P1(3, 0)); rcPut(yo, P1(0, -.42), q1.t, 'hold', { v: .75, hy: .3 }); rcPut(he, P1(.05, .42), q1.t, 'hold', { v: .75, hy: -.35, ph: 1.2 }); const t0 = T; MEM.cut = () => { const f = (T - t0) * .75, p = P1(f + 3.1, 1.0, .95), l = P1(f, 0, .62); return { p, l, f: 38 }; }; MEM.fresh = 1; }));
    if (await say_([['平吉', 'ほれ、饅頭。半分こだ。……知ってるか? 分けると、うまさは倍になるんだぜ'], ['', '平吉と、ふたり。伊勢まで、あと、すこしだった']])) return;
    await go(rcScene(20.6, q2, 'snow', () => { rcSnow(P2(2, 0)); rcPut(he, P2(0, .25), q2.t - 1.5, 'sit', { hx: .10, lean: .12 }); rcPut(yo, P2(.62, -.30), q2.t + 2.26, 'nurse', { hx: .15 }); memShot(P2(-1.5, -2.9, 1.0), P2(.25, 0, .74), 38, .08); }));
    if (await say_([['平吉', '……さきに、行ってくれ。おれは、ちょいと休んでから、行くからよ'], ['空心', 'わしは、走った。助けを呼びに。橋の灯りは、もう、すぐそこに見えておった', () => { rcPut(yo, P2(1.2, -.3), q2.t, 'idle', { v: 3.4 }); memShot(P2(-2.6, 1.0, .85), P2(5, -.2, .85), 44, .02); }]])) return;
    await go(rcScene(21.4, q2, 'snow', () => { rcSnow(P2(2, 0)); const m = rcManju(); m.visible = true; m.position.copy(P2(0, .1, .075)); m.rotation.set(0, q2.t - .55, 0); memShot(P2(-1.15, .55, .62), P2(.05, .16, .03), 34, .12); }));
    await say_([['', 'もどったとき、雪の上には、饅頭が、半分だけ、残っていた']]);
  }, '');
}
/* --- 供養の灯籠:火のむこうに見えた、だれかの旅 --- */
async function toroMem(n) {
  const tp = TORO[n], a = sAt(tp.x, tp.z), q = side(Math.round(a), 0), P = rcAt(P_(q.x, q.z), q.t), sd = Math.sign((tp.x - q.x) * Math.cos(q.t) - (tp.z - q.z) * Math.sin(q.t)) || 1; const line = ['「先にゆく」と笑った、父の背中。……灯りのなかに、だれかの旅が見えた', '「かあちゃんの薬が買えますように」と、ちいさな声がした', '「もうすぐだよ」と、だれかが、だれかの手をにぎっていた'];
  await rcRun('toro' + n, 1, '', async ({ first }) => {
    await first(rcScene(19.6, q, '', () => { const gl = [];
      if (n === 0) { const f = rcA('t0a', 'hyakusho', 361, { f: 0, hair: 'mage', robe: KIMONO.ai, legs: 1 }), k = rcA('t0b', 'ko', 362, { f: 7, hair: 'boy', robe: KIMONO.kiiro, fem: 0, legs: 1 }); rcPut(f, P(.6, sd * 1.3), q.t, 'idle', { v: .55 }); rcPut(k, P(-1.0, sd * 1.5), q.t, 'half', { hx: -.18 }); memShot(P(-3.7, sd * .5, .85), P(1.4, sd * 1.5, .85), 42, .05); }
      if (n === 1) { const k = rcA('t1', 'ko', 363, { f: 6, hair: 'okappa', robe: KIMONO.beni, fem: 1, legs: 1 }); rcPut(k, P(-.6, sd * 1.7), q.t, 'pray', { v: .42, hx: .10, till: 9 }); memShot(P(3.2, sd * .4, .75), P(.2, sd * 1.8, .58), 36, .05); }
      if (n === 2) { const j = rcA('t2a', 'jii', 364, { robe: KIMONO.hai, legs: 1 }), b = rcA('t2b', 'baa', 365, { robe: KIMONO.fuji }); rcPut(j, P(-.4, sd * 1.35), q.t, 'hand', { v: .32, side: sd > 0 ? 1 : 0, hy: sd * .3, lean: .15 }); rcPut(b, P(-.45, sd * 1.95), q.t, 'hand', { v: .32, side: sd > 0 ? 0 : 1, lean: .3 }); memShot(P(3.0, sd * .2, .90), P(.3, sd * 1.7, .72), 36, .05); } }));
    await say_([['', line[n]]]); await wait(.3);
  });
}
/* --- 御手洗場:コマが、コマになった日 --- */
async function komaMem() {
  const s = 26, q = side(s, 2.6), a = q.t - 1.5708, P = rcAt(q, a), ha = rcA('haru', 'ko', 371, { f: 6, hair: 'okappa', robe: KIMONO.sakura, fem: 1, legs: 0, long: 1 }); ha.scale.setScalar(CAST.oharu.g.scale.x * .86);
  const pup = (p, yaw, pose) => { dog.pos.copy(p); dog.yaw = yaw; dog.pose = pose; RC.dog = .46; rcNeck(false); for (let i = 0; i < 12; i++) animateDog(.12, T); };
  await rcRun('koma', 1, '三年まえ ・ 雨の夕ぐれ', async ({ go, first }) => {
    await first(rcScene(17.4, P(0, 0), 'rain', () => { pup(P(0, 0), a, 'lie'); memShot(P(2.3, -1.0, .50), P(0, 0, .16), 34, .16); }));
    if (await say_([['', '雨のなかに、ちいさな、ちいさな子犬がいた。鳴いても、鳴いても、だれも、来なかった'], ['', 'そこへ、足音がひとつ、とまった', () => { rcPut(ha, P(1.05, .10), a + Math.PI, 'half', { hx: .34, lean: .12 }); ha.rc.p = 'nurse'; dog.headUp = -.35; pup(P(0, 0), a, 'sit'); memShot(P(.6, -2.5, .66), P(.55, 0, .40), 38, .08); }], ['おはる', '……ひとりなの? おかあちゃん、いないの?'], ['おはる', '……わたしもね、いないの。……いっしょだね', () => memShot(P(-.95, -.75, .42), P(1.0, .10, .62), 40, .03)]])) return;
    const X = HB.x, Y = HB.y, Z = HB.z, f = CAST.otou.g;
    await go(rcScene(17.0, P_(X + .9, Z + 5), '', () => { const Q = rcAt(P_(X + .3, Z + 3.1), 0); rcPut(ha, Q(0, -.10), .15, 'hold', { hx: .05, shut: 1 }); rcPut(f, Q(-.25, .95), -.55, 'idle', { hx: .25, shut: 1 }); pup(Q(.32, -.52), .1, 'sit'); RC.wag = 1; dog.headUp = -.1; memShot(Q(4.1, -.8, .95), Q(0, .25, .78), 38, .10); }));
    await say_([['おはる', 'おとうちゃん! この子、うちの子にして、いい? ……ごはん、はんぶん、あげるから!'], ['庄助', '……はっはっは。はんぶんじゃ、おまえが、大きくなれんぞ'], ['おはる', 'なまえはね、もう、きめたの。ころころしてるから……コマ!']]); RC.wag = 0;
  });
  dog.headUp = 0;
}
/* --- 結末:みんなの、三日三晩 --- */
async function nightsMem() {
  const hy = CAST.hayata.g, ge = CAST.genan.g, go_ = CAST.gonzo.g, s = S.town1 + 60, q = side(s, 0), P = rcAt(q, q.t), X = RIVERS[0].x(BZ);
  await rcRun('nights', 0, 'コマが、伊勢へ歩いていたころ', async ({ go, first }) => {
    await first(rcScene(5.3, q, '', () => { const a = q.t + Math.PI; let k = 0; rcPut(hy, P(3.0, .45), a, 'idle', { v: 3.6 }); rcPut(ge, P(4.7, -.45), a, 'idle', { v: 3.6, ph: 1.4, hx: -.15 }); const t0 = T; MEM.cut = () => { const u = T - t0, h = hy.position, g = ge.position, mx = (h.x + g.x) / 2, mz = (h.z + g.z) / 2, y = (h.y + g.y) / 2; return { p: V3(mx + Math.sin(a - .85) * 4.0, y + 1.0, mz + Math.cos(a - .85) * 4.0), l: V3(mx, y + .62, mz), f: 42 }; }; MEM.fresh = 1; RC.fn = () => { for (const g of [hy, ge]) { const i = sAt(g.rc.x, g.rc.z), w = side(Math.max(2, Math.round(i) - 2), g === hy ? .45 : -.45); g.rc.yaw = Math.atan2(w.x - g.rc.x, w.z - g.rc.z); g.rotation.y = g.rc.yaw; } }; }));
    if (await say_([['隼太', '先生! もうすぐ渡しだ! 足、とめるなよ!'], ['玄庵', 'ぜえ、ぜえ……。い、医者を、殺す気か……!'], ['玄庵', '……とめるもんか。あの子が、待ってる']])) return;
    await go(rcScene(20.4, P_(bx(1) + 6, BZ), 'storm', () => { const b = rcBoat(X + 1, BZ, 0, .50); rcPut(go_, V3(-2.6, boat.fl(-2.6), 0), Math.PI / 2, 'row', { on: b }); rcPut(ge, V3(-.2, boat.fl(-.2), .1), Math.PI / 2, 'hold', { on: b, lean: .2 }); rcPut(hy, V3(1.4, boat.fl(1.4), -.1), Math.PI / 2, 'idle', { on: b, hx: -.1 }); RC.kap = 1; RC.fn = (t, dt, u) => { b.userData.x = X + 1 + u * .16; kappa.g.visible = true; kappa.g.position.set(b.userData.x - 4.5, -.50 + Math.sin(t * 5) * .06, BZ + .1); kappa.g.rotation.set(0, Math.PI / 2, 0); kappa.bd.rotation.set(.30, 0, 0); kappa.arms.forEach((a, i) => a.rotation.x = -1.7 + Math.sin(t * 6 + i) * .15); kappa.water.visible = true; if (Math.random() < dt * 5) burst(b.userData.x - 4.9, .1, BZ + (Math.random() - .5), '#d8ecf4', 3, 2, .22); }; memShot(V3(X - 2.6, 1.7, BZ + 7.4), V3(X - .2, .9, BZ), 46, .04); }));
    if (await say_([['権三', '……つかまってろ。……嵐でも、渡す'], ['河太郎', 'おっちゃん、まかせるっす! おいらが、おすっすーー!']])) return;
    const HX = HB.x, HY = HB.y, HZ = HB.z; G.song = 'theme';
    await go(rcScene(18.0, P_(HX + .9, HZ + 5), '', () => { const o = CAST.oharu.g; rcPut(o, V3(HX, HY, HZ), 0, 'lie', { shut: 1 }); layDown(o, true); rcPut(ge, V3(HX - .12, HY + FL, HZ - .52), -.18, 'sit', { on: scene }); ge.rc.p = 'nurse'; ge.legs.forEach(l => l.visible = false); ge.rc.y = HY + FL - .29; ge.rc.hx = .30; const om = CAST.omitsu.g; rcPut(om, V3(HX + .62, HY + FL, HZ - .58), -.5, 'sit', { on: scene }); om.rc.p = 'pray'; om.legs.forEach(l => l.visible = false); om.rc.y = HY + FL - .46; om.rc.hx = .22; memShot(V3(HX - .85, HY + 1.55, HZ + 2.75), V3(HX + .12, HY + .82, HZ), 42, .09); }));
    await say_([['', '夜が、三度、明けて、三度、暮れた'], ['玄庵', '……十年まえは、間に合わなかった'], ['玄庵', '……こんどこそ。……こんどこそ、だ'], ['', 'その手は、もう、ふるえていなかった']]);
  }, 'boss');
}
/* --- お参り:いっしょに来た人たち --- */
async function rcPilgrims() {
  if (G.skip) return; const o = P_(dog.pos.x, dog.pos.z), y = dog.pos.y, L = [['hei', 'tabi', 352, { f: 1, hair: 'tail', robe: KIMONO.kaki }], ['t0a', 'hyakusho', 361, { f: 0, hair: 'mage', robe: KIMONO.ai, legs: 1 }], ['t0b', 'ko', 362, { f: 7, hair: 'boy', robe: KIMONO.kiiro, fem: 0, legs: 1 }], ['t1', 'ko', 363, { f: 6, hair: 'okappa', robe: KIMONO.beni, fem: 1, legs: 1 }], ['t2a', 'jii', 364, { robe: KIMONO.hai, legs: 1 }], ['t2b', 'baa', 365, { robe: KIMONO.fuji }]];
  fadeTo = 0; await wait(.8); const M = L.map(([k, r, s, op], i) => { const g = rcA(k, r, s, op), x = o.x + (i - 2.5) * .62, z = o.z + .95 + (i % 2) * .38; rcPut(g, V3(x, standH(x, z, y + 1), z), Math.PI, 'idle', { shut: 1 }); g.sp = glow(0xffe0a0, .9); g.sp.material.opacity = .5; return g; });
  const c0 = G.cut; let lt = T; const t0 = T, up = new Map(); G.cut = () => { const dt = clamp(T - lt, 0, .05); lt = T; for (const n of npcs) if (Math.hypot(n.g.position.x - o.x, n.g.position.z - o.z) < 9) n.g.visible = false; CAST.tokiwa.g.visible = false; for (const g of M) { if (g.rc) rcPose(g, T, dt); const u = up.get(g); if (u) { const k = T - u; if (k > .5) g.visible = false; g.sp.position.set(g.rc.x + Math.sin(k * 2 + g.rc.x * 9) * .2, g.rc.y + .8 + k * k * .55, g.rc.z - k * .9); g.sp.material.opacity = Math.max(0, .95 - k * .22); g.sp.scale.setScalar(.9 + k * .1); } else { g.sp.position.set(g.rc.x, g.rc.y + .7, g.rc.z); g.sp.scale.setScalar(1.5); g.sp.material.opacity = .28; } } const k = clamp((T - t0) / 16); return { p: V3(o.x + 2.75 - k * .2, y + 1.05 + k * .2, o.z - .25), l: V3(o.x - .4, y + .60 + k * .5, o.z + .95), f: 58 }; }; if (G.souls) G.souls.forEach(s => s.visible = false); fadeTo = 1; await wait(1.2);
  await say_([['', 'ふりむくと、あの夜の灯りたちが、立っていた'], ['旅人の声', '……着いた。……着いたんだなあ']]); M.forEach(g => { g.rc.p = 'bow'; g.rc.t0 = T; }); Snd.clap(); Snd.clap(.5); await wait(3.4); for (const g of M) { up.set(g, T); Snd.bell(); burst(g.rc.x, g.rc.y + .7, g.rc.z, '#fff0c0', 10, 1.6, .3, 2); await wait(.42); }
  await say_([['', 'ひとつ、またひとつ、御門のむこうへ昇っていった。「ありがとう」と、聞こえた気がした']]); await wait(.8); fadeTo = 0; await wait(.8); M.forEach(g => { rcOff(g); scene.remove(g.sp); g.sp = null; }); CAST.tokiwa.g.visible = true; G.cut = c0; cam.cp = cam.cl = null; cam.cutOn = 0; fadeTo = 1; await wait(.4);
}
/* 御門の前の場面を、思い出帖から見返す */
async function tabiMem() {
  if (G.skip) return; const b = [dog.pos.x, dog.pos.z, dog.yaw, clock, G.day, G.noSave, G.busy, G.song]; G.busy = true; G.noSave = 1; G.song = 'shrine'; fadeTo = 0; await wait(.8); clock = 15; updateSun(true); teleport(TEMPLE.x, TEMPLE.z + 18.3, Math.PI); dog.pose = 'sit'; try { await rcPilgrims(); } finally { fadeTo = 0; await wait(.8); teleport(b[0], b[1], b[2]); clock = b[3]; G.day = b[4]; updateSun(true); dog.pose = 'stand'; G.cut = null; G.song = b[7]; G.noSave = b[5]; G.busy = b[6]; cam.snap = true; fadeTo = 1; }
}
/* --- 思い出帖:日記から、もう一度 --- */
const RCL = [['omitsu', 'おっかさんの傘', 'おみつ', 'omitsu2', omitsuMem], ['sayo', '小夜と大入道', '玄庵', 'genan2', sayoMem], ['fukube', '出世払い', '福兵衛', 'hisha', fukubeMem], ['umi', 'くめども、くめども', '海坊主', 'umi', umiMem], ['nami', '帰ってやれ', '波平次', 'nami2', namiMem], ['gonzo', '言えなかったひとこと', '権三と河太郎', 'gonzo2', gonzoMem], ['kushin', '半分の饅頭', '空心', 'kushin', kushinMem], ['tabi', '着いたんだなあ', '旅人たち', 'pray', tabiMem], ['koma', 'コマになった日', 'おはる', 'wash', komaMem], ['nights', '三日三晩', 'みんな', 'home', nightsMem]];
{ const st = document.createElement('style'); st.textContent = '#memList{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;margin:0 0 26px}#memList button{min-height:62px;padding:8px 14px;border:0;border-radius:3px;background:var(--ai);color:var(--kinari);text-align:left;font:400 19px/1.35 "Yuji Syuku",serif;cursor:pointer}#memList button small{display:block;font:400 13px/1.4 "Shippori Mincho",serif;opacity:.85}#memList button:disabled{opacity:.38;cursor:default}#memList button:not(:disabled):hover{background:#25406c}'; document.head.append(st); const h = document.createElement('h2'), n = document.createElement('small'), l = document.createElement('div'); h.append('思い出帖 ', n); n.id = 'memCount'; l.id = 'memList'; const s = $('secList').previousElementSibling; s.before(h, l); }
function drawMems() { let n = 0; $('memList').replaceChildren(...RCL.map(([id, t, w, q, f]) => { const ok = after(q) || G.seen['m_' + id], b = document.createElement('button'), s = document.createElement('small'); if (ok) n++; b.disabled = !ok; { const u = ok && uiPic({ 権三と河太郎: '河太郎', みんな: '玄庵' }[w] || w), sp = document.createElement('span'); if (u) { const im = document.createElement('img'); im.alt = ''; im.src = u; b.append(im); } sp.textContent = ok ? t : '……'; b.append(sp); } s.textContent = ok ? w : 'まだ、知らない話'; b.append(s); b.addEventListener('click', () => { if (G.busy || G.boss || G.race || boat.on || dog.swim > .3 || foes.some(f => f.aggro && f.d < 18)) return toast('いまは、落ちつかない', 1.6); closePanels(); f(); }); return b; })); setText('memCount', `${n} / ${RCL.length}`); }
