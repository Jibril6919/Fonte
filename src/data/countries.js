import { currentLang, locale } from '../i18n/index';

export const COUNTRIES = [
  ['FR', 'France', 'fr', 'kg'],
  ['BE', 'Belgique', 'fr', 'kg'],
  ['CH', 'Suisse', 'fr', 'kg'],
  ['LU', 'Luxembourg', 'fr', 'kg'],
  ['MC', 'Monaco', 'fr', 'kg'],
  ['CA', 'Canada', 'fr', 'kg'],
  ['MA', 'Maroc', 'fr', 'kg'],
  ['DZ', 'Alg\u00E9rie', 'fr', 'kg'],
  ['TN', 'Tunisie', 'fr', 'kg'],
  ['SN', 'S\u00E9n\u00E9gal', 'fr', 'kg'],
  ['CI', "C\u00F4te d'Ivoire", 'fr', 'kg'],
  ['CM', 'Cameroun', 'fr', 'kg'],
  ['ML', 'Mali', 'fr', 'kg'],
  ['BF', 'Burkina Faso', 'fr', 'kg'],
  ['GN', 'Guin\u00E9e', 'fr', 'kg'],
  ['BJ', 'B\u00E9nin', 'fr', 'kg'],
  ['TG', 'Togo', 'fr', 'kg'],
  ['NE', 'Niger', 'fr', 'kg'],
  ['CD', 'RD Congo', 'fr', 'kg'],
  ['CG', 'Congo', 'fr', 'kg'],
  ['GA', 'Gabon', 'fr', 'kg'],
  ['MG', 'Madagascar', 'fr', 'kg'],
  ['HT', 'Ha\u00EFti', 'fr', 'kg'],
  ['MU', 'Maurice', 'fr', 'kg'],
  ['US', '\u00C9tats-Unis', 'en', 'lb'],
  ['GB', 'Royaume-Uni', 'en', 'kg'],
  ['IE', 'Irlande', 'en', 'kg'],
  ['AU', 'Australie', 'en', 'kg'],
  ['NZ', 'Nouvelle-Z\u00E9lande', 'en', 'kg'],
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
  ['JM', 'Jama\u00EFque', 'en', 'kg'],
  ['TT', 'Trinit\u00E9-et-Tobago', 'en', 'kg'],
  ['MT', 'Malte', 'en', 'kg'],
  ['LR', 'Liberia', 'en', 'lb'],
  ['ES', 'Espagne', 'es', 'kg'],
  ['MX', 'Mexique', 'es', 'kg'],
  ['AR', 'Argentine', 'es', 'kg'],
  ['CO', 'Colombie', 'es', 'kg'],
  ['CL', 'Chili', 'es', 'kg'],
  ['PE', 'P\u00E9rou', 'es', 'kg'],
  ['VE', 'Venezuela', 'es', 'kg'],
  ['EC', '\u00C9quateur', 'es', 'kg'],
  ['BO', 'Bolivie', 'es', 'kg'],
  ['UY', 'Uruguay', 'es', 'kg'],
  ['PY', 'Paraguay', 'es', 'kg'],
  ['CR', 'Costa Rica', 'es', 'kg'],
  ['PA', 'Panama', 'es', 'kg'],
  ['GT', 'Guatemala', 'es', 'kg'],
  ['CU', 'Cuba', 'es', 'kg'],
  ['DO', 'R\u00E9publique dominicaine', 'es', 'kg'],
  ['PR', 'Porto Rico', 'es', 'lb'],
  ['PT', 'Portugal', 'pt', 'kg'],
  ['BR', 'Br\u00E9sil', 'pt', 'kg'],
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
  ['SE', 'Su\u00E8de', 'sv', 'kg'],
  ['NO', 'Norv\u00E8ge', 'nb', 'kg'],
  ['DK', 'Danemark', 'da', 'kg'],
  ['FI', 'Finlande', 'fi', 'kg'],
  ['IS', 'Islande', 'is', 'kg'],
  ['GR', 'Gr\u00E8ce', 'el', 'kg'],
  ['CY', 'Chypre', 'el', 'kg'],
  ['CZ', 'Tch\u00E9quie', 'cs', 'kg'],
  ['SK', 'Slovaquie', 'sk', 'kg'],
  ['HU', 'Hongrie', 'hu', 'kg'],
  ['BG', 'Bulgarie', 'bg', 'kg'],
  ['HR', 'Croatie', 'hr', 'kg'],
  ['SI', 'Slov\u00E9nie', 'sl', 'kg'],
  ['RS', 'Serbie', 'sr', 'kg'],
  ['BA', 'Bosnie-Herz\u00E9govine', 'bs', 'kg'],
  ['AL', 'Albanie', 'sq', 'kg'],
  ['MK', 'Mac\u00E9doine du Nord', 'mk', 'kg'],
  ['UA', 'Ukraine', 'uk', 'kg'],
  ['LT', 'Lituanie', 'lt', 'kg'],
  ['LV', 'Lettonie', 'lv', 'kg'],
  ['EE', 'Estonie', 'et', 'kg'],
  ['RU', 'Russie', 'ru', 'kg'],
  ['KZ', 'Kazakhstan', 'ru', 'kg'],
  ['TR', 'Turquie', 'tr', 'kg'],
  ['SA', 'Arabie saoudite', 'ar', 'kg'],
  ['AE', '\u00C9mirats arabes unis', 'ar', 'kg'],
  ['EG', '\u00C9gypte', 'ar', 'kg'],
  ['QA', 'Qatar', 'ar', 'kg'],
  ['KW', 'Kowe\u00EFt', 'ar', 'kg'],
  ['BH', 'Bahre\u00EFn', 'ar', 'kg'],
  ['OM', 'Oman', 'ar', 'kg'],
  ['JO', 'Jordanie', 'ar', 'kg'],
  ['LB', 'Liban', 'ar', 'kg'],
  ['IQ', 'Irak', 'ar', 'kg'],
  ['IL', 'Isra\u00EBl', 'he', 'kg'],
  ['CN', 'Chine', 'zh', 'kg'],
  ['HK', 'Hong Kong', 'zh', 'kg'],
  ['TW', 'Ta\u00EFwan', 'zh', 'kg'],
  ['JP', 'Japon', 'ja', 'kg'],
  ['KR', 'Cor\u00E9e du Sud', 'ko', 'kg'],
  ['ID', 'Indon\u00E9sie', 'id', 'kg'],
  ['MY', 'Malaisie', 'ms', 'kg'],
  ['TH', 'Tha\u00EFlande', 'th', 'kg'],
  ['VN', 'Vi\u00EAt Nam', 'vi', 'kg'],
  ['BD', 'Bangladesh', 'bn', 'kg'],
  ['NP', 'N\u00E9pal', 'ne', 'kg'],
  ['MM', 'Myanmar', 'my', 'lb'],
  ['ET', '\u00C9thiopie', 'am', 'kg'],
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
    if (n && n !== c) return n;
  } catch {}
  let x = COUNTRIES.find((q) => q[0] === c);
  return x ? x[1] : c;
};

export const languageName = (l, inL) => {
  try {
    let n = new Intl.DisplayNames([inL || l], {
      type: 'language',
    }).of(l);
    if (n && n !== l) return n.charAt(0).toUpperCase() + n.slice(1);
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
      ).split(/[-_]/),
      c = (l[1] || '').toUpperCase();
    if (COUNTRIES.some((x) => x[0] === c)) return c;
    let m = COUNTRIES.find((x) => x[2] === (l[0] || '').toLowerCase());
    return m ? m[0] : 'US';
  } catch {
    return 'FR';
  }
};
