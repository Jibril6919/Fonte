import { describe, it, expect } from 'vitest';
import {
  addToLog,
  balancedTarget,
  dayMode,
  dayScore,
  dietGapText,
  dietRespected,
  dietZone,
  goalApplies,
  goalProgress,
  goalStreak,
  goalTarget,
  setDayMode,
  weekCarry,
  weekKeys,
} from '../../src/lib/goals';

const water = {
  id: 'w',
  kind: 'qty',
  unit: 'L',
  step: 0.25,
  target: 3,
  targetOff: 2.5,
  period: 'day',
  when: 'all',
};
const sess = { id: 's', kind: 'auto', auto: 'session', target: 1, period: 'day', when: 'on' };
const review = { id: 'r', kind: 'auto', auto: 'review', target: 1, period: 'week', when: 'all' };
const diet = { id: 'd', kind: 'auto', auto: 'diet', target: 1, period: 'day', when: 'all' };
const stretch = { id: 'c', kind: 'check', target: 1, period: 'day', when: 'off' };
const prog = {
  routines: [
    { id: 'up', days: [0, 3] },
    { id: 'low', days: [1, 4] },
  ],
};
// mardi 8 décembre 2026
const TUE = '2026-12-08';
const at = (k, h = 18) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d, h).getTime();
};

describe('objectifs : jour on / off', () => {
  it('jour prévu dans le programme → on ; mercredi → off', () => {
    expect(dayMode(TUE, { log: {}, history: [], program: prog }).mode).toBe('on');
    expect(dayMode('2026-12-09', { log: {}, history: [], program: prog }).mode).toBe('off');
  });
  it('séance faite un jour de repos → on', () => {
    const history = [{ date: at('2026-12-09') }];
    expect(dayMode('2026-12-09', { log: {}, history, program: prog }).mode).toBe('on');
  });
  it('choix manuel prioritaire, et on peut revenir à l’automatique', () => {
    let log = setDayMode({}, TUE, 'off');
    expect(dayMode(TUE, { log, history: [], program: prog })).toEqual({ mode: 'off', auto: false });
    log = setDayMode(log, TUE, null);
    expect(dayMode(TUE, { log, history: [], program: prog }).auto).toBe(true);
  });
});

describe('objectifs : cibles et progression', () => {
  it('cible différente le jour off', () => {
    expect(goalTarget(water, 'on')).toBe(3);
    expect(goalTarget(water, 'off')).toBe(2.5);
  });
  it('« faire sa séance » ne compte que les jours on, le bilan toujours', () => {
    expect(goalApplies(sess, 'off')).toBe(false);
    expect(goalApplies(review, 'off')).toBe(true);
    expect(goalApplies(stretch, 'on')).toBe(false);
  });
  it('eau : +0,25 jusqu’à 3 L', () => {
    let log = {};
    for (let i = 0; i < 12; i++) log = addToLog(log, TUE, 'w', 0.25);
    expect(goalProgress(water, { k: TUE, mode: 'on', log }).done).toBe(true);
    log = addToLog(log, TUE, 'w', -0.25);
    expect(goalProgress(water, { k: TUE, mode: 'on', log })).toMatchObject({
      value: 2.75,
      done: false,
    });
    // un jour off, 2,75 L suffit
    expect(goalProgress(water, { k: TUE, mode: 'off', log }).done).toBe(true);
  });
  it('jamais en dessous de 0, et le jour vide disparaît du suivi', () => {
    const log = addToLog({}, TUE, 'w', -1);
    expect(log).toEqual({});
  });
  it('séance auto : cochée dès qu’une séance est faite le jour même', () => {
    const history = [{ date: at(TUE) }];
    expect(goalProgress(sess, { k: TUE, mode: 'on', history }).done).toBe(true);
    expect(goalProgress(sess, { k: '2026-12-07', mode: 'on', history }).done).toBe(false);
  });
  it('bilan auto : coché quand le bilan de la semaine existe', () => {
    const reviews = [{ weekStart: new Date(2026, 11, 7).getTime() }];
    expect(goalProgress(review, { k: '2026-12-11', mode: 'off', reviews }).done).toBe(true);
    expect(goalProgress(review, { k: '2026-12-14', mode: 'off', reviews }).done).toBe(false);
  });
  it('diète auto : inconnue si rien n’est noté', () => {
    expect(goalProgress(diet, { k: TUE, mode: 'on', dietOk: () => null })).toMatchObject({
      unknown: true,
      done: false,
    });
    expect(goalProgress(diet, { k: TUE, mode: 'on', dietOk: () => true }).done).toBe(true);
  });
  it('objectif de la semaine en quantité : somme des 7 jours', () => {
    const wk = { id: 'w2', kind: 'qty', target: 3, period: 'week' };
    let log = addToLog({}, '2026-12-07', 'w2', 1);
    log = addToLog(log, '2026-12-10', 'w2', 2);
    expect(goalProgress(wk, { k: TUE, mode: 'on', log }).done).toBe(true);
    expect(weekKeys(at(TUE))).toHaveLength(7);
  });
});

describe('objectifs : bilan du jour et série', () => {
  it('compte seulement les objectifs du jour qui s’appliquent', () => {
    const log = addToLog({}, TUE, 'w', 3);
    const history = [{ date: at(TUE) }];
    expect(dayScore([water, sess, stretch, review], { k: TUE, mode: 'on', log, history })).toEqual({
      done: 2,
      total: 2,
      all: true,
    });
  });
  it('série : jours d’affilée complets', () => {
    let log = {};
    for (const k of ['2026-12-05', '2026-12-06', '2026-12-07', TUE]) log = addToLog(log, k, 'w', 3);
    const ctxOf = (k) => ({ k, mode: 'on', log });
    expect(goalStreak([water], ctxOf, TUE)).toBe(4);
    log = addToLog(log, TUE, 'w', -3);
    expect(goalStreak([water], ctxOf, TUE)).toBe(3); // aujourd'hui pas encore fini : la série tient
  });
});

describe('objectifs : case à cocher plusieurs fois par semaine', () => {
  it('étirements 3 fois par semaine : compte les jours cochés', () => {
    const g = { id: 'e', kind: 'check', target: 3, period: 'week' };
    let log = addToLog({}, '2026-12-07', 'e', 1, true);
    log = addToLog(log, TUE, 'e', 1, true);
    expect(goalProgress(g, { k: TUE, mode: 'on', log })).toMatchObject({ value: 2, done: false });
    log = addToLog(log, '2026-12-10', 'e', 1, true);
    expect(goalProgress(g, { k: TUE, mode: 'on', log }).done).toBe(true);
  });
});

describe('objectifs : rapport pour le bilan', () => {
  it('compte les jours atteints, les jours parfaits et le point faible', async () => {
    const { goalsReport, weekKeys: wk } = await import('../../src/lib/goals');
    let log = {};
    for (const k of ['2026-12-07', '2026-12-08', '2026-12-09']) log = addToLog(log, k, 'w', 3);
    const history = [{ date: at('2026-12-07') }]; // séance lundi seulement
    const ctxOf = (k) => ({
      k,
      mode: dayMode(k, { log, history, program: prog }).mode,
      log,
      history,
      reviews: [],
    });
    const r = goalsReport([water, sess, review], ctxOf, wk(at(TUE)), '2026-12-10');
    expect(r.days).toBe(4); // lundi → jeudi
    expect(r.daily.find((x) => x.id === 'w')).toMatchObject({ hit: 3, of: 4 });
    // séance : jours on = lundi, mardi, jeudi (programme) → 1 / 3
    expect(r.daily.find((x) => x.id === 's')).toMatchObject({ hit: 1, of: 3 });
    expect(r.weekly[0]).toMatchObject({ hit: 0, of: 1 });
    expect(r.perfect).toBe(2); // lundi (eau + séance) et mercredi (jour off : eau seule)
    expect(r.worst).toBe('r'); // bilan pas fait = 0 / 1
  });
});

describe('objectifs : respecter la diète (±30 kcal)', () => {
  const ok = (gap, scenario = 'cut', k = '2026-12-10') =>
    dietRespected(k, { gap, oldGap: gap, scenario });
  it('validé de −30 à +30, jamais au-delà, en sèche comme en prise ou en maintien', () => {
    for (const sc of ['cut', 'bulk', 'maintain']) {
      for (const n of [-30, 0, 30]) expect(ok(n, sc)).toBe(true);
      for (const n of [-1500, -31, 31, 400]) expect(ok(n, sc)).toBe(false);
    }
  });
  it('les jours d’avant gardent l’ancienne règle', () => {
    expect(ok(-1500, 'cut', '2026-12-09')).toBe(true);
    expect(ok(101, 'cut', '2026-12-09')).toBe(false);
    expect(ok(-100, 'bulk', '2026-12-09')).toBe(true);
    expect(ok(200, 'maintain', '2026-12-09')).toBe(true);
  });
  it('dit si on est en dessous, dedans ou au-dessus', () => {
    expect([-31, -30, 30, 31].map(dietZone)).toEqual(['under', 'in', 'in', 'over']);
  });
  it('l’écart en mots, le même dans Objectifs et Alimentation', () => {
    expect(dietGapText(-450, true)).toBe('Encore 450 kcal');
    expect(dietGapText(-450, false)).toBe('450 kcal en dessous');
    expect(dietGapText(20, true)).toBe('Dans la cible');
    expect(dietGapText(80, true)).toBe('80 kcal au-dessus');
  });
  it('cible du jour : +300 lundi, réparti sur 6 jours → 2250 mardi', () => {
    expect(balancedTarget({ ref: 2300, bal: 300, rem: 6, bmr: 1800 })).toEqual({
      target: 2250,
      clamped: false,
    });
    // rattrapage limité : jamais sous le métabolisme de base
    expect(balancedTarget({ ref: 2300, bal: 3000, rem: 1, bmr: 1900 })).toEqual({
      target: 1900,
      clamped: true,
    });
  });
});

describe('rattrapage de la semaine : ±30 kcal ne se rattrapent pas', () => {
  const d = (kcal, more) => ({ kcal, ref: 2300, act: 0, ...more });
  it('un seul jour : ignoré jusqu’à 30, compté en entier au-delà', () => {
    expect([-31, -30, 0, 20, 30, 31, 80].map((n) => weekCarry([d(2300 + n)], 1800))).toEqual([
      -31, 0, 0, 0, 0, 31, 80,
    ]);
  });
  it('les petits écarts ne s’additionnent pas', () => {
    expect(weekCarry([d(2330), d(2330), d(2330)], 1800)).toBe(0);
  });
  it('jugé sur la cible du jour, pas sur la référence', () => {
    // +300 lundi → cible 2250 mardi ; 2270 mangés = validé, il reste 250
    expect(weekCarry([d(2600), d(2270)], 1800)).toBe(250);
    // 2300 mardi = 50 au-dessus de la cible : rien n'a été rattrapé
    expect(weekCarry([d(2600), d(2300)], 1800)).toBe(300);
  });
  it('cible enregistrée, activité en plus et jour non noté', () => {
    expect(weekCarry([d(2220, { goal: 2200 })], 1800)).toBe(-100);
    expect(weekCarry([d(2620, { act: 300 })], 1800)).toBe(0);
    expect(weekCarry([d(2600), null, d(2250)], 1800)).toBe(240);
  });
});
