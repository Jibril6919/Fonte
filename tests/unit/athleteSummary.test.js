// Coaching : résumé d'un coaché et ordre de la liste.
import { describe, expect, it } from 'vitest';
import { athleteSummary, daysAgo, sortAthletes, unreadReview } from '../../src/lib/athleteSummary';

const day = (d, h = 12) => new Date(2026, 11, d, h).getTime(); // 21 déc. 2026 = lundi
const thu = day(24);
const weeks = [
  { weekStart: day(21, 0), done: 3 },
  { weekStart: day(14, 0), done: 4 },
  { weekStart: day(7, 0), done: 1 },
];
const data = { adherence: { goal: { type: 'count', target: 4 }, weeks }, last: { date: day(23) } };

describe('résumé d’un coaché', () => {
  it('séances de la semaine, semaines tenues, dernière séance', () => {
    const s = athleteSummary(data, { now: thu });
    expect(s).toMatchObject({ done: 3, target: 4, held: 1, weeks: 3, days: 1, score: 0 });
  });
  it('n’a pas rouvert l’appli depuis lundi : 0 séance cette semaine, à regarder', () => {
    const old = {
      adherence: { ...data.adherence, weeks: weeks.slice(1) },
      last: { date: day(18) },
    };
    const s = athleteSummary(old, { now: thu });
    expect(s.done).toBe(0);
    expect(s.idle).toBe(true);
  });
  it('en début de semaine, 0 séance n’est pas une alerte', () => {
    const old = {
      adherence: { ...data.adherence, weeks: weeks.slice(1) },
      last: { date: day(18) },
    };
    expect(athleteSummary(old, { now: day(21) }).idle).toBe(false);
    expect(athleteSummary({ ...old, last: { date: day(10) } }, { now: day(21) }).idle).toBe(true);
  });
  it('rien publié : aucune alerte, aucun plantage', () => {
    expect(athleteSummary(undefined, { now: thu })).toMatchObject({ last: null, score: 0 });
  });
  it('hier = 1 jour, même quelques heures plus tard', () => {
    expect(daysAgo(day(23, 23), day(24, 1))).toBe(1);
  });
});

describe('bilan à lire', () => {
  const r = { reviews: [{ weekStart: day(14, 0) }, { weekStart: day(7, 0) }] };
  it('tant que le coach ne l’a pas ouvert', () => {
    expect(unreadReview(r, 0, thu).start).toBe(day(14, 0));
    expect(unreadReview(r, day(14, 0), thu)).toBe(null);
    expect(unreadReview(r, day(7, 0), thu).start).toBe(day(14, 0));
  });
  it('un vieux bilan n’est plus signalé', () => {
    expect(unreadReview({ reviews: [{ weekStart: day(14, 0) - 40 * 86400000 }] }, 0, thu)).toBe(
      null,
    );
  });
});

it('la liste met en premier ceux à regarder', () => {
  const a = (username, score) => ({ username, sum: { score } });
  const l = sortAthletes([a('zoe', 0), a('bob', 1), a('ana', 0), a('max', 4)]);
  expect(l.map((x) => x.username)).toEqual(['max', 'bob', 'ana', 'zoe']);
});
