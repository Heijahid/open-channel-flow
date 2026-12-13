/* Uniform flow by Manning's equation (SI): Q = (1/n) A R^(2/3) S^(1/2). Units: m, m3/s. */
(function (root) {
  const G = 9.80665;
  function geom(sec, y) { // returns A, P, T
    if (sec.type === 'trap') { const z = sec.z || 0, b = sec.b; return { A: (b + z * y) * y, P: b + 2 * y * Math.sqrt(1 + z * z), T: b + 2 * z * y }; }
    if (sec.type === 'circ') { const D = sec.D, th = 2 * Math.acos(Math.max(-1, Math.min(1, 1 - 2 * y / D))); return { A: D * D / 8 * (th - Math.sin(th)), P: D * th / 2, T: D * Math.sin(th / 2) }; }
    throw new Error('Unknown section');
  }
  function check(sec, n, S) {
    if (!(n > 0 && S > 0)) throw new Error('n and slope must be positive');
    if (sec.type === 'trap' && !(sec.b > 0) && !(sec.z > 0)) throw new Error('Width b must be positive');
    if (sec.type === 'trap' && sec.b < 0) throw new Error('Width b cannot be negative');
    if (sec.type === 'circ' && !(sec.D > 0)) throw new Error('Diameter must be positive');
  }
  function Q(sec, n, S, y) { const g = geom(sec, y); if (g.A <= 0) return 0; const R = g.A / g.P; return g.A * Math.pow(R, 2 / 3) * Math.sqrt(S) / n; }
  function flowAt(sec, n, S, y, qGiven) {
    check(sec, n, S); const g = geom(sec, y), q = qGiven !== undefined ? qGiven : Q(sec, n, S, y), V = q / g.A, Dh = g.A / g.T, Fr = V / Math.sqrt(G * Dh);
    return { y, Q: q, A: g.A, P: g.P, T: g.T, R: g.A / g.P, V, Fr, regime: Math.abs(Fr - 1) < 0.02 ? 'critical' : Fr < 1 ? 'subcritical' : 'supercritical' };
  }
  function normalDepth(sec, n, S, q) {
    check(sec, n, S); if (!(q > 0)) throw new Error('Discharge must be positive');
    let lo = 1e-9, hi;
    if (sec.type === 'circ') { hi = 0.938 * sec.D; if (Q(sec, n, S, hi) < q) throw new Error('Discharge exceeds the maximum capacity of this pipe at this slope (max at y ≈ 0.938D)'); }
    else { if (!(sec.b > 0)) throw new Error('Width b must be positive'); hi = 1; while (Q(sec, n, S, hi) < q) { hi *= 2; if (hi > 1e5) throw new Error('No solution'); } }
    for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (Q(sec, n, S, m) < q) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  function criticalDepth(sec, q) {
    if (!(q > 0)) throw new Error('Discharge must be positive');
    const f = y => { const g = geom(sec, y); return q * q * g.T / (G * g.A ** 3) - 1; };
    let lo = 1e-6, hi = sec.type === 'circ' ? 0.9999 * sec.D : 1;
    if (sec.type === 'trap') { while (f(hi) > 0) { hi *= 2; if (hi > 1e5) throw new Error('No solution'); } }
    else if (f(hi) > 0) throw new Error('Discharge too large: pipe cannot pass it as free-surface flow');
    for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  function solve(sec, n, S, q) {
    const yn = normalDepth(sec, n, S, q), yc = criticalDepth(sec, q);
    return { normal: flowAt(sec, n, S, yn), yc, critical: flowAt(sec, n, S, yc, q) };
  }
  const api = { G, geom, Q, flowAt, normalDepth, criticalDepth, solve }; if (typeof module !== 'undefined') module.exports = api; else root.CHAN = api;
})(typeof window !== 'undefined' ? window : globalThis);
