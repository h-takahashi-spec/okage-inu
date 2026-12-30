
/* =====================================================================
   オープニング:主題歌「きみのかわりに」にあわせた旅の映像と、犬の伊勢参りの言い伝え
   曲は162拍/分。カットは小節の頭にそろえ、時計は音の再生位置から取る
   ===================================================================== */
const OP = { on: false, t: 0, i: -1, bar: 60 / 162 * 4, end: 88, buf: null, src: null, man: false };
const opAt = (s, off = 0) => { const i = Math.floor(s), f = s - i, a = side(i, off), b = side(i + 1, off), x = lerp(a.x, b.x, f), z = lerp(a.z, b.z, f); return { x, z, y: standH(x, z, 99), t: a.t + angDelta(a.t, b.t) * f }; };
const opDog = (q, v, yaw = q.t) => { dog.pos.set(q.x, q.y, q.z); dog.yaw = yaw; dog.speed = v; dog.pose = 'stand'; };
/* 街道を走る犬を、前後f・左右o・高さhから撮る */
const opRun = (s0, v, off, cam_, look = [0, 0, .5], fov = 40) => u => { const s = s0 + v * u; opDog(opAt(s, off), v); const [f, o, h, f1 = f, o1 = o, h1 = h] = cam_, k = u / OP.len, c = opAt(s + lerp(f, f1, k), off + lerp(o, o1, k)), l = opAt(s + look[0], off + look[1]); return { p: V3(c.x, Math.max(groundH(c.x, c.z) + .18, dog.pos.y + lerp(h, h1, k)), c.z), l: V3(l.x, dog.pos.y + look[2], l.z), f: fov }; };
const opStep = (g, v = 1, ph = 0) => { const a = Math.sin(T * 6.2 * v + ph) * .5; if (g.legs) { g.legs[0].rotation.x = a; g.legs[1].rotation.x = -a; } g.arms[0].rotation.x = -a * .8; g.arms[1].rotation.x = a * .8; g.position.y += Math.abs(Math.cos(T * 6.2 * v + ph)) * .03; faceTick(g, T + ph, false); };
const opPut = (g, q, yaw = q.t) => { g.visible = true; g.position.set(q.x, q.y, q.z); g.rotation.y = yaw; if (g.arms[0].scale.y !== 1) { g.arms[0].rotation.set(0, 0, g.z0); g.arms[0].scale.y = 1; g.up.position.set(0, 0, 0); g.up.rotation.x = 0; g.head.rotation.x = 0; if (g.ladle) g.ladle.visible = true; } };
const opCrowd = (s, v) => OP.men.slice(0, 7).forEach((g, i) => { opPut(g, opAt(s - i * 1.7, (i % 2 ? 1.35 : -1.35) + Math.sin(i * 5) * .3)); opStep(g, .85 + i % 3 * .05, i * 1.9); });
const opHide = () => { OP.men?.forEach(g => g.visible = false); clearFoes(); if (OP.giant) { nyudo.stop(); nyudo.g.scale.setScalar(1); G.boss = null; G.riseNow = 0; OP.giant = false; } boat.on = false; G.fwAt = null; G.fwBig = false; dog.headUp = 0; dog.wag = .4; dog.look = 0; };
/* [はじまる小節, 時刻, 用意, 毎こま] */
const SHOTS = [
  [0, 6.7, () => { bed(false); const f = CAST.otou.g; f.position.set(HB.x + 2.5, groundH(HB.x + 2.5, HB.z + 2.1), HB.z + 2.1); f.rotation.y = -.3; }, u => { const x = lerp(845.4, 840.2, u / 6), z = lerp(-85.6, -72, u / 6); opDog({ x, z, y: standH(x, z), t: Math.atan2(-5.2, 13.6) }, 2.7); const c = CAST.oharu.g; c.arms[0].rotation.x = -2.5; c.arms[0].rotation.z = Math.sin(T * 7) * .35; return { p: V3(839.6, groundH(839.6, -70.5) + lerp(.5, .75, u / 6), -70.5), l: V3(lerp(845.2, 843, u / 6), HB.y + .6, lerp(-88, -84, u / 6)), f: lerp(22, 36, u / 6) }; }],
  [4, 8.2, 0, opRun(S.field - 52, 7.2, 0, [.8, 4.2, .75, -.4, 3.2, .55], [.3, 0, .5], 44)],
  [6.5, 8.2, 0, opRun(S.field - 20, 7.8, 0, [4.6, .9, .34, 3.0, .6, .42], [0, 0, .5], 36)],
  [8.5, 9.5, 0, u => { opCrowd(S.field + 64 + u * 1.1, 1); const s = S.field + 51 + u * 3.4; opDog(opAt(s, .1), 4.2); const c = opAt(S.field + 40 + u * 2.2, 1.6), l = opAt(S.field + 62 + u * 1.2, 0); return { p: V3(c.x, c.y + lerp(5.4, 2.2, u / OP.len), c.z), l: V3(l.x, l.y + .9, l.z), f: 46 }; }],
  [11.5, 10.5, 0, u => { opCrowd(S.field + 96 + u * 1.15, 1); const s = S.field + 98.4 + u * 1.15; opDog(opAt(s, 0), 1.3); const c = opAt(s + 3.6, -.8), l = opAt(s - 1, 0); return { p: V3(c.x, c.y + .75, c.z), l: V3(l.x, l.y + .85, l.z), f: 48 }; }],
  [14, 17.5, 0, u => { const q = opAt(S.town1 + 44, -1.6); opDog(q, 0, q.t + .5); dog.pose = 'sit'; dog.headUp = -.1; const a = q.t + .5 + lerp(.95, .6, u / OP.len); return { p: V3(q.x + Math.sin(a) * 1.9, q.y + .62, q.z + Math.cos(a) * 1.9), l: V3(q.x, q.y + .56, q.z), f: 34 }; }],
  [16, 7.4, 0, opRun(S.town1 + 60, 8.6, 0, [5.2, -1.2, .4, 2.6, -.5, .5], [0, 0, .48], 38)],
  [19, 8.6, 0, opRun(S.town1 + 140, 2.9, 0, [1.35, 1.15, .62, 1.05, 1.0, .58], [.22, 0, .50], 34)],
  [22.5, 11, 0, opRun(S.town0 + 24, 5.4, 0, [-3.4, -.7, 1.0, -2.6, .7, .8], [2.5, 0, .75], 52)],
  [25, 11.4, () => { const q = opAt(S.town0 + 66, 0); OP.q = q; const w = OP.men[2], m = OP.men[4], k = OP.men[6]; for (const [g, f, o] of [[w, 1.5, .1], [m, 1.0, 1.35], [k, -.1, 1.25]]) { const p = opAt(S.town0 + 66 + f, o); opPut(g, p, Math.atan2(q.x - p.x, q.z - p.z)); } const a = q.t + 1.15, x = q.x + Math.sin(q.t) * .33 + Math.sin(a) * .56, z = q.z + Math.cos(q.t) * .33 + Math.cos(a) * .56; opPut(w, { x, z, y: groundH(x, z), t: 0 }, a + Math.PI); }, u => { const q = OP.q; opDog(q, 0); dog.pose = 'sit'; dog.wag = 1; dog.headUp = -.06; OP.men.forEach((g, i) => { if (!g.visible) return; faceTick(g, T, u > 1.4); g.arms[0].rotation.x = -.2; g.arms[1].rotation.x = -.2; if (g.legs) g.legs.forEach(l => l.rotation.x = 0); g.up.rotation.x = .12; if (i === 2) { petLean(g, .15); if (g.ladle) g.ladle.visible = false; g.head.rotation.x = .25; petArm(g, 1, .5 - .5 * Math.cos(u * 3.4)); } }); const a = q.t - lerp(.95, .6, u / OP.len); return { p: V3(q.x + Math.sin(a) * 3.3, q.y + .85, q.z + Math.cos(a) * 3.3), l: V3(q.x + Math.sin(q.t) * .4, q.y + .72, q.z + Math.cos(q.t) * .4), f: 40 }; }],
  [28, 16.6, 0, u => { const s = S.town1 + 40 + u * 1.15; OP.men.forEach(g => g.up.rotation.x = 0); opLord(s); const c = opAt(s + 4.4, lerp(1.3, .5, u / OP.len)), l = opAt(s, .3); return { p: V3(c.x, c.y + .7, c.z), l: V3(l.x, l.y + .82, l.z), f: 40 }; }],
  [31.5, 17.7, 0, u => { const s = S.town1 + 62 + u * 1.15; opLord(s); const c = opAt(s - 6.2, lerp(-1.2, .2, u / OP.len)), l = opAt(s + 3, .2); return { p: V3(c.x, c.y + lerp(1.1, 2.0, u / OP.len), c.z), l: V3(l.x, l.y + 1.1, l.z), f: 44 }; }],
  [34.5, 16.9, 0, u => { const x = -40 - u * 7.6, z = coastZ(x) - 6.5, X = x - .6; opDog({ x, z, y: standH(x, z), t: Math.atan2(-1, -(coastZ(x + .5) - coastZ(x - .5))) }, 7.6); const cx = x - lerp(1.2, 3.4, u / OP.len), cz = coastZ(cx) - lerp(11, 9.2, u / OP.len); return { p: V3(cx, groundH(cx, cz) + .55, cz), l: V3(X, dog.pos.y + .75, z), f: 46 }; }],
  [38, 7.3, () => { boat.on = true; }, u => { const x = lerp(bx(1), bx(-1), .22 + u * .075); boat.g.position.x = x; dog.pos.set(x + .7, boat.g.position.y + boat.fl(.7), BZ); dog.speed = 0; dog.yaw = -Math.PI / 2; dog.pose = 'sit'; return { p: V3(x - 6.4, 1.5, BZ + lerp(6.5, 4.6, u / OP.len)), l: V3(x + .2, 1.0, BZ), f: 42 }; }],
  [41.5, 22.4, () => { OP.fs = [['oni', -4.6, .9], ['kasa', -3.4, -1.5], ['kozo', -6.4, -.6], ['chochin', -5.4, 2.1]].map(([k, f, o]) => Object.assign(spawnFoe(k, 0, 0, { stay: 1 }), { of: f, oo: o })); }, u => { const s = S.field + 130 + u * 7.4; opDog(opAt(s, 0), 7.6); OP.fs.forEach((f, i) => { const q = opAt(s + f.of + Math.sin(u * 1.6 + i) * .5, f.oo); f.x = q.x; f.z = q.z; f.d = 5; f.g.position.set(q.x, q.y + (f.K.fly ? 1.0 : Math.abs(Math.sin(T * 9 + i)) * .28), q.z); f.g.rotation.y = q.t; f.g.scale.setScalar(1); f.body.rotation.z = Math.sin(T * 9 + i) * .1; }); const c = opAt(s + lerp(4.6, 3.4, u / OP.len), 1.0), l = opAt(s - 1.2, 0); return { p: V3(c.x, c.y + .5, c.z), l: V3(l.x, l.y + .8, l.z), f: 50 }; }],
  [44.3, 22.8, () => { OP.giant = true; nyudo.start(); nyudo.rise = .99; }, u => { const n = nyudo.c, r = roadP(S.town1 + 3), a = Math.atan2(n.x - r.x, n.z - r.z), D = 11, x = n.x - Math.sin(a) * D, z = n.z - Math.cos(a) * D; opDog({ x, z, y: standH(x, z), t: a }, 0); dog.headUp = -.25; nyudo.cool = 9; nyudo.update(OP.dt, T); nyudo.g.rotation.y = a + Math.PI; const q = lerp(3.4, 2.5, u / OP.len), b = a + .28; return { p: V3(x - Math.sin(b) * q, dog.pos.y + .42, z - Math.cos(b) * q), l: V3(n.x, dog.pos.y + 4.9, n.z), f: 62 }; }],
  [47.2, 1.5, 0, u => { const x = -30, z = coastZ(x) - 9; opDog({ x, z, y: standH(x, z), t: -.5 }, 0); dog.pose = 'sit'; dog.headUp = -.42; return { p: V3(x + 1.5, dog.pos.y + .30, z - 3.3), l: V3(x - .3, dog.pos.y + 1.75 + u * .12, z), f: 56 }; }],
  [49, 7.8, 0, opRun(S.field + 6, 9.6, 0, [2.0, -2.8, .5, .4, -2.5, .5], [.5, 0, .5], 46)],
  [50, 10, 0, opRun(S.town0 + 60, 9.6, 0, [3.6, .5, .32], [0, 0, .55], 48)],
  [51, 15.8, 0, u => { const x = -40 - u * 9.6, z = coastZ(x) - 6.5; opDog({ x, z, y: standH(x, z), t: Math.atan2(-1, -(coastZ(x + .5) - coastZ(x - .5))) }, 9.6); return { p: V3(x - 3.6, dog.pos.y + .42, z - .9), l: V3(x, dog.pos.y + .5, z), f: 44 }; }],
  [52, 6.9, 0, opRun(S.bridgeE + 6, 9.6, 0, [2.2, .8, .62, 1.5, .5, .58], [0, 0, .55], 38)],
  [53.3, 20.4, () => { const x = -60, z = coastZ(x) - 11; OP.q = { x, z, y: standH(x, z), t: 0 }; G.fwAt = [x, z + 205, x, OP.q.y, z + 14]; G.fwBig = true; FW.next = 0; for (const r of FW.rock) r.t = -1; for (const [dx, h, k] of [[-34, 78, 'kiku'], [30, 92, 'kiku'], [0, 66, 'yanagi']]) burstFW(x + dx, h, z + 200, k, [1, .72, .32], [1, .4, .4], 40); }, u => { const q = OP.q; opDog(q, 0); dog.pose = 'sit'; dog.wag = .8; dog.headUp = -.2; const k = u / 9; return { p: V3(q.x + .5, q.y + lerp(.75, 1.25, k), q.z - lerp(3.4, 6.2, k)), l: V3(q.x, q.y + lerp(2.1, 2.9, k), q.z + 4), f: 56 }; }],
];
const opLord = s => { const [a, b] = OP.lord; opPut(a, opAt(s, .75)); opStep(a, .8); opPut(b, opAt(s - 1.9, 1.2)); opStep(b, .8, 2); opDog(opAt(s + .1, -.35), 1.25); dog.look = Math.sin(T * .7) * .4; dog.wag = .7; };
/* [小節から, 小節まで, 文, 出典] 出典のあるものだけを史実・伝承として書く */
const CAPS_ = [
  [4.3, 8.3, '江戸のころ、お伊勢参りは、\n一生に一度の夢だった。'],
  [8.7, 13.8, '文政十三年(一八三〇)の「おかげ参り」では、\n四百三十万もの人が、伊勢へ向かったという。'],
  [14.2, 18.8, '旅に出られない人は、犬に願いを託した。\nひとは、その犬を「おかげ犬」とよぶ。'],
  [19.2, 22.3, '首には、しめ縄。伊勢参りの札と、道中の銭。'],
  [22.7, 27.8, '人々は銭を足し、重くなれば、銀に替えてやった。\n首の銭は、最後まで盗まれなかったという。', '外宮の神職が記した『明和続後神異記』より'],
  [28.2, 34.2, '平戸の大名、松浦静山は、\n伊勢帰りの赤犬と出会い、二日、旅をともにした。', '随筆『甲子夜話』より'],
  [34.8, 41.2, '須賀川の犬「シロ」は、病の主人にかわって旅立ち、\nふた月ののち、家に帰ってきたと伝わる。', '福島県須賀川市 十念寺の犬塚'],
  [41.8, 46.9, '江戸から伊勢まで、人の足でも、およそ十五日。\n犬は、いくつの夜を越えたのだろう。'],
  [49.1, 53.1, '犬を伊勢まで歩かせたのは、\n名も知らぬ人びとの、やさしさだった。'],
];
{ const st = document.createElement('style'); st.textContent = `
#menu #opPlay{grid-column:1/-1;min-height:46px;padding:8px 14px;font-size:16px;background:#0c1426a8;color:var(--kinari);border:1.5px solid #f3ead455}
#op{position:fixed;inset:0;z-index:6;display:none;color:#fff;pointer-events:none}.op #op{display:block}.op #title,.op #boss,.op #hud{display:none!important}
#op::before,#op::after{content:"";position:absolute;left:0;right:0;height:7vh;background:#05080f}#op::before{top:0}#op::after{bottom:0}
#opCap{position:absolute;left:0;right:0;bottom:calc(7vh + 20px);padding:46px 20px 0;text-align:center;opacity:0;transition:opacity .45s}#opCap.on{opacity:1}
#opCap::before{content:"";position:absolute;inset:0 0 -20px;background:linear-gradient(transparent,#050a16b8 62%);z-index:-1}
#opText{margin:0;font:400 clamp(17px,2.9vw,34px)/1.65 "Yuji Syuku",serif;white-space:pre-line;text-wrap:balance;word-break:auto-phrase;text-shadow:0 1px 3px #000,0 0 14px #000a}#opSrc{margin:6px 0 0;font-size:clamp(13px,1.3vw,16px);min-height:1.5em;text-shadow:0 1px 3px #000}
#opSong{position:absolute;left:max(24px,var(--l));top:calc(7vh + 18px);margin:0;font:400 clamp(17px,2vw,24px)/1.5 "Yuji Syuku",serif;text-shadow:0 1px 4px #000,0 0 12px #0009;opacity:0;transition:opacity .8s}#opSong.on{opacity:1}
#opLogo{position:absolute;inset:7vh 0 32vh;display:grid;place-content:center;justify-items:center;text-align:center;opacity:0;transform:scale(1.12);transition:opacity .35s,transform 6s cubic-bezier(.1,.7,.2,1)}#opLogo.on{opacity:1;transform:none}#opLogo b{white-space:nowrap;font:400 clamp(44px,12.4vw,164px)/1.05 "Yuji Syuku",serif;text-shadow:0 3px 26px #0009,0 1px 4px #000}#opLogo span{font:400 clamp(20px,3vw,36px)/1.6 "Yuji Syuku",serif;text-shadow:0 1px 8px #000}
#opSkip{position:absolute;right:max(16px,var(--r));top:calc(7vh + 14px);min-height:44px;padding:0 18px;border:1px solid #f3ead466;border-radius:3px;background:#0c1426a8;color:var(--kinari);font-size:15px;pointer-events:auto;cursor:pointer}`; document.head.append(st);
  const d = document.createElement('div'); d.id = 'op'; d.innerHTML = '<p id="opSong">主題歌「きみのかわりに」</p><div id="opLogo"><b>おかげ犬物語</b><span>伊勢への旅</span></div><div id="opCap"><p id="opText"></p><p id="opSrc"></p></div><button id="opSkip">とばす</button>'; document.body.append(d);
  const b = document.createElement('button'); b.className = 'go sub'; b.id = 'opPlay'; b.textContent = 'オープニングを見る'; $('start').after(b); }
/* 見おわったものだけ、題字の画面から見なおせる */
const VIEW = (() => { const K = 'okage-seen-v3', bt = { op: 'opPlay', ed: 'edPlay' }; let s = {}; try { s = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) {} return { has: k => !!s[k], show() { for (const k in bt) { const b = $(bt[k]); if (b) b.hidden = !s[k]; } }, add(k) { s[k] = 1; try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {} this.show(); } }; })(); VIEW.show();
/* 曲を読む。index.htmlを直接開いたとき(file://)はfetchが使えないので、同じ曲を入れた.jsから取り出す */
const songBytes = async n => { try { const r = await fetch(n); if (!r.ok) throw 0; return await r.arrayBuffer(); } catch (e) { await new Promise((ok, ng) => { const s = document.createElement('script'); s.src = n + '.js'; s.onload = ok; s.onerror = ng; document.head.append(s); }); const b = atob(window.__song[n]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); delete window.__song[n]; return a.buffer; } };
OP.load = () => OP.loading ||= (async () => { try { const a = await songBytes('opening.mp3'); while (!Snd.ctx) await new Promise(q => setTimeout(q, 200)); OP.buf = await Snd.ctx.decodeAudioData(a); } catch (e) { OP.loading = null; } })();
OP.skip = () => { if (OP.on && !OP.out) { OP.out = 1; fadeTo = 0; const c = Snd.ctx; if (OP.src) { OP.g.gain.setValueAtTime(OP.g.gain.value, c.currentTime); OP.g.gain.linearRampToValueAtTime(0, c.currentTime + .8); } setTimeout(() => OP.done?.(), 900); } };
$('opSkip').addEventListener('click', OP.skip); addEventListener('keydown', e => { if (OP.on && e.key === 'Escape') OP.skip(); });
function opMen() {
  OP.men ||= [['tabi', 501, { hat: 'kasa', ladle: 1 }], ['onna', 502, { hat: 'ichime' }], ['onna', 503, { hat: 0, stick: 0 }], ['jii', 504], ['akindo', 505, { carry: 0 }], ['sou', 506], ['ko', 507, { wheel: 0 }], ['samurai', 508, { f: 2, hat: 'kasa', robe: KIMONO.fuji, haka: '#3a3d4a', beard: 1, hc: '#d8d4cc' }], ['samurai', 509, { f: 1, hat: 0, robe: KIMONO.ai }]].map(([r, s, o]) => { const g = person(rng(s), Object.assign({ role: r }, o)); g.visible = false; scene.add(g); return g; }); OP.lord = OP.men.slice(7);
}
/* 暗転した状態で呼ぶ。終わると、暗転のまま戻る */
async function opening() {
  if (G.noOp) return; const mode = G.mode; Mus.init(); await Promise.race([OP.load(), new Promise(r => setTimeout(r, 7000))]); Mus.play(''); Snd.ambient(0, 0, 0, 0);
  opMen();
  G.mode = 'op'; G.busy = true; G.cutK = 1e4; document.body.classList.add('op'); $('toast').classList.remove('on'); OP.i = -1; OP.t = 0; OP.out = 0; OP.cap = null; const c = Snd.ctx;
  if (OP.buf && c?.state === 'running') { const s = OP.src = c.createBufferSource(), g = OP.g = c.createGain(); s.buffer = OP.buf; g.gain.value = 1.0; s.connect(g).connect(Snd.out); OP.t0 = c.currentTime + .15; s.start(OP.t0); } else { OP.src = null; Mus.play('run'); }
  OP.on = true; fadeTo = 1; await new Promise(r => OP.done = r); OP.on = false; VIEW.add('op'); OP.done = null; try { OP.src?.stop(); } catch (e) {} OP.src = null; opHide(); document.body.classList.remove('op'); for (const k of ['opCap', 'opLogo', 'opSong']) $(k).classList.remove('on'); G.cut = null; G.cutK = undefined; dog.pose = 'stand'; dog.speed = 0; Mus.play(''); G.mode = mode;
}
/* 画面をふさぐ通行人は、その場面だけ隠す */
OP.clear = () => { const c = OP.shot?.p, d = dog.pos; if (c) for (const n of npcs) { const p = n.g.position; if (OP.fs && foes.length || Math.hypot(p.x - c.x, p.z - c.z) < 5 || Math.hypot(p.x - d.x, p.z - d.z) < 2.2) n.g.visible = false; } };
/* 毎こま。犬・人・カメラを、いまの曲の位置から決める */
function stepOpening(dt) {
  OP.t = OP.src && !OP.man ? Math.max(OP.t, Snd.ctx.currentTime - OP.t0) : OP.t + dt; const b = OP.t / OP.bar; let i = SHOTS.length - 1; while (i > 0 && SHOTS[i][0] > b) i--; const S_ = SHOTS[i];
  const cut_ = i !== OP.i; if (cut_) { opHide(); OP.i = i; OP.s0 = S_[0] * OP.bar; OP.len = (SHOTS[i + 1]?.[0] ?? OP.end / OP.bar) * OP.bar - OP.s0; clock = S_[1]; ntx = 1e9; dog.pitch = 0; dog.pit = 0; dog.swim = 0; dog.grounded = true; dog.vel.set(0, 0, 0); S_[2] && S_[2](); G.cut = Object.assign(() => OP.shot, { hard: 1 }); updateSun(true); }
  OP.dt = dt; OP.shot = S_[3](clamp(OP.t - OP.s0, 0, OP.len + 1), dt); if (cut_) for (let k = 0; k < 14; k++) animateDog(.12, T); // 前のカットの姿勢を持ちこさない
  { const s = OP.shot; if (i && i < SHOTS.length - 1) s.l.y -= s.p.distanceTo(s.l) * Math.tan(s.f * Math.PI / 360) * .24; s.f = Math.atan(Math.tan(s.f * Math.PI / 360) * clamp(1.2 / camera.aspect, 1, 1.6)) * 360 / Math.PI; } // 字幕のぶん、すこし上に写す
  const cp = CAPS_.find(c => b >= c[0] && b < c[1]) || null; if (cp !== OP.cap) { OP.cap = cp; $('opCap').classList.toggle('on', !!cp); if (cp) { setText('opText', cp[2]); setText('opSrc', cp[3] || ''); } }
  $('opSong').classList.toggle('on', b > 4.2 && b < 8.4); $('opLogo').classList.toggle('on', b > 53.3); if (OP.t > OP.end - 2.4) fadeTo = 0; if (OP.t > OP.end - .5 && !OP.out) { OP.out = 1; OP.done?.(); }
}
$('opPlay').addEventListener('click', async () => { if (OP.on || ED.on || OP.wait) return; OP.wait = 1; Snd.start(); fadeTo = 0; await wait(.9); await opening(); bed(false); { const f = CAST.otou; f.g.position.copy(f.home); f.g.rotation.y = f.a0; } G.busy = false; teleport(roadPts[S.field + 40].x, roadPts[S.field + 40].z, 1.75); clock = 14; updateSun(true); dog.pose = 'sit'; await wait(.3); fadeTo = 1; OP.wait = 0; });
