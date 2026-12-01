export const DEFAULT_MUSCLES = [
  {
    id: 'pecs',
    l: 'Pectoraux',
  },
  {
    id: 'dos',
    l: 'Dos',
  },
  {
    id: 'epaules',
    l: 'Épaules',
  },
  {
    id: 'biceps',
    l: 'Biceps',
  },
  {
    id: 'triceps',
    l: 'Triceps',
  },
  {
    id: 'avantbras',
    l: 'Avant-bras',
  },
  {
    id: 'quads',
    l: 'Quadriceps',
  },
  {
    id: 'ischios',
    l: 'Ischios',
  },
  {
    id: 'fessiers',
    l: 'Fessiers',
  },
  {
    id: 'mollets',
    l: 'Mollets',
  },
  {
    id: 'abdos',
    l: 'Abdominaux',
  },
  {
    id: 'trapezes',
    l: 'Trapèzes',
  },
  {
    id: 'autre',
    l: 'Autre',
  },
];

export const DEFAULT_EQUIPMENT = [
  {
    id: 'barre',
    l: 'Barre',
  },
  {
    id: 'halteres',
    l: 'Haltères',
  },
  {
    id: 'poulie',
    l: 'Poulie',
  },
  {
    id: 'machine',
    l: 'Machine',
  },
  {
    id: 'pdc',
    l: 'Poids du corps',
  },
  {
    id: 'autre',
    l: 'Autre',
  },
];

export const CARDIO_TYPES = [
  {
    id: 'tapis',
    l: 'Tapis',
  },
  {
    id: 'escalier',
    l: 'Escalier',
  },
];

const STARTER_STRENGTH = [
  ['Développé couché', 'pecs', 'barre'],
  ['Développé couché haltères', 'pecs', 'halteres'],
  ['Développé incliné', 'pecs', 'barre'],
  ['Développé incliné haltères', 'pecs', 'halteres'],
  ['Développé décliné', 'pecs', 'barre'],
  ['Écarté haltères', 'pecs', 'halteres'],
  ['Écarté poulie', 'pecs', 'poulie'],
  ['Pec deck', 'pecs', 'machine'],
  ['Développé machine', 'pecs', 'machine'],
  ['Pompes', 'pecs', 'pdc'],
  ['Dips pectoraux', 'pecs', 'pdc'],
  ['Tractions', 'dos', 'pdc'],
  ['Tractions assistées', 'dos', 'machine'],
  ['Rowing barre', 'dos', 'barre'],
  ['Rowing haltère', 'dos', 'halteres'],
  ['Rowing machine', 'dos', 'machine'],
  ['Tirage vertical', 'dos', 'poulie'],
  ['Tirage horizontal', 'dos', 'poulie'],
  ['Tirage nuque', 'dos', 'poulie'],
  ['Soulevé de terre', 'dos', 'barre'],
  ['Pull-over', 'dos', 'halteres'],
  ['Rowing T-bar', 'dos', 'machine'],
  ['Développé militaire', 'epaules', 'barre'],
  ['Développé épaules haltères', 'epaules', 'halteres'],
  ['Élévations latérales', 'epaules', 'halteres'],
  ['Élévations latérales poulie', 'epaules', 'poulie'],
  ['Élévations frontales', 'epaules', 'halteres'],
  ['Oiseau', 'epaules', 'halteres'],
  ['Face pull', 'epaules', 'poulie'],
  ['Développé Arnold', 'epaules', 'halteres'],
  ['Développé machine épaules', 'epaules', 'machine'],
  ['Curl barre', 'biceps', 'barre'],
  ['Curl haltères', 'biceps', 'halteres'],
  ['Curl marteau', 'biceps', 'halteres'],
  ['Curl poulie', 'biceps', 'poulie'],
  ['Curl pupitre', 'biceps', 'machine'],
  ['Curl incliné', 'biceps', 'halteres'],
  ['Curl concentration', 'biceps', 'halteres'],
  ['Extension poulie', 'triceps', 'poulie'],
  ['Extension corde', 'triceps', 'poulie'],
  ['Barre au front', 'triceps', 'barre'],
  ['Dips triceps', 'triceps', 'pdc'],
  ['Extension nuque haltère', 'triceps', 'halteres'],
  ['Kickback', 'triceps', 'halteres'],
  ['Développé serré', 'triceps', 'barre'],
  ['Curl poignets', 'avantbras', 'barre'],
  ['Wrist roller', 'avantbras', 'autre'],
  ['Squat', 'quads', 'barre'],
  ['Squat avant', 'quads', 'barre'],
  ['Presse à cuisses', 'quads', 'machine'],
  ['Leg extension', 'quads', 'machine'],
  ['Fentes', 'quads', 'halteres'],
  ['Hack squat', 'quads', 'machine'],
  ['Squat gobelet', 'quads', 'halteres'],
  ['Leg curl allongé', 'ischios', 'machine'],
  ['Leg curl assis', 'ischios', 'machine'],
  ['Soulevé de terre roumain', 'ischios', 'barre'],
  ['Good morning', 'ischios', 'barre'],
  ['Hip thrust', 'fessiers', 'barre'],
  ['Kickback poulie', 'fessiers', 'poulie'],
  ['Abduction machine', 'fessiers', 'machine'],
  ['Mollets debout', 'mollets', 'machine'],
  ['Mollets assis', 'mollets', 'machine'],
  ['Mollets à la presse', 'mollets', 'machine'],
  ['Crunch', 'abdos', 'pdc'],
  ['Relevé de jambes', 'abdos', 'pdc'],
  ['Crunch poulie', 'abdos', 'poulie'],
  ['Russian twist', 'abdos', 'pdc'],
  ['Roulette abdominale', 'abdos', 'autre'],
  ['Shrugs barre', 'trapezes', 'barre'],
  ['Shrugs haltères', 'trapezes', 'halteres'],
];

const STARTER_TIMED = [
  ['Gainage', 'abdos'],
  ['Gainage latéral', 'abdos'],
  ['Planche', 'abdos'],
  ['Suspension barre', 'avantbras'],
];

const STARTER_CARDIO = [
  ['Tapis de course', 'tapis'],
  ['Escalier', 'escalier'],
];

export const buildStarterExercises = () => {
  let e = [];
  STARTER_STRENGTH.forEach(([t, a, r]) =>
    e.push({
      id: uid(),
      name: t,
      kind: 'strength',
      muscle: a,
      equip: r,
      cardioType: null,
      starter: true,
    }),
  );
  STARTER_TIMED.forEach(([t, a]) =>
    e.push({
      id: uid(),
      name: t,
      kind: 'timed',
      muscle: a,
      equip: null,
      cardioType: null,
      starter: true,
    }),
  );
  STARTER_CARDIO.forEach(([t, a]) =>
    e.push({
      id: uid(),
      name: t,
      kind: 'cardio',
      muscle: null,
      equip: null,
      cardioType: a,
      starter: true,
    }),
  );
  return e;
};

const STARTER_NAMES = new Set(
  [
    ...STARTER_STRENGTH.map((e) => e[0]),
    ...STARTER_TIMED.map((e) => e[0]),
    ...STARTER_CARDIO.map((e) => e[0]),
  ].map((e) => e.trim().toLowerCase()),
);

let equipRegistry = [];

export function setEquipRegistry(value) {
  equipRegistry = value;
  return value;
}

export let muscleRegistry = [];

export function setMuscleRegistry(value) {
  muscleRegistry = value;
  return value;
}

const normCache = new Map();

function normalizeText(s) {
  s = String(s == null ? '' : s);
  var r = normCache.get(s);
  if (r === undefined) {
    r = s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[\u200B-\u200D\u2060\uFEFF]/g, '')
      .replace(/[\u2018\u2019\u02BC\u00B4`]/g, "'")
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase()
      .replace(/\u0153/g, 'oe')
      .replace(/\u00e6/g, 'ae');
    if (normCache.size > 4000) {
      normCache.clear();
    }
    normCache.set(s, r);
  }
  return r;
}

export function lowerTrim(s) {
  return String(s == null ? '' : s)
    .trim()
    .toLowerCase();
}

export function cleanName(s) {
  return String(s == null ? '' : s)
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function equipLabelFromId(id) {
  if (!id || String(id).indexOf('eq_') !== 0) {
    return null;
  }
  var f = equipRegistry.find(function (x) {
    return x.id === id;
  });
  if (f) {
    return f.l;
  } else {
    return null;
  }
}

export function equipDisplay(P) {
  if (!P) {
    return null;
  }
  if (P.equipL) {
    return P.equipL;
  }
  var e = P.equip;
  if (!e || e === 'autre') {
    return null;
  }
  var f =
    DEFAULT_EQUIPMENT.find(function (x) {
      return x.id === e;
    }) ||
    equipRegistry.find(function (x) {
      return x.id === e;
    });
  if (f) {
    return f.l;
  } else {
    return null;
  }
}

let starterKeys = null;

export function isStarterExercise(u) {
  if (!u) {
    return false;
  }
  if (!starterKeys) {
    starterKeys = new Set();
    STARTER_STRENGTH.forEach(function (e) {
      starterKeys.add(normalizeText(e[0]) + '|' + e[2]);
    });
    STARTER_TIMED.forEach(function (e) {
      starterKeys.add(normalizeText(e[0]) + '|~');
    });
    STARTER_CARDIO.forEach(function (e) {
      starterKeys.add(normalizeText(e[0]) + '|~');
    });
  }
  var k = (u.kind || 'strength') === 'strength' ? u.equip || 'autre' : '~';
  return starterKeys.has(normalizeText(u.name) + '|' + k);
}

export function muscleLabelFromId(id) {
  if (!id || String(id).indexOf('m_') !== 0) {
    return null;
  }
  var f = muscleRegistry.find(function (x) {
    return x.id === id;
  });
  if (f) {
    return f.l;
  } else {
    return null;
  }
}

function resolveLibId(id, lab, pre, base, cust, out, cache) {
  if (!id) {
    return id || null;
  }
  if (
    base.some(function (x) {
      return x.id === id;
    })
  ) {
    return id;
  }
  if (cache[id]) {
    return cache[id];
  }
  if (
    cust.some(function (x) {
      return x.id === id;
    })
  ) {
    cache[id] = id;
    return id;
  }
  if (lab) {
    var L = normalizeText(lab);
    var h =
      base.find(function (x) {
        return normalizeText(x.l) === L;
      }) ||
      cust.find(function (x) {
        return normalizeText(x.l) === L;
      }) ||
      out.find(function (x) {
        return normalizeText(x.l) === L;
      });
    if (h) {
      cache[id] = h.id;
      return h.id;
    }
    var nid = pre + uid();
    out.push({
      id: nid,
      l: String(lab).trim(),
    });
    cache[id] = nid;
    return nid;
  }
  cache[id] = 'autre';
  return 'autre';
}

export function remapExercise(m, eqs, mus, outEq, outMu, cE, cM) {
  var r = Object.assign({}, m);
  r.equip = resolveLibId(m.equip, m.equipL, 'eq_', DEFAULT_EQUIPMENT, eqs || [], outEq, cE);
  r.muscle = resolveLibId(m.muscle, m.muscleL, 'm_', DEFAULT_MUSCLES, mus || [], outMu, cM);
  delete r.equipL;
  delete r.muscleL;
  return r;
}

export const equipLabel = (e) => {
  let t = equipRegistry.find((a) => a.id === e) || DEFAULT_EQUIPMENT.find((a) => a.id === e);
  if (t) {
    return t.l;
  } else {
    return DEFAULT_EQUIPMENT[DEFAULT_EQUIPMENT.length - 1].l;
  }
};

export const cardioTypeLabel = (e) => (CARDIO_TYPES.find((t) => t.id === e) || CARDIO_TYPES[0]).l;

export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const norm = (e) => normalizeText(e);

export const uniqueSessionName = (o, u) => {
  let c = String(u || '').trim() || 'Séance';
  let p = c;
  let m = 2;
  while ((o || []).some((x) => norm(x.name) === norm(p))) {
    p = c + ' ' + m++;
  }
  return p;
};
