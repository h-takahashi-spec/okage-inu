js=js.replace("return { ai: mk(","return { mk, ai: mk(",1)
js=js.replace("[2, '#3a3a44', '#1c1a1c', 'calm'], [1, '#5c3c24', '#241812', 'jolly']]","[2, '#3a3a44', '#1c1a1c', 'calm'], [1, '#5c3c24', '#241812', 'jolly'], [1, '#2f6a4a', '#221a18', 'g_iwa'], [4, '#c8741e', '#5a2a12', 'g_ama'], [4, '#7a8ad8', '#8f98c8', 'g_tsuki'], [4, '#c03a6a', '#5a2430', 'g_saku']]",1)
js=js.replace("g.lineCap = 'round'; const fem = k === 'f'","g.lineCap = 'round'; if (k.startsWith('g_')) { godFace(g, k, happy, iris, brow); g.restore(); continue; } const fem = k === 'f'",1)
js=js.replace("async_placeholder","")
js=js.replace("  const INS = {","""  const INS = {
    chip: (t, f, d, v, g) => { osc('square', f, t, Math.min(d, .16) * .6, v * .42, g, .004, .10, 5200); }, lead: (t, f, d, v, g) => { osc('square', f, t, d * .85, v * .34, g, .012, .10, 3600, -5); osc('sawtooth', f, t, d * .85, v * .26, g, .012, .12, 4200, 6); }, ssaw: (t, f, d, v, g) => { for (const q of [-14, -5, 6, 13]) osc('sawtooth', f, t, d, v * .30, g, .05, .30, 2600, q); }, syb: (t, f, d, v, g) => { osc('sawtooth', f, t, d * .55, v * .7, g, .004, .07, 520 + f * 3); osc('square', f / 2, t, d * .5, v * .45, g, .004, .07, 420); },
    kick: (t, f, d, v, g) => { const o = osc('sine', 170, t, .02, v * 1.9, g, .002, .20); o.frequency.exponentialRampToValueAtTime(44, t + .09); }, snr: (t, f, d, v, g) => { nz(t, v, g, 'highpass', 1700, .6, .14); osc('triangle', 210, t, .01, v * .5, g, .002, .08); }, hat: (t, f, d, v, g) => nz(t, v, g, 'highpass', 8200, .7, .035), clp: (t, f, d, v, g) => { for (const q of [0, .012, .026]) nz(t + q, v * .7, g, 'bandpass', 1500, 1.2, .09); }, glass: (t, f, d, v, g) => { osc('sine', f, t, .01, v, g, .003, .9); osc('sine', f * 2.76, t, .01, v * .3, g, .003, .5); },""",1)
def _sec(s): m,x=s.split(':'); return int(m)*60+float(x)
def _tab(f):
    out=[]
    for l in open(f,encoding='utf8'):
        c=[x.strip().replace('**','') for x in l.split('|')]
        if len(c)<4 or not re.match(r'^\d:\d\d(\.\d)?$',c[1]): continue
        t=re.sub(r'（.*?）','',c[3]).strip()
        if re.search('イントロ|間奏|後奏|終止|終了|器楽',c[2]) or 'シンセ' in t: t=''
        if t: out.append([_sec(c[1]),t])
        elif out: out.append([_sec(c[1]),''])
    return out
M='../music/'
S1=_tab(M+'sennen_timecode_from_astra.txt'); S2=_tab(M+'tokei_timecode_from_astra.txt')
ly=[l.strip() for l in open(M+'tokei_lyrics_and_mirai_timecode_from_astra.txt',encoding='utf8')]
o2=[]
for i,(t,x) in enumerate(S2):
    o2.append([t,x]); nx=S2[i+1][0] if i+1<len(S2) else t+8
    # 表にない「後ろ半分」の行を、歌詞カードから間に入れる
    if x and nx-t>4.5 and x in ly:
        j=ly.index(x)+1
        if j<len(ly) and ly[j] and ly[j] not in [q[1] for q in S2[max(0,i-1):i+3]] and not ly[j].startswith('['): o2.append([round((t+nx)/2,1),ly[j]])
S2=o2
sec={'1A1':(13,38),'1A2':(38,62),'1B':(62,83),'サビ1':(83,112),'2A1':(117,140),'2A2':(140,165),'2B':(165,186),'サビ2':(186,215),'C':(215,239),'大サビ':(239,283)}
S3=[]; cur=None; buf={}
for l in open(M+'mirai_lyrics.txt',encoding='utf8').read().split('\n')[1:]:
    l=l.strip(); k=re.match(r'^\[(.+)\]$',l)
    if k: cur=k[1]; buf[cur]=[]
    elif l and cur: buf[cur].append(l)
for k,(a,b) in sec.items():
    L=buf[k]; ts=[a+(b-a)*i/len(L) for i in range(len(L))]
    if k=='C': ts=[215,222,229,234]
    if k=='大サビ': ts=[239,242.5,246,249.5,253,258,263,274]
    S3+= [[round(t,1),x] for t,x in zip(ts,L)]
    S3.append([b-.6,''])
import json
# 歌いだしの時刻は、歌声をとりだして、一文字ずつ照らし合わせて測ったもの(12/30)
_LT=json.load(open(M+'lyric_times.json',encoding='utf8'))
js=js.replace('/*LYRICS*/','const LYR='+json.dumps(_LT,ensure_ascii=False)+';')
js=js.replace("{ boss: .78, final: .72,","{ kami: .8, boshi: .9, suzaku: .62, seiryu: .62, genbu: .66, byakko: .60, yube: 1.1, boss: .78, final: .72,")
assert "mat.customProgramCacheKey = () => 'h' + id;" in js
js=js.replace("mat.customProgramCacheKey = () => 'h' + id;","{ const S_ = [o.vCommon, o.vPars, o.vs, o.vNormal, o.fPars, o.map, o.color, o.rough, o.normal, o.end, o.trans ? 1 : 0, o.ppl ? 1 : 0, o.nocut ? 1 : 0].join('~'); let h1 = 5381, h2 = 52711; for (let i = 0; i < S_.length; i++) { const c = S_.charCodeAt(i); h1 = Math.imul(h1, 33) ^ c; h2 = Math.imul(h2, 31) + c | 0; } const key = 'k' + h1 + '_' + h2 + '_' + S_.length; mat.customProgramCacheKey = () => key; }",1)

# 井戸のふちに、前足をかける
def _rp(a,b):
    global js
    assert a in js,a[:60]; js=js.replace(a,b,1)
_rp("const rp = -si * .58","const rk = d.rimK = damp(d.rimK || 0, d.rim || 0, 5, dt), rn = d.rimNK = damp(d.rimNK || 0, d.rimN || 0, 5, dt); const rp = -rk * .60 -si * .58")
_rp("ry = .40 + bob","ry = .40 + rk * .035 + bob")
_rp("const down = d.sniffK * (1 - mv * .6), lk = d.look; const np = si * .42","const down = d.sniffK * (1 - mv * .6) * (1 - rk), lk = d.look * (1 - rn); const np = rk * .55 + rn * (.75 + (d.rimNX ?? .48) * .5) + si * .42")
_rp("B('head').rotation.set(-np * .55 - rp","B('head').rotation.set(rn * (.42 + (d.rimNX ?? .48)) - np * .55 - rp * (1 - rn * .4)")
_rp("else { pz += bw * .10","else { py += rk * (d.rimH || .5) / (dog.group.scale.y || 1); pz += rk * .10 - rn * .10 / (dog.group.scale.y || 1) + bw * .10")

# 足:すべらない歩幅。鳥の足は、からだから分ける
def _one(a,b):
    global js
    assert js.count(a)==1,(js.count(a),a[:70]); js=js.replace(a,b)
_one("trot: { L1: 0, R1: .5, L0: .5, R0: 0, duty: .48 }, gallop: { L1: .12, R1: 0, L0: .55, R0: .64, duty: .30 } };","trot: { L1: 0, R1: .5, L0: .5, R0: 0, duty: .40 }, gallop: { L1: .12, R1: 0, L0: .55, R0: .64, duty: .24 } };")
_one("d.phase = (d.phase + cyc * dt) % 1; const ph = d.phase, mv = sw > .5 ? 0 : sstep(.05, .7, sp);","{ const du_ = (tk < .5 ? PH.walk : gk < .5 ? PH.trot : PH.gallop).duty; if (sw <= .5 && sp > .05) cyc = Math.max(cyc, sp * du_ / .50); } d.phase = (d.phase + cyc * dt) % 1; const ph = d.phase, mv = sw > .5 ? 0 : sstep(.02, .16, sp);")
_one("tk = sstep(2.0, 3.0, sp); const cyc =","tk = sstep(2.0, 3.0, sp); let cyc =")
_one("const stride = Math.min(sp / Math.max(cyc, .1) * du, .40) * mv;","const stride = Math.min(sp / Math.max(cyc, .1) * du, .50) * mv;")
_one("for (const s of [-1, 1]) { b.add(CYL, '#2c2824', s * .03, .21,","if (!1) for (const s of [-1, 1]) { b.add(CYL, '#2c2824', s * .03, .21,")
_one("for (const s of [-1, 1]) { b.add(CYL, '#d8a02c', s * .035, .075,","if (!1) for (const s of [-1, 1]) { b.add(CYL, '#d8a02c', s * .035, .075,")
_one("for (const s of [-1, 1]) { b.add(CYL, '#8a7a68', s * .03, .07,","if (!1) for (const s of [-1, 1]) { b.add(CYL, '#8a7a68', s * .03, .07,")
_one("M(D.g, g); g.w = [-1, 1].map(s => {","M(D.g, g); { const q = { sagi: [.43, .03, '#2c2824', .0075, '#d8a02c', .02, .09, .03], tori: [.155, .035, '#d8a02c', .008, '#d8a02c', .035, .06, .02], kiji: [.145, .03, '#8a7a68', .007, '#8a7a68', .03, .05, .018] }[k]; if (q) g.hl = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * q[1], q[0], 0); const pb = new PB(); pb.add(CYL, q[2], 0, -q[0] / 2, 0, q[3], q[0], q[3]); pb.add(BOX, q[4], 0, -q[0] + .008, q[7], q[5], .012, q[6]); M(pb.geo(), l); g.add(l); return l; }); } g.w = [-1, 1].map(s => {")
# 二本足のコマ:歩幅を、進んだ分に合わせる
_one("cyc = sp < .1 ? 0 : 1.55 + sp * .13; d.phase","SW_ = Math.min(.30, .12 + sp * .035), cyc = sp < .06 ? 0 : clamp(sp / dog.group.scale.x / (4 * SW_), 0, 4.2); d.phase")
_one("pz = -.035 + Math.sin(a) * .17 * mv, py = .02 +","pz = -.035 + (Math.cos(a) < 0 ? Math.asin(Math.sin(a)) / 1.5708 : Math.sin(a)) * SW_ * mv, py = .02 +")

# 家のうらの畑と物干しは、川や道にかからない所だけに
_rp("for (let q = 0; q < 3; q++) DOGU.tsukemono(b, -dx - .7 + q * .7, -.02, z - .55, q % 2); DOGU.sao(","for (let q = 0; q < 3; q++) DOGU.tsukemono(b, -dx - .7 + q * .7, -.02, z - .55, q % 2); if (URA_.ng && URA_.ng(b, z)) return; DOGU.sao(")
_rp("function ieUra(","const URA_ = { ng: null };\nfunction ieUra(")

# お手:右の前足を、あげる
_one("if (!l.f) { pz += si * .20 + li * .20; py += 0; }","if (l.f && l.s === 'R' && d.te) { pz += d.te * .20; py += d.te * .22; } if (!l.f) { pz += si * .20 + li * .20; py += 0; }")

# しっぽ:いきおいが変わっても、はやさが飛ばないように、すこしずつ進める
_one("const wg = Math.sin(t * (8 + d.wag * 5)) * (.10 + d.wag * .55);","d.wagP = (d.wagP || 0) + Math.min(dt, .1) * (7 + Math.min(1.2, d.wag) * 4.5); const wg = Math.sin(d.wagP) * (.10 + d.wag * .55);")

# 橋の欄干:下をくぐるものには、あたらない
_one("if (c.off || c.nv || y > c.top) continue;","if (c.off || c.nv || y > c.top || y < (c.bot ?? -999)) continue;")

# 当たりの手ごたえ:伊勢編のものを、そのまま
_y=R('src-ise/074_yokai.js'); _y=_y[_y.index('/* --- 当たりの手ごたえ'):_y.index('const flat = (r0')]
for _a1,_b1 in [("'鎮'","'勝'"),("['ガブッ', 'バシッ', 'ドカッ']","['ズバッ', 'バシッ', 'ドカッ']"),("G.shake = Math.max(G.shake || 0, FX.calm ? 0 : [.20, .30, .36][big]);","if (!FX.calm) shake(shakeK[big]);"),("isTouch","matchMedia('(pointer:coarse)').matches")]:
    assert _y.count(_a1)==1,_a1; _y=_y.replace(_a1,_b1)
assert js.count('/*ISE_TEGOTAE*/')==1; js=js.replace('/*ISE_TEGOTAE*/',_y)
