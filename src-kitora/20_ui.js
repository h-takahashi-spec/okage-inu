
/* ===== キトラ編 2. 画面と操作 ===== */
const keys = {}, press1 = new Set(); let nearAct = null;
const SAVE = 'okage-kitora-v1'; let rec = {}; try { rec = JSON.parse(localStorage.getItem(SAVE)) || {}; } catch (e) {}
/* 前の版で、題の画面から歌を聴くと、記録がからっぽになることがあった。クリアずみなら、もとにもどす */
if (rec.clear && ['ending', 'end'].includes(rec.step) && !rec.won?.W) { rec.step = 'end'; rec.won = { S: 1, E: 1, N: 1, W: 1 }; rec.seen = Object.assign({ iwato: 1, gem: 1, prac: 1, w1: 1, w2: 1, w3: 1 }, rec.seen); }
let furui = 0; addEventListener('storage', e => { if (e.key === SAVE) furui = 1; }); // ほかの窓で、あそんでいる
const store = () => { furui = 0; const p = G.busy && rec.zone === G.zone && rec.px !== undefined ? [rec.px, rec.pz] : [dog.pos.x, dog.pos.z]; rec = { step: G.step, zone: G.zone, aq: G.aq, clock: G.clock, px: p[0], pz: p[1], crow: G.crow, dango: G.dango, sen: G.sen, met: G.met, knows: G.knows, gem: G.gem, won: G.won, seen: G.seen, clear: rec.clear || G.clear || 0 }; try { localStorage.setItem(SAVE, JSON.stringify(rec)); } catch (e) {} };
/* ひとりでに、しるす。歩いているときだけ(会話・戦い・歌のあいだは、しない) */
const jido = () => { if (!furui && G.mode === 'play' && !G.busy && !G.fight && !FILM.on && ['asuka', 'hub'].includes(G.step) && G.zone === G.step) store(); };
setInterval(jido, 15000); addEventListener('pagehide', jido); document.addEventListener('visibilitychange', () => { if (document.hidden) jido(); });
try { G.coat = JSON.parse(localStorage.getItem('okage-inu-v3') || 'null')?.coat || localStorage.getItem('okage-coat') || 'aka'; } catch (e) {}
const FAST = params.has('fast');
let fadeTo = 1, fadeV = 1, fadeK = 2.2, whiteV = 0, whiteTo = 0, shakeV = 0, slow = 1;
const shake = v => { shakeV = Math.max(shakeV, v); };
const setT = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
const goal = (a, b) => { G.chap = a; setT('uiCh', 'キトラ編 ・ ' + a); setT('goal', b); const g = $('goalBox'); g.classList.remove('pop'); void g.offsetWidth; g.classList.add('pop'); if (G.chapSeen !== a && !G.busy) chapter(a); };
function chapter(a) { G.chapSeen = a; const e = $('uiChap'); e.querySelector('small').textContent = 'キトラ編'; e.querySelector('b').textContent = a; e.classList.add('on'); Snd.drum(); clearTimeout(chapter.t); chapter.t = setTimeout(() => e.classList.remove('on'), 3600); }
function toast(s, L = 2.4) { const e = $('toast'); e.textContent = kiru(s); e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), L * 1000); }
/* 行を先に組んでから、一文字ずつ見せる(伊勢編の最終版とおなじ) */
/* 折りかえしは、「、」や「。」のうしろだけで(見えない切れ目を入れる) */
const kiru = t => String(t).replace(/([、。!?！？」』）)…―]+)(?=[^、。!?！？」』）)…―\s])/g, '$1\u200b');
function lineFix(el, tx) { tx = kiru(tx); el.textContent = tx; const n = el.firstChild, r = document.createRange(); if (!n) return tx; let o = '', y = null; for (let i = 0; i < tx.length; i++) { r.setStart(n, i); r.setEnd(n, i + 1); const c = r.getBoundingClientRect(); if (!/[\s\u200b]/.test(tx[i]) && c.height) { if (y !== null && c.top - y > c.height * .5 && !o.endsWith('\n')) o = o.trimEnd() + '\n'; y = c.top; } if (tx[i] !== '\u200b') o += tx[i]; } return o; }
/* 会話。次へ:クリック・スペース・E。画面は伊勢編とおなじ和紙 */
let talkNext = null; const talkEl = $('talk');
async function say(name, text, o = {}) {
  const pic = name ? facePic(o.who, name) : ''; talkEl.className = 'on' + (name ? '' : ' nar') + (pic ? '' : ' nopic') + (o.big ? ' big' : '') + (o.shake ? ' shake' : ''); if (name) { const e = $('talkName'), r = ROLE[name] || ''; if (e.dataset.n !== name) { e.dataset.n = name; e.textContent = name;  } if (!G.knows) G.knows = {}; if (!G.knows[name]) G.knows[name] = 1; } $('talkName').hidden = !name; const P = $('talkPic'); if (pic && P.src !== pic) { P.src = pic; P.classList.remove('in'); void P.offsetWidth; P.classList.add('in'); } const sp = $('talkText'), go_ = $('talkGo'), tl = [...lineFix(sp, text)], b1 = document.createElement('span'), b2 = document.createElement('span'); b2.style.visibility = 'hidden'; b1.style.whiteSpace = b2.style.whiteSpace = 'pre'; b2.textContent = tl.join(''); sp.replaceChildren(b1, b2); go_.hidden = true; if (o.shake) { shake(.5); Snd.slam(); }
  G.speaker = o.who || null; const v = o.v || 1; let i = 0, done = false; const fin = () => { i = tl.length; sp.textContent = text; go_.hidden = false; }; talkNext = () => { if (i < tl.length) fin(); else done = true; };
  let k_ = 0; while (!done) { if (G.talkSkip && !o.keep) break; if (i < tl.length) { k_ += o.big ? .72 : 1; if (k_ >= 1) { k_ -= 1; i++; b1.textContent = tl.slice(0, i).join(''); b2.textContent = tl.slice(i).join(''); if (name && i % 3 === 0 && !/[、。……「」\s]/.test(tl[i - 1])) Snd.blip(v); if (i >= tl.length) fin(); } } else { if (FAST || o.auto && (o.auto -= .03) < 0) done = true; } await wait(.034); }
  go_.hidden = false; talkNext = null; G.speaker = null;
}
const hush = () => { talkEl.className = ''; };
$('talkSkip').addEventListener('pointerdown', e => { e.stopPropagation(); G.talkSkip = true; });
/* 台本: [話し手, せりふ, 指定?] */
async function play(lines) { G.talkSkip = false; for (const l of lines) { if (typeof l === 'function') { hush(); await l(); continue; } const c = CASTK[l[0]], sg = l[0] === '' ? SG.yomu(l[1]) : null; await say(c ? c.name : l[0], l[1], Object.assign({ who: c, v: c?.v }, l[2])); sg?.(); } hush(); G.talkSkip = false; await wait(.12); }
const CASTK = {};
const cutOn = () => { G.busy = true; document.body.classList.add('cut', 'cine'); dog.wag = .3; }, cutOff = () => { G.busy = false; G.shot = null; document.body.classList.remove('cut', 'cine'); if (G.chap && G.chapSeen !== G.chap) chapter(G.chap); };
/* 名乗りの大見得 */
/* 札の文は、画面からはみ出さない:一行に入らなければ、句読点で二行に。それでも入らなければ、少しずつ小さく */
function cardFit() { const e = $('card'), a = e.querySelector('.in'), h = a.querySelector('h2'), p = a.querySelector('p'); p.style.fontSize = h.style.fontSize = ''; a.classList.remove('two'); const over = () => { const c = getComputedStyle(a); return h.offsetWidth + p.scrollWidth + parseFloat(c.columnGap) + parseFloat(c.paddingLeft) + parseFloat(c.paddingRight) > a.clientWidth + 1 || p.offsetHeight > a.clientHeight * .92; }; if (!over()) return; a.classList.add('two'); let k = parseFloat(getComputedStyle(p).fontSize), H = parseFloat(getComputedStyle(h).fontSize); for (let i = 0; i < 24 && over(); i++) { k *= .95; p.style.fontSize = k + 'px'; if (i > 8) { H *= .95; h.style.fontSize = H + 'px'; } } }
async function card(big, small, col, s = 2.3) { $('card').style.setProperty('--c', col); $('card').querySelector('h2').textContent = big; $('card').querySelector('p').textContent = kiru(small); cardFit(); $('card').classList.add('on'); $('lines').classList.add('on'); Snd.slam(); stinger(); shake(.7); await wait(s); $('card').classList.remove('on'); $('lines').classList.remove('on'); await wait(.3); }
const stinger = () => { for (const [f, d] of [[146.8, 0], [220, 0], [293.7, .0], [440, .09], [587.3, .18], [880, .27]]) Snd.tone(f, f * 1.003, 1.1, .085, 'sawtooth', d); Snd.drum(0); Snd.drum(.18); Snd.noise(5200, .5, .9, .16, 'highpass', .27); };
/* 操作 */
const typing = () => false;
const panelOn = () => document.querySelector('.panel.on'), closeP = () => document.querySelectorAll('.panel.on').forEach(e => e.classList.remove('on'));
function openP(k) { const e = $(k), on = e.classList.contains('on'); closeP(); if (on) return; if (k === 'map') drawMap(); if (k === 'diary') drawDiary(); e.classList.add('on'); }
document.querySelectorAll('.panel').forEach(p => p.addEventListener('pointerdown', e => { if (e.target === p || e.target.classList.contains('x')) closeP(); }));
/* 伊勢編とおなじキー: Q・クリック=わざ、F=わん/奥義、B=団子、Shift=駆ける/よける */
const press = k => { if (talkNext) { if (k === 'escape') G.talkSkip = true; else if (['e', 'enter', 'q', 'f'].includes(k)) talkNext(); return; } if (k === 'escape') return closeP(); if (!G.busy || panelOn()) { if (k === 'm') return openP('map'); if (k === 'j') return openP('diary'); if (k === 'h') return openP('help'); } if (k === 'n') { Snd.mute?.(); return; } if (panelOn()) return; if (G.wanKey && ['f', 'e', 'q'].includes(k)) return G.wanKey(); press1.add(k); };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase(); if (G.mode === 'title') return; if (k.startsWith('arrow') || k === ' ') e.preventDefault(); if (k === 'escape' && !$('skip').hidden) $('skip').click(); if (!e.repeat) press(k); keys[k] = true; });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const cam = { yaw: 0, pitch: .20, dist: 4.4, p: V3(), l: V3(), fov: 52 }, stick = { on: 0, x: 0, y: 0, ox: 0, oy: 0 };
{ let drag = null; canvas.addEventListener('pointerdown', e => { Snd.start(); canvas.setPointerCapture(e.pointerId); if (e.pointerType === 'touch' && e.clientX < innerWidth * .45) { Object.assign(stick, { on: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 }); const q = $('stick'); q.style.left = e.clientX + 'px'; q.style.top = e.clientY + 'px'; q.classList.add('on'); return; } drag = { id: e.pointerId, x: e.clientX, y: e.clientY, m: 0 }; });
  canvas.addEventListener('pointermove', e => { if (stick.on === e.pointerId) { stick.x = clamp((e.clientX - stick.ox) / 60, -1, 1); stick.y = clamp((e.clientY - stick.oy) / 60, -1, 1); $('nub').style.transform = `translate(${stick.x * 40}px,${stick.y * 40}px)`; return; } if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.m += Math.abs(dx) + Math.abs(dy); cam.yaw -= dx * .0052; cam.pitch = clamp(cam.pitch + dy * .004, -.25, 1.1); cam.hold = T + 2.5; });
  const up = e => { if (stick.on === e.pointerId) { stick.on = 0; stick.x = stick.y = 0; $('stick').classList.remove('on'); } else if (drag && drag.id === e.pointerId) { if (drag.m < 7) press(talkNext ? 'e' : 'q'); drag = null; } }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { cam.dist = clamp(cam.dist * (1 + e.deltaY * .001), 2.4, 12); }, { passive: true }); talkEl.addEventListener('pointerdown', () => talkNext?.()); }
for (const b of document.querySelectorAll('#hud [data-k]')) b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); press(b.dataset.k); });
if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
const help = () => {};
const drawHP = () => { G.hudD = 1; };
/* 歌:ファイルの時刻で、映像がうごく */
const SONG = { el: null, t: 0, on: false, name: '' };
function songPlay(name, at = 0) { songStop(0); const a = new Audio(name + '.mp3'); a.preload = 'auto'; a.volume = Snd.on ? .92 : 0; SONG.el = a; SONG.t = at; SONG.on = true; SONG.name = name; SONG.ok = false; SONG.w = performance.now(); a.currentTime = at; a.play().then(() => { SONG.ok = true; }).catch(() => { SONG.ok = false; }); return a; }
function songStop(f = 1) { const a = SONG.el; SONG.on = false; SONG.el = null; if (!a) return; if (!f) { a.pause(); return; } const v = a.volume; let k = 0; const h = setInterval(() => { k += .05 / f; a.volume = Math.max(0, v * (1 - k)); if (k >= 1) { clearInterval(h); a.pause(); } }, 50); }
/* 「みらいのきおく」は、三度そだつ:イワナガヒメと会うとき(ちいさく)→ 夕日の場面(ぜんぶ)→ おわりの歌(ことばがつく)。
   shirabe は、会話のうしろで、at 秒から to 秒までを、ひかえめに、くりかえす */
const SHI = { a: null, h: 0 }; function shirabeStop(f = 1.6) { const a = SHI.a; clearInterval(SHI.h); SHI.a = null; if (!a) return; const v = a.volume; let k = 0; const h = setInterval(() => { k += .05 / f; a.volume = Math.max(0, v * (1 - k)); if (k >= 1) { clearInterval(h); a.pause(); } }, 50); }
function shirabe(at, to, vol) { Mus.play(''); shirabeStop(.3); if (window.__noinput) return; const a = new Audio('mirai_bgm.mp3'); a.volume = 0; a.currentTime = at; a.play().catch(() => {}); SHI.a = a; SHI.h = setInterval(() => { const t = a.currentTime, V = Snd.on && !document.hidden ? vol * Math.min(1, (t - at) / 1.2 + .05, Math.max(0, (to - t) / 2.4)) : 0; a.volume = Math.max(0, Math.min(1, V)); if (t >= to - .05 || a.ended) { a.currentTime = at; a.play().catch(() => {}); } }, 60); }
function songTick(dt) { if (!SONG.on) return; SONG.t += dt; if (SONG.ok && !SONG.el.paused) { const e = SONG.el.currentTime - SONG.t; SONG.t += Math.abs(e) > .25 ? e : e * .1; } }
/* 歌にあわせた映像。段取り [開始秒, 準備, 毎フレーム] と歌詞 */
const FILM = { on: 0 }; document.addEventListener('visibilitychange', () => { const a = SONG.el; if (!a || !SONG.on) return; if (document.hidden) { SONG.hid = SONG.ok; a.pause(); } else if (SONG.hid) { SONG.hid = 0; a.play().catch(() => { SONG.ok = false; }); } });
function film(name, len, acts, lyr, o = {}) {
  return new Promise(res => { cutOn(); if (o.nobar) document.body.classList.add('nobar'); Mus.play(''); const dur = len, st = { i: -1, t0: 0 }; $('skip').hidden = false; const cap = $('cap'); cap.className = o.pop ? 'pop' : ''; songPlay(name, +params.get('at') || 0);
    const end = () => { FILM.on = 0; document.body.classList.remove('nobar'); $('skip').hidden = true; cap.className = ''; songStop(FILM.sk ? .8 : 0); FILM.sk = 0; res(); }; $('skip').onclick = () => { FILM.sk = 1; fadeTo = 0; setTimeout(end, 700); }; let lk = -1;
    FILM.on = 1; FILM.tick = (dt, t) => { const s = SONG.t; let i = -1; while (i + 1 < acts.length && s >= acts[i + 1][0]) i++; while (st.i < i) { st.i++; st.t0 = acts[st.i][0]; FILM.len = (acts[st.i + 1]?.[0] ?? dur) - st.t0; acts[st.i][1]?.(); if (st.i < i) acts[st.i][2]?.(FILM.len, 1, .016, t, acts[st.i + 1][0]); } if (i >= 0) acts[i][2]?.(s - st.t0, clamp((s - st.t0) / FILM.len), dt, t, s);
      let j = -1; while (j + 1 < lyr.length && s >= lyr[j + 1][0]) j++; if (j !== lk) { lk = j; if (j >= 0 && lyr[j][1]) { cap.textContent = lyr[j][1]; cap.classList.add('on'); } else cap.classList.remove('on'); } if (s >= dur) end(); }; });
}
