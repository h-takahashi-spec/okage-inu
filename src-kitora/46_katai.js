/* ===== キトラ編 4d-2. すりぬけを、なくす =====
   建てた物の、低いところに、形どおりの当たり判定をつける(伊勢編とおなじ仕組み)。zone ごとに、建ておわってから一度よぶ */
function katameru(zs) { const all = HARDQ.splice(0), hit = [], rest = []; for (const b of all) { let z = null; for (const k in b.b) { const p = b.b[k].p; if (p.length) { z = zoneAt(p[0], p[2]); break; } } if (z && zs.includes(z)) { if (b.nc) { b.nc = 0; b.q = []; } hit.push(b); } else rest.push(b); } HARDQ.push(...hit); harden(); HARDQ.push(...rest); return hit.length; }
katameru([Asuka, Mizu]);
/* 物にめりこんで立っている里の人は、いちばん近い、あいた所へ */
for (const k in SATO) { const c = SATO[k], [x, z] = c.home, y = Asuka.h(x, z), ok = (X, Z, r) => { const p = { x: X, y, z: Z }; collide(p, r, y); return Math.hypot(p.x - X, p.z - Z) < .02 && standH(X, Z, y + .6) < y + .12; }; if (ok(x, z, .12)) continue; for (let i = 0; i < 90; i++) { const a = i * 2.4 + 1.5, d = i * .025, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (ok(X, Z, .24)) { c.home = [X, Z]; c.g.position.set(X, Asuka.h(X, Z), Z); break; } } }
