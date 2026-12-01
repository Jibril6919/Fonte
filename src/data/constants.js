import { locale } from '../i18n/index';

export const BODY_MEASURES = [
  {
    id: 'neck',
    l: 'Cou',
  },
  {
    id: 'shoulders',
    l: 'Épaules',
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
    l: 'Sédentaire',
    m: 1.2,
  },
  {
    l: 'Léger',
    m: 1.375,
  },
  {
    l: 'Modéré',
    m: 1.55,
  },
  {
    l: 'Élevé',
    m: 1.725,
  },
  {
    l: 'Athlète',
    m: 1.9,
  },
];

export const MACRO_SPLITS = [
  {
    id: 'moderate',
    l: 'Modéré',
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
    sub: 'P 2 g/kg · L 22 %',
    special: true,
  },
  {
    id: 'custom',
    l: 'Perso',
    sub: 'à ta façon',
    special: true,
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
    l: 'Protéines',
    kcal: '4 kcal / g',
    role: "Elles construisent et réparent le muscle après l'entraînement. Elles augmentent aussi la satiété et protègent ta masse musculaire pendant une sèche.",
    foods:
      'Poulet, œufs, poisson (thon, saumon), viande rouge maigre, fromage blanc, skyr, tofu, lentilles, whey.',
  },
  {
    id: 'carb',
    l: 'Glucides',
    kcal: '4 kcal / g',
    role: 'Le carburant principal de tes séances : ils remplissent les réserves de glycogène des muscles, soutiennent la performance et accélèrent la récupération.',
    foods:
      "Riz, pâtes, flocons d'avoine, pain complet, pommes de terre, patate douce, fruits, légumineuses.",
  },
  {
    id: 'fat',
    l: 'Lipides',
    kcal: '9 kcal / g',
    role: "Indispensables à la production d'hormones (dont la testostérone), à l'absorption des vitamines A, D, E et K, et au bon fonctionnement des cellules.",
    foods: "Huile d'olive, avocat, amandes, noix, beurre de cacahuète, poissons gras, jaune d'œuf.",
  },
];

export const MONTH_REVIEW_FIELDS = [
  {
    id: 'progress',
    l: 'Progrès du mois',
    ph: 'Charges, physique, énergie…',
  },
  {
    id: 'blockers',
    l: 'Ce qui a bloqué',
    ph: 'Blessures, motivation, emploi du temps…',
  },
  {
    id: 'nutrition',
    l: 'Nutrition & sommeil',
    ph: 'Assiduité à la diète, qualité du sommeil…',
  },
  {
    id: 'next',
    l: 'Objectifs du mois suivant',
    ph: 'Ce sur quoi tu veux avancer…',
  },
];

export const WEEK_REVIEW_FIELDS = [
  {
    id: 'improved',
    l: 'Améliorations faites',
  },
  {
    id: 'toImprove',
    l: 'Points à améliorer',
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
    new Date(2000, t, 1).toLocaleDateString(locale(), {
      month: 'long',
    }),
);
