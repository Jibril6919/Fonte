import { uid } from '../data/catalog';
import { startOfDay } from './dates';
import { formatMinSec } from './format';

export const isSamePasswordError = (e) => {
  let t = (e?.message || '').toLowerCase();
  if (
    t.includes('should be different') ||
    t.includes('different from the old') ||
    t.includes('same as the')
  ) {
    return "C'est déjà ton mot de passe actuel. Choisis-en un nouveau.";
  } else if (t.includes('invalid login')) {
    return 'Email ou mot de passe incorrect.';
  } else if (t.includes('already registered') || t.includes('already been registered')) {
    return 'Un compte existe déjà avec cet email. Connecte-toi.';
  } else if (t.includes('email not confirmed')) {
    return 'Email pas encore confirmé. Clique le lien reçu par mail (ou « Mot de passe oublié » pour recevoir un nouveau lien).';
  } else if (t.includes('rate limit') || t.includes('too many')) {
    return 'Trop de tentatives. Réessaie dans un moment.';
  } else if (t.includes('password')) {
    return 'Mot de passe trop court (6 caractères minimum).';
  } else if (t.includes('network') || t.includes('fetch')) {
    return 'Pas de connexion réseau.';
  } else if (
    t.includes('importing a module') ||
    t.includes('module script') ||
    t.includes('cdn') ||
    t.includes('dynamically imported')
  ) {
    return 'Chargement du cloud impossible (réseau ou CDN). Vérifie ta connexion et réessaie.';
  } else {
    return e?.message || 'Une erreur est survenue.';
  }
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
  if (e.durSec != null) {
    return formatMinSec(e.durSec);
  }
  if (e.min != null || e.sec != null) {
    let t = (parseFloat(e.min) || 0) * 60 + (parseFloat(e.sec) || 0);
    return `${formatMinSec(t)} \xB7 ${e.speed} km/h${e.incline != null ? ` \xB7 ${e.incline}%` : ''}`;
  }
  return `${e.weight}\xD7${e.reps}${e.rpe ? ` @${e.rpe}` : ''}`;
};

export const normalizeBodyData = (e) => {
  if (!e || typeof e != 'object') {
    return {
      entries: [],
    };
  }
  if (Array.isArray(e.entries)) {
    return {
      entries: e.entries,
    };
  }
  let t = new Map();
  let a = (r) => {
    let n = startOfDay(r);
    if (!t.has(n)) {
      t.set(n, {
        id: uid(),
        date: r,
        weight: null,
        vals: {},
        photoKeys: [],
      });
    }
    return t.get(n);
  };
  (e.weights || []).forEach((r) => {
    let n = a(r.date);
    if (n.weight == null) {
      n.weight = r.value;
    }
  });
  (e.measures || []).forEach((r) => {
    let n = a(r.date);
    n.vals = {
      ...r.vals,
      ...n.vals,
    };
  });
  (e.photos || []).forEach((r) => {
    a(r.date).photoKeys.push(r.key);
  });
  return {
    entries: [...t.values()].sort((r, n) => n.date - r.date),
  };
};

export function focusNextInput(e) {
  let a = Array.from(document.querySelectorAll('input, textarea')).filter(
    (n) => !n.disabled && n.type !== 'hidden' && n.tabIndex !== -1 && n.offsetParent !== null,
  );
  let r = a.indexOf(e);
  if (r > -1 && r < a.length - 1) {
    let n = a[r + 1];
    n.focus();
    try {
      if (n.select) {
        n.select();
      }
    } catch {}
    return true;
  }
  e.blur();
  return false;
}
