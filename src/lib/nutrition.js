export function gapFloor(o) {
  if ((o || {}).gender === 'f') {
    return 1200;
  } else {
    return 1500;
  }
}

export function gapMax(o, sc, N) {
  let cap = 1000;
  if (sc === 'cut' && N > 0) {
    cap = Math.min(cap, Math.max(0, Math.round(N - gapFloor(o))));
  }
  return cap;
}

export function gapRaw(o, sc) {
  o = o || {};
  let r = o[sc + 'Gap'];
  if (r == null) {
    if (o.scenario === sc) {
      return 500;
    } else {
      return 350;
    }
  }
  let n = Math.abs(parseFloat(String(r).replace(',', '.')));
  if (n > 0) {
    return Math.round(n);
  } else {
    return 0;
  }
}

export function gapAmount(o, sc, N) {
  return Math.min(gapRaw(o, sc), gapMax(o, sc, N));
}

export function gapOf(o, N) {
  o = o || {};
  let sc = o.scenario || 'maintain';
  if (sc === 'cut') {
    return -gapAmount(o, 'cut', N);
  } else if (sc === 'bulk') {
    return gapAmount(o, 'bulk', N);
  } else {
    return 0;
  }
}

export function scenarioSettings(o, id) {
  o = o || {};
  let x = {
    scenario: id,
  };
  if ((id === 'cut' || id === 'bulk') && o.scenario !== id && o[id + 'Gap'] == null) {
    x[id + 'Gap'] = 350;
    x[id + 'GapCustom'] = false;
  }
  return x;
}
