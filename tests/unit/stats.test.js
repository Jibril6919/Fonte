import { describe, it, expect } from 'vitest';
import { estimate1RM, dateKey, exerciseStats, adaptiveMaintenance } from '../../src/lib/stats';

const DAY = 86400000;
const t = (iso) => new Date(iso + 'T12:00:00').getTime();
const isSquat = (ex) => ex.name === 'Squat';
const session = (date, sets, name = 'Squat') => ({ date: t(date), exercises: [{ name, sets }] });

describe('estimate1RM (formule d’Epley)', () => {
  it('100 kg × 10 reps ≈ 133,3 kg', () => expect(estimate1RM(100, 10)).toBeCloseTo(133.33, 1));
  it('1 rep = la charge + 1/30', () => expect(estimate1RM(90, 1)).toBeCloseTo(93, 5));
  it('0 si poids ou reps manquants', () => {
    expect(estimate1RM(0, 10)).toBe(0);
    expect(estimate1RM(100, 0)).toBe(0);
    expect(estimate1RM(-5, 5)).toBe(0);
  });
});

describe('dateKey', () => {
  it('format AAAA-MM-JJ avec zéros', () => expect(dateKey(t('2026-03-07'))).toBe('2026-03-07'));
  it('23h30 reste le même jour (heure locale)', () =>
    expect(dateKey(new Date('2026-12-01T23:30:00').getTime())).toBe('2026-12-01'));
});

describe('exerciseStats (records d’un exercice)', () => {
  it('79 kg × 9 bat 79 kg × 6 (égalité de poids → plus de reps)', () => {
    const h = [session('2026-11-02', [{ weight: 79, reps: 6 }]), session('2026-11-09', [{ weight: 79, reps: 9 }])];
    const s = exerciseStats(h, isSquat);
    expect(s.bestSet).toMatchObject({ weight: 79, reps: 9 });
  });
  it('plus lourd bat plus de reps', () => {
    const h = [session('2026-11-02', [{ weight: 80, reps: 3 }, { weight: 70, reps: 12 }])];
    expect(exerciseStats(h, isSquat).bestSet).toMatchObject({ weight: 80, reps: 3 });
  });
  it('record par nombre de reps + nombre de séances', () => {
    const h = [
      session('2026-11-02', [{ weight: 60, reps: 5 }, { weight: 50, reps: 8 }]),
      session('2026-11-09', [{ weight: 65, reps: 5 }]),
      session('2026-11-10', [{ weight: 40, reps: 10 }], 'Banc'),
    ];
    const s = exerciseStats(h, isSquat);
    expect(s.sessions).toBe(2);
    expect(s.table.map(([reps, r]) => [reps, r.weight])).toEqual([[5, 65], [8, 50]]);
    expect(s.bestE1RM).toBeCloseTo(estimate1RM(65, 5), 5);
  });
  it('courbe de 1RM : une valeur par séance, arrondie au dixième', () => {
    const h = [session('2026-11-09', [{ weight: 65, reps: 5 }]), session('2026-11-02', [{ weight: 60, reps: 5 }])];
    const s = exerciseStats(h, isSquat);
    expect(s.e1rmSeries).toHaveLength(2);
    expect(s.e1rmSeries.map((p) => p.y)).toEqual([70, 75.8]);
  });
  it('cardio : vitesse et durée max', () => {
    const h = [session('2026-11-02', [{ min: '20', sec: '30', speed: 10 }, { min: '5', sec: '0', speed: 12 }], 'Tapis')];
    const s = exerciseStats(h, (e) => e.name === 'Tapis');
    expect(s.maxSpeed).toBe(12);
    expect(s.maxDurSec).toBe(20 * 60 + 30);
  });
  it('exercice jamais fait → rien', () => {
    const s = exerciseStats([session('2026-11-02', [{ weight: 50, reps: 5 }], 'Banc')], isSquat);
    expect(s.sessions).toBe(0);
    expect(s.bestSet).toBeNull();
  });
});

describe('adaptiveMaintenance (maintien adaptatif)', () => {
  const now = t('2026-12-01');
  // n jours de calories notées et une pesée tous les 2 jours qui suit "perte" kg/semaine
  const scenario = ({ kcal = 2500, lossPerWeek = 0.5, days = 28, weighEvery = 2, unit = 'kg' } = {}) => {
    const log = {};
    const entries = [];
    for (let d = days; d >= 1; d--) {
      const day = now - d * DAY;
      log[dateKey(day)] = kcal;
      if (d % weighEvery === 0) {
        const kg = 80 - (lossPerWeek / 7) * (days - d);
        entries.push({ date: day, weight: unit === 'lb' ? kg / 0.45359237 : kg });
      }
    }
    return {
      now, scAt: 0, unit, entries, formula: 2900,
      getDay: (k) => (log[k] ? { kcal: log[k] } : undefined),
      getActivity: () => 0,
    };
  };

  it('perte de 0,5 kg/semaine en mangeant 2500 → maintien ≈ 3050 kcal', () => {
    const r = adaptiveMaintenance(scenario());
    expect(r.ok).toBe(true);
    expect(r.est).toBeGreaterThanOrEqual(3030);
    expect(r.est).toBeLessThanOrEqual(3070);
    expect(r.good).toBe(true);
  });
  it('poids stable → maintien = calories mangées', () => {
    expect(adaptiveMaintenance(scenario({ lossPerWeek: 0 })).est).toBe(2500);
  });
  it('fonctionne aussi en prise de masse (poids qui monte)', () => {
    const r = adaptiveMaintenance(scenario({ kcal: 3200, lossPerWeek: -0.25 }));
    expect(r.est).toBeLessThan(3200);
  });
  it('pesées en livres : même résultat qu’en kg', () => {
    const kg = adaptiveMaintenance(scenario()).est;
    const lb = adaptiveMaintenance(scenario({ unit: 'lb' })).est;
    expect(lb).toBe(kg);
  });
  it('pas assez de données (< 14 jours notés) → pas d’estimation', () => {
    const r = adaptiveMaintenance(scenario({ days: 10 }));
    expect(r.ok).toBe(false);
  });
  it('les 7 jours après un changement d’objectif sont ignorés', () => {
    const s = scenario();
    const r = adaptiveMaintenance({ ...s, scAt: now - 3 * DAY });
    expect(r.cut).toBe(true);
    expect(r.ok).toBe(false);
    expect(r.wait).toBe(4);
  });
  it('résultat aberrant signalé (trop loin de la formule)', () => {
    const r = adaptiveMaintenance({ ...scenario(), formula: 1800 });
    expect(r.weird).toBe(true);
  });
});
