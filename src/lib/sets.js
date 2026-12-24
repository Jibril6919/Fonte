// Séries d'une séance : reprendre les valeurs grises (dernière fois) quand on coche.
// Calculs purs, testés dans tests/unit/sets.test.js.

const isEmpty = (v) => v === '' || v == null;
const num = (v) => parseFloat(String(v ?? '').replace(',', '.')) || 0;
const seconds = (s) => (s.durSec != null ? num(s.durSec) : num(s.min) * 60 + num(s.sec));

/** La série contient-elle une vraie perf ? Une série enregistrée à 0 × 0 (ou 0:00) : non. */
export function hasPerf(s) {
  if (!s) return false;
  if (s.durSec != null || s.min != null || s.sec != null || s.speed != null) {
    return seconds(s) > 0 || num(s.speed) > 0;
  }
  return num(s.reps) > 0;
}

/** Série de la dernière fois, au format des cases : un temps enregistré en secondes → min + sec */
export const prevForInput = (s) =>
  s && s.durSec != null && s.min == null
    ? { ...s, min: Math.floor(s.durSec / 60), sec: s.durSec % 60 }
    : s;

/**
 * Coche une série : les cases laissées vides prennent la valeur grise affichée (dernière fois).
 * Le RPE n'est pas repris : c'est un ressenti, il se note le jour même.
 * @param kind 'strength' | 'cardio' | 'timed'
 * @returns la série complétée, ou null s'il n'y a rien à enregistrer (ni saisi, ni la dernière fois)
 */
export function completeSet(kind, set, prev) {
  const out = { ...set };
  if (hasPerf(prev)) {
    const p = prevForInput(prev);
    const take = (f) => {
      if (isEmpty(out[f]) && !isEmpty(p[f])) out[f] = String(p[f]);
    };
    if (kind === 'cardio' || kind === 'timed') {
      // min et sec = un seul temps : 5 min tapé à la main ne reprend pas les 30 s d'avant
      if (isEmpty(out.min) && isEmpty(out.sec)) {
        take('min');
        take('sec');
      }
      if (kind === 'cardio') {
        take('speed');
        take('incline');
      }
    } else {
      take('weight');
      take('reps');
    }
  }
  return hasPerf(kind === 'strength' ? { reps: out.reps } : out) ? out : null;
}
