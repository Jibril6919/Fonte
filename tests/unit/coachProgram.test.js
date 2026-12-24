import { describe, it, expect } from 'vitest';
import { keepRoutineIds, sameProgram } from '../../src/lib/coachProgram';
import { weekPlan } from '../../src/lib/weekPlan';

const ex = (name) => ({ name, sets: 3, kind: 'strength', target: { repLo: '6', repHi: '8' } });
const prog = (over = {}) => ({
  name: 'PPL',
  routines: [
    { id: 'c1', name: 'Push', days: [0], exercises: [ex('Développé couché')] },
    { id: 'c2', name: 'Pull', days: [1], exercises: [ex('Tirage vertical')] },
  ],
  exDefs: {},
  ...over,
});

describe('envoi au coaché : seulement si le programme a changé', () => {
  it('même contenu, clés rangées autrement par la base, sans identifiants : identique', () => {
    const base = {
      exDefs: {},
      routines: prog().routines.map((r) => ({
        exercises: r.exercises.map((e) => ({
          target: { repHi: '8', repLo: '6' },
          kind: e.kind,
          sets: e.sets,
          name: e.name,
        })),
        days: r.days,
        name: r.name,
      })),
      name: 'PPL',
    };
    expect(sameProgram(base, prog())).toBe(true);
  });

  it('un nombre de séries, un jour ou un nom changé : différent', () => {
    const p = prog();
    p.routines[0].exercises[0].sets = 4;
    expect(sameProgram(prog(), p)).toBe(false);
    const d = prog();
    d.routines[1].days = [2];
    expect(sameProgram(prog(), d)).toBe(false);
    expect(sameProgram(prog(), prog({ name: 'PPL 2' }))).toBe(false);
  });

  it('jamais envoyé : différent', () => {
    expect(sameProgram(undefined, prog())).toBe(false);
  });
});

describe('réception chez le coaché : les séances gardent leur identifiant', () => {
  it('retrouvées par leur nom (envois d’avant la v183)', () => {
    const r = keepRoutineIds(
      [
        { id: 'a1', name: 'Push' },
        { id: 'a2', name: 'Pull' },
      ],
      [{ name: 'Pull' }, { name: 'push' }, { name: 'Legs' }],
    );
    expect(r[0].id).toBe('a2');
    expect(r[1].id).toBe('a1');
    expect(['a1', 'a2']).not.toContain(r[2].id);
  });

  it('séance renommée par le coach : reconnue par son identifiant', () => {
    const r = keepRoutineIds(
      [{ id: 'a1', name: 'Push', coachRoutineId: 'c1' }],
      [
        { id: 'c9', name: 'Push' },
        { id: 'c1', name: 'Push A' },
      ],
    );
    expect(r[1]).toMatchObject({ id: 'a1', name: 'Push A', coachRoutineId: 'c1' });
    expect(r[0].id).not.toBe('a1');
  });

  it('renommée alors que l’identifiant du coach n’est pas encore connu : reconnue par sa place', () => {
    const r = keepRoutineIds(
      [
        { id: 'a1', name: 'Push' },
        { id: 'a2', name: 'Pull' },
      ],
      [
        { id: 'c1', name: 'Push' },
        { id: 'c2', name: 'Tirage' },
      ],
    );
    expect(r[1]).toMatchObject({ id: 'a2', name: 'Tirage', coachRoutineId: 'c2' });
  });

  it('deux séances du même nom gardent chacune la leur', () => {
    const r = keepRoutineIds(
      [
        { id: 'a1', name: 'Upper' },
        { id: 'a2', name: 'Upper' },
      ],
      [{ name: 'Upper' }, { name: 'Upper' }],
    );
    expect(r.map((x) => x.id)).toEqual(['a1', 'a2']);
  });
});

describe('semaine d’un coaché déjà touché par le bug', () => {
  const now = new Date(2026, 11, 10, 9).getTime(); // jeudi
  const p = { routines: [{ id: 'neuf', name: 'Push', days: [0] }] };
  const h = [{ routineId: 'ancien', name: 'Push', date: new Date(2026, 11, 7, 18).getTime() }];

  it('identifiant disparu : la séance faite lundi est reconnue par son nom', () => {
    expect(weekPlan(p, h, now, new Set(['neuf'])).missed).toEqual([]);
  });

  it('séance du même nom d’un autre programme existant : ne compte pas', () => {
    expect(weekPlan(p, h, now, new Set(['neuf', 'ancien'])).missed).toHaveLength(1);
  });
});
