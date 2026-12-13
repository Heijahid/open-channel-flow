(function () {
  const $ = id => document.getElementById(id), v = id => parseFloat($(id).value), f = (x, d = 3) => x.toFixed(d);
  const sec = () => $('shape').value === 'circ' ? { type: 'circ', D: v('D') } : { type: 'trap', b: v('b'), z: v('z') || 0 };
  const guard = fn => { $('err').textContent = ''; try { fn(); } catch (e) { $('err').textContent = e.message; } };
  const table = (t, o) => `<h3>${t}</h3><table><tbody><tr><td>Depth y (m)</td><td><b>${f(o.y, 4)}</b></td></tr><tr><td>Area A (m²)</td><td>${f(o.A)}</td></tr><tr><td>Wetted perimeter P (m)</td><td>${f(o.P)}</td></tr><tr><td>Hydraulic radius R (m)</td><td>${f(o.R)}</td></tr><tr><td>Top width T (m)</td><td>${f(o.T)}</td></tr><tr><td>Velocity V (m/s)</td><td>${f(o.V)}</td></tr><tr><td>Froude number</td><td>${f(o.Fr)} (${o.regime})</td></tr><tr><td>Discharge Q (m³/s)</td><td>${f(o.Q)}</td></tr></tbody></table>`;
  const show = () => { const c = $('shape').value === 'circ'; document.querySelectorAll('.g-trap').forEach(e => { e.hidden = c; }); document.querySelectorAll('.g-circ').forEach(e => { e.hidden = !c; }); };
  $('shape').onchange = show; show();
  $('bQ').onclick = () => guard(() => { const r = CHAN.solve(sec(), v('n'), v('S'), v('Q')); $('res').innerHTML = table('Normal depth (uniform flow)', r.normal) + table('Critical depth', r.critical) + `<p>${r.normal.y > r.yc ? 'Normal depth > critical depth: subcritical (mild slope) for this Q.' : 'Normal depth < critical depth: supercritical (steep slope) for this Q.'}</p>`; });
  $('bY').onclick = () => guard(() => { const s = sec(); if (s.type === 'circ' && v('y') > s.D) throw new Error('Depth cannot exceed the diameter'); const o = CHAN.flowAt(s, v('n'), v('S'), v('y')); $('res').innerHTML = table('Uniform flow at this depth', o); });
})();
