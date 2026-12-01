import { currentLang, locale } from '../i18n/index';

export const COUNTRIES = [
  ['FR', 'France', 'fr', 'kg'],
  ['BE', 'Belgique', 'fr', 'kg'],
  ['CH', 'Suisse', 'fr', 'kg'],
  ['LU', 'Luxembourg', 'fr', 'kg'],
  ['MC', 'Monaco', 'fr', 'kg'],
  ['CA', 'Canada', 'fr', 'kg'],
  ['MA', 'Maroc', 'fr', 'kg'],
  ['DZ', 'Algérie', 'fr', 'kg'],
  ['TN', 'Tunisie', 'fr', 'kg'],
  ['SN', 'Sénégal', 'fr', 'kg'],
  ['CI', "Côte d'Ivoire", 'fr', 'kg'],
  ['CM', 'Cameroun', 'fr', 'kg'],
  ['ML', 'Mali', 'fr', 'kg'],
  ['BF', 'Burkina Faso', 'fr', 'kg'],
  ['GN', 'Guinée', 'fr', 'kg'],
  ['BJ', 'Bénin', 'fr', 'kg'],
  ['TG', 'Togo', 'fr', 'kg'],
  ['NE', 'Niger', 'fr', 'kg'],
  ['CD', 'RD Congo', 'fr', 'kg'],
  ['CG', 'Congo', 'fr', 'kg'],
  ['GA', 'Gabon', 'fr', 'kg'],
  ['MG', 'Madagascar', 'fr', 'kg'],
  ['HT', 'Haïti', 'fr', 'kg'],
  ['MU', 'Maurice', 'fr', 'kg'],
  ['US', 'États-Unis', 'en', 'lb'],
  ['GB', 'Royaume-Uni', 'en', 'kg'],
  ['IE', 'Irlande', 'en', 'kg'],
  ['AU', 'Australie', 'en', 'kg'],
  ['NZ', 'Nouvelle-Zélande', 'en', 'kg'],
  ['ZA', 'Afrique du Sud', 'en', 'kg'],
  ['NG', 'Nigeria', 'en', 'kg'],
  ['GH', 'Ghana', 'en', 'kg'],
  ['KE', 'Kenya', 'en', 'kg'],
  ['UG', 'Ouganda', 'en', 'kg'],
  ['IN', 'Inde', 'en', 'kg'],
  ['PK', 'Pakistan', 'en', 'kg'],
  ['LK', 'Sri Lanka', 'en', 'kg'],
  ['SG', 'Singapour', 'en', 'kg'],
  ['PH', 'Philippines', 'en', 'kg'],
  ['JM', 'Jamaïque', 'en', 'kg'],
  ['TT', 'Trinité-et-Tobago', 'en', 'kg'],
  ['MT', 'Malte', 'en', 'kg'],
  ['LR', 'Liberia', 'en', 'lb'],
  ['ES', 'Espagne', 'es', 'kg'],
  ['MX', 'Mexique', 'es', 'kg'],
  ['AR', 'Argentine', 'es', 'kg'],
  ['CO', 'Colombie', 'es', 'kg'],
  ['CL', 'Chili', 'es', 'kg'],
  ['PE', 'Pérou', 'es', 'kg'],
  ['VE', 'Venezuela', 'es', 'kg'],
  ['EC', 'Équateur', 'es', 'kg'],
  ['BO', 'Bolivie', 'es', 'kg'],
  ['UY', 'Uruguay', 'es', 'kg'],
  ['PY', 'Paraguay', 'es', 'kg'],
  ['CR', 'Costa Rica', 'es', 'kg'],
  ['PA', 'Panama', 'es', 'kg'],
  ['GT', 'Guatemala', 'es', 'kg'],
  ['CU', 'Cuba', 'es', 'kg'],
  ['DO', 'République dominicaine', 'es', 'kg'],
  ['PR', 'Porto Rico', 'es', 'lb'],
  ['PT', 'Portugal', 'pt', 'kg'],
  ['BR', 'Brésil', 'pt', 'kg'],
  ['AO', 'Angola', 'pt', 'kg'],
  ['MZ', 'Mozambique', 'pt', 'kg'],
  ['CV', 'Cap-Vert', 'pt', 'kg'],
  ['DE', 'Allemagne', 'de', 'kg'],
  ['AT', 'Autriche', 'de', 'kg'],
  ['IT', 'Italie', 'it', 'kg'],
  ['NL', 'Pays-Bas', 'nl', 'kg'],
  ['PL', 'Pologne', 'pl', 'kg'],
  ['RO', 'Roumanie', 'ro', 'kg'],
  ['MD', 'Moldavie', 'ro', 'kg'],
  ['SE', 'Suède', 'sv', 'kg'],
  ['NO', 'Norvège', 'nb', 'kg'],
  ['DK', 'Danemark', 'da', 'kg'],
  ['FI', 'Finlande', 'fi', 'kg'],
  ['IS', 'Islande', 'is', 'kg'],
  ['GR', 'Grèce', 'el', 'kg'],
  ['CY', 'Chypre', 'el', 'kg'],
  ['CZ', 'Tchéquie', 'cs', 'kg'],
  ['SK', 'Slovaquie', 'sk', 'kg'],
  ['HU', 'Hongrie', 'hu', 'kg'],
  ['BG', 'Bulgarie', 'bg', 'kg'],
  ['HR', 'Croatie', 'hr', 'kg'],
  ['SI', 'Slovénie', 'sl', 'kg'],
  ['RS', 'Serbie', 'sr', 'kg'],
  ['BA', 'Bosnie-Herzégovine', 'bs', 'kg'],
  ['AL', 'Albanie', 'sq', 'kg'],
  ['MK', 'Macédoine du Nord', 'mk', 'kg'],
  ['UA', 'Ukraine', 'uk', 'kg'],
  ['LT', 'Lituanie', 'lt', 'kg'],
  ['LV', 'Lettonie', 'lv', 'kg'],
  ['EE', 'Estonie', 'et', 'kg'],
  ['RU', 'Russie', 'ru', 'kg'],
  ['KZ', 'Kazakhstan', 'ru', 'kg'],
  ['TR', 'Turquie', 'tr', 'kg'],
  ['SA', 'Arabie saoudite', 'ar', 'kg'],
  ['AE', 'Émirats arabes unis', 'ar', 'kg'],
  ['EG', 'Égypte', 'ar', 'kg'],
  ['QA', 'Qatar', 'ar', 'kg'],
  ['KW', 'Koweït', 'ar', 'kg'],
  ['BH', 'Bahreïn', 'ar', 'kg'],
  ['OM', 'Oman', 'ar', 'kg'],
  ['JO', 'Jordanie', 'ar', 'kg'],
  ['LB', 'Liban', 'ar', 'kg'],
  ['IQ', 'Irak', 'ar', 'kg'],
  ['IL', 'Israël', 'he', 'kg'],
  ['CN', 'Chine', 'zh', 'kg'],
  ['HK', 'Hong Kong', 'zh', 'kg'],
  ['TW', 'Taïwan', 'zh', 'kg'],
  ['JP', 'Japon', 'ja', 'kg'],
  ['KR', 'Corée du Sud', 'ko', 'kg'],
  ['ID', 'Indonésie', 'id', 'kg'],
  ['MY', 'Malaisie', 'ms', 'kg'],
  ['TH', 'Thaïlande', 'th', 'kg'],
  ['VN', 'Viêt Nam', 'vi', 'kg'],
  ['BD', 'Bangladesh', 'bn', 'kg'],
  ['NP', 'Népal', 'ne', 'kg'],
  ['MM', 'Myanmar', 'my', 'lb'],
  ['ET', 'Éthiopie', 'am', 'kg'],
  ['TZ', 'Tanzanie', 'sw', 'kg'],
  ['RW', 'Rwanda', 'rw', 'kg'],
];

export const countryFlag = (c) => {
  try {
    return String.fromCodePoint(...[...c].map((q) => 127397 + q.charCodeAt(0)));
  } catch {
    return '';
  }
};

export const countryName = (c) => {
  try {
    let n = new Intl.DisplayNames([locale()], {
      type: 'region',
    }).of(c);
    if (n && n !== c) {
      return n;
    }
  } catch {}
  let x = COUNTRIES.find((q) => q[0] === c);
  if (x) {
    return x[1];
  } else {
    return c;
  }
};

export const languageName = (l, inL) => {
  try {
    let n = new Intl.DisplayNames([inL || l], {
      type: 'language',
    }).of(l);
    if (n && n !== l) {
      return n.charAt(0).toUpperCase() + n.slice(1);
    }
  } catch {}
  return l;
};

export const sortedCountries = () =>
  COUNTRIES.slice().sort((a, b) => countryName(a[0]).localeCompare(countryName(b[0]), currentLang));

export const phoneLanguage = () => {
  try {
    return String((navigator.languages && navigator.languages[0]) || navigator.language || 'fr')
      .split(/[-_]/)[0]
      .toLowerCase();
  } catch {
    return 'fr';
  }
};

export const guessCountry = () => {
  try {
    let l = String(
      (navigator.languages && navigator.languages[0]) || navigator.language || locale(),
    ).split(/[-_]/);
    let c = (l[1] || '').toUpperCase();
    if (COUNTRIES.some((x) => x[0] === c)) {
      return c;
    }
    let m = COUNTRIES.find((x) => x[2] === (l[0] || '').toLowerCase());
    if (m) {
      return m[0];
    } else {
      return 'US';
    }
  } catch {
    return 'FR';
  }
};
