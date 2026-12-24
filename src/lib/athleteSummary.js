// Résumé d'un coaché pour le coach : où il en est cette semaine et ce qu'il y a à regarder.
// Calcul pur (sans React), testé dans tests/unit/athleteSummary.test.js.
import { startOfDay, startOfWeek } from './dates';
import { weekdayOf } from './weekPlan';

const DAY = 86400000;

/** Nombre de jours (de calendrier) entre deux dates : hier = 1, même si c'était il y a 3 h */
export const daysAgo = (date, now = Date.now()) =>
  Math.max(0, Math.round((startOfDay(now) - startOfDay(date)) / DAY));

/** Dernier bilan rendu (hebdo ou mensuel), ou null */
export function lastReview(data) {
  const all = [
    ...(data?.reviews || []).map((r) => ({ month: false, start: r.weekStart })),
    ...(data?.monthReviews || []).map((r) => ({ month: true, start: r.monthStart })),
  ].filter((r) => r.start);
  return all.sort((a, b) => b.start - a.start)[0] || null;
}

/**
 * Bilan à lire : rendu il y a moins de 5 semaines et pas encore ouvert par le coach.
 * `seen` = début de période du dernier bilan ouvert (0 si aucun).
 */
export function unreadReview(data, seen = 0, now = Date.now()) {
  const r = lastReview(data);
  return r && r.start > seen && now - r.start < 35 * DAY ? r : null;
}

/**
 * @param data    ce que le coaché publie : { adherence, reviews, monthReviews, last: {name, date} }
 * @param unread  messages non lus
 * @returns {{ done, target, held, weeks, last, days, review, unread, idle, score }}
 *   held / weeks : semaines tenues sur les semaines publiées ; idle : rien fait cette semaine alors
 *   qu'on est au moins jeudi, ou aucune séance depuis 7 jours ; score : à regarder en premier.
 */
export function athleteSummary(data, { seenReview = 0, unread = 0, now = Date.now() } = {}) {
  const week = startOfWeek(now);
  const weeks = data?.adherence?.weeks || [];
  const goal = data?.adherence?.goal || { type: 'none' };
  const target = goal.type === 'count' ? goal.target || null : null;
  // la semaine en cours est à 0 tant que le coaché n'a pas rouvert l'appli depuis lundi
  const done = weeks.find((w) => startOfWeek(w.weekStart) === week)?.done || 0;
  const held = weeks.filter((w) => (target ? w.done >= target : w.done > 0)).length;
  const last = data?.last?.date ? data.last : null;
  const days = last ? daysAgo(last.date, now) : null;
  const review = unreadReview(data, seenReview, now);
  const idle = !!last && done === 0 && (weekdayOf(now) >= 3 || days >= 7);
  const score = (idle ? 4 : 0) + (review ? 2 : 0) + (unread > 0 ? 1 : 0);
  return { done, target, held, weeks: weeks.length, last, days, review, unread, idle, score };
}

/** Coachés triés : ceux qui demandent un regard d'abord, puis par pseudo */
export const sortAthletes = (list) =>
  [...list].sort(
    (a, b) =>
      b.sum.score - a.sum.score || String(a.username || '').localeCompare(String(b.username || '')),
  );
