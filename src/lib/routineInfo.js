// Résumé d'une séance type : nombre d'exercices, de séries, durée habituelle.
// Calcul pur (sans React), testé dans tests/unit/homeInfo.test.js.
import { norm } from '../data/catalog';

/**
 * Durée habituelle = moyenne des 3 dernières fois où la séance a été faite.
 * Les séances de moins de 5 min ou de plus de 4 h sont ignorées (oubli de lancer ou de terminer).
 */
export function routineInfo(routine, history) {
  const exercises = routine?.exercises || [];
  const sets = exercises.reduce((n, e) => n + (parseInt(e.sets) || 0), 0);
  const name = norm(routine?.name || '');
  const times = (history || [])
    .filter((h) => h && (h.routineId === routine?.id || (name && norm(h.name || '') === name)))
    .filter((h) => h.duration >= 5 * 60000 && h.duration <= 240 * 60000)
    .sort((a, b) => b.date - a.date)
    .slice(0, 3)
    .map((h) => h.duration / 60000);
  const min = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : null;
  return { exercises: exercises.length, sets, min };
}

/** « 7 exercices · 17 séries · ~69 min » */
export function routineLine(info) {
  const parts = [`${info.exercises} exercice${info.exercises > 1 ? 's' : ''}`];
  if (info.sets) parts.push(`${info.sets} série${info.sets > 1 ? 's' : ''}`);
  if (info.min) parts.push(`~${info.min} min`);
  return parts.join(' · ');
}

/** Prochaine séance après aujourd'hui : d'abord cette semaine, sinon la première de lundi prochain */
export function nextSlot(plan) {
  const byDay = [...plan.slots].sort((a, b) => a.day - b.day);
  return byDay.find((s) => s.day > plan.today && !s.done) || byDay[0] || null;
}
