export function gapFloor(o) {
  return (o || {}).gender === 'f' ? 1200 : 1500;
}

export function gapMax(o, sc, N) {
  let cap = 1e3;
  return (
    sc === 'cut' && N > 0 && (cap = Math.min(cap, Math.max(0, Math.round(N - gapFloor(o))))),
    cap
  );
}

export function gapRaw(o, sc) {
  o = o || {};
  let r = o[sc + 'Gap'];
  if (r == null) return o.scenario === sc ? 500 : 350;
  let n = Math.abs(parseFloat(String(r).replace(',', '.')));
  return n > 0 ? Math.round(n) : 0;
}

export function gapAmount(o, sc, N) {
  return Math.min(gapRaw(o, sc), gapMax(o, sc, N));
}

export function gapOf(o, N) {
  o = o || {};
  let sc = o.scenario || 'maintain';
  return sc === 'cut' ? -gapAmount(o, 'cut', N) : sc === 'bulk' ? gapAmount(o, 'bulk', N) : 0;
}

export function scenarioSettings(o, id) {
  o = o || {};
  let x = {
    scenario: id,
  };
  (id === 'cut' || id === 'bulk') &&
    o.scenario !== id &&
    o[id + 'Gap'] == null &&
    ((x[id + 'Gap'] = 350), (x[id + 'GapCustom'] = !1));
  return x;
}
