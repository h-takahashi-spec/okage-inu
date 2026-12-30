
/* =====================================================================
   4. 空と陽光
   ===================================================================== */
const PAL = [ // 太陽高度(sin), 天頂, 地平, 陽の色
  [-0.32, [.0050, .0090, .027], [.017, .025, .050], [0, 0, 0]],
  [-0.15, [.020, .032, .090], [.105, .080, .125], [0, 0, 0]],
  [-0.045, [.052, .082, .21], [.56, .25, .20], [.02, .005, .001]],
  [0.02, [.085, .135, .30], [1.02, .47, .22], [1.45, .52, .16]],
  [0.12, [.10, .20, .45], [.98, .66, .40], [1.75, .98, .46]],
  [0.30, [.10, .235, .56], [.70, .72, .70], [1.85, 1.40, .92]],
  [0.60, [.085, .225, .58], [.52, .68, .86], [1.85, 1.66, 1.36]],
  [1.01, [.08, .22, .58], [.50, .67, .87], [1.88, 1.72, 1.45]],
];
const sunLight = new THREE.DirectionalLight(0xffffff, 3.3);
sunLight.castShadow = true; sunLight.shadow.mapSize.set(Q.shadow, Q.shadow);
const SHR = qName === 'high' ? 78 : 62;
Object.assign(sunLight.shadow.camera, { left: -SHR, right: SHR, top: SHR, bottom: -SHR, near: 1, far: 420 });
sunLight.shadow.bias = -0.00006; sunLight.shadow.normalBias = 0.035; sunLight.shadow.radius = 2.2;
scene.add(sunLight, sunLight.target);

const skyMat = new THREE.ShaderMaterial({
  uniforms: U, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
  fragmentShader: 'varying vec3 vD;\n' + GLSL_COMMON + GLSL_SKY + `void main(){ vec3 d=normalize(vD); vec3 c=skyFull(d); float m=dot(d,uSun); c+=uSunC*smoothstep(.99985,.99993,m)*14.*(1.-uNight); gl_FragColor=vec4(c,1.); }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), skyMat); sky.frustumCulled = false; sky.renderOrder = 50; scene.add(sky);

const pmrem = new THREE.PMREMGenerator(renderer), envScene = new THREE.Scene();
envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), new THREE.ShaderMaterial({
  uniforms: U, side: THREE.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'varying vec3 vD;\n' + GLSL_COMMON + GLSL_SKY + `void main(){ vec3 d=normalize(vD); vec3 c=skyBase(vec3(d.x,max(d.y,0.),d.z)); c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.22,1.14,1.02),.42);
    vec3 g=(uSunC*max(uSun.y,.05)*.55+uHor*.3)*vec3(.16,.15,.085); gl_FragColor=vec4(mix(c,g,smoothstep(.03,-.10,d.y)),1.); }`,
})));
let envRT = null, envAt = -9;
let clock = 7.2;                                          // 時刻(時)
function updateSun(force) {
  const a = (clock - 6) / 12 * Math.PI, el = Math.sin(a) * 0.93;
  const s = V3(Math.cos(a) * 0.98, el, 0.30 + 0.42 * Math.sin(a)).normalize(), mo = V3(-Math.cos(a) * 0.9, -Math.sin(a) * 0.72 + 0.10, 0.62).normalize();
  const night = sstep(-0.05, -0.26, s.y), moonUp = s.y < -0.045; U.uNight.value = night; U.uMoon.value.copy(mo); U.uSun.value.copy(moonUp ? mo : s); if (!moonUp && s.y < 0.02) { U.uSun.value.y = 0.02; U.uSun.value.normalize(); }
  let i = 0; while (i < PAL.length - 2 && s.y > PAL[i + 1][0]) i++;
  const p = PAL[i], q = PAL[i + 1], t = clamp((s.y - p[0]) / (q[0] - p[0])), mx = k => new THREE.Color(lerp(p[k][0], q[k][0], t), lerp(p[k][1], q[k][1], t), lerp(p[k][2], q[k][2], t));
  U.uZen.value.copy(mx(1)); U.uHor.value.copy(mx(2)); U.uSunC.value.copy(moonUp ? new THREE.Color(.190, .245, .370).multiplyScalar(sstep(-0.05, -0.2, s.y) * sstep(-0.02, 0.2, mo.y)) : mx(3)); sunLight.color.copy(U.uSunC.value);
  U.uFogK.value = lerp(0.00078, 0.00036, sstep(0.05, 0.5, s.y));
  if (force || Math.abs(envAt - clock) > (Math.abs(s.y) < 0.3 ? 0.16 : 0.4)) { envAt = clock; const old = envRT; envRT = pmrem.fromScene(envScene, 0, 0.1, 100); scene.environment = envRT.texture; if (old) old.dispose(); }
}
scene.environmentIntensity = 1.12;
const _sr = V3(), _su = V3(), _sp = V3();
function updateShadow(c) {
  const s = U.uSun.value; _sr.crossVectors(V3(0, 1, 0), s).normalize(); _su.crossVectors(s, _sr);
  const tx = 2 * SHR / Q.shadow, a = Math.round(c.dot(_sr) / tx) * tx, b = Math.round(c.dot(_su) / tx) * tx;
  _sp.copy(_sr).multiplyScalar(a).addScaledVector(_su, b).addScaledVector(s, c.dot(s));
  sunLight.target.position.copy(_sp); sunLight.position.copy(_sp).addScaledVector(s, 210); sunLight.target.updateMatrixWorld(); sunLight.updateMatrixWorld();
}

/* =====================================================================
   5. 水:海のうねり・砕ける波・寄せ引き・川の流れ・陽のきらめき
   ===================================================================== */
const reflRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 });
const waterU = Object.assign({ uWN: { value: waterN.texture }, uRefl: { value: reflRT.texture }, uReflM: { value: new THREE.Matrix4() }, uHasRefl: { value: 0 }, uCtr: { value: new THREE.Vector2() }, uBoat: { value: [0, 1].map(() => new THREE.Matrix4().makeTranslation(1e5, 0, 0)) } }, U);
const GLSL_WAVE = /* glsl */`
float seaD(vec2 p){ return p.y-coastZ(p.x); }
float brk(vec2 p,float sd,out float ph){ float w=texture2D(uNoise,vec2(p.x*.006,uT*.006)).r;
  ph=sd*.17+uT*.92+w*7.+p.x*.012; return pow(.5+.5*sin(ph),5.)*smoothstep(3.,13.,sd)*(1.-smoothstep(42.,88.,sd))*(.45+.75*texture2D(uNoise,vec2(p.x*.009+uT*.004,.3)).g); }
vec3 swell(vec2 p,float k){ vec3 o=vec3(0); vec2 d[4]; d[0]=vec2(.25,-.97); d[1]=vec2(-.35,-.94); d[2]=vec2(.7,-.7); d[3]=vec2(-.8,-.5);
  float L[4]; L[0]=.13; L[1]=.21; L[2]=.37; L[3]=.62; float A[4]; A[0]=.20; A[1]=.13; A[2]=.065; A[3]=.035;
  for(int i=0;i<4;i++){ float f=dot(d[i],p)*L[i]-sqrt(9.8*L[i])*uT*.8; o.y+=A[i]*sin(f); o.xz+=d[i]*A[i]*L[i]*cos(f); } return o*k; }
`;
const waterMat = new THREE.ShaderMaterial({
  uniforms: waterU, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthWrite: true, side: THREE.DoubleSide,
  vertexShader: `varying vec3 vP; varying float vCrest; uniform vec2 uCtr;\n` + GLSL_COMMON + GLSL_COAST + GLSL_SWASH + GLSL_WAVE + /* glsl */`
    void main(){ vec3 p=position; p.xz+=uCtr; float sd=seaD(p.xz); float r=length(position.xz); float near=1.-smoothstep(150.,420.,r);
      float ph; float b=brk(p.xz,sd,ph)*near; float sw=smoothstep(-70.,-15.,sd);
      p.y=swash(p.x)*sw+b*.62+swell(p.xz,smoothstep(12.,120.,sd)*near).y; p.z-=b*.9; vCrest=b; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: `varying vec3 vP; varying float vCrest; uniform sampler2D uWN; uniform sampler2D uRefl; uniform mat4 uReflM; uniform float uHasRefl; uniform mat4 uBoat[2];\n` + GLSL_COMMON + GLSL_SKY + GLSL_HGT + GLSL_COAST + GLSL_SWASH + GLSL_WAVE + /* glsl */`
    float ggx(float nh,float a){ float a2=a*a,d=nh*nh*(a2-1.)+1.; return a2/(3.1416*d*d); }
    // 舟の内がわには、水を描かない(船体の断面そのもので見分ける)
    bool inBoat(vec3 b){ float u=abs(b.x)/3.7; if(u>=1.||abs(b.z)>1.) return false; float h=(b.y+.12-.42*u*u*u*u)/.54; if(h<=0.||h>=1.) return false; return abs(b.z)<(.755+.2*h)*(pow(1.-pow(u,3.2),.6)*.95+.16)*.85; }
    void main(){
      if(inBoat((uBoat[0]*vec4(vP,1.)).xyz)||inBoat((uBoat[1]*vec4(vP,1.)).xyz)) discard;
      vec2 P=vP.xz; vec3 v=cameraPosition-vP; float dist=length(v); v/=dist; float sd=seaD(P); float sea=smoothstep(-25.,18.,sd);
      float bed=abs(P.x)<1024.&&abs(P.y)<1024.?texture2D(uHgt,huv(P)).r:-9.; float dep=max(vP.y-bed,0.);
      // --- 波の法線 ---
      vec2 n;
      { vec2 w=uWind.xy; vec2 a=texture2D(uWN,P*.045+w*uT*.012).xy+texture2D(uWN,P.yx*.083-w*uT*.017).yx*.8+texture2D(uWN,P*.23+vec2(-uT*.03,uT*.021)).xy*.6;
        if(dist<70.) a+=texture2D(uWN,P*.71+vec2(uT*.05,-uT*.04)).xy*.45*(1.-dist/70.);
        n=a*.17; }
      if(sea<.99){ float dr=(riv1(P.y+2.)-riv1(P.y-2.))*.25; vec2 fl=normalize(vec2(abs(P.x+300.)<90.?dr:0.,1.)); float sp=mix(.55,.95,smoothstep(1.2,.3,dep));
        float t=uT*.22,f1=fract(t),f2=fract(t+.5); vec2 q=P*.16; vec2 a=texture2D(uWN,q-fl*sp*f1*.9).xy,b=texture2D(uWN,q*1.07+.4-fl*sp*f2*.9).xy; float k=abs(f1*2.-1.);
        vec2 m=mix(a,b,k)*.22; q=P*.52; a=texture2D(uWN,q-fl*sp*f1*1.8).xy; b=texture2D(uWN,q+.3-fl*sp*f2*1.8).xy; m+=mix(a,b,k)*.13*(1.-smoothstep(30.,120.,dist)); n=mix(m,n,sea); }
      float gs=gust(P); n*=.55+.9*gs;
      if(sea>0.){ vec3 s=swell(P,smoothstep(12.,120.,sd)*(1.-smoothstep(150.,900.,dist))); n-=s.xz; }
      float ph; float b=brk(P,sd,ph); n.y-=b*cos(ph)*.55;
      // 犬の起こす波紋
      float dd=length(P-uDog.xz); if(dd<7.&&uDog.y<.12){ float rp=sin(dd*9.-uT*9.)*exp(-dd*.75)*(.12+min(uDog.w,3.)*.16); n+=(P-uDog.xz)/(dd+.05)*rp*smoothstep(.1,.4,dd); }
      n*=mix(1.,.35,smoothstep(60.,1200.,dist)); vec3 N=normalize(vec3(n.x,1.,n.y));
      if(dot(N,v)<.02) N=normalize(N+v*(.04-dot(N,v)));
      float nv=max(dot(N,v),0.); float F=.02+.98*pow(1.-nv,5.); F*=mix(1.,.78,smoothstep(100.,1500.,dist));
      vec3 R=reflect(-v,N); R.y=abs(R.y)+.012; R=normalize(R); vec3 rf=skyFull(R);
      if(uHasRefl>.5){ vec4 q=uReflM*vec4(vP.x,0.,vP.z,1.); vec2 u=q.xy/q.w+N.xz*vec2(.075,.12)*min(1.,14./dist+.25); u=clamp(u,.002,.998); vec4 g=texture2D(uRefl,u); rf=mix(rf,g.rgb,clamp(g.a,0.,1.)); }
      float cs=cloudSh(vP);
      // --- 陽の反射:なめらかな光の道+一粒ずつのきらめき ---
      vec3 hv=normalize(v+uSun); float nh=max(dot(N,hv),0.); float a=mix(.05,.20,smoothstep(5.,500.,dist));
      float sp=ggx(nh,a)*.30*(.04+.96*pow(1.-max(dot(hv,v),0.),5.));
      vec3 Rf=reflect(-v,normalize(vec3(n.x*.35,1.,n.y*.35))); float lobe=pow(max(dot(normalize(Rf*vec3(1.,.55,1.)),normalize(uSun*vec3(1.,.55,1.))),0.),26.);
      float gl=0.; for(int i=0;i<2;i++){ float k=exp2(floor(log2(230./dist))-float(i)); k=clamp(k,.18,24.); vec2 g=P*k+n*2.5; vec2 id=floor(g),f=fract(g)-.5; vec2 h=hash22(id+float(i)*17.); float tw=pow(.5+.5*sin(uT*(2.2+h.x*4.5)+h.y*40.),26.); gl+=tw*smoothstep(.34,.0,length(f-(h-.5)*.5))*step(.45,h.y); }
      vec3 spec=uSunC*(sp*1.3+gl*lobe*9.)*cs;
      // --- 水の色 ---
      float day=clamp(uSun.y*2.2+.18,0.,1.); vec3 lt=uSunC*.55*day*mix(.55,1.,cs)+uZen*.55;
      vec3 deep=mix(vec3(.020,.066,.055),vec3(.010,.088,.125),sea),shal=mix(vec3(.05,.12,.09),vec3(.045,.27,.27),sea);
      float path=dep*(1.+1./max(nv,.3)); float T=exp(-path*mix(.36,.40,sea)); vec3 sc=mix(shal,deep,smoothstep(.4,5.,dep))*lt;
      sc+=vec3(.05,.34,.27)*uSunC*(b*.5+max(vP.y,0.)*.25)*sea*pow(max(dot(-v,normalize(uSun*vec3(1.,.2,1.))),0.),2.)*cs;    // 陽に透ける波頭
      // --- 泡 ---
      float fn=texture2D(uNoise,P*.33+vec2(uT*.01,0.)).a*.55+texture2D(uNoise,P*1.1).a*.5; float fo=0.;
      if(sea>0.){ float s=fract((ph-1.2)/6.2832); float tail=(1.-s)*(1.-s); fo=smoothstep(.66,1.05,fn*.85+b*.95-.10); fo=max(fo,smoothstep(.78,1.02,fn+tail*.27*smoothstep(3.,14.,sd)*(1.-smoothstep(26.,52.,sd)))*.8);
        fo=max(fo,smoothstep(.16,.0,dep)*smoothstep(.28,.62,fn)*.95); fo=max(fo,smoothstep(.30,.05,dep)*smoothstep(.62,.76,fn)*.6); fo*=sea; }
      else fo=smoothstep(.075,.0,dep)*smoothstep(.45,.75,fn)*.35;
      if(dd<3.&&uDog.y<.12) fo=max(fo,smoothstep(1.1,.2,dd)*smoothstep(.45,.75,fn)*min(uDog.w*.22,.7));
      float al=1.-(1.-F)*T; al*=smoothstep(.0,.035,dep); vec3 col=rf*F+sc*(1.-F)*(1.-T); col*=smoothstep(.0,.035,dep); col+=spec*smoothstep(.0,.06,dep);
      vec3 fc=vec3(.86,.9,.92)*(uSunC*.62*cs*max(uSun.y+.15,.2)+uZen*.55+uHor*.22); col=mix(col,fc,fo); al=mix(al,1.,fo);
      if(al<.003) discard;
      col=applyFog(col/max(al,.02),-v*dist)*max(al,.02); gl_FragColor=vec4(col,al); }`,
});
const water = (() => {
  const A = 220, R = 190, pos = [0, 0, 0], ix = []; let r = 0.5;
  for (let j = 0; j < R; j++) { for (let i = 0; i < A; i++) { const t = i / A * Math.PI * 2; pos.push(Math.cos(t) * r, 0, Math.sin(t) * r); } r += Math.min(0.42 + r * 0.021, 1e4) * (j > 130 ? 2.6 : 1); }
  for (let i = 0; i < A; i++) ix.push(0, 1 + (i + 1) % A, 1 + i);
  for (let j = 0; j < R - 1; j++) for (let i = 0; i < A; i++) { const p = 1 + j * A + i, q = 1 + j * A + (i + 1) % A; ix.push(p, q, p + A, q, q + A, p + A); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix);
  const m = new THREE.Mesh(g, waterMat); m.frustumCulled = false; m.renderOrder = 60; return m;
})(); scene.add(water);

/* 田んぼの水鏡 */
const paddyMat = hook(new THREE.MeshStandardMaterial({ color: 0x1b1d12, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.82 }), { nocut: 1,
  uniforms: { uWN: { value: waterN.texture } }, vPars: 'varying vec3 vW;', vs: 'vW=(modelMatrix*vec4(position,1.)).xyz;', fPars: 'uniform sampler2D uWN; varying vec3 vW;',
  normal: `vec2 pn=(texture2D(uWN,vW.xz*.21+uT*.02).xy+texture2D(uWN,vW.xz*.37-uT*.026).yx)*.045*(.25+gust(vW.xz)*1.6); normal=normalize((viewMatrix*vec4(pn.x,1.,pn.y,0.)).xyz);`,
  end: `{ vec3 vd=normalize(vFogV); vec3 nn=normalize(vec3(pn.x,1.,pn.y)); float fr=.03+.97*pow(1.-max(dot(-vd,nn),0.),5.); vec3 rr=reflect(vd,nn); rr.y=abs(rr.y); reflectedLight.indirectSpecular=skyFull(normalize(rr))*fr; diffuseColor.a=mix(.62,1.,fr); }`,
});
{
  const pos = [], ix = []; for (const f of FIELDS) if (f.kind === 'paddy') { const o = pos.length / 3, a = f.w / 2 - 1, b = f.d / 2 - 1; pos.push(f.x - a, f.y, f.z - b, f.x + a, f.y, f.z - b, f.x - a, f.y, f.z + b, f.x + a, f.y, f.z + b); ix.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = new THREE.Mesh(g, paddyMat); m.receiveShadow = true; m.renderOrder = 55; m.layers.set(1); scene.add(m);
}

/* 水鏡の反射パス(y=0 平面) */
const reflCam = new THREE.PerspectiveCamera(), reflPlane = new THREE.Plane(), clipP = new THREE.Vector4(), qv = new THREE.Vector4();
function renderReflection() {
  waterU.uHasRefl.value = 0; if (!Q.refl) return;
  const c = camera.position; let near = false;
  if (coastZ(c.x) - c.z < 130) near = true; for (const r of RIVERS) if (Math.abs(c.x - r.x(c.z)) < 130) near = true;
  if (!near || c.y < 0.05) return;
  const w = Math.max(2, Math.round(innerWidth * Q.refl)), h = Math.max(2, Math.round(innerHeight * Q.refl)); if (reflRT.width !== w || reflRT.height !== h) reflRT.setSize(w, h);
  const m = new THREE.Matrix4().makeScale(1, -1, 1);
  reflCam.projectionMatrix.copy(camera.projectionMatrix); const d = V3(); camera.getWorldDirection(d); const t = c.clone().add(d);
  reflCam.position.set(c.x, -c.y, c.z); reflCam.up.set(0, 1, 0).applyQuaternion(camera.quaternion); reflCam.up.y *= -1; reflCam.up.multiplyScalar(-1); reflCam.up.set(0, 1, 0); reflCam.lookAt(t.x, -t.y, t.z);
  reflCam.near = camera.near; reflCam.far = 900; reflCam.fov = camera.fov; reflCam.aspect = camera.aspect; reflCam.updateProjectionMatrix(); reflCam.updateMatrixWorld();
  waterU.uReflM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(reflCam.projectionMatrix).multiply(reflCam.matrixWorldInverse);
  reflPlane.setFromNormalAndCoplanarPoint(V3(0, 1, 0), V3(0, -0.02, 0)).applyMatrix4(reflCam.matrixWorldInverse); clipP.set(reflPlane.normal.x, reflPlane.normal.y, reflPlane.normal.z, reflPlane.constant);
  const p = reflCam.projectionMatrix, e = p.elements; qv.set((Math.sign(clipP.x) + e[8]) / e[0], (Math.sign(clipP.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); clipP.multiplyScalar(2 / clipP.dot(qv)); e[2] = clipP.x; e[6] = clipP.y; e[10] = clipP.z + 1; e[14] = clipP.w;
  const v = [water, sky].map(o => { const s = o.visible; o.visible = false; return s; });
  const su = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(reflRT); renderer.setClearColor(0, 0); renderer.clear(); const ck_ = U.uCutK.value.clone(); U.uCutK.value.set(0, 0); renderer.render(scene, reflCam); U.uCutK.value.copy(ck_); renderer.setRenderTarget(null);
  renderer.shadowMap.autoUpdate = su; water.visible = v[0]; sky.visible = v[1]; waterU.uHasRefl.value = 1;
}
