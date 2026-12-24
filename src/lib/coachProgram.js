// Programmes envoyés à un coaché : savoir si le contenu a changé, et garder les mêmes séances
// d'un envoi à l'autre. Calculs purs, testés dans tests/unit/coachProgram.test.js.
import { norm, uid } from '../data/catalog';

/** Texte identique pour un contenu identique, même si la base a rangé les clés dans un autre ordre */
const stable = (v) => {
  if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
  if (v && typeof v === 'object') {
    return (
      '{' +
      Object.keys(v)
        .filter((k) => v[k] !== undefined)
        .sort()
        .map((k) => JSON.stringify(k) + ':' + stable(v[k]))
        .join(',') +
      '}'
    );
  }
  return JSON.stringify(v ?? null);
};

/** Les identifiants de séance ne comptent pas : les envois d'avant la v183 n'en avaient pas */
const content = (p) => ({
  ...p,
  routines: (p?.routines || []).map((r) => ({ ...r, id: undefined })),
});

/** Même programme que le dernier envoyé ? */
export const sameProgram = (a, b) => !!a && !!b && stable(content(a)) === stable(content(b));

/**
 * Nouvelle version d'un programme du coach : chaque séance garde l'identifiant qu'elle avait chez
 * le coaché, sinon son historique ne la reconnaît plus (« Push de lundi pas effectué »).
 * Séance retrouvée par l'identifiant du coach, sinon par son nom, sinon par sa place.
 */
export function keepRoutineIds(oldRoutines, newRoutines) {
  const free = [...(oldRoutines || [])];
  const pick = (test) => {
    const i = free.findIndex(test);
    return i === -1 ? null : free.splice(i, 1)[0];
  };
  const list = newRoutines || [];
  const found = list.map((r) => (r.id ? pick((o) => o.coachRoutineId === r.id) : null));
  list.forEach((r, i) => {
    found[i] = found[i] || pick((o) => norm(o.name) === norm(r.name));
  });
  // renommée, mais reçue avant la v183 (sans identifiant du coach) : même place dans le programme
  const sameLength = (oldRoutines || []).length === list.length;
  return list.map((r, i) => {
    const old =
      found[i] || (sameLength ? pick((o) => o === oldRoutines[i] && !o.coachRoutineId) : null);
    const { id: coachId, ...rest } = r;
    const ref = coachId || old?.coachRoutineId;
    return { ...rest, id: old?.id || uid(), ...(ref ? { coachRoutineId: ref } : {}) };
  });
}
