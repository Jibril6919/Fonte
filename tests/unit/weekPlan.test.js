import { describe, it, expect } from 'vitest';
import { weekPlan, hasWeekDays } from '../../src/lib/weekPlan';

// Programme upper / lower : lundi upper, mardi lower, jeudi upper, vendredi lower
const prog = {
  routines: [
    { id: 'up', name: 'Upper', days: [0, 3] },
    { id: 'low', name: 'Lower', days: [1, 4] },
  ],
};
// semaine du lundi 7 décembre 2026
const day = (d, h = 18) => new Date(2026, 11, 7 + d, h).getTime();
const done = (id, d) => ({ routineId: id, date: day(d), name: id });
const missedKeys = (p) => p.missed.map((s) => s.key);

describe('semaine du programme suivi', () => {
  it('reconnaît un programme avec des jours', () => {
    expect(hasWeekDays(prog)).toBe(true);
    expect(hasWeekDays({ routines: [{ id: 'a', days: [] }] })).toBe(false);
  });

  it('lundi pas fait → mardi, la note « Upper de lundi » apparaît', () => {
    const p = weekPlan(prog, [], day(1, 9));
    expect(p.today).toBe(1);
    expect(missedKeys(p)).toEqual(['up@0']);
  });

  it('upper rattrapé mardi → la note disparaît, mercredi c’est le lower de mardi qui manque', () => {
    const h = [done('up', 1)];
    expect(missedKeys(weekPlan(prog, h, day(1, 20)))).toEqual([]);
    expect(missedKeys(weekPlan(prog, h, day(2, 9)))).toEqual(['low@1']);
  });

  it('semaine décalée de Jibril : tout est fait, aucune note samedi soir', () => {
    // upper mardi, lower mercredi, repos jeudi, upper vendredi, lower samedi
    const h = [done('up', 1), done('low', 2), done('up', 4), done('low', 5)];
    const p = weekPlan(prog, h, day(5, 21));
    expect(missedKeys(p)).toEqual([]);
    expect(p.slots.every((s) => s.done)).toBe(true);
  });

  it('une séance faite le jour prévu remplit sa case, pas celle ratée avant', () => {
    // upper raté lundi, upper fait jeudi (son jour) : lundi reste raté
    const p = weekPlan(prog, [done('up', 3)], day(3, 20));
    expect(missedKeys(p)).toContain('up@0');
    expect(p.slots.find((s) => s.key === 'up@3').done).toBe(true);
  });

  it('séance faite en avance → remplit la prochaine case', () => {
    const p = weekPlan(prog, [done('up', 0), done('up', 2)], day(3, 9));
    expect(p.slots.find((s) => s.key === 'up@3').done).toBe(true);
  });

  it('la semaine passée ne compte pas', () => {
    const old = { routineId: 'up', date: new Date(2026, 11, 3, 18).getTime() };
    expect(missedKeys(weekPlan(prog, [old], day(1, 9)))).toEqual(['up@0']);
  });

  it('séance sans identifiant : reconnue par son nom', () => {
    const p = weekPlan(prog, [{ name: 'upper', date: day(0) }], day(1, 9));
    expect(missedKeys(p)).toEqual([]);
  });
});
