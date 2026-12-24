// Accueil : résumé de la séance du jour et prochaine séance.
import { describe, expect, it } from 'vitest';
import { nextSlot, routineInfo, routineLine } from '../../src/lib/routineInfo';
import { toggleDay, weekPlan } from '../../src/lib/weekPlan';

const upper = { id: 'u', name: 'Upper', exercises: [{ sets: 3 }, { sets: '4' }, {}] };
const h = (date, min, more = {}) => ({ date, duration: min * 60000, routineId: 'u', ...more });

describe('résumé d’une séance', () => {
  it('compte les exercices, les séries et la durée habituelle', () => {
    const info = routineInfo(upper, [h(4, 60), h(3, 70), h(2, 80), h(1, 200)]);
    expect(info).toEqual({ exercises: 3, sets: 7, min: 70 });
    expect(routineLine(info)).toBe('3 exercices · 7 séries · ~70 min');
  });
  it('ignore les durées aberrantes et reconnaît la séance par son nom', () => {
    const list = [h(5, 900), h(4, 1), h(3, 50, { routineId: 'ancien', name: 'upper' })];
    expect(routineInfo(upper, list).min).toBe(50);
  });
  it('sans historique : pas de durée affichée', () => {
    const one = { id: 'x', name: 'X', exercises: [{ sets: 1 }] };
    expect(routineLine(routineInfo(one, []))).toBe('1 exercice · 1 série');
  });
});

describe('prochaine séance', () => {
  const r = (id, days) => ({ id, name: id, days, exercises: [] });
  const program = { routines: [r('push', [0]), r('lower', [4]), r('pull', [1])] };
  const at = (day) => new Date(2026, 11, 21 + day, 12).getTime(); // lundi 21 décembre 2026
  it('la suivante de la semaine', () => {
    expect(nextSlot(weekPlan(program, [], at(3))).routine.id).toBe('lower');
  });
  it('le week-end : la première de la semaine prochaine', () => {
    expect(nextSlot(weekPlan(program, [], at(5))).routine.id).toBe('push');
  });
  it('saute celle déjà faite en avance', () => {
    const done = [{ routineId: 'lower', date: at(2) }];
    expect(nextSlot(weekPlan(program, done, at(3))).routine.id).toBe('push');
  });
});

describe('mettre une séance sur un jour', () => {
  it('ajoute, trie les jours, puis enlève', () => {
    const a = toggleDay({ id: 'u', days: [3] }, 0);
    expect(a.days).toEqual([0, 3]);
    expect(toggleDay(a, 3).days).toEqual([0]);
  });
  it('séance jamais placée', () => {
    expect(toggleDay({ id: 'u' }, 2).days).toEqual([2]);
  });
});
