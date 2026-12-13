const assert = require('assert'); const C = require('../channel.js');
const near = (a, b, t = 1e-6) => assert.ok(Math.abs(a - b) <= t * Math.max(1e-12, Math.abs(b)), a + ' vs ' + b);
// Rectangular b=3, y=1, n=0.015, S=0.001: independent hand formula
const rect = { type: 'trap', b: 3, z: 0 }; const A = 3, P = 5, R = A / P, Qh = (1 / 0.015) * A * Math.pow(R, 2 / 3) * Math.sqrt(0.001);
near(C.Q(rect, 0.015, 0.001, 1), Qh); near(Qh, 4.4993, 1e-4);
near(C.normalDepth(rect, 0.015, 0.001, Qh), 1, 1e-8);
// Trapezoid b=2, z=1.5, y=1.2
const tr = { type: 'trap', b: 2, z: 1.5 }; let y = 1.2, a = (2 + 1.5 * y) * y, p = 2 + 2 * y * Math.sqrt(1 + 2.25);
near(C.Q(tr, 0.02, 0.0005, y), a * Math.pow(a / p, 2 / 3) * Math.sqrt(0.0005) / 0.02);
near(C.normalDepth(tr, 0.02, 0.0005, C.Q(tr, 0.02, 0.0005, y)), y, 1e-8);
// Critical depth rectangular: yc = (q^2/g)^(1/3), q = Q/b
const Q0 = 9, yc = Math.cbrt((Q0 / 3) ** 2 / C.G); near(C.criticalDepth(rect, Q0), yc, 1e-7);
const f = C.flowAt(rect, 0.015, 0.001, yc, Q0); near(f.Fr, 1, 1e-6); near(C.solve(rect, 0.015, 0.001, Q0).critical.Fr, 1, 1e-6);
// Circular full: A=pi D^2/4, R=D/4
const D = 1.2, circ = { type: 'circ', D }; const gf = C.geom(circ, D - 1e-12); near(gf.A, Math.PI * D * D / 4, 1e-6); near(gf.P, Math.PI * D, 1e-6);
const Qfull = (1 / 0.013) * (Math.PI * D * D / 4) * Math.pow(D / 4, 2 / 3) * Math.sqrt(0.002); near(C.Q(circ, 0.013, 0.002, D - 1e-12), Qfull, 1e-6);
// Half full: y = D/2 -> A = half area, R = D/4, Q = Qfull/2
near(C.Q(circ, 0.013, 0.002, D / 2), Qfull / 2, 1e-9);
// Q max near 0.938 D slightly above Qfull (~1.076 Qfull)
const qm = C.Q(circ, 0.013, 0.002, 0.938 * D) / Qfull; assert.ok(qm > 1.07 && qm < 1.085, qm);
near(C.normalDepth(circ, 0.013, 0.002, Qfull / 2), D / 2, 1e-7);
assert.throws(() => C.normalDepth(circ, 0.013, 0.002, Qfull * 2), /exceeds/);
assert.throws(() => C.normalDepth(rect, 0, 0.001, 1)); assert.throws(() => C.normalDepth(rect, 0.015, 0.001, -1));
const s = C.solve(rect, 0.015, 0.001, Qh); near(s.normal.y, 1, 1e-8); assert.strictEqual(s.normal.regime, 'subcritical');
console.log('all channel tests passed');
