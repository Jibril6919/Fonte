// Semaine du programme suivi : quelles séances sont prévues, lesquelles sont faites, lesquelles
// sont ratées. Calcul pur (sans React), testé dans tests/unit/weekPlan.test.js.
import { startOfWeek } from './dates';
import { norm } from '../data/catalog';

/** Jour de la semaine d'une date : 0 = lundi … 6 = dimanche */
export const weekdayOf = (t) => (new Date(t).getDay() + 6) % 7;

/** Le programme a-t-il des séances placées sur des jours ? */
export const hasWeekDays = (program) =>
  !!program && (program.routines || []).some((r) => (r.days || []).length > 0);

/** Met une séance sur un jour, ou l'enlève si elle y est déjà (0 = lundi … 6 = dimanche) */
export const toggleDay = (routine, day) => {
  const days = routine.days || [];
  return {
    ...routine,
    days: days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort((a, b) => a - b),
  };
};

/**
 * Séances de la semaine en cours pour un programme avec des jours fixes.
 *
 * Règle : on compte par TYPE de séance, pas par jour. Une séance faite :
 *   1. remplit d'abord la case du même jour (Upper prévu lundi, fait lundi) ;
 *   2. sinon rattrape la plus ancienne case passée pas encore faite (Upper raté lundi, fait mardi) ;
 *   3. sinon remplit la prochaine case à venir (Upper de jeudi fait en avance mercredi).
 * Une case dont le jour est passé et qui n'est pas remplie = séance ratée.
 * Tout repart à zéro chaque lundi.
 *
 * @param knownIds  identifiants des séances de tous mes programmes. Une séance faite avec un
 *   identifiant qui n'existe plus (programme renvoyé par le coach) est reconnue par son nom.
 * @returns {{ week: number, today: number, slots: Array<{routine, day, done: boolean, missed: boolean, key: string}>, missed: Array }}
 */
export function weekPlan(program, history, now = Date.now(), knownIds = null) {
  const week = startOfWeek(now);
  const d0 = new Date(week);
  const weekEnd = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + 7).getTime();
  const today = weekdayOf(now);
  const routines = (program && program.routines) || [];

  // toutes les cases de la semaine (une par séance et par jour prévu)
  const slots = [];
  for (const r of routines) {
    for (const day of [...new Set(r.days || [])].sort((a, b) => a - b)) {
      slots.push({ routine: r, day, done: false, missed: false, key: r.id + '@' + day });
    }
  }

  // à quelle séance du programme correspond une séance de l'historique ?
  const ids = new Set(routines.map((r) => r.id));
  const routineOf = (h) => {
    if (h.routineId && ids.has(h.routineId)) return routines.find((r) => r.id === h.routineId);
    if (h.routineId && (!knownIds || knownIds.has(h.routineId))) return null; // autre programme
    const n = norm(h.name || '');
    return n ? routines.find((r) => norm(r.name) === n) || null : null;
  };

  const done = (history || [])
    .filter((h) => h && h.date >= week && h.date < weekEnd)
    .sort((a, b) => a.date - b.date);
  for (const h of done) {
    const r = routineOf(h);
    if (!r) continue;
    const d = weekdayOf(h.date);
    const free = slots.filter((s) => s.routine.id === r.id && !s.done);
    const slot =
      free.find((s) => s.day === d) || free.find((s) => s.day < d) || free.find((s) => s.day > d);
    if (slot) slot.done = true;
  }

  for (const s of slots) s.missed = !s.done && s.day < today;
  return { week, today, slots, missed: slots.filter((s) => s.missed) };
}
