import { uid } from '../data/catalog';
import { startOfDay } from './dates';
import { formatMinSec } from './format';

export const isSamePasswordError = (e) => {
  let t = (e?.message || '').toLowerCase();
  return t.includes('should be different') ||
    t.includes('different from the old') ||
    t.includes('same as the')
    ? "C'est d\xE9j\xE0 ton mot de passe actuel. Choisis-en un nouveau."
    : t.includes('invalid login')
      ? 'Email ou mot de passe incorrect.'
      : t.includes('already registered') || t.includes('already been registered')
        ? 'Un compte existe d\xE9j\xE0 avec cet email. Connecte-toi.'
        : t.includes('email not confirmed')
          ? 'Email pas encore confirm\xE9. Clique le lien re\xE7u par mail (ou \xAB Mot de passe oubli\xE9 \xBB pour recevoir un nouveau lien).'
          : t.includes('rate limit') || t.includes('too many')
            ? 'Trop de tentatives. R\xE9essaie dans un moment.'
            : t.includes('password')
              ? 'Mot de passe trop court (6 caract\xE8res minimum).'
              : t.includes('network') || t.includes('fetch')
                ? 'Pas de connexion r\xE9seau.'
                : t.includes('importing a module') ||
                    t.includes('module script') ||
                    t.includes('cdn') ||
                    t.includes('dynamically imported')
                  ? 'Chargement du cloud impossible (r\xE9seau ou CDN). V\xE9rifie ta connexion et r\xE9essaie.'
                  : e?.message || 'Une erreur est survenue.';
};

export const encodeShareCode = (e) => {
  try {
    return 'FONTE1:' + btoa(unescape(encodeURIComponent(JSON.stringify(e))));
  } catch {
    return null;
  }
};

export const decodeShareCode = (e) => {
  try {
    let t = String(e || '')
      .trim()
      .replace(/^FONTE1:/i, '')
      .replace(/\s+/g, '');
    return JSON.parse(decodeURIComponent(escape(atob(t))));
  } catch {
    return null;
  }
};

export const sessionVolume = (e) =>
  e.exercises.reduce(
    (t, a) => t + a.sets.reduce((r, n) => r + (n.weight || 0) * (n.reps || 0), 0),
    0,
  );

export const formatSet = (e) => {
  if (e.durSec != null) return formatMinSec(e.durSec);
  if (e.min != null || e.sec != null) {
    let t = (parseFloat(e.min) || 0) * 60 + (parseFloat(e.sec) || 0);
    return `${formatMinSec(t)} \xB7 ${e.speed} km/h${e.incline != null ? ` \xB7 ${e.incline}%` : ''}`;
  }
  return `${e.weight}\xD7${e.reps}${e.rpe ? ` @${e.rpe}` : ''}`;
};

export const normalizeBodyData = (e) => {
  if (!e || typeof e != 'object')
    return {
      entries: [],
    };
  if (Array.isArray(e.entries))
    return {
      entries: e.entries,
    };
  let t = new Map(),
    a = (r) => {
      let n = startOfDay(r);
      return (
        t.has(n) ||
          t.set(n, {
            id: uid(),
            date: r,
            weight: null,
            vals: {},
            photoKeys: [],
          }),
        t.get(n)
      );
    };
  return (
    (e.weights || []).forEach((r) => {
      let n = a(r.date);
      n.weight == null && (n.weight = r.value);
    }),
    (e.measures || []).forEach((r) => {
      let n = a(r.date);
      n.vals = {
        ...r.vals,
        ...n.vals,
      };
    }),
    (e.photos || []).forEach((r) => {
      a(r.date).photoKeys.push(r.key);
    }),
    {
      entries: [...t.values()].sort((r, n) => n.date - r.date),
    }
  );
};

export function focusNextInput(e) {
  let a = Array.from(document.querySelectorAll('input, textarea')).filter(
      (n) => !n.disabled && n.type !== 'hidden' && n.tabIndex !== -1 && n.offsetParent !== null,
    ),
    r = a.indexOf(e);
  if (r > -1 && r < a.length - 1) {
    let n = a[r + 1];
    n.focus();
    try {
      n.select && n.select();
    } catch {}
    return !0;
  }
  return (e.blur(), !1);
}
