import { describe, it, expect } from 'vitest';
import { completeSet, hasPerf, prevForInput } from '../../src/lib/sets';

const vide = { weight: '', reps: '', rpe: '', done: false };
const avant = { weight: 82.5, reps: 8, rpe: 8 };

describe('cocher une série', () => {
  it('sans rien taper : reprend le poids et les reps de la dernière fois', () => {
    expect(completeSet('strength', vide, avant)).toMatchObject({ weight: '82.5', reps: '8' });
  });

  it('le RPE gris n’est pas repris (ressenti du jour)', () => {
    expect(completeSet('strength', vide, avant).rpe).toBe('');
  });

  it('ce qui est tapé est gardé, seules les cases vides sont complétées', () => {
    expect(completeSet('strength', { ...vide, weight: '85' }, avant)).toMatchObject({
      weight: '85',
      reps: '8',
    });
    expect(completeSet('strength', { ...vide, weight: '85', reps: '6' }, avant)).toMatchObject({
      weight: '85',
      reps: '6',
    });
  });

  it('rien de tapé et aucune dernière fois : rien à enregistrer', () => {
    expect(completeSet('strength', vide, null)).toBe(null);
    expect(completeSet('strength', { ...vide, weight: '60' }, undefined)).toBe(null);
    expect(completeSet('timed', { min: '', sec: '' }, null)).toBe(null);
  });

  it('une dernière fois enregistrée à 0 × 0 (ancien bug) n’est pas reprise', () => {
    expect(hasPerf({ weight: 0, reps: 0, rpe: null })).toBe(false);
    expect(completeSet('strength', vide, { weight: 0, reps: 0 })).toBe(null);
  });

  it('poids du corps : 0 kg avec des reps est une vraie série', () => {
    expect(completeSet('strength', vide, { weight: 0, reps: 12 })).toMatchObject({
      weight: '0',
      reps: '12',
    });
    expect(completeSet('strength', { ...vide, reps: '12' }, null)).toMatchObject({ reps: '12' });
  });

  it('gainage : le temps enregistré en secondes revient en min + sec', () => {
    expect(prevForInput({ durSec: 95 })).toMatchObject({ min: 1, sec: 35 });
    expect(completeSet('timed', { min: '', sec: '' }, { durSec: 95 })).toMatchObject({
      min: '1',
      sec: '35',
    });
  });

  it('cardio : 25 min tapées ne reprennent pas les 30 s d’avant, mais la vitesse et la pente oui', () => {
    const s = { min: '25', sec: '', speed: '', incline: '' };
    const p = { min: 20, sec: 30, speed: 5, incline: 9 };
    expect(completeSet('cardio', s, p)).toMatchObject({
      min: '25',
      sec: '',
      speed: '5',
      incline: '9',
    });
  });
});
