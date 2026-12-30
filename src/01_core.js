import * as THREE from 'three';

/* =====================================================================
   1. 基本設定・共有ユニフォーム・ノイズ
   ===================================================================== */
const $ = id => document.getElementById(id);
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDelta = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const params = new URLSearchParams(location.search);
const isTouch = matchMedia('(pointer:coarse)').matches;
const QUALITY = {
  low:    { px: 0.75, shadow: 1024, grass: 16000, grassFar: 9000, near: 48, refl: 0, shells: 10, ao: 0, msaa: 0 },
  medium: { px: 1.0,  shadow: 2048, grass: 38000, grassFar: 24000, near: 64, refl: 0.4, shells: 14, ao: 1, msaa: 4 },
  high:   { px: 1.5,  shadow: 4096, grass: 90000, grassFar: 52000, near: 84, refl: 0.5, shells: 20, ao: 1, msaa: 4 },
};
let qName = isTouch ? 'low' : 'medium';
try { qName = localStorage.getItem('okage-quality') || qName; } catch (e) {}
if (params.get('q')) qName = params.get('q');
if (!QUALITY[qName]) qName = 'medium';
const Q = QUALITY[qName];

const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
renderer.info.autoReset = false;
const MAXANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xffffff, 0.001);          // 実際の色と濃さは下の共有シェーダで計算
const camera = new THREE.PerspectiveCamera(55, 1, 0.08, 7000);

/* 全マテリアルで共有するユニフォーム */
const U = {
  uT: { value: 0 },
  uSun: { value: V3(0.4, 0.5, 0.6).normalize() },
  uSunC: { value: new THREE.Color(1, 1, 1) },
  uZen: { value: new THREE.Color() },
  uHor: { value: new THREE.Color() },
  uFogK: { value: 0.00042 }, uCut: { value: new THREE.Vector4() }, uCutY: { value: 0 }, uCutK: { value: new THREE.Vector2() }, uBoatP: { value: new THREE.Vector2(1e5, 0) }, uGh: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) },
  uWind: { value: new THREE.Vector4(0.86, 0.5, 1.0, 0) },   // 向きxz・強さ
  uDog: { value: new THREE.Vector4(0, 0, 0, 0) },            // 位置xyz・速さ
  uNight: { value: 0 }, uMoon: { value: V3(0, -1, 0) }, uMeteor: { value: 0 },
  uPaw: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -99, 0, 0)) },   // 足もとの接地影
  uNoise: { value: null },
  uHgt: { value: null },
  uCtl: { value: null },
};

const GLSL_COMMON = /* glsl */`
uniform float uT; uniform vec3 uSun; uniform vec3 uSunC; uniform vec3 uZen; uniform vec3 uHor;
uniform float uNight; uniform vec3 uMoon; uniform float uMeteor; uniform float uFogK; uniform vec4 uWind; uniform vec4 uDog; uniform sampler2D uNoise;
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
vec2 hash22(vec2 p){ vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); p3+=dot(p3,p3.yzx+33.33); return fract((p3.xx+p3.yz)*p3.zy); }
float gust(vec2 p){                        // 風の波:草原と梢を同じ風が渡っていく
  vec2 q=p*.0055-uWind.xy*uT*.045;
  float g=textureLod(uNoise,q,0.).r*.7+textureLod(uNoise,q*2.7-uWind.xy*uT*.05,0.).g*.45;
  return smoothstep(.25,.95,g)*uWind.z;
}
`;
const GLSL_SKY = /* glsl */`
vec3 skyBase(vec3 d){
  float y=clamp(d.y,0.,1.);
  float m=max(dot(d,uSun),0.);
  vec3 c=mix(uHor,uZen,1.-pow(1.-y,3.2));
  c=mix(c,uZen*.82,smoothstep(.35,1.,y)*.6);
  float low=1.-smoothstep(.05,.45,uSun.y);
  c+=uSunC*(pow(m,6.)*.05*(1.+2.*low)+pow(m,60.)*.12+pow(m,600.)*.35)*(1.-y*.4);
  return c;
}
float cloudD(vec2 p){
  float n=texture2D(uNoise,p*.11).r*.62+texture2D(uNoise,p*.31+.37).g*.27+texture2D(uNoise,p*.93+.11).b*.13+texture2D(uNoise,p*2.6).a*.06;
  return n;
}
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
vec3 stars(vec3 d0){                       // 星空:北極星のまわりをゆっくり巡る星と、天の川
  float a=uT*.0035; vec3 ax=normalize(vec3(.0,.57,-.82)); vec3 d=d0*cos(a)+cross(ax,d0)*sin(a)+ax*dot(ax,d0)*(1.-cos(a));
  vec3 mn=normalize(vec3(.62,.38,.68)); float bd=dot(d,mn); float band=exp(-bd*bd*22.); vec3 c=vec3(0);
  float n1=texture2D(uNoise,d.xy*.55+d.z*.21).r,n2=texture2D(uNoise,d.yz*1.3+d.x*.4).g,n3=texture2D(uNoise,d.zx*3.1+d.y).b;
  float dust=smoothstep(.42,.72,n1*.55+n2*.45)*exp(-bd*bd*160.); float mw=band*(.35+n1*.5+n2*.35)*(.7+.5*n3)*(1.-dust*.78);
  c+=mix(vec3(.030,.040,.075),vec3(.105,.085,.082),exp(-bd*bd*90.))*mw*2.3;
  for(int i=0;i<3;i++){ float K=i==0?46.:i==1?95.:170.; vec3 p=d*K,id=floor(p),f=fract(p); float h=h31(id+float(i)*31.); float th=i==0?.965:i==1?.93:.90; th-=band*(i==0?.0:.09);
    if(h>th){ vec3 o=vec3(h31(id+1.7),h31(id+5.1),h31(id+9.3))*.5+.25; float r=length(f-o)/K; float m=pow(fract(h*917.3),5.); float sz=(i==0?.0016:.00105)*(1.+m*.9); float s=smoothstep(sz,sz*.15,r); float tw=.72+.28*sin(uT*(2.+h*7.)+h*900.); float g=exp(-r*r/(sz*sz)*.35)*.25*m;
      vec3 tc=mix(vec3(1.,.72,.48),vec3(.62,.78,1.),fract(h*431.7)); c+=mix(vec3(1.),tc,.6)*(s+g)*tw*1.35*(i==0?.7+m*3.2:i==1?.45+m*1.4:.30+m*.5); } }
  float sl=uMeteor>.5?1.3:11.; for(int k=0;k<2;k++){ float t=uT/sl+float(k)*.5,id=floor(t),q=fract(t)*sl/.9; if(q<1.){ vec3 s0=normalize(vec3(h31(vec3(id,1.,k))-.5,.35+.5*h31(vec3(id,2.,k)),h31(vec3(id,3.,k))-.5)); vec3 dr=normalize(cross(s0,vec3(.3,.9,h31(vec3(id,4.,k))-.5)))*(h31(vec3(id,5.,k))>.5?1.:-1.); dr.y=-abs(dr.y); vec3 hd=normalize(s0+dr*q*.45); vec3 w=d0-hd; float al=-dot(w,dr); float ac=length(w+dr*al); c+=vec3(.9,.95,1.)*smoothstep(.0022,.0,ac)*smoothstep(.16,.0,al)*step(0.,al)*(1.-q)*2.6; } }
  return c*smoothstep(-.02,.16,d0.y);
}
vec3 moonD(vec3 d,out float cov){          // 月
  cov=0.; float m=dot(d,uMoon); if(m<.9990) return vec3(0); vec3 u=normalize(cross(vec3(0,1,0),uMoon)),v=cross(uMoon,u); vec2 q=vec2(dot(d,u),dot(d,v))/.0235; float r=length(q); cov=smoothstep(1.,.95,r); if(cov<=0.) return vec3(0);
  float z=sqrt(max(1.-r*r,0.)); float mar=texture2D(uNoise,q*.16+.33).r*.7+texture2D(uNoise,q*.55+.1).g*.3; float lim=.62+.38*z; return vec3(1.55,1.48,1.28)*mix(1.,.60,smoothstep(.46,.64,mar))*lim*smoothstep(-.10,.22,z+q.x*.55); }
vec3 skyFull(vec3 d){
  vec3 c=skyBase(d);
  if(uNight>.01&&d.y>-.02){ float mc; vec3 mo=moonD(d,mc); c+=stars(d)*uNight*(1.-mc)*(1.-.75*exp(-(1.-max(dot(d,uMoon),0.))*60.)); c+=mo*uNight; }
  if(d.y>.01){
    vec2 p=d.xz/(d.y+.10)*.55+uWind.xy*uT*.0035;
    float cov=.565+uNight*.13;
    float n=cloudD(p);
    float a=smoothstep(cov,cov+.17,n);
    vec2 s=uSun.xz/(uSun.y+.35)*.10;
    float n2=cloudD(p+s)*.6+cloudD(p+s*2.3)*.4;
    float lit=clamp(.62+(n-n2)*3.2,0.,1.);
    float thick=smoothstep(cov+.05,cov+.33,n);
    float m=max(dot(d,uSun),0.);
    vec3 cl=mix(uZen*.55+uHor*.28,uSunC*.44+uHor*.50,lit*(1.-thick*.45));
    cl+=uSunC*pow(m,14.)*(1.-thick)*.45;           // 雲の縁が陽に透ける
    float ci=texture2D(uNoise,p*vec2(.05,.16)+.2).g; // 巻雲
    c=mix(c,uSunC*.22+uHor*.55,smoothstep(.5,.95,ci)*.38*smoothstep(.02,.25,d.y));
    cl*=1.-uNight*.45; c=mix(c,cl,a*smoothstep(.01,.16,d.y)*.95);
  }
  return c;
}
float cloudSh(vec3 w){
  vec2 p=(w.xz+uSun.xz/max(uSun.y,.2)*300.)*.0011+uWind.xy*uT*.0045;
  float n=textureLod(uNoise,p*.5,1.).r*.7+textureLod(uNoise,p*1.7,1.).g*.35;
  return 1.-.62*smoothstep(.52,.72,n);
}
vec3 applyFog(vec3 col,vec3 v){            // 空気遠近:遠くほど霞み、太陽の方角は光に溶ける
  float dist=length(v); vec3 d=v/dist;
  float hy=max(cameraPosition.y+v.y*.5,0.);
  float f=1.-exp(-dist*uFogK*(.35+1.1*exp(-hy*.02)));
  float m=max(dot(d,uSun),0.);
  vec3 fc=mix(uHor*.86,uZen,.22)+uSunC*(pow(m,5.)*.07+pow(m,30.)*.09);
  return mix(col,fc,min(f,.94));
}
`;
Object.assign(THREE.ShaderChunk, {
  fog_pars_vertex: '#ifdef USE_FOG\nvarying vec3 vFogV;\n#endif',
  fog_vertex: '#ifdef USE_FOG\nvFogV=transpose(mat3(viewMatrix))*mvPosition.xyz;\n#endif',
  fog_pars_fragment: '#ifdef USE_FOG\nvarying vec3 vFogV;\n' + GLSL_COMMON + GLSL_SKY + '\n#endif',
  fog_fragment: '#ifdef USE_FOG\ngl_FragColor.rgb=applyFog(gl_FragColor.rgb,vFogV);\n#endif',
});
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace(
  'getDirectionalLightInfo( directionalLight, directLight );',
  'getDirectionalLightInfo( directionalLight, directLight );\n directLight.color*=cloudSh(cameraPosition+vFogV);');

/* 薄い葉・毛・紙を陽が透ける表現 */
const GLSL_TRANS = /* glsl */`
uniform float uTrans;
void RE_Direct_Leaf(const in IncidentLight directLight,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in PhysicalMaterial material,inout ReflectedLight r){
  RE_Direct_Physical(directLight,gp,gn,gv,gc,material,r);
  float w=saturate(dot(gn,directLight.direction)*.5+.5);
  float b=pow(saturate(dot(-gv,directLight.direction)),3.);
  r.directDiffuse+=directLight.color*material.diffuseColor*vec3(1.05,1.1,.62)*uTrans*(.12*w+.42*b);
}
#undef RE_Direct
#define RE_Direct RE_Direct_Leaf
`;
/* 犬の前をさえぎる物と、カメラのすぐ前の物を、点々に透かす */
const GLSL_CUT = `{ float zc=1./gl_FragCoord.w,kc=0.,wy=cameraPosition.y+vFogV.y; if(uCutK.x>.01&&zc<uCut.w) kc=.64*uCutK.x*(1.-smoothstep(.62,1.,length((gl_FragCoord.xy-uCut.xy)*vec2(1.,.92))/uCut.z))*smoothstep(0.,.35,uCut.w-zc)*smoothstep(uCutY,uCutY+.18,wy); vec2 bq=abs(cameraPosition.xz+vFogV.xz-uBoatP); bool bt=bq.x<3.85&&bq.y<1.05; /* 舟は、近づいても透かさない(穴があいて見えるため) */ kc=max(kc,uCutK.y*(bt?1.-smoothstep(.12,.26,zc):vFogV.y<-.40?1.-smoothstep(.22,.50,zc):1.-smoothstep(.72,1.40,zc))); \n#ifdef CUTA2C\nif(kc>.96) discard;\n#ifndef USE_ALPHATEST\ndiffuseColor.a=1.;\n#endif\ndiffuseColor.a*=1.-kc;\n#else\nif(kc>.004&&kc*1.01>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))) discard;\n#endif\n}`;
/* 人と動物は、一部だけでなく、姿ごと透かす(uGh:場所x,z・半径・濃さ) */
const GLSL_GHOST = `{ float kc=0.; vec2 wp=cameraPosition.xz+vFogV.xz; for(int i=0;i<6;i++) if(uGh[i].w>0.&&distance(wp,uGh[i].xy)<uGh[i].z) kc=max(kc,uGh[i].w); \n#ifdef CUTA2C\nif(kc>.96) discard;\n#ifndef USE_ALPHATEST\ndiffuseColor.a=1.;\n#endif\ndiffuseColor.a*=1.-kc;\n#else\nif(kc>.004&&kc*1.01>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))) discard;\n#endif\n}`;
let matId = 0;
/* マテリアルに共有ユニフォームと頂点・画素の差し込みを行う */
function hook(mat, o = {}) {
  const id = matId++; if (Q.msaa && mat.isMeshStandardMaterial && !o.nocut && !mat.transparent) mat.alphaToCoverage = true;
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, o.uniforms || {});
    let v = sh.vertexShader, f = sh.fragmentShader;
    v = v.replace('#include <common>', '#include <common>\n' + (o.vCommon !== false && o.vs ? GLSL_COMMON : '') + (o.vPars || ''));
    if (o.vs) v = v.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + o.vs);
    if (o.vNormal) v = v.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + o.vNormal);
    if (o.fPars) f = f.replace('#include <fog_pars_fragment>', '#include <fog_pars_fragment>\n' + o.fPars);
    if (o.trans) { sh.uniforms.uTrans = { value: o.trans }; f = f.replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + GLSL_TRANS); }
    if (o.map) f = f.replace('#include <map_fragment>', o.map);
    const cut = mat.isMeshStandardMaterial && !o.nocut; if (cut) f = f.replace('#include <common>', '#include <common>\nuniform vec4 uCut; uniform float uCutY; uniform vec2 uCutK; uniform vec2 uBoatP; uniform vec4 uGh[6];');
    if (o.color) f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + o.color); if (cut) f = (Q.msaa ? '#define CUTA2C\n' : '') + f.replace('#include <alphahash_fragment>', '#include <alphahash_fragment>\n' + (o.ppl ? GLSL_GHOST : GLSL_CUT));
    if (o.rough) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + o.rough);
    if (o.normal) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + o.normal);
    if (o.end) f = f.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + o.end);
    sh.vertexShader = v; sh.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => 'h' + id;
  return mat;
}

/* CPU側ノイズ */
const P = (() => { const r = rng(1771), p = new Uint8Array(512), a = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) p[i] = a[i & 255]; return p; })();
function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
  const g = (h, a, b) => { switch (h & 7) { case 0: return a + b; case 1: return a - b; case 2: return -a + b; case 3: return -a - b; case 4: return a * 1.4; case 5: return -a * 1.4; case 6: return b * 1.4; default: return -b * 1.4; } };
  const X = xi & 255, Y = yi & 255, A = P[X] + Y, B = P[X + 1] + Y;
  return lerp(lerp(g(P[A], xf, yf), g(P[B], xf - 1, yf), u), lerp(g(P[A + 1], xf, yf - 1), g(P[B + 1], xf - 1, yf - 1), u), v);
}
function fbm(x, y, o = 5) { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * noise2(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; a *= 0.5; } return s; }
function ridged(x, y, o = 5) { let s = 0, a = 0.5, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(noise2(x, y)); n *= n * w; w = clamp(n * 1.6); s += a * n; x = x * 2.05 + 3.1; y = y * 2.05 + 7.7; a *= 0.5; } return s; }

/* =====================================================================
   2. GPUで焼く手続き型テクスチャ(写真素材は使わず、すべて計算で生成)
   ===================================================================== */
const quadScene = new THREE.Scene(), quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; quadScene.add(quad);
const FSVS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
function pass(mat, target, layer) { quad.material = mat; renderer.setRenderTarget(target, layer || 0); renderer.render(quadScene, quadCam); }

const GLSL_TILE = /* glsl */`
float h1(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
vec2 h2(vec2 p){ vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); p3+=dot(p3,p3.yzx+33.33); return fract((p3.xx+p3.yz)*p3.zy); }
float vn(vec2 p,vec2 per){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  float a=h1(mod(i,per)),b=h1(mod(i+vec2(1,0),per)),c=h1(mod(i+vec2(0,1),per)),d=h1(mod(i+1.,per)); return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fb(vec2 u,vec2 per){ float s=0.,a=.5,t=0.; for(int i=0;i<6;i++){ s+=a*vn(u*per+float(i)*7.,per); t+=a; per*=2.; a*=.5; } return s/t; }
vec4 vor(vec2 u,vec2 per){ vec2 p=u*per,i=floor(p),f=fract(p); float a=9.,b=9.; vec2 id=vec2(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),c=mod(i+g,per),o=h2(c)*.8+.1; float d=length(g+o-f); if(d<a){b=a;a=d;id=c;}else if(d<b)b=d; } return vec4(a,b,h1(id+3.),h1(id+9.)); }
`;
const GLSL_MATS = /* glsl */`
vec4 matl(int k,vec2 u){            // rgb=色(線形) a=高さ
  float n=fb(u,vec2(6)),m=fb(u+.3,vec2(24)),q=fb(u+.7,vec2(70));
  if(k==0){ // 草地の土
    vec4 v=vor(u,vec2(60)); float h=.35*m+.35*q+.3*(1.-v.x);
    vec3 c=mix(vec3(.045,.058,.016),vec3(.115,.135,.034),h); c=mix(c,vec3(.17,.14,.06),smoothstep(.55,.8,m)*.55); return vec4(c,h); }
  if(k==1){ // 街道の踏み固めた土
    vec4 v=vor(u,vec2(46)),w=vor(u+.4,vec2(120)); float st=smoothstep(.34,.1,v.x)*step(.72,v.z),s2=smoothstep(.36,.15,w.x)*step(.6,w.z);
    float h=.42*n+.2*m+.18*q+.3*st+.12*s2; vec3 c=mix(vec3(.20,.142,.088),vec3(.42,.325,.215),n*.55+q*.45); c=mix(c,mix(vec3(.24),vec3(.44,.40,.34),v.w),st*.85); c=mix(c,vec3(.38,.34,.28)*(.5+w.w*.8),s2*.7); return vec4(c,h); }
  if(k==2){ // 砂浜
    float r=sin((u.y*30.+n*7.)*6.2832)*.5+.5; float g=h1(floor(u*1024.)); r=mix(.5,r,smoothstep(.45,.7,m)); float h=.40*r*m+.3*n+.1*g; vec3 c=mix(vec3(.42,.345,.235),vec3(.66,.565,.42),.3+.45*n+.25*g); c*=.9+.12*r; if(g>.985)c*=.55; return vec4(c,h); }
  if(k==3){ // 玉砂利・川石
    vec4 v=vor(u,vec2(26)),w=vor(u+.21,vec2(54)); float a=1.-smoothstep(.0,.62,v.x),e=smoothstep(.02,.22,v.y-v.x); float b=(1.-smoothstep(0.,.62,w.x))*.45;
    float h=max(a*e*(.6+.4*v.z),b); vec3 s=mix(vec3(.21,.215,.22),vec3(.52,.50,.46),v.z); s=mix(s,vec3(.33,.24,.19),step(.86,v.w)); s=mix(s,vec3(.70,.69,.66),step(v.w,.10)); s*=.75+.45*m;
    vec3 c=mix(vec3(.13,.12,.10)*(.6+w.z*.9),s,smoothstep(.0,.25,a*e*(.6+.4*v.z)-b+.12)); return vec4(c,h); }
  if(k==4){ // 岩肌
    float r=fb(u+vec2(n*.12,m*.05),vec2(5,11)); vec4 v=vor(u+n*.05,vec2(7)); float cr=smoothstep(0.,.09,v.y-v.x); float h=.5*r+.25*q+.35*cr*(.6+.4*v.z);
    vec3 c=mix(vec3(.12,.115,.105),vec3(.38,.36,.325),r*.6+q*.4)*(.55+.45*cr); c=mix(c,vec3(.10,.125,.04),smoothstep(.56,.75,m)*.6); return vec4(c,h); }
  if(k==5){ // 林床:落ち葉と苔
    vec4 v=vor(u,vec2(44)),w=vor(u+.33,vec2(90)); float l=smoothstep(.45,.2,v.x); float h=.4*m+.35*l*v.z+.2*w.z*smoothstep(.4,.2,w.x)+.2*q;
    vec3 lf=mix(vec3(.115,.062,.028),vec3(.24,.145,.065),v.w); vec3 c=mix(vec3(.052,.040,.024),lf,l*.85); c=mix(c,vec3(.062,.092,.018),smoothstep(.48,.66,n)*.85); return vec4(c*(.6+.6*q),h); }
  if(k==10){ // 木材
    vec2 b=vec2(u.x*6.,u.y); float id=h1(vec2(floor(b.x),3.)); float gr=fb(vec2(u.x*1.,u.y)+id,vec2(80,3)),kn=fb(vec2(u.x,u.y)+id*.7,vec2(18,2)); float gap=smoothstep(0.,.035,abs(fract(b.x)-.5)*-1.+.5);
    float h=(.6*gr+.3*kn)*gap+.1; vec3 c=vec3(.72)*(.55+.6*gr)*(.82+.3*id)*(.4+.6*gap); c*=mix(vec3(1),vec3(1.08,.98,.86),kn); return vec4(c,h); }
  if(k==11){ // 土壁・漆喰
    float h=.5*m+.5*q; vec3 c=vec3(.82)*(.82+.22*n)*(.92+.12*q); c*=mix(vec3(1),vec3(.86,.80,.70),smoothstep(.5,.8,fb(u,vec2(3,9)))*.5); return vec4(c,h*.5); }
  if(k==12){ // 瓦
    vec2 t=u*vec2(8,9); vec2 i=floor(t),f=fract(t); float r=h1(mod(i,vec2(8,9))); float x=f.x; float pr=x<.62?-.55*sin(x/.62*3.1416):.9*sin((x-.62)/.38*3.1416); float lap=f.y; float h=.45+pr*.35+(1.-lap)*.18; h*=1.-smoothstep(.93,1.,f.y)*.5;
    vec3 c=mix(vec3(.105,.112,.122),vec3(.235,.245,.258),r*.7+m*.4); c*=.6+.4*smoothstep(0.,.08,1.-f.y); c=mix(c,vec3(.16,.17,.10),smoothstep(.6,.8,n)*.35); return vec4(c,h); }
  if(k==13){ // 茅葺き
    float s=fb(u,vec2(120,7)),s2=fb(u+.4,vec2(230,16)); float st=fract(u.y*5.+n*.25); float h=.5*s+.35*s2+.2*st; vec3 c=mix(vec3(.13,.098,.058),vec3(.40,.318,.205),s*.6+s2*.4)*(.72+.35*st); c=mix(c,vec3(.13,.16,.05),smoothstep(.56,.74,n)*.6); return vec4(c,h); }
  if(k==14){ // 石積み・石畳
    vec2 t=u*vec2(4,6); float o=mod(floor(t.y),2.)*.5; vec2 f=fract(t+vec2(o,0)),i=floor(t+vec2(o,0)); float r=h1(mod(i,vec2(4,6))+2.); vec2 e=min(f,1.-f)*vec2(1.5,1.); float ed=smoothstep(.0,.07,min(e.x,e.y)+q*.03-.015);
    float h=(.55+.2*r+.15*m+.12*q)*ed; vec3 c=vec3(.42,.41,.385)*(.6+.4*r)*(.7+.5*q)*(.35+.65*ed); c=mix(c,vec3(.12,.15,.055),smoothstep(.55,.72,n)*.55); return vec4(c,h); }
  if(k==15){ // 樹皮
    float a=fb(u+vec2(n*.05,0),vec2(20,4)),r=1.-abs(a*2.-1.); r=smoothstep(.45,.95,r); float h=.75*(1.-r)+.25*q; vec3 c=mix(vec3(.13,.092,.066),vec3(.42,.335,.27),(1.-r)*.55+q*.45); c=mix(c,vec3(.17,.20,.10),smoothstep(.6,.8,m)*.25); return vec4(c,h); }
  if(k==16){ // 布
    float w=sin(u.x*1600.)*.25+sin(u.y*1600.)*.25+.5; return vec4(vec3(.85)*(.9+.1*w)*(.92+.12*n),w*.3+.3*m); }
  return vec4(.5);
}`;
const bakeMat = new THREE.ShaderMaterial({ depthTest: false, vertexShader: FSVS, uniforms: { k: { value: 0 }, enc: { value: 0 } },
  fragmentShader: 'varying vec2 vUv; uniform int k; uniform float enc;' + GLSL_TILE + GLSL_MATS + 'void main(){ vec4 m=matl(k,vUv); gl_FragColor=vec4(enc>.5?sqrt(m.rgb):m.rgb,m.a); }' });
const bakeN = new THREE.ShaderMaterial({ depthTest: false, vertexShader: FSVS, uniforms: { k: { value: 0 }, s: { value: 1 }, r: { value: 512 } },
  fragmentShader: 'varying vec2 vUv; uniform int k; uniform float s; uniform float r;' + GLSL_TILE + GLSL_MATS + `void main(){ float e=1./r; float h=matl(k,vUv).a;
    float dx=matl(k,vUv+vec2(e,0)).a-matl(k,vUv-vec2(e,0)).a, dy=matl(k,vUv+vec2(0,e)).a-matl(k,vUv-vec2(0,e)).a; vec3 n=normalize(vec3(-dx*s,-dy*s,1.)); gl_FragColor=vec4(n*.5+.5,h); }` });
function rt(w, h, o = {}) { return new THREE.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: MAXANISO }, o)); }
function bakeTex(k, strength, size = 512) {
  const a = rt(size, size, { type: THREE.HalfFloatType }), n = rt(size, size);
  bakeMat.uniforms.k.value = k; bakeMat.uniforms.enc.value = 0; pass(bakeMat, a);
  bakeN.uniforms.k.value = k; bakeN.uniforms.s.value = strength; bakeN.uniforms.r.value = size; pass(bakeN, n);
  return { map: a.texture, normalMap: n.texture };
}
/* 汎用ノイズ */
{
  const n = rt(512, 512);
  pass(new THREE.ShaderMaterial({ vertexShader: FSVS, depthTest: false, fragmentShader: 'varying vec2 vUv;' + GLSL_TILE + 'void main(){ vec4 c=vec4(fb(vUv,vec2(5)),fb(vUv+.31,vec2(7)),fb(vUv+.57,vec2(9)),fb(vUv+.83,vec2(16))); gl_FragColor=clamp((c-.5)*1.9+.5,0.,1.); }' }), n);
  U.uNoise.value = n.texture;
}
/* 水面のさざ波(法線+高さ) */
const waterN = rt(512, 512, { type: THREE.HalfFloatType });
pass(new THREE.ShaderMaterial({ vertexShader: FSVS, depthTest: false, fragmentShader: 'varying vec2 vUv;' + GLSL_TILE + `
  float H(vec2 u){ float s=0.; for(int i=0;i<34;i++){ float f=float(i); vec2 r=h2(vec2(f,7.)); float k=2.+floor(f*.75); float a=(r.x-.5)*3.6; vec2 d=vec2(floor(cos(a)*k+.5),floor(sin(a)*k+.5)); float ph=6.2832*(dot(d,u)+r.y); float w=sin(ph); s+=(1.-abs(w)*1.0)*.9/length(d)*.35+sin(ph)*.18/length(d);} return s; }
  void main(){ float e=1./512.; float h=H(vUv); vec2 g=vec2(H(vUv+vec2(e,0))-h,H(vUv+vec2(0,e))-h)/e; gl_FragColor=vec4(-g*.12,h,dot(g,g)*.0144); }` }), waterN);
/* 地面テクスチャ配列 */
const GN = 6, groundA = new THREE.WebGLArrayRenderTarget(1024, 1024, GN, { depthBuffer: false }), groundN = new THREE.WebGLArrayRenderTarget(1024, 1024, GN, { depthBuffer: false });
for (const g of [groundA, groundN]) { const t = g.texture; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = MAXANISO; }
for (let i = 0; i < GN; i++) {
  bakeMat.uniforms.k.value = i; bakeMat.uniforms.enc.value = 1; pass(bakeMat, groundA, i);
  bakeN.uniforms.k.value = i; bakeN.uniforms.s.value = [5, 4, 2.6, 5, 7, 6][i]; bakeN.uniforms.r.value = 1024; pass(bakeN, groundN, i);
}
renderer.setRenderTarget(null);
