import { describe, it, expect } from 'vitest';
import { gapOf, gapAmount, gapMax, scenarioSettings } from '../../src/lib/nutrition';
import { formatDuration, formatMinSec, capitalize } from '../../src/lib/format';
import { startOfWeek, startOfDay, toISODate, parseISODate } from '../../src/lib/dates';
import { encodeShareCode, decodeShareCode, sessionVolume, formatSet, normalizeBodyData } from '../../src/lib/utils';
import { norm, uniqueSessionName } from '../../src/data/catalog';

describe('nutrition : écart sèche / prise', () => {
  it('maintien → 0', () => expect(gapOf({ scenario: 'maintain' }, 2500)).toBe(0));
  it('sèche par défaut → -500', () => expect(gapOf({ scenario: 'cut' }, 2500)).toBe(-500));
  it('prise avec écart perso 300', () => expect(gapOf({ scenario: 'bulk', bulkGap: '300' }, 2500)).toBe(300));
  it('sèche jamais sous 1500 kcal (homme)', () => {
    expect(gapMax({}, 'cut', 1800)).toBe(300);
    expect(gapAmount({ cutGap: 800 }, 'cut', 1800)).toBe(300);
  });
  it('sèche jamais sous 1200 kcal (femme)', () => expect(gapMax({ gender: 'f' }, 'cut', 1800)).toBe(600));
  it('écart plafonné à 1000', () => expect(gapAmount({ bulkGap: 5000 }, 'bulk', 2500)).toBe(1000));
  it('passer en sèche met un écart de départ de 350', () =>
    expect(scenarioSettings({ scenario: 'maintain' }, 'cut')).toEqual({ scenario: 'cut', cutGap: 350, cutGapCustom: false }));
});

describe('format', () => {
  it('durée m:ss puis h:mm:ss', () => {
    expect(formatDuration(65_000)).toBe('1:05');
    expect(formatDuration(3_725_000)).toBe('1:02:05');
    expect(formatDuration(-5)).toBe('0:00');
  });
  it('minutes:secondes', () => expect(formatMinSec(90)).toBe('1:30'));
  it('majuscule', () => expect(capitalize('lundi')).toBe('Lundi'));
});

describe('dates', () => {
  it('la semaine commence le lundi', () => {
    const sunday = new Date('2026-12-06T18:00:00').getTime();
    expect(toISODate(startOfWeek(sunday))).toBe('2026-11-30');
  });
  it('début de journée à minuit', () => expect(new Date(startOfDay(Date.now())).getHours()).toBe(0));
  it('AAAA-MM-JJ aller-retour', () => expect(toISODate(parseISODate('2026-02-28'))).toBe('2026-02-28'));
});

describe('utilitaires', () => {
  it('code de partage : aller-retour avec accents', () => {
    const p = { name: 'Push épaules', exercises: [{ name: 'Développé militaire' }] };
    expect(decodeShareCode(encodeShareCode(p))).toEqual(p);
    expect(decodeShareCode('n’importe quoi')).toBeNull();
  });
  it('volume = Σ poids × reps', () =>
    expect(sessionVolume({ exercises: [{ sets: [{ weight: 100, reps: 5 }, { weight: 80, reps: 10 }] }, { sets: [{ min: 5 }] }] })).toBe(1300));
  it('affichage d’une série', () => {
    expect(formatSet({ weight: 80, reps: 8, rpe: 8 })).toBe('80×8 @8');
    expect(formatSet({ min: '20', sec: '0', speed: 10 })).toBe('20:00 · 10 km/h');
    expect(formatSet({ durSec: 45 })).toBe('0:45');
  });
  it('ancien format du suivi corporel converti', () => {
    const d = Date.UTC(2026, 10, 2, 9);
    const r = normalizeBodyData({ weights: [{ date: d, value: 80 }], measures: [] });
    expect(r.entries).toHaveLength(1);
    expect(r.entries[0].weight).toBe(80);
  });
});

describe('noms', () => {
  it('comparaison sans accents ni majuscules', () => expect(norm('  Développé  Couché ')).toBe('developpe couche'));
  it('nom de séance unique', () => {
    expect(uniqueSessionName([{ name: 'Push' }, { name: 'push 2' }], 'Push')).toBe('Push 3');
    expect(uniqueSessionName([], '')).toBe('Séance');
  });
});
