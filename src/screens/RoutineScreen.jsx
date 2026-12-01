// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import {
  ArrowUpDownIcon,
  ChevronLeftIcon,
  ClipboardListIcon,
  EllipsisIcon,
  HeartPulseIcon,
  PencilIcon,
  PinIcon,
  PlayIcon,
  RepeatIcon,
  Share2Icon,
  TimerIcon,
  Trash2Icon,
} from 'lucide-react';
import { cardioTypeLabel, equipLabel, uniqueSessionName } from '../data/catalog';
import { ConfirmButton } from '../components/ui';
import { WEEKDAYS } from '../data/constants';
import { MuscleBreakdown } from '../components/MuscleBreakdown';
import { formatSeconds } from '../lib/format';
import { SwipeToDelete } from '../components/SwipeToDelete';
import { AddExerciseSheet } from '../components/AddExerciseSheet';

export function RoutineScreen({
  Ar,
  setProgramNav,
  setReorderMode,
  Dt,
  Nl,
  Q,
  exerciseInfoByName,
  addExerciseOpen,
  setExercises,
  settings,
  sx,
  muscleBreakdownOf,
  setAddExerciseOpen,
  ve,
  Wn,
  setExerciseSheet,
  longPressProps,
  zzAddEqFor,
  zzAddExFor,
  zzAddMuFor,
  zzEqFor,
  zzExFor,
  zzLibR,
  zzMuFor,
  zzNoteGet,
  zzRecOf,
  zzRtEd,
  zzSetCopy,
  zzSetRtEd,
}) {
  return (
    <div className="px-5 pt-5 pb-32">
      <button
        onClick={() => {
          setProgramNav(
            Q.solo
              ? {}
              : {
                  programId: Q.id,
                },
          );
          setAddExerciseOpen(false);
        }}
        className="flex items-center gap-1 text-[13px] sub mb-4"
      >
        <ChevronLeftIcon size={15} /> {Q.solo ? 'Programmes' : Q.name}
      </button>
      <div className="flex items-center justify-between mb-1">
        {zzRtEd !== null && !Q.fromCoach ? (
          <input
            autoFocus
            value={zzRtEd}
            onChange={(o) => zzSetRtEd(o.target.value)}
            onBlur={() => {
              let o = zzRtEd.trim();
              if (o && o !== ve.name) {
                let u = uniqueSessionName(
                  Q.routines.filter((c) => c.id !== ve.id),
                  o,
                );
                Dt(Q.id, ve.id, (c) => ({
                  ...c,
                  name: u,
                }));
                if (Q.solo) {
                  Ar(Q.id, (c) => ({
                    ...c,
                    name: u,
                  }));
                }
              }
              zzSetRtEd(null);
            }}
            onKeyDown={(o) => {
              if (o.key === 'Enter') {
                o.currentTarget.blur();
              }
              if (o.key === 'Escape') {
                zzSetRtEd(null);
              }
            }}
            className="tinput flex-1 mr-2 data font-bold"
            style={{
              fontSize: 26,
              textTransform: 'none',
            }}
          />
        ) : (
          <button
            onClick={() => {
              if (!Q.fromCoach) {
                zzSetRtEd(ve.name);
              }
            }}
            className="text-left flex-1 min-w-0 active-dim"
          >
            <h1
              className="data font-bold uppercase tracking-tight leading-[0.9] truncate"
              style={{
                fontSize: 'clamp(30px, 8vw, 40px)',
              }}
            >
              {ve.name}
            </h1>
            {!Q.fromCoach && (
              <span className="text-[10px] faint flex items-center gap-1 mt-1">
                <PencilIcon size={9} />
                {' toucher pour renommer'}
              </span>
            )}
          </button>
        )}
        <div className="flex items-center">
          {ve.exercises.length > 1 && (
            <button
              onClick={() => setReorderMode('routine')}
              className="sub p-2 active-dim"
              aria-label="Réorganiser"
            >
              <ArrowUpDownIcon size={17} />
            </button>
          )}
          {Q.solo && (
            <button onClick={() => sx(Q)} className="sub p-2 active-dim" aria-label="Partager">
              <Share2Icon size={16} />
            </button>
          )}
          <button
            onClick={() =>
              zzSetCopy({
                programId: Q.id,
                routineId: ve.id,
              })
            }
            className="sub p-2 active-dim"
            aria-label="Copier la séance dans un autre programme"
          >
            <ClipboardListIcon size={16} />
          </button>
          <ConfirmButton
            onConfirm={() => {
              let o = Q.id;
              Ar(o, (u) => {
                u.routines = u.routines.filter((c) => c.id !== ve.id);
                return u;
              });
              setProgramNav({
                programId: o,
              });
            }}
            className="text-xs faint px-2 py-1.5"
            label="Supprimer ?"
          >
            <Trash2Icon size={16} />
          </ConfirmButton>
        </div>
      </div>
      <p className="text-[11px] faint mb-3">
        {'Menu '}
        <EllipsisIcon size={11} className="inline mb-0.5" />
        {
          ' : superset, repos, tempo, notes · appui long : réorganiser · glisser à gauche : retirer. Icône '
        }
        <ClipboardListIcon size={11} className="inline mb-0.5" />
        {' en haut : copier cette séance dans un autre programme.'}
      </p>
      {Q.fromCoach && (
        <div
          className="rounded-2xl p-3.5 mb-4 flex items-start gap-2.5"
          style={{
            background: 'var(--hl-b)',
          }}
        >
          <PinIcon size={15} className="acc shrink-0 mt-0.5" />
          <div>
            <div className="text-[12.5px] font-semibold acc">Programme de ton coach</div>
            <div
              className="text-[11px] leading-relaxed acc"
              style={{
                opacity: 0.85,
              }}
            >
              Il le met à jour à distance : tu ne peux pas le modifier. Tu peux évidemment lancer
              ses séances.
            </div>
          </div>
        </div>
      )}
      {!Q.solo && !Q.fromCoach && (
        <div className="mb-4">
          <div className="lbl mb-1.5">Jours de la semaine</div>
          <div className="flex gap-1">
            {WEEKDAYS.map((o) => {
              let u = (ve.days || []).includes(o.i);
              return (
                <button
                  key={o.i}
                  onClick={() =>
                    Dt(Q.id, ve.id, (c) => {
                      let p = new Set(c.days || []);
                      if (p.has(o.i)) {
                        p.delete(o.i);
                      } else {
                        p.add(o.i);
                      }
                      return {
                        ...c,
                        days: [...p].sort((m, x) => m - x),
                      };
                    })
                  }
                  className="flex-1 py-2 rounded-lg text-[11px] font-semibold"
                  style={
                    u
                      ? {
                          background: 'var(--ac)',
                          color: 'var(--onac)',
                        }
                      : {
                          background: 'var(--surface2)',
                          color: 'var(--sub)',
                        }
                  }
                >
                  {o.s}
                </button>
              );
            })}
          </div>
          <p className="text-[10px] faint mt-1.5">
            Touche les jours où tu fais cette séance. Sans jour, elle reste disponible mais hors
            planning.
          </p>
        </div>
      )}
      {ve.exercises.length > 0 && <MuscleBreakdown breakdown={muscleBreakdownOf(ve.exercises)} />}
      <div className={ve.exercises.length > 0 ? 'card overflow-hidden mb-4' : 'mb-4'}>
        {ve.exercises.map((o, u) => {
          let c = zzLibR(o);
          let p = c && c.kind === 'rotation';
          let m = p
            ? {
                kind: 'rotation',
                cardioType: null,
              }
            : exerciseInfoByName(o.name);
          let x = m.kind === 'cardio';
          let w = m.kind === 'timed';
          let N = c;
          let _ = (N && N.equip) || o.equip || null;
          let v = o.linked || (ve.exercises[u + 1] && ve.exercises[u + 1].linked);
          let k = [];
          if (p) {
            k.push(`Roulement \xB7 ${(N.items || []).length} exos`);
          }
          if (x) {
            k.push(cardioTypeLabel(m.cardioType));
          }
          if (w) {
            k.push('Durée');
          }
          if (m.kind === 'strength' && _ && _ !== 'autre') {
            k.push(equipLabel(_));
          }
          if (settings.restOn && o.rest === 0) {
            k.push('Repos off');
          } else if (settings.restOn && typeof o.rest == 'number' && o.rest > 0) {
            k.push('Repos ' + formatSeconds(o.rest));
          }
          if (m.kind === 'strength' && o.tempo) {
            k.push('Tempo ' + o.tempo);
          }
          if (zzNoteGet(o)) {
            k.push('📌');
          }
          return (
            <SwipeToDelete
              key={u}
              {...Nl('rex-' + u)}
              onDelete={() =>
                Dt(Q.id, ve.id, (P) => ({
                  ...P,
                  exercises: P.exercises.filter((A, R) => R !== u),
                }))
              }
            >
              <div
                style={
                  v
                    ? {
                        borderLeft: '2.5px solid var(--ac)',
                        paddingLeft: 10,
                      }
                    : {
                        paddingLeft: 12.5,
                      }
                }
              >
                <div className="flex items-center gap-2 px-3.5 py-3 hl-b">
                  <div
                    className="flex-1 min-w-0 select-none"
                    {...longPressProps(() => {
                      if (ve.exercises.length > 1) {
                        setReorderMode('routine');
                      }
                    })}
                    style={{
                      WebkitUserSelect: 'none',
                    }}
                  >
                    <div className="text-[15px] flex items-center gap-1.5">
                      {x && <HeartPulseIcon size={12} className="acc shrink-0" />}
                      {w && <TimerIcon size={12} className="acc shrink-0" />}
                      {p && <RepeatIcon size={12} className="acc shrink-0" />}
                      <span
                        className="min-w-0"
                        style={{
                          display: '-webkit-box',
                          WebkitBoxOrient: 'vertical',
                          WebkitLineClamp: 2,
                          overflow: 'hidden',
                          overflowWrap: 'anywhere',
                          lineHeight: 1.25,
                        }}
                      >
                        {o.name}
                      </span>
                    </div>
                    {k.length > 0 && (
                      <div className="text-[10px] faint truncate mt-0.5">{k.join(' · ')}</div>
                    )}
                  </div>
                  {x
                    ? (() => {
                        let P = (R) =>
                          Dt(Q.id, ve.id, (q) => ({
                            ...q,
                            exercises: q.exercises.map((F, re) =>
                              re === u
                                ? {
                                    ...F,
                                    target: {
                                      ...(F.target || {}),
                                      ...R,
                                    },
                                  }
                                : F,
                            ),
                          }));
                        let A = o.target || {};
                        return (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              inputMode="numeric"
                              value={A.min ?? ''}
                              placeholder="min"
                              onChange={(R) =>
                                P({
                                  min: R.target.value,
                                })
                              }
                              className="ninput data w-10"
                              style={{
                                fontSize: 14,
                                height: 36,
                              }}
                            />
                            <input
                              type="number"
                              inputMode="numeric"
                              value={A.sec ?? ''}
                              placeholder="sec"
                              onChange={(R) =>
                                P({
                                  sec: R.target.value,
                                })
                              }
                              className="ninput data w-10"
                              style={{
                                fontSize: 14,
                                height: 36,
                              }}
                            />
                            <input
                              type="number"
                              inputMode="decimal"
                              value={A.speed ?? ''}
                              placeholder="km/h"
                              onChange={(R) =>
                                P({
                                  speed: R.target.value,
                                })
                              }
                              className="ninput data w-11"
                              style={{
                                fontSize: 14,
                                height: 36,
                              }}
                            />
                            {m.cardioType !== 'escalier' && (
                              <input
                                type="number"
                                inputMode="decimal"
                                value={A.incline ?? ''}
                                placeholder="%"
                                onChange={(R) =>
                                  P({
                                    incline: R.target.value,
                                  })
                                }
                                className="ninput data w-10"
                                style={{
                                  fontSize: 14,
                                  height: 36,
                                }}
                              />
                            )}
                          </div>
                        );
                      })()
                    : w
                      ? (() => {
                          let P = (R) =>
                            Dt(Q.id, ve.id, (q) => ({
                              ...q,
                              exercises: q.exercises.map((F, re) =>
                                re === u
                                  ? {
                                      ...F,
                                      target: {
                                        ...(F.target || {}),
                                        ...R,
                                      },
                                    }
                                  : F,
                              ),
                            }));
                          let A = o.target || {};
                          return (
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                inputMode="numeric"
                                value={A.min ?? ''}
                                placeholder="min"
                                onChange={(R) =>
                                  P({
                                    min: R.target.value,
                                  })
                                }
                                className="ninput data w-12"
                                style={{
                                  fontSize: 14,
                                  height: 36,
                                }}
                              />
                              <span className="text-[11px] faint">:</span>
                              <input
                                type="number"
                                inputMode="numeric"
                                value={A.sec ?? ''}
                                placeholder="sec"
                                onChange={(R) =>
                                  P({
                                    sec: R.target.value,
                                  })
                                }
                                className="ninput data w-12"
                                style={{
                                  fontSize: 14,
                                  height: 36,
                                }}
                              />
                            </div>
                          );
                        })()
                      : (() => {
                          let P = (R) =>
                            Dt(Q.id, ve.id, (q) => ({
                              ...q,
                              exercises: q.exercises.map((F, re) =>
                                re === u
                                  ? {
                                      ...F,
                                      target: {
                                        ...(F.target || {}),
                                        ...R,
                                      },
                                    }
                                  : F,
                              ),
                            }));
                          let A = o.target || {};
                          return (
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                inputMode="numeric"
                                value={o.sets}
                                onChange={(R) =>
                                  Dt(Q.id, ve.id, (q) => ({
                                    ...q,
                                    exercises: q.exercises.map((F, re) =>
                                      re === u
                                        ? {
                                            ...F,
                                            sets: R.target.value,
                                          }
                                        : F,
                                    ),
                                  }))
                                }
                                onBlur={() =>
                                  Dt(Q.id, ve.id, (R) => ({
                                    ...R,
                                    exercises: R.exercises.map((q, F) =>
                                      F === u
                                        ? {
                                            ...q,
                                            sets: Math.max(1, parseInt(q.sets) || 1),
                                          }
                                        : q,
                                    ),
                                  }))
                                }
                                className="ninput data w-10"
                                style={{
                                  fontSize: 14,
                                  height: 36,
                                }}
                              />
                              <span className="text-[11px] faint">×</span>
                              <input
                                type="number"
                                inputMode="numeric"
                                value={A.repLo ?? ''}
                                placeholder="8"
                                onChange={(R) =>
                                  P({
                                    repLo: R.target.value,
                                  })
                                }
                                className="ninput data w-10"
                                style={{
                                  fontSize: 14,
                                  height: 36,
                                }}
                              />
                              <span className="text-[11px] faint">–</span>
                              <input
                                type="number"
                                inputMode="numeric"
                                value={A.repHi ?? ''}
                                placeholder="12"
                                onChange={(R) =>
                                  P({
                                    repHi: R.target.value,
                                  })
                                }
                                className="ninput data w-10"
                                style={{
                                  fontSize: 14,
                                  height: 36,
                                }}
                              />
                            </div>
                          );
                        })()}
                  <button
                    onClick={() =>
                      setExerciseSheet({
                        type: 'routine',
                        index: u,
                      })
                    }
                    className="sub p-1.5 active-dim"
                    aria-label="Options"
                  >
                    <EllipsisIcon size={17} />
                  </button>
                </div>
              </div>
            </SwipeToDelete>
          );
        })}
      </div>
      {addExerciseOpen ? (
        <AddExerciseSheet
          exercises={zzExFor(Q)}
          multi
          recent={zzRecOf(zzExFor(Q))}
          muscles={zzMuFor(Q)}
          onAddMuscle={(o) => zzAddMuFor(o, Q)}
          equips={zzEqFor(Q)}
          onAddEquip={(o) => zzAddEqFor(o, Q)}
          showRpe={settings.showRpe}
          onPick={(o, u, c, p) => {
            if (c) {
              zzAddExFor(o, Q);
            }
            let m =
              o.kind === 'strength' && p && (p.repLo || p.repHi || p.rpe)
                ? {
                    repLo: p.repLo || '',
                    repHi: p.repHi || '',
                    rpe: p.rpe || '',
                  }
                : null;
            Dt(Q.id, ve.id, (x) => ({
              ...x,
              exercises: [
                ...x.exercises,
                {
                  name: o.name,
                  exId: o.id,
                  sets: u,
                  linked: false,
                  tempo: '',
                  kind: o.kind,
                  cardioType: o.cardioType,
                  equip: o.equip || null,
                  muscle: o.muscle || null,
                  ...(m
                    ? {
                        target: m,
                      }
                    : {}),
                },
              ],
            }));
            setAddExerciseOpen(false);
          }}
          onCreateRotation={(o, u) => {
            if (u === 'lib') {
              setExercises((c) => [...c, o]);
              return;
            }
            setExercises((c) => [...c, o]);
            Dt(Q.id, ve.id, (c) => ({
              ...c,
              exercises: [
                ...c.exercises,
                {
                  name: o.name,
                  exId: o.id,
                  sets: 3,
                  linked: false,
                  tempo: '',
                  kind: 'rotation',
                  cardioType: null,
                  equip: null,
                  muscle: o.muscle || null,
                  items: o.items,
                  rotIndex: 0,
                },
              ],
            }));
            setAddExerciseOpen(false);
          }}
          onCancel={() => setAddExerciseOpen(false)}
        />
      ) : (
        <button
          onClick={() => setAddExerciseOpen(true)}
          className="text-[14px] font-medium acc py-2"
        >
          + Ajouter un exercice
        </button>
      )}
      <button
        onClick={() => Wn(ve, Q.solo ? null : Q.name)}
        disabled={ve.exercises.length === 0}
        className="btn-ac w-full flex items-center justify-center gap-2 py-3.5 mt-7 text-[15px] disabled:opacity-40"
      >
        <PlayIcon size={16} fill="currentColor" />
        {' Démarrer cette séance'}
      </button>
    </div>
  );
}
