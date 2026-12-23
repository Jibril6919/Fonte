// Module Objectifs : objectifs du jour ou de la semaine, différents les jours d'entraînement
// (jour on) et de repos (jour off). Calculs purs, testés dans tests/unit/goals.test.js.
//
// Un objectif (rangé dans settings.goals) :
//   { id, name, icon, kind: 'check' | 'qty' | 'auto', auto?: 'session' | 'diet' | 'review',
//     unit?, step?, target, targetOff?, period: 'day' | 'week', when: 'all' | 'on' | 'off' }
// Le suivi (settings.goalLog) : { 'AAAA-MM-JJ': { m?: 'on' | 'off', v: { [id]: nombre } } }
//   m = jour on / off choisi à la main (sinon il est deviné), v = ce qui a été noté ce jour-là.
import { dateKey } from './stats';
import { startOfWeek } from './dates';
import { weekdayOf } from './weekPlan';

export const GOAL_TEMPLATES = [
  {
    tpl: 'water',
    name: 'Boire de l’eau',
    icon: '💧',
    kind: 'qty',
    unit: 'L',
    step: 0.25,
    target: 3,
    period: 'day',
    when: 'all',
  },
  {
    tpl: 'steps',
    name: 'Marcher',
    icon: '👟',
    kind: 'qty',
    unit: 'pas',
    step: 1000,
    target: 10000,
    period: 'day',
    when: 'all',
  },
  {
    tpl: 'diet',
    name: 'Respecter la diète',
    icon: '🍽️',
    kind: 'auto',
    auto: 'diet',
    target: 1,
    period: 'day',
    when: 'all',
  },
  {
    tpl: 'session',
    name: 'Faire sa séance',
    icon: '🏋️',
    kind: 'auto',
    auto: 'session',
    target: 1,
    period: 'day',
    when: 'on',
  },
  {
    tpl: 'review',
    name: 'Faire son bilan',
    icon: '📝',
    kind: 'auto',
    auto: 'review',
    target: 1,
    period: 'week',
    when: 'all',
  },
  {
    tpl: 'sleep',
    name: 'Dormir',
    icon: '😴',
    kind: 'qty',
    unit: 'h',
    step: 0.5,
    target: 8,
    period: 'day',
    when: 'all',
  },
  { tpl: 'custom', name: '', icon: '✅', kind: 'check', target: 1, period: 'day', when: 'all' },
];

export const newGoalId = () =>
  'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/** Les 7 clés de jour de la semaine qui contient t (lundi → dimanche) */
export function weekKeys(t) {
  const d = new Date(startOfWeek(t));
  return Array.from({ length: 7 }, (_, i) =>
    dateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 12).getTime()),
  );
}

/** Date (midi) d'une clé AAAA-MM-JJ */
export const keyTime = (k) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d, 12).getTime();
};

/** Séances faites un jour donné */
export const sessionsOn = (history, k) =>
  (history || []).filter((h) => h && dateKey(h.date) === k).length;

/**
 * Jour on ou off ? Choix manuel d'abord ; sinon « on » si une séance est faite ce jour-là
 * ou prévue ce jour-là dans le programme suivi.
 */
export function dayMode(k, { log, history, program }) {
  const m = log && log[k] && log[k].m;
  if (m === 'on' || m === 'off') return { mode: m, auto: false };
  if (sessionsOn(history, k) > 0) return { mode: 'on', auto: true };
  const wd = weekdayOf(keyTime(k));
  const planned = !!program && (program.routines || []).some((r) => (r.days || []).includes(wd));
  return { mode: planned ? 'on' : 'off', auto: true };
}

/** L'objectif compte-t-il ce jour-là ? (les objectifs de la semaine comptent toujours) */
export const goalApplies = (g, mode) =>
  g.period === 'week' || !g.when || g.when === 'all' || g.when === mode;

/** Cible du jour : les jours off peuvent avoir une autre cible (ex : 3 L un jour on, 2,5 L un jour off) */
export const goalTarget = (g, mode) =>
  g.period !== 'week' && mode === 'off' && g.targetOff > 0
    ? g.targetOff
    : g.target > 0
      ? g.target
      : 1;

// ─── Respecter la diète ───
/** Marge autour de la cible du jour, au-dessus comme en dessous (kcal) */
export const DIET_MARGIN = 30;
/** Premier jour jugé avec cette marge ; les jours d'avant gardent l'ancienne règle */
export const DIET_RULE_FROM = '2026-12-10';

/**
 * Cible d'un jour, hors activité en plus : la référence, corrigée de l'écart accumulé depuis
 * lundi et répartie sur les jours restants (±500 kcal max, jamais sous le métabolisme de base).
 * @param o { ref, bal: écart des jours d'avant, rem: jours restants (ce jour compris), bmr }
 * @returns { target, clamped } — clamped = rattrapage limité
 */
export function balancedTarget({ ref, bal, rem, bmr }) {
  const raw = ref - bal / rem;
  const lo = Math.min(ref, Math.max(Math.round(bmr || 0), ref - 500));
  const target = Math.round(Math.min(ref + 500, Math.max(lo, raw)));
  return { target, clamped: Math.round(raw) !== target };
}

/** Écart entre les calories mangées et la cible : 'under' | 'in' | 'over' */
export const dietZone = (gap) => (gap < -DIET_MARGIN ? 'under' : gap > DIET_MARGIN ? 'over' : 'in');

/**
 * Écart à rattraper après les jours passés de la semaine (dans l'ordre, lundi en premier).
 * Jour dans la cible (±DIET_MARGIN) : compté comme pile sur sa cible, son petit écart n'est pas
 * rattrapé. Au-delà de la marge : tout l'écart compte. Jour non noté : compté à la référence.
 * @param days [{ kcal, ref, act, goal: cible enregistrée ce jour-là, hors activité } | null]
 */
export function weekCarry(days, bmr) {
  let bal = 0;
  days.forEach((d, i) => {
    if (!d || !(d.ref > 0)) return;
    const goal = d.goal > 0 ? d.goal : balancedTarget({ ref: d.ref, bal, rem: 7 - i, bmr }).target;
    const eaten = d.kcal - (d.act || 0);
    bal += (dietZone(eaten - goal) === 'in' ? goal : eaten) - d.ref;
  });
  return bal;
}

/** L'écart en mots : « Dans la cible », « 80 kcal au-dessus », « Encore 450 kcal » (aujourd'hui) */
export function dietGapText(gap, isToday, loc = 'fr-FR') {
  const zone = dietZone(gap);
  const n = Math.abs(Math.round(gap)).toLocaleString(loc);
  if (zone === 'in') return 'Dans la cible';
  if (zone === 'over') return `${n} kcal au-dessus`;
  return isToday ? `Encore ${n} kcal` : `${n} kcal en dessous`;
}

/** Diète respectée ? Avant DIET_RULE_FROM : ancienne règle, pour ne pas décocher les vieux jours. */
export function dietRespected(k, { gap, oldGap, scenario }) {
  if (k >= DIET_RULE_FROM) return dietZone(gap) === 'in';
  if (scenario === 'cut') return oldGap <= 100;
  if (scenario === 'bulk') return oldGap >= -100;
  return Math.abs(oldGap) <= 200;
}

/**
 * Où en est un objectif ?
 * @param ctx { k: clé du jour, mode, log, history, reviews, dietOk(k) -> true | false | null }
 * @returns { value, target, done, unknown } — unknown = rien à mesurer (ex : calories pas notées)
 */
export function goalProgress(g, ctx) {
  const target = goalTarget(g, ctx.mode);
  const keys = g.period === 'week' ? weekKeys(keyTime(ctx.k)) : [ctx.k];
  const logged = (k) => Number((ctx.log && ctx.log[k] && ctx.log[k].v && ctx.log[k].v[g.id]) || 0);
  let value = 0;
  let unknown = false;

  if (g.kind === 'auto' && g.auto === 'session') {
    value = keys.reduce((s, k) => s + sessionsOn(ctx.history, k), 0);
  } else if (g.kind === 'auto' && g.auto === 'review') {
    const w = startOfWeek(keyTime(ctx.k));
    value = (ctx.reviews || []).some((r) => r.weekStart === w) ? 1 : 0;
  } else if (g.kind === 'auto' && g.auto === 'diet') {
    // diète respectée = jour noté et dans la cible ; par semaine : nombre de jours respectés
    let seen = false;
    for (const k of keys) {
      const ok = ctx.dietOk ? ctx.dietOk(k) : null;
      if (ok !== null && ok !== undefined) seen = true;
      if (ok) value++;
    }
    unknown = !seen;
  } else if (g.kind === 'check') {
    // par semaine : nombre de jours cochés (ex : étirements 3 fois par semaine)
    value = keys.filter((k) => logged(k) > 0).length;
  } else {
    value = keys.reduce((s, k) => s + logged(k), 0);
  }
  value = Math.round(value * 100) / 100;
  return { value, target, done: value >= target, unknown };
}

/** Bilan d'un jour : objectifs du jour qui comptent, combien sont atteints */
export function dayScore(goals, ctx) {
  const list = (goals || []).filter((g) => g.period !== 'week' && goalApplies(g, ctx.mode));
  const done = list.filter((g) => goalProgress(g, ctx).done).length;
  return { done, total: list.length, all: list.length > 0 && done === list.length };
}

/** Ajoute (ou retire) une quantité notée pour un jour. Garde 180 jours de suivi. */
export function addToLog(log, k, id, delta, set) {
  const day = { ...(log[k] || {}) };
  const v = { ...(day.v || {}) };
  const n = Math.max(0, Math.round(((set ? 0 : Number(v[id] || 0)) + delta) * 100) / 100);
  if (n > 0) v[id] = n;
  else delete v[id];
  day.v = v;
  return pruneLog({ ...log, [k]: day }, k);
}

/** Jour on / off choisi à la main ; null = revenir au choix automatique */
export function setDayMode(log, k, m) {
  const day = { ...(log[k] || {}) };
  if (m) day.m = m;
  else delete day.m;
  return pruneLog({ ...log, [k]: day }, k);
}

function pruneLog(log, k) {
  const limit = keyTime(k) - 180 * 86400000;
  const out = {};
  for (const key of Object.keys(log)) {
    const d = log[key];
    const empty = !d || (!d.m && (!d.v || Object.keys(d.v).length === 0));
    if (!empty && keyTime(key) >= limit) out[key] = d;
  }
  return out;
}

/** Jours d'affilée où tous les objectifs du jour sont atteints (aujourd'hui compte s'il est complet) */
export function goalStreak(goals, ctxOf, todayKey) {
  let n = 0;
  let t = keyTime(todayKey);
  const first = dayScore(goals, ctxOf(todayKey));
  if (first.all) n++;
  for (let i = 1; i < 366; i++) {
    const d = new Date(t);
    const k = dateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - i, 12).getTime());
    const s = dayScore(goals, ctxOf(k));
    if (s.total === 0) continue; // jour sans objectif : ne casse pas la série
    if (!s.all) break;
    n++;
  }
  return n;
}

/** Affichage d'un nombre : 2,5 L · 10 000 pas */
export const fmtQty = (n, unit, loc = 'fr-FR') =>
  Number(n || 0).toLocaleString(loc, { maximumFractionDigits: 2 }) + (unit ? ' ' + unit : '');

/** Les clés de jour d'un mois (t = n'importe quel moment du mois) */
export function monthKeys(t) {
  const d = new Date(t);
  const n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  return Array.from({ length: n }, (_, i) =>
    dateKey(new Date(d.getFullYear(), d.getMonth(), i + 1, 12).getTime()),
  );
}

/**
 * Rapport des objectifs sur une période (semaine ou mois), pour le bilan. Il est enregistré avec
 * le bilan (« figé ») : changer un objectif plus tard ne modifie pas les anciens bilans.
 * Seuls les jours passés et aujourd'hui comptent.
 * @returns { at, days, on, off, perfect, daily: [{ id, name, icon, hit, of }],
 *            weekly: [{ id, name, icon, hit, of, value?, target? }], worst } ou null sans objectif
 */
export function goalsReport(goals, ctxOf, keys, todayKey) {
  if (!goals || goals.length === 0) return null;
  const ks = keys.filter((k) => k <= todayKey);
  const daily = goals.filter((g) => g.period !== 'week');
  const weekly = goals.filter((g) => g.period === 'week');
  const pick = (g) => ({ id: g.id, name: g.name, icon: g.icon || '✅', hit: 0, of: 0 });
  const d = daily.map(pick);
  let on = 0;
  let off = 0;
  let perfect = 0;
  const lastOfWeek = new Map(); // semaine -> dernier jour compté
  for (const k of ks) {
    const ctx = ctxOf(k);
    if (ctx.mode === 'on') on++;
    else off++;
    let any = false;
    let all = true;
    daily.forEach((g, i) => {
      if (!goalApplies(g, ctx.mode)) return;
      any = true;
      d[i].of++;
      if (goalProgress(g, ctx).done) d[i].hit++;
      else all = false;
    });
    if (any && all) perfect++;
    lastOfWeek.set(startOfWeek(keyTime(k)), k);
  }
  const weeks = [...lastOfWeek.values()];
  const w = weekly.map((g) => {
    const r = pick(g);
    for (const k of weeks) {
      const p = goalProgress(g, ctxOf(k));
      r.of++;
      if (p.done) r.hit++;
      if (weeks.length === 1) {
        r.value = p.value;
        r.target = p.target;
      }
    }
    return r;
  });
  const all = [...d, ...w].filter((x) => x.of > 0 && x.hit < x.of);
  all.sort((a, b) => a.hit / a.of - b.hit / b.of);
  return {
    at: Date.now(),
    days: ks.length,
    on,
    off,
    perfect,
    daily: d.filter((x) => x.of > 0),
    weekly: w,
    worst: all.length ? all[0].id : null,
  };
}
