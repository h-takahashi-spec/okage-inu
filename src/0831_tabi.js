/* =====================================================================
   つぎの旅:旅を終えたあとの朝。庭に、見なれない烏がいる。話しかけて、用事をひきうけると、宇治橋のむこうから「くまのみち」へ。
   ひきうけるまでは、いくらでも散歩できる
   ===================================================================== */
const KK = { st: '', x: 0, z: 0, y: 0, fly: null, wind: 0, rt: [], t0: 0 };
const kkPath = new THREE.CatmullRomCurve3(KTRAIL.map(p => V3(p[0], 0, p[1])));
const kkText = () => KK.st === 'kuma' ? '烏についていく。「くまのみち」へ' : '気のむくまま歩こう';
const kkGoal = () => KK.st === 'kuma' ? P_(KUMA.x - 15, kkZ(KUMA.x - 15)) : null;
const kkWay = () => { if (KK.st !== 'kuma') return null; const x = Math.max(dog.pos.x - 9, KUMA.x - 15); return P_(x, kkZ(x)); };
const kkZ = x => { let b = KTRAIL[0]; for (let i = 0; i < KTRAIL.length - 1; i++) { const a = KTRAIL[i], c = KTRAIL[i + 1]; if (x <= a[0] && x >= c[0]) return lerp(a[1], c[1], (x - a[0]) / (c[0] - a[0])); b = c; } return b[1]; };
/* 岩がどかされて、道が通っている */
function kumaOpen() {
  if (KUMA.open) return; KUMA.open = 1; const hf = THREE.DataUtils.toHalfFloat, d = U.uHgt.value.image.data, ks = new Set(); for (const [k, h] of KUMA.h0) { H[k] = h; for (const o of [0, 1, -1, HN, -HN]) ks.add(k + o); } for (const [k, r, f] of KUMA.c0) { ctl[k * 4] = r; ctl[k * 4 + 3] = f; kumaScar[k] = 0; }
  for (const k of ks) { const a = H[k + 1] - H[k - 1], b = H[k + HN] - H[k - HN]; d[k * 4] = hf(H[k]); d[k * 4 + 1] = hf(-a / 4); d[k * 4 + 2] = hf(-b / 4); } U.uHgt.value.needsUpdate = U.uCtl.value.needsUpdate = true;
  for (const m of terrain.children) { const c = m.userData.c; if (Math.abs(c.x - KUMA.x) > 140 || Math.abs(c.z - KUMA.z) > 140) continue; const q = m.userData.lods[0].attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, H[Math.round((q.getZ(i) + 1024) / 2) * HN + Math.round((q.getX(i) + 1024) / 2)] - (i >= 65 * 65 ? 5 : 0)); q.needsUpdate = true; }
  KUMA.saku.visible = false; for (const c of KUMA.col) c.off = 1; KUMA.lay(KUMA.i1, KUMA.n); KUMA.fd.re(); const r = rng(77);
  // どけた岩は、道の両わきに積んである
  KUMA.rk.forEach(([h, s], i) => { const sd = i % 2 ? 1 : -1, x = KUMA.x + 8.5 + (i >> 1) * 2.35 + r() * .7, y0 = groundH(x, kkZ(x)); let o = 2.7 + s; for (let q = o + 1.8 + r(); q > o; q -= .3) if (Math.abs(groundH(x, kkZ(x) + sd * q) - y0) < .9) { o = q; break; } const z = kkZ(x) + sd * o; h.position.set(x, Math.min(groundH(x, z), groundH(x, z - .8 * s), groundH(x, z + .8 * s)) + s * .30, z); if (s > .5) cirCol(x, z, s * 1.0); });
  // むこうがわの、もやと、ひかり
  { const x = KUMA.x - 17, z = kkZ(x), t = fxTex(128, 128, (g, W) => { const q = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(.45, 'rgba(255,255,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, W, W); }); KK.mist = []; for (let i = 0; i < 9; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: new THREE.Color(...(i < 3 ? [.96, .98, 1.02] : [.84, .88, .98])), transparent: true, opacity: .5, depthWrite: false, fog: false })); m.scale.set(6 + r() * 3.5, 4.5 + r() * 2.5, 1); m.position.set(x - i * .55 + 1.5, groundH(x, z) + 1.6 + r() * 1.7, z + (r() - .5) * 4.4); m.b = m.position.clone(); scene.add(m); KK.mist.push(m); } }
  // 道なおしの、ふたり
  KK.men = [['与作', { seed: 7101, role: 'hyakusho', f: 11, hair: 'nugui', robe: KIMONO.ai, hat: 0, kago: 0 }, 6.4, 3.0, -.9, .85, ['おう、犬っころ。どうだ、見ちがえたろう。村じゅうで、三日かかって、どけたんだ', 'この岩はな、「こまったときは、こっちにもたれな」って、道ばたに、すわらせといた。……な? いい岩だろ']], ['おしげ', { seed: 7102, role: 'musume', f: 4, hair: 'nugui', robe: KIMONO.beni, obi: '#f2ead8', parasol: 0 }, 5.0, 3.6, -1.9, 1.35, ['おつかれさま! おにぎり、ひとつ、いる? ……はい、あーん', 'この道のさきはね、だれも、よく知らないの。ふるーい里がある、って、おばあちゃんが言ってた。……いってらっしゃい!']]].map(([name, o, u, v, ry, vo, L]) => { const g = person(rng(o.seed), o), x = KUMA.x + u, z = kkZ(x) + v; g.position.set(x, groundH(x, z), z); g.rotation.y = ry; scene.add(g); cirCol(x, z, .28); return { name, g, v: vo, L, x, z, a0: ry }; });
}
const kkFly = (x, z, L = 2.4, dy = 0) => { KK.fly = { a: V3(KK.x, KK.y, KK.z), b: V3(x, standH(x, z, 99) + dy, z), t: 0, L }; KK.x = x; KK.z = z; };
const kkSet = (x, z, dy = 0) => { KK.fly = null; KK.x = x; KK.z = z; KK.y = standH(x, z, 99) + dy; };
function kumaCrow(dt, t) {
  const g = kumaKarasu, on = is('free') && G.mode === 'play' && !ED.on && !OP.on && !MEM.on; g.visible = on && KK.st !== ''; if (!on) return; if (!KUMA.open) kumaOpen(); const p = dog.pos;
  if (!KK.st) { if (p.x < -660 && G.seen.kk) kkKuma(1); else { KK.st = 'mae'; kkSet(...KKNIWA); } }
  if (KK.st === 'kuma' && !G.busy) { const D = Math.hypot(p.x - KK.x, p.z - KK.z); if (D < 7 && !KK.fly && KK.x > KUMA.x) { Snd.crow(); const x = Math.max(KK.x - 26, KUMA.x - 11); kkFly(x, kkZ(x) + 1.1, 1.9); } }
  if (!G.busy && p.x < KUMA.x - 9.5 && p.x > KUMA.x - 40 && Math.abs(p.z - kkZ(p.x)) < 9) kkIku();
  if (KK.fly) { const f = KK.fly; f.t += dt / f.L; const u = sstep(0, 1, Math.min(1, f.t)), D = f.a.distanceTo(f.b); g.position.lerpVectors(f.a, f.b, u); g.position.y += Math.sin(u * Math.PI) * (1.6 + D * .10); g.rotation.y = Math.atan2(f.b.x - f.a.x, f.b.z - f.a.z); g.fly = 1; if (f.t >= 1) { KK.fly = null; KK.y = f.b.y; } } else { g.fly = 0; g.position.set(KK.x, KK.y, KK.z); g.rotation.y += angDelta(g.rotation.y, Math.atan2(p.x - KK.x, p.z - KK.z)) * (1 - Math.exp(-6 * dt)); }
  g.tick(t); kkT -= dt; const d = Math.hypot(p.x - g.position.x, p.z - g.position.z); if (d < 60 && kkT < 0 && !G.busy) { kkT = KK.st === 'mae' ? 17 : 11; Snd.crow(); }
  if (KK.mist) KK.mist.forEach((m, i) => { m.position.x = m.b.x + Math.sin(t * .23 + i * 1.7) * .7; m.position.z = m.b.z + Math.cos(t * .19 + i) * .5; m.material.opacity = (.20 + .07 * Math.sin(t * .5 + i)) * sstep(95, 45, Math.hypot(p.x - m.b.x, p.z - m.b.z)); });
  if (KK.men) KK.men.forEach((c, i) => { c.g.visible = Math.hypot(c.x - p.x, c.z - p.z) < 90; if (!c.g.visible) return; idlePerson(c.g, t, i * 3); const near = Math.hypot(c.x - p.x, c.z - p.z) < 5; c.g.rotation.y += angDelta(c.g.rotation.y, near ? Math.atan2(p.x - c.x, p.z - c.z) : c.a0) * (1 - Math.exp(-5 * dt)); if (!near) { c.g.arms[1].rotation.x = i ? -.9 : -1.5 + Math.sin(t * 1.2) * .3; } });
}
let kkT = 0;
function kkActions(near) {
  if (KK.st === 'mae' && !KK.fly && inr(P_(KK.x, KK.z), 3.0)) near.push([0, KK.no ? '八咫烏に、話しかける' : '見なれない烏に、話しかける', kkHanasu]);
  if (KK.men) for (const c of KK.men) if (inr(c.g.position, 2.3)) near.push([1, `${c.name}に、しっぽをふる`, () => talk(c, [c.L[(c.n = (c.n ?? -1) + 1) % c.L.length]])]);
  if (inr(KUMA.fuda, 2.0)) near.push([2, '立て札を、かぐ', () => talk(null, [['', '「みち なおりました」。……あたらしい墨と、おにぎりのにおい']], { nocam: 1 })]);
}
/* 家のまえの、烏 */
const KKNIWA = [850.4, -79.8], KKW = { name: '八咫烏', g: kumaKarasu, v: .8, turn: false };
/* 二択。← → でえらんで、E(Enter)で決める。指でも、マウスでも */
async function kkNitaku(q, A) { const e = document.createElement('div'); e.style.cssText = 'position:fixed;z-index:7;left:50%;bottom:max(34px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(760px,calc(100vw - 28px));text-align:center;font-family:"Yuji Syuku",serif;color:#f6eeda'; const h = document.createElement('p'); h.textContent = q; h.style.cssText = 'margin:0 0 16px;font-size:clamp(20px,3.6vh,30px);text-shadow:0 0 12px #000,0 2px 6px #000'; const w = document.createElement('div'); w.style.cssText = 'display:flex;gap:18px;justify-content:center;flex-wrap:wrap'; let k = 0, ok = -1;
  const B = A.map(([a, b], i) => { const x = document.createElement('button'); x.style.cssText = 'flex:1 1 250px;max-width:350px;min-height:76px;border:3px solid transparent;border-radius:6px;font:inherit;font-size:clamp(22px,3.8vh,32px);line-height:1.25;padding:10px 14px;cursor:pointer;transition:transform .12s'; x.textContent = a; const m = document.createElement('small'); m.textContent = b; m.style.cssText = 'display:block;font-size:.58em;opacity:.9'; x.appendChild(m); x.addEventListener('pointerenter', () => { k = i; re(); }); x.addEventListener('click', ev => { ev.stopPropagation(); ok = i; }); x.addEventListener('pointerdown', ev => ev.stopPropagation()); w.appendChild(x); return x; }), re = () => B.forEach((x, i) => { x.style.background = i === k ? '#a62c18' : '#0c1426e6'; x.style.color = '#f6eeda'; x.style.borderColor = i === k ? '#ffd98a' : '#f6eeda44'; x.style.transform = i === k ? 'scale(1.04)' : 'none'; }); re(); e.append(h, w); document.body.appendChild(e);
  const kf = ev => { const c = ev.key.toLowerCase(); if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's', 'tab'].includes(c)) { if (!ev.repeat) { k = ['arrowleft', 'arrowup', 'a', 'w'].includes(c) ? Math.max(0, k - 1) : Math.min(A.length - 1, k + 1); re(); Snd.koto(440 + k * 80, .06); } } else if (['e', 'enter', ' '].includes(c)) { if (!ev.repeat) ok = k; } else return; ev.preventDefault(); ev.stopImmediatePropagation(); }; addEventListener('keydown', kf, true); G.kkQ = i => { ok = i; }; while (ok < 0) await wait(.05); removeEventListener('keydown', kf, true); G.kkQ = null; e.remove(); return ok; }
async function kkHanasu() {
  if (KK.hana) return; KK.hana = 1; G.busy = true; G.auto = false; const d = dog, p = d.pos, a = Math.atan2(p.x - KK.x, p.z - KK.z), y = KK.y; d.speed = 0; d.pose = 'sit'; d.yaw = a + Math.PI; kumaKarasu.rotation.y = a; const C = (o, D, h) => { G.cut = shot([KK.x + Math.sin(a + o) * D + Math.sin(a) * .7, y + h, KK.z + Math.cos(a + o) * D + Math.cos(a) * .7], [KK.x + Math.sin(a) * .8, y + .48, KK.z + Math.cos(a) * .8], 40); cam.snap = true; }, o1 = { nocam: 1, noturn: 1 }; C(1.25, 3.4, 1.05); Snd.crow();
  if (!KK.no) await talk(KKW, ['カアア。……ふむ。おぬしじゃな、まゆげのある犬、というのは', ['', '(コマは、烏の足を数えている。いち、に……さん?)'], ['八咫烏', '数えるな! ……わしは八咫烏。足が三本ある、えらい烏じゃ', () => C(.75, 2.5, .85)], 'おぬしに、用事がある。……どうじゃ。ひきうけるか?'], o1); else await talk(KKW, ['おう、犬。さんぽは、すんだか。……用事を、ひきうけるか?'], o1);
  G.cut = null; C(1.25, 3.4, 1.05); const n = await kkNitaku('八咫烏の用事を――', [['わん!', 'ひきうける'], ['……くうん', 'いまは、やめておく']]);
  if (n) { KK.no = 1; d.headUp = -.1; await talk(KKW, ['そうか。……まあ、用事は、にげん。わしも、にげん', 'ここにおるから、気がむいたら、声をかけい'], o1); d.headUp = 0; d.pose = 'stand'; G.cut = null; cam.snap = true; G.busy = false; KK.hana = 0; popGoal(); return; }
  d.wag = 1; d.bark = .28; Snd.bark(); await wait(.5); await talk(KKW, ['うむ。よい返事じゃ。……では、ついてまいれ'], o1);
  G.seen.kk = 1; KK.no = 0; fadeTo = 0; await wait(.8); boat.side = -1; boat.on = false; clearFoes(); d.pose = 'stand'; d.vy = 0; d.grounded = true; G.cut = null; clock = clock > 5 && clock < 16 ? clock : 9; updateSun(true);
  // 宇治橋を、わたったあたり
  const [x0, z0] = KTRAIL[0], s0 = sAt(x0, z0), R = roadPts[clamp(s0, 0, roadPts.length - 1)], A = Math.atan2(KTRAIL[1][0] - x0, KTRAIL[1][1] - z0), X = lerp(R.x, x0, .55), Z = lerp(R.z, z0, .55); teleport(X, Z, A); d.yaw = A; KK.st = 'kuma'; KK.hana = 0; { const u = 4.6, cx = X + Math.sin(A) * u, cz = Z + Math.cos(A) * u; kkSet(cx, cz); } const kx = KK.x, kz = KK.z; kumaKarasu.rotation.y = A + Math.PI;
  G.cut = shot([X - Math.sin(A) * 3.4 + Math.cos(A) * 1.1, p.y + 1.45, Z - Math.cos(A) * 3.4 - Math.sin(A) * 1.1], [kx, KK.y + .5, kz], 48); cam.snap = true; fadeTo = 1; await wait(.9); Snd.crow(); await talk(KKW, ['こちらじゃ、こちら! こちらに、ついてくるのじゃ!'], o1);
  { const x = kx - 24, z = kkZ(x) + 1.1; kkFly(x, z, 2.4); Snd.crow(); } { const e = $('uiChap'); e.querySelector('small').textContent = 'つぎの旅'; e.querySelector('b').textContent = 'くまのみちへ'; e.classList.add('on'); Snd.drum(); UI.chap = uiChapter(); clearTimeout(UI.ct); UI.ct = setTimeout(() => e.classList.remove('on'), 4200); } await wait(1.9);
  G.cut = null; cam.snap = true; cam.yaw = A + Math.PI; d.yaw = A; G.busy = false; popGoal(); save(); }
function kkKuma() { KK.st = 'kuma'; const x0 = Math.min(-722, dog.pos.x - 9); if (x0 > KUMA.x) kkSet(x0, kkZ(x0) + 1.1); else kkSet(KUMA.x - 11, kkZ(KUMA.x - 11) + 1.1); popGoal(); }
/* 切通しを、ぬけていく */
async function kkIku() {
  if (KK.iku) return; KK.iku = 1; G.busy = true; G.auto = false; const d = dog, x0 = d.pos.x, z0 = d.pos.z; { const q = d.pos.clone(); d.pos.set(KUMA.x + 10, groundH(KUMA.x + 10, kkZ(KUMA.x + 10)), kkZ(KUMA.x + 10)); G.seen.kitora = 1; G.busy = false; save(); G.busy = true; d.pos.copy(q); }
  try { localStorage.setItem('okage-kitora-open', '1'); localStorage.setItem('okage-kitora-carry', JSON.stringify({ maxHearts: G.maxHearts, atk: G.atk, dango: G.dango, sen: G.sen, coat: G.coat, en: G.en.length, kk: KK.st === 'kuma' ? 1 : 0 })); } catch (e) {}
  G.song = ''; if (KK.st === 'kuma') { Snd.crow(); kkFly(KUMA.x - 24, kkZ(KUMA.x - 20), 2.6, 3); } G.led = 1; const c = shot([KUMA.x + 1.5, groundH(KUMA.x + 1.5, kkZ(KUMA.x + 1.5)) + 1.25, kkZ(KUMA.x + 1.5) + .5], [KUMA.x - 15, KUMA.y + 1.0, kkZ(KUMA.x - 15)], 48); G.cut = c; cam.snap = true; const t0 = T; toast('岩のにおいの道を、ぬけると――', 3); while (T - t0 < 2.7) { const u = (T - t0), x = Math.max(x0 - u * 3.4, KUMA.x - 21), z = lerp(z0, kkZ(x), clamp(u)); d.speed = 3.4; d.yaw = Math.atan2(x - d.pos.x || -1, z - d.pos.z); d.pos.set(x, groundH(x, z), z); if (u > 1.2) fadeTo = 0; await wait(.001); }
  setTimeout(() => { location.href = 'kitora.html?from=ise'; }, 700); }

/* はじめの画面:伊勢編からでも、キトラ編からでも。だれでも、えらべる */
{ const a = $('start'), sm = (e, t) => { const i = document.createElement('small'); i.textContent = t; i.style.cssText = 'display:block;font-size:.62em;font-weight:400;opacity:.92;margin-top:.2em'; e.appendChild(i); }; a.textContent = '伊勢編'; sm(a, '旅に出る。物語の、はじまり'); const r = $('resume'); r.textContent = '伊勢編の、つづきから';
  const b = document.createElement('button'); b.className = 'go'; b.id = 'toKitora'; b.textContent = 'キトラ編'; sm(b, '神々の国へ。ここからでも、\nあそべます'); b.addEventListener('click', () => { if (G.mode === 'play' || OP.on || ED.on) return; fadeTo = 0; setTimeout(() => { location.href = 'kitora.html'; }, 600); }); a.after(b);
  const st = document.createElement('style'); st.textContent = '#menu #opPlay,#menu #edPlay{display:none!important}#menu #toKitora small{white-space:pre-line}#menu #toKitora{font-size:calc(var(--u)*38);padding:calc(var(--u)*15) calc(var(--u)*26) calc(var(--u)*18);background-image:var(--tx-ai)}@media(max-width:760px),(max-height:520px){#menu #toKitora{grid-column:1/-1}}'; document.head.append(st); addEventListener('pageshow', e => { if (e.persisted) fadeTo = 1; }); }
