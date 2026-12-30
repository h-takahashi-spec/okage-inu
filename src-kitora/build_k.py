import re,subprocess,sys
R=lambda p:open(p,encoding='utf8').read()
L=lambda f,a,b:'\n'.join(R('src-ise/'+f).split('\n')[a-1:b])+'\n'
b04=R('src-ise/04_build.js'); b04=b04[:b04.index("/* =====================================================================",200)]

# 飛鳥の里:伊勢編の家と、生きものたち
_b=R('src-ise/04_build.js').split('\n'); _i=next(i for i,l in enumerate(_b) if l.startswith('const TW = ')); _j=next(i for i,l in enumerate(_b) if l.startswith('const komo = '))
b04+='\n'.join(_b[_i:_j+1])+'\n'
_e=R('src-ise/041_ie.js'); b04+=_e[:_e.index('/* 狐の宿')]
_u=R('src-ise/042_ura.js'); _k=_u.index('/* 裏の壁 */'); _m=_u.index('function ieUra('); b04+=_u[:_k]+_u[_m:_u.index('\n}\n',_m)+3]
_a=R('src-ise/062_animals.js'); AN=_a[:_a.index('const beasts = []')].replace('beastGeo({','LZG({').replace('beastGeo(Object','LZG(Object').replace('function beastGeo(s)','const LZG = s => { let g; return new Proxy({}, { get: (_, k) => k === "s" ? s : (g ||= beastGeo(s))[k] }); };\nfunction beastGeo(s)')
AN+='const beasts = [], BB = [];\n'+_a[_a.index('const GAIT'):_a.index('/* 森の群れ')]
_ub=_a[_a.index('function updateBeasts('):_a.index('/* --- 鳥:')].replace('  updateHerds(dt);\n','').replace('groundH(nx, nz) > .3 && slopeAt(nx, nz) < 1.1','bOk(nx, nz)')
_f=_a[_a.index('const fowl = []'):_a.index('/* --- 蝶')]; _f=_f[:_f.index("addFowl = add; const r = rng(55)")]+'addFowl = add; }\n'+_f[_f.index('function updateFowl('):]
_f=_f.replace('b.water ? .0 :','b.water ? wY(b.x, b.z) :').replace('b.water ? groundH(nx, nz) < -.25 : groundH(nx, nz) > .3','b.water ? rivD(nx, nz) < 3.4 : bOk(nx, nz)').replace('groundH(b.x, b.z) < .3 && !b.water','!b.water && !bOk(b.x, b.z)').replace('b.y = damp(b.y, up ? (b.k','b.y = damp(b.y, up ? (b.k')
AN+=_ub+_f
p=R('src-ise/061_people.js'); i=p.index("{\n  const r = rng(303)"); p1=p[:i]; j=p1.index("/* --- なでる"); p1=p1[:j]
ext=[l for l in p.split('\n') if l.startswith(('function faceTick','function outlines','function idlePerson'))]
c7=R('src-ise/07_core.js'); k=c7.index("/* =====================================================================\n   14."); c7=c7[:k]
c7=re.sub(r"  \[boat\.g, RC\.boat\].*?\n","",c7).replace("renderReflection(); ","")
m=R('src-ise/072_music.js'); m=m[:m.index("function pickMusic")]
import os,glob
K=sorted(glob.glob('src-k/[1-9]*.js')); K1=[f for f in K if os.path.basename(f)<'15']; K2=[f for f in K if os.path.basename(f)>='15']
MSG={'20':'道具を、そろえています','28':'星を、ならべています','40':'知らない里に、朝もやをかけています','42':'古い壁に、絵をうかべています','44':'里の家に、あかりをともしています','46':'里の人が、起きだしました','48':'鹿と、うり坊を呼んでいます','50':'神々の国に、塔をたてています','60':'神さまたちが、お茶をのんでいます','64':'羽根と、うろこを、一枚ずつならべています','70':'歌の、しらべを合わせています','90':'もう、すぐそこです'}
STG="const stage = (k, s) => { document.querySelectorAll('.pw').forEach((e, i, l) => e.classList.toggle('on', i < Math.max(1, Math.round(k * l.length)))); document.getElementById('bar').setAttribute('aria-valuenow', Math.round(k * 100)); document.getElementById('loadText').textContent = s; return new Promise(r => setTimeout(r, 30)); };\nawait stage(.04, '足あとを、たどっています');\n"
js=R('src-ise/01_core.js')+STG+''.join(map(R,K1))+b04+R('src-ise/06_dog.js')+p1+'\n'.join(ext)+'\n'+AN+c7+m+''.join((f"\nawait stage({(n+1)/(len(K2)+1):.2f}, '{MSG[os.path.basename(f)[:2]]}');\n" if os.path.basename(f)[:2] in MSG else '')+R(f) for n,f in enumerate(K2))
js=js.replace("addEventListener('resize', resize); resize();","addEventListener('resize', resize); resize();")
u=R('src-ise/084_ui.js'); q=lambda a,b:u[u.index(a):u.index(b,u.index(a))]
ui=q("const UI = {","const uiURL =").replace("V3(roadPts[60].x, 260, roadPts[60].z)","V3(3000, 260, 0)")+"const uiURL = c => c.toDataURL('image/png');\n"+q("/* 人の似顔絵 */","const uiGiant")+q("const uiDog","const uiSrc")+q("/* --- 道具の絵 --- */","/* --- 組み立て --- */")
c=q("  const TX = {","  const el = (h)"); ui+="{\n"+c+"}\n"+q("const uiPlum","/* 元気の輪 */")+q("/* 元気の輪 */","/* 刻限の絵窓 */")+q("function uiCompass","function uiPic")
assert '/*ISE_UI*/' in js; js=js.replace('/*ISE_UI*/',ui)
if os.path.exists('src-k/patch.py'): exec(R('src-k/patch.py'))
open('/tmp/k_entry.js','w').write(js); open('.entry.js','w').write(js)
r=subprocess.run(['node_modules/.bin/esbuild','.entry.js','--bundle','--format=esm','--target=es2022','--charset=utf8','--outfile=/tmp/k_out.js','--minify-syntax','--minify-whitespace','--log-level=warning'],capture_output=True,text=True,errors='replace'); print(r.stderr[:3000])
if r.returncode: sys.exit(1)
h=R('src-k/head.html').replace('<!--ISECSS-->',R('src-k/ise.css.html')); o=R('/tmp/k_out.js').replace('</script','<\\/script'); open('kitora.html','w').write(h+'<script type="module">\n'+o+'</script>\n</body>\n</html>\n'); print(len(o))
