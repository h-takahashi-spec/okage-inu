/* おはるの正座:座布団のうえに、きちんと。着物のひざ、うしろに足袋、手は、ひざのうえ */
const SUWARI = (() => { let g = null, on = 0; const Y0 = .535; /* ここが、座面 */
  const make = () => { g = new THREE.Group(); haru.add(g); const nz = 44, na = 44, pos = [], uv = [], ix = [];
    const sup = (v, p) => Math.sign(v) * Math.abs(v) ** p, bump = (z, c, w) => Math.exp(-(((z - c) / w) ** 2));
    let zl = 0, zp = -.26, hp = 0; for (let i = 0; i <= nz; i++) { let ul = 0, xp = 0, yp = 0; const row = uv.length; const t = i / nz * 2 - 1, tt = Math.sin(t * Math.PI / 2), z = .018 + tt * .278, cap = Math.pow(Math.max(0, 1 - Math.abs(tt) ** 5), 1 / 2.6), W = (.205 + .020 * bump(z, .10, .16)) * cap, H = (.150 + .060 * bump(z, -.02, .13) + .012 * bump(z, .20, .08)) * cap;
      for (let j = 0; j <= na; j++) { const a = Math.PI * (j / na), c = Math.cos(a), s = Math.sin(a), x = sup(c, .72) * W, gr = .020 * bump(x, 0, .030) * sstep(.08, .19, z) * cap, y = sup(s, .62) * H - gr; if (j) ul += Math.hypot(x - xp, y - yp); xp = x; yp = y; pos.push(x, y, z); uv.push(ul, 0); } zl += Math.hypot(z - zp, H - hp); zp = z; hp = H; for (let j = 0; j <= na; j++) { uv[row + j * 2] = (uv[row + j * 2] - ul / 2) * .92; uv[row + j * 2 + 1] = zl * .92; } }
    for (let i = 0; i < nz; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setAttribute('color', new THREE.Float32BufferAttribute(pos.map(() => 1), 3)); q.setIndex(ix); q.computeVertexNormals();
    const m = new THREE.Mesh(q, KIMONO.sakura); m.castShadow = m.receiveShadow = true; g.add(m);
    { const b = new PB(); for (const s of [-1, 1]) { b.add(SPH, '#fbf6ec', s * .060, .045, -.275, .050, .042, .085, 0, s * .22, 0); } const f = new THREE.Mesh(b.geo(), VCM); f.castShadow = true; g.add(f); }
    g.position.set(0, Y0, 0); };
  return { set(v) { on = v; if (v && !g) make(); if (g) g.visible = !!v; if (v) haru.position.y = ENG.y + .082 - Y0 * haru.scale.x; haru.arms.forEach((a, k) => { if (!v) { a.rotation.z = 0; a.children[1].rotation.set(0, 0, 0); } }); }, tick(t) { if (!on) return; haru.up.position.y = Math.sin(t * 1.5) * .0025; haru.arms.forEach((a, k) => { const s = k ? -1 : 1; a.rotation.x = -.52 + Math.sin(t * 1.5) * .008; a.rotation.z = s * .10; a.children[1].rotation.set(-.98, 0, s * .42); }); } }; })();
{ const t0 = Home.tick; Home.tick = (...a) => { t0(...a); SUWARI.tick(T); }; }
