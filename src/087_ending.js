
/* =====================================================================
   エンドロール:「いのちのあかり」にのせて、旅の記念写真を一枚ずつ
   75拍/分。三小節(9.6秒)で一枚:動く → 写す → 眺める
   ===================================================================== */
const ED = { on: false, t: 0, k: -2, buf: null, src: null, man: false, end: 272.6, two: 257, snap2: 263.6, beat: 60 / 75, first: 9.87, per: 9.6, all: 205.2, fin: 224.6, snap: 249.95 };
const LYR = [
  [13.6, 16.1, 'ほしぞらのした'],
  [16.7, 19.3, 'いのちのひかりが'],
  [19.3, 24.9, 'よつゆに ゆらめく'],
  [25.9, 28.2, 'すべてのいのちは'],
  [28.2, 33.0, 'じかんをこえる たいが のように'],
  [33.0, 38.9, 'かこからみらいへ とわのものがたりをつむぐ'],
  [39.3, 42.4, 'どんなにくらいよるでも'],
  [42.4, 45.7, 'そこにきみがいれば'],
  [45.7, 51.3, 'あたたかいひかりが めじるしになる'],
  [52.0, 57.1, 'はかないせかいだからこそ'],
  [57.1, 62.5, 'ぼくは きみを あいすることができた'],
  [65.0, 69.9, 'さむいよるは そらをみて'],
  [69.9, 77.0, 'ぼくは きみの いちばんぼしになる'],
  [77.3, 80.5, 'まぼろしみたいなせかい'],
  [80.5, 83.8, 'だけど ぼくも きみも'],
  [83.8, 89.2, 'たしかに このじだいをいきた'],
  [89.2, 93.0, 'すべてが ほしのかけらになって'],
  [93.0, 99.1, 'すべてのものがたりが わすれられたあとでも'],
  [99.1, 104.1, 'けっして けせない うちゅうのきおく'],
  [112.8, 115.6, 'あおぞらのした'],
  [116.0, 118.5, 'いのちのきぼうが'],
  [118.5, 125.0, 'くさのかおりと そよいでいる'],
  [125.1, 127.5, 'すべてのいのちは'],
  [127.5, 132.3, 'ほしをこえる ふね のように'],
  [132.3, 138.2, 'きのうからあすへ とわのものがたりをつむぐ'],
  [138.6, 141.6, 'どんなにさむいふゆでも'],
  [141.6, 145.1, 'そこにきみがいれば'],
  [145.1, 150.6, 'ぼくは あたたかい たきび になる'],
  [151.2, 156.3, 'はかないせかいだからこそ'],
  [156.3, 161.8, 'ぼくは ぼくを あいすることができた'],
  [164.3, 169.2, 'さむいよるは そらをみる'],
  [169.2, 176.2, 'きみは ぼくの ほっきょくせいになる'],
  [176.3, 179.7, 'まぼろしみたいなせかい'],
  [179.7, 183.0, 'だけど ぼくも きみも'],
  [183.0, 188.4, 'たしかに このうちゅうをいきた'],
  [188.4, 192.2, 'すべてが ほしのかけらになって'],
  [192.2, 198.0, 'すべてのものがたりが わすれられたあとでも'],
  [198.0, 205.6, 'けっして けせない うちゅうのきおく'],
  [205.6, 211.0, 'きみの えがおも ぼくの なみだも'],
  [211.0, 214.8, 'すべては せかいのきらめき'],
  [214.8, 219.3, 'たったひとつの ぼくらのあかし'],
  [224.3, 227.7, 'まぼろしみたいなせかい'],
  [227.7, 231.0, 'だけど ぼくも きみも'],
  [231.0, 236.5, 'たしかに このじだいをいきた'],
  [236.5, 240.3, 'すべてが ほしのかけらになって'],
  [240.3, 246.0, 'すべてのものがたりが わすれられたあとでも'],
  [246.0, 250.7, 'けっして けせない うちゅうのきおく'],
];

/* 並べかた: [だれ, 右へ, 奥へ, {p:しぐさ, r:向き, y:高さ}] a=写す側の向き */
const edC = (k, dr = 0, df = 0) => () => { const c = CAST[k], a = c.a0; return { x: c.home.x + Math.cos(a) * dr + Math.sin(a) * df, z: c.home.z - Math.sin(a) * dr + Math.cos(a) * df, a }; };
const edR = (s, off, da) => () => { const q = side(s, off); return { x: q.x, z: q.z, a: q.t + da }; };
const PH_ = [
  { c: 'お松さんと、お竹さん。いつも、見送ってくれる', h: 8.6, at: edC('matsu', .55), d: 3.7, L: [['matsu', -.75, 0], ['take', .65, 0, { p: 'wave' }], ['tori', 1.5, -.5, { r: .8 }]], dog: [0, -.75] },
  { c: '茶屋のおみつさん。お団子、ごちそうさま', h: 10, at: edC('omitsu', .45, 2.2), d: 3.3, L: [['omitsu', -.45, .3, { p: 'peace' }]], dog: [.55, -.1] },
  { c: '茶屋をさわがせた傘たち。いまでは、踊りなかま', h: 21.6, at: edR(S.field + 6, 0, 0), d: 5, L: [['f:kasa', -1.5, .3], ['f:kasa', 1.45, .5], ['f:chochin', .1, 1.5, { y: 1.1 }]], dog: [0, -.3] },
  { c: '玄庵先生。笑うのは、にがてだそうです', h: 11, at: edC('genan', .4, .55), d: 3.2, L: [['genan', -.45, .2, { p: 'fold', sad: 1 }]], dog: [.5, -.15] },
  { c: '熊の親子と、うさぎと、たぬき。なかよしです', h: 9.4, at: edR(S.field - 38, 0, .25), d: 3.7, cy: .52, L: [['kuma', -1.02, .95, { r: .35 }], ['kuma', .78, .6, { r: -.3 }], ['risu', .30, -.62, { hop: 1 }], ['usagi', -.72, -.25, { hop: 1 }], ['usagi', -1.15, .35, { hop: 1 }], ['usagi', .62, -.45, { hop: 1 }], ['tanuki', 1.05, .1]], dog: [0, .1] },
  { c: '隼太と、いのしし親子。写るまえに、走りだした', h: 9, at: edC('hayata', 0, 2.2), d: 4.4, L: [['inoshishi', -.55, .85, { run: 1 }], ['uribo', -1.35, .55, { run: 1 }], ['uribo', -1.8, .8, { run: 1 }], ['hayata', 0, 0, { p: 'run' }]], dog: [-.8, -.1] },
  { c: '三吉の独楽と、お蝶さんの三味線', h: 15.6, at: edC('ocho', .35, .9), d: 3.6, L: [['ocho', -.6, .3], ['sankichi', .75, -.05, { p: 'both' }]], dog: [.08, -.55] },
  { c: '大入道。大きすぎて、おさまらない', h: 22.6, at: edR(S.town1 + 8, 0, Math.PI), d: 4.4, cy: 1.5, f: 58, fest: 1, L: [['g:nyudo', .5, 5.4], ['n:2', 1.0, .9, { p: 'both' }], ['n:9', 1.95, 1.2, { p: 'wave' }], ['n:14', -1.75, 1.0, { p: 'peace' }]], dog: [-.7, 0] },
  { c: '裏町のみんなと、猫。猫だけ、こっちを見ない', h: 14, at: edR(S.town0 + 60, 0, .2), d: 3.9, cy: .62, L: [['u:0', -1.8, 1.0, { p: 'wave' }], ['u:1', -1.1, 1.2], ['u:2', -.45, 1.35, { p: 'peace' }], ['u:3', .62, 1.3, { p: 'both' }], ['u:4', 1.4, 1.05, { p: 'wave' }], ['neko0', -1.2, .1, { r: 2.6 }], ['neko1', -.62, -.35, { r: -2.2 }], ['neko2', .66, -.2, { r: 2.9 }], ['neko3', 1.2, .25, { r: -2.7 }]], dog: [0, .1] },
  { c: '福兵衛さん。おまけは、なし', h: 13, at: edC('fukube', .3, 2.6), d: 3.4, L: [['fukube', -.45, .1, { p: 'wave' }]], dog: [.6, -.1] },
  { c: '山奥のお屋敷の、お雪さん。すこし、透けています', h: 23, at: () => ({ x: HOUSE.x + .4, z: HOUSE.F + 3.2, a: 0 }), d: 4.0, sec: 'yashiki', L: [['ghost', -.6, .5]], dog: [.55, -.1] },
  { c: '狐のお宿。お代は、葉っぱで', h: 21.4, at: () => ({ x: FOXINN.x, z: FOXINN.z + 3.4, a: 0 }), d: 4.6, sec: 'kitsune', L: [['s:0', -.6, .5], ['s:1', -1.55, .2, { p: 'both' }], ['s:2', 1.3, .4, { p: 'peace' }], ['s:3', .75, -.35, { p: 'both' }]], dog: [0, -.65] },
  { c: '浜のナミと、波平次さん。大漁です', h: 16.2, at: () => ({ x: -66, z: coastZ(-66) - 8, a: Math.PI }), d: 3.9, L: [['nami', -.75, .1, { p: 'both' }], ['gyofu', .75, .3, { p: 'peace' }]], dog: [0, -.45] },
  { c: '海坊主。ほんとうは、はずかしがりや', h: 18.7, at: () => ({ x: -58, z: coastZ(-58) - 6, a: Math.PI }), d: 5.4, cy: 1.7, f: 56, L: [['g:umi', .8, 12.5, { y: -.6 }]], dog: [-.8, 0] },
  { c: '河太郎と、権三さん。お皿の水、こぼれました', h: 10.4, at: edR(S.ferryE - 30, 0, .3), d: 3.8, L: [['kappa', -.8, 0, { p: 'both' }], ['gonzo', .8, .25]], dog: [0, -.4] },
  { c: '川むこうの鹿たちと、猿。おじぎが、じょうず', h: 7.4, at: edR(S.ferryW + 90, 0, .3), d: 4.2, L: [['shika', -1.05, .2, { bow: 1 }], ['shika', 1.1, .35, { bow: 1 }], ['mejika', -1.9, .9, { bow: 1 }], ['saru', .55, -.55, { bow: 1 }], ['kitsune', 1.75, -.5]], dog: [0, -.2] },
  { c: '空心さんと、十四郎さん。……うしろ、うしろ', h: 21, at: edR(S.oh0 + 92, 0, .1), d: 4.0, L: [['kushin', -.85, .1], ['jushiro', .75, .1, { p: 'fold' }], ['f:oni', .25, 1.5, { y: .0 }], ['f:kozo', 1.6, 1.3], ['f:chochin', -1.5, 1.5, { y: .9 }]], dog: [-.05, -.5] },
  { c: '縁日の夜。金魚まで、写りにきた', h: 20.6, at: () => { const f = fest[0], t = tan(f.ys); return { x: f.x + Math.sin(t) * 7.2, z: f.z + Math.cos(t) * 7.2, a: t }; }, d: 4.3, cy: 1.0, fest: 1, L: [['m:1', -1.25, .25, { p: 'peace' }], ['m:6', 1.2, .1, { p: 'both' }], ['m:4', .55, .6]], dog: [-.2, -.3] },
  { c: 'がしゃどくろ。もう、さびしくない', h: 23.4, at: edR(S.oh1 + 1, 0, Math.PI), d: 5.4, cy: 2.9, f: 66, glow: 1, L: [['g:gasha', .6, 10.5], ['kushin', .25, .5], ['jushiro', 1.25, .7, { p: 'fold' }], ['n:3', 2.2, 1.0, { p: 'wave' }], ['n:7', -1.75, .7, { p: 'both' }], ['n:12', -2.65, 1.3, { p: 'wave' }], ['n:18', 3.1, 1.7, { p: 'both' }], ['n:21', -1.2, 2.4, { p: 'both' }], ['n:25', 1.9, 2.7, { p: 'peace' }], ['n:30', -3.5, 2.5], ['n:33', 4.0, 3.0, { p: 'wave' }]], dog: [-.7, 0] },
  { c: '御門の常磐さま。「よう、参った」', h: 7.6, at: () => ({ x: TEMPLE.x, z: TEMPLE.z + 21, a: 0 }), d: 3.8, L: [['tokiwa', -.55, .2]], dog: [.5, -.1] },
];
const FINAL = { h: 20.3, at: () => { return { x: -30, z: coastZ(-30) - 9, a: Math.PI }; }, glow: 1, dog: [.28, -1.35], L: [
  ['oharu', -.28, -1.2, { p: 'peace' }], ['otou', -1.05, -.7], ['genan', 1.1, -.7, { p: 'fold' }], ['sankichi', -1.85, -1.1, { p: 'both' }], ['nami', 1.9, -1.1, { p: 'both' }],
  ['omitsu', -.55, .1, { p: 'peace' }], ['hayata', .45, .1, { p: 'both' }], ['ocho', -1.5, .15], ['kushin', 1.45, .15], ['fukube', -2.45, 0, { p: 'wave' }], ['gyofu', 2.4, 0, { p: 'peace' }], ['matsu', -3.3, -.4], ['take', 3.25, -.4], ['kappa', -2.7, -1.3, { p: 'both' }], ['gonzo', 2.75, -1.35, { p: 'wave' }],
  ['jushiro', -.95, 1.1], ['tokiwa', 0, 1.1], ['s:0', 1.0, 1.1], ['s:1', 2.0, 1.1, { p: 'both' }], ['s:2', -1.95, 1.1, { p: 'peace' }], ['ghost', -3.1, 1.2], ['osato', 3.0, 1.0, { p: 'wave' }],
  ['f:kasa', -4.3, .4], ['f:oni', 4.2, .3], ['f:kozo', -4.05, -1.5], ['f:chochin', 3.9, 1.5, { y: 1.1 }], ['f:kasa', 5.2, 1.0], ['f:kabe', -5.3, 1.6],
  ['neko0', -.75, -2.05], ['neko1', .85, -2.05], ['neko2', -1.45, -1.95], ['usagi', 1.4, -2.1, { hop: 1 }], ['usagi', 1.9, -1.95, { hop: 1 }], ['tanuki', -2.1, -2.0], ['kitsune', 2.55, -2.0], ['shika', -4.85, -.7], ['shika', 4.6, -.8],
  ['kuma', -5.9, .1, { r: .3 }], ['kuma', -5.3, -1.0, { r: .2 }], ['inoshishi', 5.6, -.2, { r: -.25 }], ['uribo', 5.1, -1.2], ['uribo', 5.6, -1.05], ['saru', 3.3, -1.95], ['risu', -.02, -2.3, { hop: 1 }], ['mejika', 6.3, .7, { r: -.3 }],
  ['u:0', -4.0, 1.7, { p: 'wave' }], ['u:1', -2.5, 1.75], ['otane', -3.36, -1.42, { p: 'wave' }], ['u:2', 2.5, 1.75, { p: 'peace' }], ['u:3', -1.4, 1.8], ['u:4', 1.5, 1.8, { p: 'wave' }],
  ...npcs.map((n, i) => i).sort((a, b) => (npcs[b].g.userData.o.child ? 1 : 0) - (npcs[a].g.userData.o.child ? 1 : 0) || a - b).map((i, k) => { const r = k / 13 | 0; return ['n:' + i, (k % 13 - 6) * 1.02 + (r % 2 ? .5 : 0), 2.6 + r * .95, { y: r * .16, p: [0, 'wave', 0, 'both', 0, 'peace', 0][(k * 5 + r) % 7] }]; }), // 道ゆく五十二人
  ['g:umi', -7.2, 11, { y: -1.0 }], ['g:nyudo', 0, 9.5], ['g:gasha', 7.6, 11.5]] };
/* 最後の一枚:家の前で、ふたり */
const HOME_ = { c: 'おはると、コマ。……ただいま', h: 16.3, at: () => ({ x: HB.x + .5, z: HB.z + 7.2, a: .10 }), d: 2.2, cy: .68, f: 46, L: [['oharu', -.25, .08, { p: 'hug' }]], dog: [.22, 0] };
/* 役者をそろえる */
const edPet = { shika: [['shika'], ['shika']], neko0: [['neko', 0, 1.15]], neko1: [['neko', 1, 1.15]], neko2: [['neko', 2, 1.15]], neko3: [['neko', 3, 1.15]], usagi: [['usagi', 0, 1.2], ['usagi', 0, 1.1], ['usagi', 0, 1.2]], tanuki: [['tanuki']], kitsune: [['kitsune']], kuma: [['kuma', 0, .95], ['kuma', 0, .42]], inoshishi: [['inoshishi', 0, .95]], uribo: [['uribo'], ['uribo', 0, .82]], saru: [['saru', 0, 1]], risu: [['risu', 0, 1.35]], mejika: [['mejika']] };
function edCast() {
  opMen(); inn.staff.forEach(p => p.h0 ||= [p.position.clone(), p.rotation.y]); if (!ED.pets) { ED.pets = {}; for (const k in edPet) ED.pets[k] = edPet[k].map(([n, v = 0, sc = .9]) => { const K = Array.isArray(KIND[n]) ? KIND[n][v] : KIND[n], g = animal(K, sc); g.visible = false; g.h = K.s.h; g.kind = n; return g; }); ED.bird = addFowl('tori', 0, 0, { ground: 1 }); ED.bird.ed = 1; ED.glow = Array.from({ length: 30 }, (_, i) => { const s = glow(i % 3 ? 0xffd890 : 0xa8d4ff, .34 + (i % 4) * .07); s.visible = false; return s; }); }
}
const edGiant = { nyudo, umi, gasha };
function edSet(P) { // 場面をととのえる
  edClear(); const q = P.at(), F = [Math.sin(q.a), Math.cos(q.a)], R = [Math.cos(q.a), -Math.sin(q.a)]; clock = P.h; inn.on = P.sec === 'kitsune'; ED.fest = P.fest ? fest[0] : null; if (ED.fest) { ED.fest.k = 1; } const used = {}; ED.act = [];
  const pos = (r, b) => { const x = q.x + R[0] * r - F[0] * b, z = q.z + R[1] * r - F[1] * b; return { x, z, y: standH(x, z, 99) }; };
  for (const [id, r, b, o = {}] of P.L) { const p = pos(r, b), it = { id, o, a: q.a + (o.r || 0), p, ph: ED.act.length * 1.7 }, [k, n] = id.split(':'), u = used[id] = (used[id] ?? -1) + 1;
    if (k === 'f') { it.f = spawnFoe(n, p.x, p.z, { stay: 1 }); it.g = it.f.g; it.kind = 'foe'; } else if (k === 'g') { const G_ = edGiant[n]; G_.start(); G_.st = 'fight'; G_.rise = 1; G_.far = 0; it.big = G_; it.g = G_.g; it.kind = 'giant'; } else if (k === 's') { it.g = inn.staff[+n]; it.kind = 'man'; } else if (k === 'n') { it.g = npcs[+n].g; it.kind = 'man'; } else if (k === 'u') { it.g = URAP[+n].g; it.kind = 'man'; it.g.h0 ||= it.g.position.clone(); } else if (k === 'm') { it.g = OP.men[+n]; it.kind = 'man'; } else if (id === 'kappa') { it.g = kappa.g; it.kind = 'kappa'; } else if (id === 'ghost') { it.g = ghost.g; it.kind = 'ghost'; } else if (id === 'tori') { it.g = ED.bird.g; it.kind = 'bird'; } else if (ED.pets[id]) { it.g = ED.pets[id][u]; it.kind = 'pet'; } else { const c = CAST[id]; c.away = 1; it.g = c.g; it.kind = 'man'; if (id === 'gonzo' && c.g.parent !== scene) { boat.g.remove(c.g); scene.add(c.g); } if (id === 'oharu') { futon.visible = false; c.g.rotation.set(0, 0, 0); c.g.legs.forEach(l => l.visible = true); c.g.arms.forEach(l => l.visible = true); } }
    ED.act.push(it); }
  $('boss').classList.remove('on'); G.boss = null; const d = pos(P.dog[0], P.dog[1]); dog.pos.set(d.x, d.y, d.z); dog.yaw = q.a; dog.speed = 0; dog.pose = 'sit'; dog.vel.set(0, 0, 0); dog.swim = 0; dog.grounded = true; dog.pit = 0; dog.lean = 0; ntx = 1e9; ED.P = P; ED.q = q; ED.F = F; ED.R = R; ED.s0 = ED.t; ED.y = d.y; ED.dp = d; updateSun(true); for (let i = 0; i < 14; i++) animateDog(.12, T);
}
function edClear() { if (!ED.act) return; for (const it of ED.act) { if (it.kind === 'giant') { it.big.stop(); it.big.g.scale.setScalar(1); } else if (it.kind !== 'foe') it.g.visible = false; if (it.g.h0?.isVector3) it.g.position.copy(it.g.h0); if (it.kind === 'man') { it.g.up.position.y = 0; const sp = it.g.userData.o?.stoop || 0; it.g.up.rotation.set(sp, 0, 0); it.g.arms.forEach(a => a.rotation.set(0, 0, 0)); it.g.head.rotation.set(-sp * .9, 0, 0); } if (it.kind === 'kappa') { it.g.visible = true; kappa.dish = 1; } if (it.kind === 'pet') it.g.bodyG.rotation.set(0, 0, 0); } ED.act = null; clearFoes(); ED.glow?.forEach(s => s.visible = false); if (ED.bird) ED.bird.g.visible = false; }
/* しぐさ。u=場面の経過 s=シャッターまでの秒 */
function edPose(dt) {
  if (!ED.act) return; const t = T, s = ED.left, still = s < .55, st = sstep(1.7, .35, s), mv = 1 - st, near = new Set(ED.act.map(i => i.g)), P = ED.P; for (const n of URAP) if (!near.has(n.g) && Math.hypot(n.g.position.x - ED.q.x, n.g.position.z - ED.q.z) < 24) n.g.visible = false; for (const n of npcs) if (!near.has(n.g) && Math.hypot(n.g.position.x - ED.q.x, n.g.position.z - ED.q.z) < 24) n.g.visible = false; for (const b of beasts) if (Math.hypot(b.x - ED.q.x, b.z - ED.q.z) < 14) b.g.visible = false; for (const f of fowl) if (!f.ed && Math.hypot(f.x - ED.q.x, f.z - ED.q.z) < 6) f.g.visible = false; for (const k in CAST) { const g = CAST[k].g; if (!near.has(g) && Math.hypot(g.position.x - ED.q.x, g.position.z - ED.q.z) < 7) g.visible = false; } if (!near.has(kappa.g) && Math.hypot(kappa.x - ED.q.x, kappa.z - ED.q.z) < 20) kappa.g.visible = false;
  for (const it of ED.act) { const g = it.g, o = it.o, p = it.p, ph = it.ph, y = p.y + (o.y || 0), w = Math.sin(t * 2.1 + ph); g.visible = true;
    if (it.kind === 'man') { g.position.set(p.x, y, p.z); let yaw = it.a + w * .22 * mv, A = [-.12, -.12, 0, 0], hop = 0; if (o.p === 'peace') A = [-.15, -2.45 + w * .2 * mv, 0, .25]; if (o.p === 'wave') A = [-.12, -2.5, 0, .25 + Math.sin(t * 8) * lerp(.35, .08, st)]; if (o.p === 'both') { A = [-2.6 + w * .15, -2.6 - w * .15, -.3, .3]; hop = lerp(Math.abs(Math.sin(t * 5 + ph)) * .09, .05, st); } if (o.p === 'hug') { const h = sstep(3.1, 2.1, s); A = [lerp(-2.5, -2.45, h), lerp(-.35, -.45, h), -.25 + Math.sin(t * 8) * .3 * (1 - h), lerp(.5, .8, h)]; } if (o.p === 'fold') A = [-1.0, -1.0, .45, -.45];
      if (o.p === 'run') { const R = ED.R, k = sstep(1.5, -.12, s) ** 2 * 1.9; g.position.x += R[0] * k; g.position.z += R[1] * k; yaw = it.a + sstep(1.6, .9, s) * 1.5; const a = Math.sin(t * 14) * sstep(1.6, .9, s); A = [a * 1.2, -a * 1.2, 0, 0]; if (g.legs) { g.legs[0].rotation.x = -a; g.legs[1].rotation.x = a; } } else if (g.legs) g.legs.forEach(l => l.rotation.x = 0);
      g.position.y += hop; g.rotation.set(0, yaw, 0); g.arms.forEach((a, i) => a.rotation.set(A[i], 0, A[i + 2])); g.up.position.y = Math.abs(Math.sin(t * 1.9 + ph)) * .012 * mv; g.head.rotation.set(-(g.userData.o?.stoop || 0) * .9, clamp(Math.sin(t * .9 + ph) * .5, -.4, .4) * mv, o.p === 'hug' ? -.13 * sstep(3, 1.5, s) : (ph % 3 - 1.4) * .05 * st); faceTick(g, t + ph, still && !o.sad); outlines(g, true); }
    else if (it.kind === 'foe') { it.f.x = p.x; it.f.z = p.z; it.f.d = 5; const fly = it.f.K.fly ? Math.sin(t * 2 + ph) * .12 : Math.abs(Math.sin(t * 3.4 + ph)) * lerp(.2, .05, st); g.position.set(p.x, y + fly, p.z); g.rotation.set(0, it.a + w * .35 * mv, 0); g.scale.setScalar(1); it.f.body.rotation.z = Math.sin(t * 3.4 + ph) * .1; }
    else if (it.kind === 'giant') { const b = it.big; b.cool = 9; b.far = 0; b.x = p.x; b.z = p.z; b.update(dt, t); g.position.set(p.x, y + Math.sin(t * .8 + ph) * .1, p.z); g.rotation.set(0, it.a, 0); g.scale.setScalar(b.c.k || 1); }
    else if (it.kind === 'kappa') { kappa.dish = P === FINAL || s > .5 ? 1 : 0; kappa.water.visible = !!kappa.dish; const h = Math.abs(Math.sin(t * 4)) * .08; g.position.set(p.x, y + h, p.z); g.rotation.set(0, it.a, 0); kappa.bd.rotation.set(P === FINAL ? 0 : sstep(1, .3, s) * .28, 0, w * .05); kappa.arms.forEach((a, i) => a.rotation.x = -2.5 + Math.sin(t * 5 + i) * .2); }
    else if (it.kind === 'ghost') { ghOp.value = .92; g.position.set(p.x, y + .15 + Math.sin(t * 1.1) * .06, p.z); g.rotation.set(0, it.a, 0); }
    else if (it.kind === 'bird') { ED.bird.x = p.x; ED.bird.z = p.z; g.position.set(p.x, y, p.z); g.rotation.set(Math.max(0, w) * .3, it.a, 0); }
    else { const h = o.hop ? Math.max(0, Math.sin(t * 5 + ph)) * g.h * lerp(.7, .15, st) : 0, rk = o.run ? sstep(1.5, -.12, s) ** 2 * 1.7 : 0, ra = o.run ? sstep(1.6, .9, s) : 0; g.position.set(p.x + ED.R[0] * rk, y + h, p.z + ED.R[1] * rk); g.rotation.set(0, it.a + w * .2 * mv + ra * 1.45, 0); g.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 15 + ph + (i === 0 || i === 3 ? 0 : 3.14)) * .75 * ra; }); const bw = o.bow ? sstep(2.0, .9, s) : 0; g.headG.rotation.set(bw * 1.1 + Math.sin(t * 1.3 + ph) * .05, Math.sin(t * .8 + ph) * .5 * mv, 0); g.bodyG.rotation.x = bw * .12; if (g.tailG) g.tailG.rotation.set(0, Math.sin(t * 2.4 + ph) * .4, 0); } }
  if (P.glow) ED.glow.forEach((l, i) => { const a = i * 2.4 + t * .12, fin = P === FINAL, r = (fin ? 3.5 : 1.8) + (i % 7) * (fin ? .9 : .55), f = (i * .618 + t * .045) % 1; l.visible = true; l.position.set(ED.q.x + Math.cos(a) * r - ED.F[0] * (fin ? 2 : 1.5), ED.y + .3 + f * (fin ? 2.3 : 3.6), ED.q.z + Math.sin(a) * r * .7 - ED.F[1] * (fin ? 2 : 1.5)); l.material.opacity = Math.sin(f * 3.14) * .95; });
}
/* 紙の写真 */
{ const st = document.createElement('style'); st.textContent = `
#menu #edPlay{grid-column:1/-1;min-height:46px;padding:8px 14px;font-size:16px;background:#0c1426a8;color:var(--kinari);border:1.5px solid #f3ead455}
#ed{position:fixed;inset:0;z-index:6;display:none;color:var(--kinari);overflow:hidden}.ed #ed{display:block}.ed #title,.ed #hud,.ed #boss{display:none!important}
#edSky{position:absolute;inset:0;width:100%;height:100%}#ed.fin #edSky{opacity:0}#edSky{transition:opacity .8s}
.ed #view{z-index:7;inset:auto}.ed #view.off{visibility:hidden}#edTop{position:fixed;inset:0;z-index:8;pointer-events:none;display:none;color:var(--kinari);overflow:hidden}.ed #edTop{display:block}
.pr{position:absolute;left:0;top:0;width:100em;height:86em;background:#f5efe1;box-shadow:0 1.6em 5em #0009;transform-origin:50% 50%;will-change:transform}.pr canvas{position:absolute;left:4em;top:4em;width:92em;height:69em;background:#1a2036}.pr p{position:absolute;left:0;right:0;top:73em;height:13em;margin:0;display:grid;place-items:center;color:#3a2c22}.pr p span{font:400 4.1em/1.2 "Yuji Syuku",serif;white-space:nowrap}
.ps{position:absolute;left:0;top:0;will-change:transform;filter:drop-shadow(0 5px 9px #0008)}
#edFlash{position:absolute;background:#fff;opacity:0}#edRoll{position:absolute;overflow:hidden;-webkit-mask:linear-gradient(transparent,#000 12%,#000 86%,transparent);mask:linear-gradient(transparent,#000 12%,#000 86%,transparent);text-align:center}
#edList{position:absolute;left:0;right:0;top:0;will-change:transform}#edList h3{margin:3.2em 0 .5em;font:400 17px/1.5 "Yuji Syuku",serif;color:#ffd98a}#edList p{margin:0 0 .35em;font:400 21px/1.55 "Yuji Syuku",serif}#edList small{display:block;font:400 14px/1.6 "Shippori Mincho",serif;color:#d9cfb9;margin-bottom:.7em}#edList .big{font-size:34px}
#edLyr{position:absolute;left:0;right:0;text-align:center;margin:0;font:400 clamp(17px,2.3vw,28px)/1.5 "Yuji Syuku",serif;text-shadow:0 1px 4px #000,0 0 14px #000b;opacity:0;padding:0 16px}
#edTtl{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;opacity:0}#edTtl span{font:400 clamp(16px,2vw,24px)/1.6 "Yuji Syuku",serif}#edTtl b{font:400 clamp(42px,7.6vw,96px)/1.25 "Yuji Syuku",serif}
#edSkip{position:absolute;right:max(16px,var(--r));top:var(--t);min-height:44px;padding:0 18px;border:1px solid #f3ead466;border-radius:3px;background:#0c1426a8;color:var(--kinari);font-size:15px;pointer-events:auto;cursor:pointer}`; document.head.append(st);
  const d = document.createElement('div'); d.id = 'ed'; d.innerHTML = '<canvas id="edSky"></canvas><div id="edFrame" class="pr"></div>'; document.body.append(d); const u = document.createElement('div'); u.id = 'edTop'; u.innerHTML = '<div id="edRoll"><div id="edList"></div></div><div id="edPr"></div><div id="edFlash"></div><div id="edTtl"><span></span><b></b></div><p id="edLyr"></p><button id="edSkip">とばす</button>'; document.body.append(u);
  const b = document.createElement('button'); b.className = 'go sub'; b.id = 'edPlay'; b.textContent = 'エンドロールを見る'; $('opPlay').after(b); VIEW.show(); }
const edLayout = () => { const W = innerWidth, H = innerHeight, P = W < H * .95; const M = ED.mid; let w = P ? Math.min(W * .93, H * .50 / .86) : Math.min(W * .53, H * (M ? .72 : .76) / .86); const h = w * .86, x = P || M ? (W - w) / 2 : Math.max(W * .035, (W * .60 - w) / 2), y = M ? (H * .84 - h) / 2 : P ? H * .085 : (H * .90 - h) / 2; ED.L = { W, H, P, w, h, x, y, e: w / 100 }; const R = $('edRoll').style; if (P) { R.left = '4vw'; R.width = '92vw'; R.top = y + h + 8 + 'px'; R.height = H * .885 - (y + h + 8) + 'px'; } else { R.left = x + w + W * .02 + 'px'; R.width = W * .97 - (x + w + W * .02) + 'px'; R.top = '0'; R.height = H * .9 + 'px'; } $('edLyr').style.bottom = P ? H * .035 + 'px' : H * .032 + 'px'; const f = $('edFrame').style; f.fontSize = ED.L.e + 'px'; f.transform = `translate(${x}px,${y}px)`; ED.listH = $('edList').offsetHeight; edView(ED.full); edSky(); };
const edView = full => { ED.full = full; const v = $('view').style, L = ED.L; if (full) { G.vp = null; v.left = v.top = '0'; v.width = '100%'; v.height = '100%'; } else { const w = L.e * 92, h = L.e * 69; G.vp = [Math.round(w), Math.round(h)]; v.left = L.x + L.e * 4 + 'px'; v.top = L.y + L.e * 4 + 'px'; v.width = w + 'px'; v.height = h + 'px'; } resize(); };
const edSky = () => { const c = $('edSky'), k = Math.min(devicePixelRatio || 1, 1.5), w = c.width = innerWidth * k, h = c.height = innerHeight * k, g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, h), r = rng(77); q.addColorStop(0, '#070b1c'); q.addColorStop(.62, '#16234a'); q.addColorStop(1, '#3a3a5c'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const y = r() ** 1.3 * h * .95, s = (.4 + r() ** 5 * 1.7) * k; g.globalAlpha = (.25 + r() * .75) * (1 - y / h * .7); g.fillStyle = ['#fff', '#cfe0ff', '#ffe9c4'][r() * 3 | 0]; g.beginPath(); g.arc(r() * w, y, s, 0, 7); g.fill(); } g.globalAlpha = 1; };
/* 古い写真の色に焼く:明暗をととのえ、三つの茶で染め、すこし粒と周辺の陰を足す */
const edSepia = src => {
  const w = src.width, h = src.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0); const im = g.getImageData(0, 0, w, h), D = im.data, H_ = new Uint32Array(256), Y = new Uint8Array(w * h); for (let i = 0, j = 0; j < Y.length; i += 4, j++) H_[Y[j] = (D[i] * .33 + D[i + 1] * .56 + D[i + 2] * .11) | 0]++;
  let lo = 0, hi = 255; for (let n = 0; lo < 90 && (n += H_[lo]) < Y.length * .01; lo++); for (let n = 0; hi > 150 && (n += H_[hi]) < Y.length * .006; hi--); let m = 0; for (let i = 0; i < 256; i++) m += H_[i] * clamp((i - lo) / (hi - lo)); m /= Y.length; const gm = clamp(Math.log(.46) / Math.log(clamp(m, .05, .9)), .62, 1.15), A = [50, 32, 20], B = [158, 119, 80], C_ = [247, 231, 199], L = Array.from({ length: 256 }, (_, i) => { const k = clamp((i - lo) / (hi - lo)) ** gm; return A.map((a, q) => k < .5 ? lerp(a, B[q], k * 2) : lerp(B[q], C_[q], k * 2 - 1)); }), r = rng(w + lo * 7 + hi);
  for (let y = 0, j = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, j++, i += 4) { const u = x / w * 2 - 1, v = y / h * 2 - 1, q = u * u + v * v, k = 1 - .13 * q * q * .5, n = (r() - .5) * 11, t = L[Y[j]]; D[i] = t[0] * k + n; D[i + 1] = t[1] * k + n; D[i + 2] = t[2] * k + n; } g.putImageData(im, 0, 0); return c;
};
const edPrint = (cap, src, w = 736, h = 552) => { const d = document.createElement('div'), c = document.createElement('canvas'), p = document.createElement('p'), s = document.createElement('span'); d.className = 'pr'; c.width = w; c.height = h; const g = c.getContext('2d'), a = w / h, b = src.width / src.height, sw = b > a ? src.height * a : src.width, sh = b > a ? src.height : src.width / a; g.drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, 0, 0, w, h); s.textContent = cap; p.append(s); d.append(c, p); setTimeout(() => { const o = edSepia(c); o.className = 'sp'; o.style.cssText = c.style.cssText; o.style.opacity = 0; c.after(o); }, 140); return d; };
const ROLL = () => { const M = (k, r) => [EN[k][0], EN[k][1]]; const L = [['h', '出演'], ['b', 'コマ'], ['s', '代参の犬'], ['p', 'おはる'], ['s', '待っていた子'], ['p', '庄助'], ['s', 'おはるの父'], ['h', '結ばれたご縁']]; for (const k of ['omitsu', 'genan', 'hayata', 'nami', 'fukube', 'gonzo', 'kushin', 'tane', 'jushiro', 'sankichi', 'ocho']) { const [n, t] = M(k); L.push(['p', n], ['s', t]); } L.push(['p', '常磐'], ['s', '御門の宮司'], ['p', 'お松 お竹'], ['s', '村の見送り役'], ['p', 'おさと 北斗'], ['s', '川むこうの茶屋娘と、浜の絵師'], ['h', '妖怪のみなさん'], ['p', '大入道'], ['p', '海坊主'], ['p', '河太郎'], ['p', 'がしゃどくろ'], ['p', '唐傘お化け 提灯お化け'], ['p', '一つ目小僧 小鬼 ぬりかべ'], ['p', 'お雪'], ['p', '狐の玉緒と、お宿のみんな'], ['h', '裏町ではたらくみなさん'], ...URAP.map(u => ['p', u.name]), ['h', '道ゆくみなさん'], ...Array.from({ length: Math.ceil(HITO.length / 2) }, (_, i) => ['p', HITO.slice(i * 2, i * 2 + 2).map(h => h[0]).join('　')]), ['h', '生きもののみなさん'], ['p', '猫 鹿 うさぎ'], ['p', 'たぬき きつね 馬'], ['p', '熊の親子'], ['p', 'いのしし うりぼう'], ['p', '猿 りす'], ['p', 'にわとり 鴨 鷺 すずめ'], ['h', 'オープニング主題歌'], ['p', '「きみのかわりに」'], ['h', 'エンディングテーマ'], ['p', '「いのちのあかり」'], ['h', '歌'], ['p', 'Suno'], ['h', '物語のもとになった言い伝え'], ['p', '『明和続後神異記』'], ['p', '『甲子夜話』'], ['p', '須賀川 十念寺の犬塚'], ['h', '発案・監修・エンディング作詞'], ['p', 'ひでまん'], ['h', 'ご意見番'], ['p', 'Astra'], ['h', '制作'], ['p', 'Claude'], ['h', 'そして'], ['b', '旅をした、あなた']); return L; };
ED.load = () => ED.loading ||= (async () => { try { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; ED.buf = await new O(2, 1, 32000).decodeAudioData(await songBytes('ending.mp3')); } catch (e) { ED.loading = null; } })();
ED.skip = () => { if (!ED.on || ED.out) return; ED.out = 1; fadeTo = 0; const c = Snd.ctx; if (ED.src) { ED.g.gain.setValueAtTime(ED.g.gain.value, c.currentTime); ED.g.gain.linearRampToValueAtTime(0, c.currentTime + .9); } $('edTop').style.opacity = $('ed').style.opacity = $('view').style.opacity = 0; setTimeout(() => ED.done?.(), 1000); };
$('edSkip').addEventListener('click', ED.skip); addEventListener('keydown', e => { if (ED.on && e.key === 'Escape') ED.skip(); }); addEventListener('resize', () => { if (ED.on) edLayout(); });
/* 暗転した状態で呼ぶ */
async function endroll() {
  if (G.noOp) return; const mode = G.mode; Mus.init(); OP.buf = null; OP.loading = null; await Promise.race([ED.load(), new Promise(r => setTimeout(r, 12000))]); Mus.play(''); Snd.ambient(0, 0, 0, 0); edCast();
  $('edList').replaceChildren(...ROLL().map(([k, t]) => { const e = document.createElement({ h: 'h3', s: 'small' }[k] || 'p'); if (k === 'b') e.className = 'big'; e.textContent = t; return e; })); $('edPr').replaceChildren(); ED.pr = []; ED.k = -2; ED.t = 0; ED.out = 0; ED.want = null; ED.last = null; ED.full = false; ED.mid = false; G.mode = 'op'; G.busy = true; G.cut = null; G.walk = null; G.cutK = 1e4; G.noFest = 0; G.fwAt = null; G.fwBig = false; dog.headUp = 0; for (const k of ['edRoll', 'edFrame', 'edTtl']) $(k).style.opacity = 0; document.body.classList.add('ed'); $('toast').classList.remove('on'); $('ed').classList.remove('fin'); $('edTop').style.opacity = $('ed').style.opacity = 1; edLayout();
  const c = Snd.ctx; if (ED.buf && c?.state === 'running') { const s = ED.src = c.createBufferSource(), g = ED.g = c.createGain(); s.buffer = ED.buf; s.connect(g).connect(Snd.out); ED.t0 = c.currentTime + .15; s.start(ED.t0); } else { ED.src = null; Mus.play('ending'); }
  edSet(PH_[0]); ED.left = 9; ED.on = true; fadeTo = 1; await new Promise(r => ED.done = r); ED.on = false; VIEW.add('ed'); ED.done = null; try { ED.src?.stop(); } catch (e) {} ED.src = null; ED.buf = null; ED.loading = null; edClear(); inn.staff.forEach(p => { p.position.copy(p.h0[0]); p.rotation.set(0, p.h0[1], 0); }); inn.on = false; ED.fest = null; document.body.classList.remove('ed'); $('edPr').replaceChildren(); ED.pr = []; const v = $('view').style; v.left = v.top = v.width = v.height = v.opacity = ''; $('view').classList.remove('off'); G.vp = null; resize(); G.cut = null; G.cutK = undefined; G.fwAt = null; G.fwBig = false; dog.headUp = 0; dog.closeEyes = false; dog.pose = 'stand'; Mus.play(''); G.mode = mode;
}
/* 毎こま(犬の更新のところで) */
function stepEnding(dt) {
  ED.t = ED.src && !ED.man ? Math.max(ED.t, Snd.ctx.currentTime - ED.t0) : ED.t + dt; const t = ED.t, N = PH_.length; let k = t < ED.first ? -1 : t < ED.all ? Math.min(N - 1, Math.floor((t - ED.first) / ED.per)) : t < ED.fin ? N : t < ED.two ? N + 1 : N + 2; const u = t - ED.first - k * ED.per, SH = 5.75;
  const stage = k < 0 ? 0 : k < N ? (u > SH + .45 && k + 1 < N ? k + 1 : k) : k < N + 1 ? (t > ED.all + 1 ? N : N - 1) : k === N + 1 && t > ED.snap + 2.6 ? N + 1 : k - 1; if (stage !== ED.stage || !ED.act) { ED.stage = stage; edSet(stage < N ? PH_[stage] : stage === N ? FINAL : HOME_); }
  ED.left = stage < N ? (stage === k ? SH - u : SH + ED.per - u) : (stage === N ? ED.snap : ED.snap2) - t; if (k !== ED.k) { ED.k = k; $('ed').classList.toggle('fin', k === N + 1 && t < ED.snap); $('view').classList.toggle('off', k === N || k < 0); if (k === N + 2) { G.fwAt = null; G.fwBig = false; ED.mid = true; ED.full = false; edLayout(); } else if (k > N) { edView(true); const c = ED.q; G.noFest = 1; G.fwAt = [c.x + 6, c.z + 185, c.x, ED.y, c.z + 29]; /* 金魚は、大きな三人のうしろを泳ぐ */ G.fwBig = true; } else if (ED.full) edView(false); }
  if (k >= 0 && k < N && u > SH && ED.last !== k) { ED.last = k; if (stage === k) { ED.want = PH_[k]; Snd.noise(2600, .7, .07, .05); Snd.noise(1500, .9, .09, .04, 'bandpass', .09); } } if (t > ED.snap && t < ED.two && ED.last !== 'F') { ED.last = 'F'; ED.want = FINAL; Snd.noise(2600, .7, .07, .05); } if (t > ED.snap2 && ED.last !== 'H') { ED.last = 'H'; ED.want = HOME_; Snd.noise(2600, .7, .07, .05); }
  // 犬
  const P = ED.P, s = ED.left; dog.pos.set(ED.dp.x, ED.dp.y, ED.dp.z); dog.yaw = ED.q.a; dog.pose = 'sit'; dog.speed = 0; dog.wag = .75; dog.look = Math.sin(T * .8) * .5 * sstep(.35, 1.7, s); dog.closeEyes = s < .3 && s > -.4 && (stage === 3 || stage === 14); dog.headUp = P === FINAL || stage === 7 ? -.06 : 0;
  // カメラ
  const q = ED.q, F = ED.F, R = ED.R, w = Math.sin(T * .7) * .015; if (P === FINAL) { const e0 = clamp((t - ED.fin) / 21), e = e0 * e0 * (3 - 2 * e0), pf = clamp(1.45 / camera.aspect, 1, 2.2), d = lerp(1.9, 8.6 * pf ** .8, e), y = lerp(.75, 2.3, e); ED.shot = { p: V3(q.x + F[0] * (d + 1.3) + R[0] * w, ED.y + y, q.z + F[1] * (d + 1.3) + R[1] * w), l: V3(q.x - F[0] * lerp(-1, 1, e), ED.y + lerp(.72, 2.55, e), q.z - F[1] * lerp(-1, 1, e)), f: camera.aspect < 1 ? lerp(50, 66, e) : 50 }; }
  else { const z = 1 - .05 * clamp((t - ED.s0) / 8), d = P.d * z, cy = P.cy ?? .72; ED.shot = { p: V3(q.x + F[0] * d + R[0] * (w + .12), Math.max(ED.y + Math.min(cy, 1) + .18, groundH(q.x + F[0] * d, q.z + F[1] * d) + .3), q.z + F[1] * d + R[1] * (w + .12)), l: V3(q.x, ED.y + cy, q.z), f: P.f || 44 }; }
  if (!G.cut) G.cut = Object.assign(() => ED.shot, { hard: 1 });
  edDom(t, k, u, N, SH);
}
function edDom(t, k, u, N, SH) {
  const L = ED.L, e = (a, b, x) => { const v = clamp((x - a) / (b - a)); return v * v * (3 - 2 * v); }, cur = ED.pr.at(-1), pf = $('edFrame').style, fl = $('edFlash').style, full = k > N, duo = k === N + 2;
  // 枠:はじめに滑りこみ、集合の前に退く
  const inn_ = e(ED.first - 1.9, ED.first - .2, t), out = k >= N ? e(ED.all, ED.all + .8, t) : 0; const in2 = duo ? e(ED.two, ED.two + .8, t) : 0; pf.opacity = duo ? in2 : k >= N || k === N - 1 && ED.last === k && u > SH + .3 ? 0 : inn_; pf.transform = `translate(${L.x}px,${L.y + (1 - (duo ? 1 : inn_)) * 40}px)`; $('view').classList.toggle('off', k === N || t < ED.first - .15 || duo && t < ED.two + .6 || !duo && !!ED.pr[0]?.fin);
  $('edRoll').style.opacity = full ? 0 : 1 - out; const span = ED.all - 11, rh = $('edRoll').offsetHeight; $('edList').style.transform = `translateY(${lerp(rh, -ED.listH - 20, clamp((t - 8) / 196)).toFixed(1)}px)`;
  // 撮った写真:眺めて、すっと横へ
  ED.pr.forEach((p, i) => { const s = p.el.style; if (p.sp ||= p.el.querySelector('.sp')) p.sp.style.opacity = e(.45, 1.7, t - p.t); if (p.fin) { const z = e(.4, 2.2, t - p.t), go = e(ED.two - .9, ED.two + .1, t); s.display = go >= 1 ? 'none' : ''; s.transform = `translate(${L.W / 2 - go * L.W * 1.1}px,${lerp(L.H / 2 + p.big * p.em * 3.5, L.H * .44, z)}px) translate(-50%,-50%) scale(${lerp(p.big, 1, z)}) rotate(${-1.6 * z}deg)`; s.opacity = 1; p.cap.style.opacity = e(1.5, 2.3, t - p.t); return; }
    if (p.duo) { const a = t - p.t, z = e(.15, .8, a); s.fontSize = L.e + 'px'; s.transform = `translate(${L.x}px,${L.y}px) rotate(${1.3 * z}deg) scale(${1 + .03 * z})`; p.cap.style.opacity = e(.5, 1.3, a); return; }
    if (k < N) { const a = t - p.t, z = e(.15, .7, a), o = p.n === N - 1 ? 0 : e(ED.per - SH - .75, ED.per - SH - .02, a); s.display = o >= 1 ? 'none' : ''; s.fontSize = L.e + 'px'; s.transform = `translate(${L.x - o * (L.x + L.w * 1.15)}px,${L.y + o * 30}px) rotate(${(p.r * z - o * 7).toFixed(2)}deg) scale(${1 + .025 * z})`; p.cap.style.opacity = e(.35, .9, a); }
    else { const m = p.n, c = L.P ? 4 : 5, r = Math.ceil(N / c), z = e(0, 1.1, t - ED.all - 1.2 - m * .19), g = 1 - .10 * e(ED.all, ED.fin, t), out2 = e(ED.fin - .9, ED.fin, t), W_ = Math.min(L.W * .97 / c, L.H * (L.P ? .80 : .86) / r / .86), w = W_ * 1.02, X = L.W / 2 + ((m % c) - (c - 1) / 2) * W_ * g * (L.P ? 1 : 1.12), Y = L.H * .455 + ((m / c | 0) - (r - 1) / 2) * W_ * .86 * g; const S = () => { if (p.smw !== w) edSmall(p, w); return p.sm.style; }, last = p.n === N - 1, q = last ? e(.1, 2.0, t - ED.all) : 1, rt = last ? p.r * lerp(1, 2.3, q) : p.r * 2.3 + (1 - z) * p.r * 6;
      if (last && q < 1) { const fw = lerp(L.w * 1.025, w, q); s.display = ''; s.zIndex = 2; s.fontSize = L.e + 'px'; s.opacity = 1; s.transform = `translate(${lerp(L.x + L.w / 2, X, q) - L.w / 2}px,${lerp(L.y + L.h / 2, Y, q) - L.h / 2}px) rotate(${rt.toFixed(3)}deg) scale(${(fw / L.w).toFixed(4)})`; p.cap.style.opacity = 1; return; } s.display = 'none'; if (z <= 0 && !last) { if (p.sm) p.sm.style.opacity = 0; return; } const y = S(); y.opacity = (last ? 1 : z) * (1 - out2); y.transform = `translate(${(X - p.sx).toFixed(2)}px,${(Y - p.sy + (last ? 0 : (1 - z) * -60)).toFixed(2)}px) rotate(${rt.toFixed(3)}deg)`; } });
  // 光
  const a = cur ? t - cur.t : 9; fl.opacity = a < .5 ? (1 - a / .5) ** 2 * .95 : 0; if (a < .6) { if (cur.fin) { fl.left = fl.top = '0'; fl.width = '100%'; fl.height = '100%'; } else { fl.left = L.x + 'px'; fl.top = L.y + 'px'; fl.width = L.w + 'px'; fl.height = L.h + 'px'; } }
  // 歌詞と題
  const ly = LYR.find(q => t >= q[0] && t < q[1]), y = $('edLyr'); if (ly) { setText('edLyr', ly[2]); y.style.opacity = Math.min(1, (t - ly[0]) / .35, (ly[1] - t) / .3); } else y.style.opacity = 0;
  const T2 = e(265, 266.4, t) * (1 - e(ED.end - 3, ED.end - 1.4, t)), tt = $('edTtl'); tt.style.opacity = T2; if (T2 && !tt.lastChild.textContent) { tt.firstChild.textContent = 'ありがとう。'; tt.lastChild.textContent = 'また、どこかの道で'; tt.lastChild.style.fontSize = 'clamp(24px,3.6vw,44px)'; tt.style.alignContent = 'end'; } if (T2) tt.style.paddingBottom = L.H * .045 + 'px';
  if (t > ED.end - 2) { $('ed').style.opacity = $('edTop').style.opacity = $('view').style.opacity = 1 - e(ED.end - 2, ED.end - .5, t); fadeTo = 0; } if (t > ED.end && !ED.out) { ED.out = 1; ED.done?.(); }
}
/* 並べる用:見える大きさぴったりの、一枚の絵にする。大きいまま縮めて動かすと、粒がちらつく */
const edSmall = (p, w) => {
  const k = Math.min(devicePixelRatio || 1, 2) * 1.06, W = Math.round(w * k), H = Math.round(w * .86 * k), P = 3, c = p.sm || document.createElement('canvas'), m = W / 100; c.width = W + P * 2; c.height = H + P * 2; const g = c.getContext('2d'); g.translate(P, P); g.fillStyle = '#f5efe1'; g.fillRect(0, 0, W, H);
  let q = p.el.querySelector('.sp') || p.el.firstChild; const tw = Math.round(92 * m), th = Math.round(69 * m); while (q.width > tw * 2) { const h = document.createElement('canvas'); h.width = q.width >> 1; h.height = q.height >> 1; h.getContext('2d').drawImage(q, 0, 0, h.width, h.height); q = h; }
  g.imageSmoothingQuality = 'high'; g.drawImage(q, Math.round(4 * m), Math.round(4 * m), tw, th); g.fillStyle = '#3a2c22'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `400 ${4.1 * m}px "Yuji Syuku",serif`; g.fillText(p.cap.textContent, W / 2, 79.6 * m, W * .94);
  if (!p.sm) { p.sm = c; c.className = 'ps'; $('edPr').append(c); } p.smw = w; const f = w / W; c.style.width = c.width * f + 'px'; c.style.height = c.height * f + 'px'; p.sx = c.width * f / 2; p.sy = c.height * f / 2;
};
/* 描き終えた直後に、画面をうつし取る */
ED.post = () => { const P = ED.want; if (!P) return; ED.want = null; const v = $('view'), fin = P === FINAL; let el; if (P === HOME_) { el = edPrint(P.c, v, 1104, 828); ED.pr.push({ el, t: ED.t, duo: 1, cap: el.lastChild }); } else if (fin) { const pt = ED.L.P; const ar = clamp(ED.L.H / ED.L.W, .40, 2.1); el = edPrint('みんなで。', v, pt ? 900 : 1440, Math.round((pt ? 900 : 1440) * ar)); const w = Math.min(ED.L.W * .8, ED.L.H * 1.02 * Math.max(1, .5625 / ar), ED.L.H * .80 / (.92 * ar + .15)); el.style.fontSize = w / 100 + 'px'; el.querySelectorAll('canvas').forEach(c => { c.style.height = 92 * ar + 'em'; }); el.style.height = 92 * ar + 15 + 'em'; el.lastChild.style.top = 92 * ar + 3 + 'em'; const big = Math.max(ED.L.W / (w * .92), ED.L.H / (w * .92 * ar)); ED.pr.forEach(p => { p.el.remove(); p.sm?.remove(); }); ED.pr = [{ el, t: ED.t, fin: 1, big, em: w / 100, cap: el.lastChild }]; $('ed').classList.remove('fin'); v.classList.add('off'); } else { const n = P.sec && !has(P.sec) && G.edReal ? '……どこで会うのかは、ないしょ' : P.c; el = edPrint(n, v); ED.pr.push({ el, t: ED.t, n: ED.k, r: ((ED.k * 7) % 5 - 2) * .8 || .9, cap: el.lastChild }); } $('edPr').append(el); edDom(ED.t, ED.k, 0, PH_.length, 5.75); };
$('edPlay').addEventListener('click', async () => { if (OP.on || ED.on || OP.wait) return; OP.wait = 1; Snd.start(); fadeTo = 0; await wait(.9); await endroll(); backAll(); bed(false); G.busy = false; G.noFest = 0; teleport(roadPts[S.field + 40].x, roadPts[S.field + 40].z, 1.75); clock = 14; updateSun(true); dog.pose = 'sit'; await wait(.3); fadeTo = 1; OP.wait = 0; });
