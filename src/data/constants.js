import { locale } from '../i18n/index';

export const BODY_MEASURES = [
  {
    id: 'neck',
    l: 'Cou',
  },
  {
    id: 'shoulders',
    l: '\xC9paules',
  },
  {
    id: 'chest',
    l: 'Poitrine',
  },
  {
    id: 'arm',
    l: 'Bras',
  },
  {
    id: 'forearm',
    l: 'Avant-bras',
  },
  {
    id: 'waist',
    l: 'Taille',
  },
  {
    id: 'hips',
    l: 'Hanches',
  },
  {
    id: 'thigh',
    l: 'Cuisse',
  },
  {
    id: 'calf',
    l: 'Mollet',
  },
];

export const ACTIVITY_LEVELS = [
  {
    l: 'S\xE9dentaire',
    m: 1.2,
  },
  {
    l: 'L\xE9ger',
    m: 1.375,
  },
  {
    l: 'Mod\xE9r\xE9',
    m: 1.55,
  },
  {
    l: '\xC9lev\xE9',
    m: 1.725,
  },
  {
    l: 'Athl\xE8te',
    m: 1.9,
  },
];

export const MACRO_SPLITS = [
  {
    id: 'moderate',
    l: 'Mod\xE9r\xE9',
    p: 30,
    f: 35,
    c: 35,
  },
  {
    id: 'low',
    l: 'Low carb',
    p: 40,
    f: 40,
    c: 20,
  },
  {
    id: 'high',
    l: 'High carb',
    p: 30,
    f: 20,
    c: 50,
  },
  {
    id: 'prot2',
    l: 'FONTE',
    sub: 'P 2 g/kg \xB7 L 22 %',
    special: !0,
  },
  {
    id: 'custom',
    l: 'Perso',
    sub: '\xE0 ta fa\xE7on',
    special: !0,
  },
];

export const WEEKDAYS = [
  {
    i: 0,
    l: 'Lundi',
    s: 'Lun',
  },
  {
    i: 1,
    l: 'Mardi',
    s: 'Mar',
  },
  {
    i: 2,
    l: 'Mercredi',
    s: 'Mer',
  },
  {
    i: 3,
    l: 'Jeudi',
    s: 'Jeu',
  },
  {
    i: 4,
    l: 'Vendredi',
    s: 'Ven',
  },
  {
    i: 5,
    l: 'Samedi',
    s: 'Sam',
  },
  {
    i: 6,
    l: 'Dimanche',
    s: 'Dim',
  },
];

export const reviewCadenceLabel = (e) =>
  e === 'month'
    ? 'Bilans mensuels'
    : e === 'both'
      ? 'Bilans hebdo + point mensuel'
      : 'Bilans hebdomadaires';

export const KCAL_PER_GRAM = {
  prot: 4,
  carb: 4,
  fat: 9,
};

export const MACRO_LIMITS = {
  protMin: 1.6,
  protMax: 2.5,
  fatMinPct: 20,
  fatMaxPct: 30,
};

export const MACRO_INFO = [
  {
    id: 'prot',
    l: 'Prot\xE9ines',
    kcal: '4 kcal / g',
    role: "Elles construisent et r\xE9parent le muscle apr\xE8s l'entra\xEEnement. Elles augmentent aussi la sati\xE9t\xE9 et prot\xE8gent ta masse musculaire pendant une s\xE8che.",
    foods:
      'Poulet, \u0153ufs, poisson (thon, saumon), viande rouge maigre, fromage blanc, skyr, tofu, lentilles, whey.',
  },
  {
    id: 'carb',
    l: 'Glucides',
    kcal: '4 kcal / g',
    role: 'Le carburant principal de tes s\xE9ances : ils remplissent les r\xE9serves de glycog\xE8ne des muscles, soutiennent la performance et acc\xE9l\xE8rent la r\xE9cup\xE9ration.',
    foods:
      "Riz, p\xE2tes, flocons d'avoine, pain complet, pommes de terre, patate douce, fruits, l\xE9gumineuses.",
  },
  {
    id: 'fat',
    l: 'Lipides',
    kcal: '9 kcal / g',
    role: "Indispensables \xE0 la production d'hormones (dont la testost\xE9rone), \xE0 l'absorption des vitamines A, D, E et K, et au bon fonctionnement des cellules.",
    foods:
      "Huile d'olive, avocat, amandes, noix, beurre de cacahu\xE8te, poissons gras, jaune d'\u0153uf.",
  },
];

export const MONTH_REVIEW_FIELDS = [
  {
    id: 'progress',
    l: 'Progr\xE8s du mois',
    ph: 'Charges, physique, \xE9nergie\u2026',
  },
  {
    id: 'blockers',
    l: 'Ce qui a bloqu\xE9',
    ph: 'Blessures, motivation, emploi du temps\u2026',
  },
  {
    id: 'nutrition',
    l: 'Nutrition & sommeil',
    ph: 'Assiduit\xE9 \xE0 la di\xE8te, qualit\xE9 du sommeil\u2026',
  },
  {
    id: 'next',
    l: 'Objectifs du mois suivant',
    ph: 'Ce sur quoi tu veux avancer\u2026',
  },
];

export const WEEK_REVIEW_FIELDS = [
  {
    id: 'improved',
    l: 'Am\xE9liorations faites',
  },
  {
    id: 'toImprove',
    l: 'Points \xE0 am\xE9liorer',
  },
  {
    id: 'mistakes',
    l: 'Erreurs commises',
  },
  {
    id: 'notes',
    l: 'Notes libres',
  },
];

export const MONTH_NAMES = Array.from(
  {
    length: 12,
  },
  (e, t) =>
    new Date(2e3, t, 1).toLocaleDateString(locale(), {
      month: 'long',
    }),
);
