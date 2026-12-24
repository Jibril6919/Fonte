// Fiche d'un exercice : courbe, records et historique d'abord, modification derrière un bouton.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import { useState } from 'react';
import {
  ChevronLeftIcon,
  HeartPulseIcon,
  PinIcon,
  PlayIcon,
  TimerIcon,
  VideoIcon,
} from 'lucide-react';
import { formatDayMonth, formatMinSec, formatShortDate, formatShortDateRaw } from '../lib/format';
import { ConfirmButton, Segmented } from '../components/ui';
import { CARDIO_TYPES } from '../data/catalog';
import { MusclePicker } from '../components/MusclePicker';
import { EquipmentPicker } from '../components/EquipmentPicker';
import { ProgressChart } from '../components/charts';
import { formatSet } from '../lib/utils';

export function ExerciseDetailScreen({
  c,
  exerciseDirty,
  exerciseHistoryLimit,
  exerciseDraft,
  exercises,
  history,
  unsavedChangesOpen,
  setUnsavedChangesOpen,
  updateExerciseDraft,
  setExerciseHistoryFilter,
  weightUnit,
  setExerciseDirty,
  exerciseView,
  o,
  muscleOptions,
  setExerciseDraft,
  addMuscle,
  setExercises,
  exerciseHistoryFilter,
  u,
  exerciseNoteDraft,
  setLastOpenedExerciseId,
  setExerciseHistoryLimit,
  setExerciseNoteDraft,
  closeExercise,
  saveExerciseDraft,
  openExercise,
  zzAddEq,
  zzChart,
  zzClash,
  zzDup,
  zzEqAll,
  zzFreeze,
  zzIsS,
  zzM,
  zzSel,
  zzSetSel,
}) {
  // la fiche s'ouvre sur les stats ; nom, type, matériel, vidéo et note sont derrière « Modifier »
  const [editing, setEditing] = useState(exerciseDirty);
  const openEdit = () => {
    setEditing(true);
    window.scrollTo(0, 0);
  };
  const save = () => {
    if (saveExerciseDraft()) {
      setEditing(false);
      window.scrollTo(0, 0);
    }
  };

  if (editing) {
    return (
      <div className="px-5 pt-5 pb-32">
        <button
          onClick={() => (exerciseDirty ? closeExercise() : setEditing(false))}
          className="flex items-center gap-1 text-[13px] sub mb-4"
        >
          <ChevronLeftIcon size={15} />
          {' Retour à la fiche'}
        </button>
        <h1
          className="data font-bold uppercase tracking-tight leading-[0.9] mb-5"
          style={{
            fontSize: 'clamp(28px, 7.5vw, 38px)',
          }}
        >
          Modifier l'exercice
        </h1>
        <div className="lbl mb-2">Nom</div>
        <div className="card p-4 mb-5">
          <input
            value={exerciseView.name || ''}
            onChange={(zq) =>
              updateExerciseDraft({
                name: zq.target.value,
              })
            }
            placeholder="Nom de l'exercice"
            className="tinput w-full"
          />
          {zzDup && (
            <p
              className="text-[11px] mt-2"
              style={{
                color: '#E5484D',
              }}
            >
              {!String(exerciseView.name || '').trim()
                ? 'Le nom ne peut pas être vide.'
                : zzIsS(exerciseView) && zzIsS(zzClash(exerciseView))
                  ? 'Un autre exercice porte déjà ce nom avec ce matériel.'
                  : 'Un autre exercice porte déjà ce nom.'}
            </p>
          )}
          <p className="text-[10.5px] faint mt-2 leading-relaxed">
            Renommer met à jour tes programmes, ta séance en cours et ton historique.
          </p>
        </div>
        <div className="lbl mb-2">Type</div>
        <div className="card p-4 mb-5">
          <div className="mb-3">
            <Segmented
              options={[
                {
                  v: 'strength',
                  l: 'Muscu',
                },
                {
                  v: 'cardio',
                  l: 'Cardio',
                },
                {
                  v: 'timed',
                  l: 'Durée',
                },
              ]}
              value={
                exerciseView.kind === 'cardio'
                  ? 'cardio'
                  : exerciseView.kind === 'timed'
                    ? 'timed'
                    : 'strength'
              }
              onChange={(p) =>
                updateExerciseDraft((m) => ({
                  kind: p,
                  cardioType: p === 'cardio' ? m.cardioType || 'tapis' : null,
                  muscle: p === 'cardio' ? m.muscle : m.muscle || 'autre',
                  equip: p === 'strength' ? m.equip || 'autre' : m.equip,
                }))
              }
            />
          </div>
          {u ? (
            <div
              className="pt-3"
              style={{
                borderTop: '1px solid var(--hairline)',
              }}
            >
              <div className="lbl mb-1.5">Type de cardio</div>
              <div className="flex flex-wrap gap-1.5">
                {CARDIO_TYPES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() =>
                      updateExerciseDraft({
                        cardioType: p.id,
                      })
                    }
                    className="pill"
                    style={
                      exerciseView.cardioType === p.id
                        ? {
                            background: 'var(--ac)',
                            color: 'var(--onac)',
                          }
                        : undefined
                    }
                  >
                    {p.l}
                  </button>
                ))}
              </div>
            </div>
          ) : c ? (
            <div>
              <div className="lbl mb-1.5">Muscle (optionnel)</div>
              <MusclePicker
                muscles={muscleOptions}
                value={exerciseView.muscle}
                onChange={(p) =>
                  updateExerciseDraft({
                    muscle: p,
                  })
                }
                onAddMuscle={addMuscle}
              />
              <p className="text-[11px] faint mt-2">
                Exercice chronométré, saisi en minutes et secondes.
              </p>
            </div>
          ) : (
            <>
              <div
                className="pt-3 mb-3"
                style={{
                  borderTop: '1px solid var(--hairline)',
                }}
              >
                <div className="lbl mb-1.5">Groupe musculaire</div>
                <MusclePicker
                  muscles={muscleOptions}
                  value={exerciseView.muscle}
                  onChange={(p) =>
                    updateExerciseDraft({
                      muscle: p,
                    })
                  }
                  onAddMuscle={addMuscle}
                />
              </div>
              <div
                className="pt-3"
                style={{
                  borderTop: '1px solid var(--hairline)',
                }}
              >
                <div className="lbl mb-1.5">Équipement</div>
                <EquipmentPicker
                  equips={zzEqAll}
                  value={exerciseView.equip}
                  onChange={(p) =>
                    updateExerciseDraft({
                      equip: p,
                    })
                  }
                  onAdd={zzAddEq}
                />
              </div>
            </>
          )}
        </div>
        <div className="lbl mb-2">Lien vidéo</div>
        <div className="card p-4 mb-5">
          <div className="flex items-center gap-2">
            <VideoIcon size={16} className="faint shrink-0" />
            <input
              type="url"
              inputMode="url"
              value={exerciseView.video || ''}
              onChange={(p) =>
                updateExerciseDraft({
                  video: p.target.value,
                })
              }
              placeholder="Colle un lien YouTube, Insta…"
              className="tinput flex-1"
              style={{
                minWidth: 0,
              }}
            />
          </div>
          {exerciseView.video && exerciseView.video.trim() && (
            <a
              href={
                exerciseView.video.trim().match(/^https?:\/\//)
                  ? exerciseView.video.trim()
                  : 'https://' + exerciseView.video.trim()
              }
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ac w-full py-2.5 mt-2.5 flex items-center justify-center gap-2 text-[14px]"
            >
              <PlayIcon size={14} fill="currentColor" />
              {' Ouvrir la vidéo'}
            </a>
          )}
          <p className="text-[10.5px] faint mt-2 leading-relaxed">
            Pour revoir l'exécution ou des conseils. Le lien s'ouvre aussi pendant la séance via le
            menu ⋯.
          </p>
        </div>
        <div className="lbl mb-2">Note définitive</div>
        <div className="card p-4 mb-5">
          <textarea
            value={exerciseNoteDraft}
            onChange={(p) => {
              setExerciseNoteDraft(p.target.value);
              setExerciseDirty(true);
            }}
            rows={2}
            className="tinput w-full resize-none"
            placeholder="ex. Coudes serrés, banc incliné 30°…"
          />
        </div>
        <div className="text-center">
          <ConfirmButton
            onConfirm={() => {
              zzFreeze([exerciseDraft.id]);
              setExercises((p) => p.filter((m) => m.id !== exerciseDraft.id));
              setLastOpenedExerciseId(null);
              setExerciseDraft(null);
              setExerciseDirty(false);
            }}
            className="text-[13px] py-2 px-4"
            label="Retirer de la bibliothèque ?"
          >
            <span
              style={{
                color: '#E5484D',
              }}
            >
              Supprimer l'exercice
            </span>
          </ConfirmButton>
          <p className="text-[10.5px] faint mt-1">L'historique de tes séances n'est pas affecté.</p>
        </div>
        {exerciseDirty && (
          <div
            className="fixed bottom-0 left-0 right-0 z-40 px-5 pb-[max(env(safe-area-inset-bottom),16px)] pt-3"
            style={{
              background: 'linear-gradient(to top, var(--bg) 62%, transparent)',
            }}
          >
            <div className="max-w-md mx-auto">
              <button
                onClick={save}
                disabled={zzDup}
                className="btn-ac w-full py-3.5 disabled:opacity-45"
              >
                Enregistrer les modifications
              </button>
            </div>
          </div>
        )}
        {unsavedChangesOpen && (
          <div
            className="fixed inset-0 z-[60] flex items-end justify-center"
            style={{
              background: 'var(--overlay)',
            }}
            onClick={() => setUnsavedChangesOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-t-3xl p-5 pb-8"
              style={{
                background: 'var(--surface)',
              }}
              onClick={(p) => p.stopPropagation()}
            >
              <div className="text-[16px] font-semibold tracking-tight mb-1">
                Modifications non enregistrées
              </div>
              <p className="text-[13px] sub mb-4 leading-relaxed">
                Tu as changé cet exercice sans enregistrer. Que veux-tu faire ?
              </p>
              <button
                onClick={() => {
                  setUnsavedChangesOpen(false);
                  save();
                }}
                className="btn-ac w-full py-3 mb-2"
              >
                Enregistrer
              </button>
              <button
                onClick={() => {
                  setUnsavedChangesOpen(false);
                  openExercise(exerciseView.id);
                  setEditing(false);
                }}
                className="w-full py-3 rounded-xl text-[14px] font-medium"
                style={{
                  background: 'var(--surface2)',
                  color: '#E5484D',
                }}
              >
                Abandonner les modifications
              </button>
              <button
                onClick={() => setUnsavedChangesOpen(false)}
                className="w-full py-2.5 text-[13px] sub mt-1"
              >
                Continuer l'édition
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const muscle = u ? null : muscleOptions.find((m) => m.id === exerciseView.muscle);
  const equip = u || c ? null : zzEqAll.find((m) => m.id === exerciseView.equip);
  const cardio = u ? CARDIO_TYPES.find((m) => m.id === exerciseView.cardioType) : null;
  const tags = [cardio, c ? { l: 'Durée' } : null, muscle, equip].filter(Boolean);
  const video = (exerciseView.video || '').trim();
  const note = (exerciseNoteDraft || '').trim();

  return (
    <div className="px-5 pt-5 pb-32">
      <button onClick={closeExercise} className="flex items-center gap-1 text-[13px] sub mb-4">
        <ChevronLeftIcon size={15} />
        {' Exercices'}
      </button>
      <div className="flex items-start justify-between gap-3">
        <h1
          className="data font-bold uppercase tracking-tight leading-[0.9] mb-1 flex items-center gap-2 min-w-0"
          style={{
            fontSize: 'clamp(28px, 7.5vw, 38px)',
          }}
        >
          {u && <HeartPulseIcon size={20} className="acc shrink-0" />}
          {c && <TimerIcon size={20} className="acc shrink-0" />}
          {exerciseView.name}
        </h1>
        <button onClick={openEdit} className="pill shrink-0 active-dim">
          Modifier
        </button>
      </div>
      <p className="text-[12.5px] sub mt-1">
        {o.sessions}
        {' séance'}
        {o.sessions > 1 ? 's' : ''}
        {o.lastDate ? (
          <span>
            {' · dernière fois '}
            {formatShortDateRaw(o.lastDate)}
          </span>
        ) : null}
      </p>
      <div className="flex flex-wrap gap-1.5 mt-2.5 mb-5">
        {tags.map((t) => (
          <span
            key={t.l}
            className="text-[12px] sub rounded-full px-2.5 py-1"
            style={{ background: 'var(--surface2)' }}
          >
            {t.l}
          </span>
        ))}
      </div>
      {(note || video) && (
        <div className="card p-4 mb-5 space-y-3">
          {note && (
            <p className="text-[13px] flex gap-2 leading-snug">
              <PinIcon size={14} className="acc shrink-0 mt-0.5" />
              <span className="whitespace-pre-wrap">{note}</span>
            </p>
          )}
          {video && (
            <a
              href={/^https?:\/\//.test(video) ? video : 'https://' + video}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-[13px] font-semibold acc"
            >
              <PlayIcon size={14} fill="currentColor" />
              {' Ouvrir la vidéo'}
            </a>
          )}
        </div>
      )}
      <div className="lbl mb-2">Progression</div>
      <div className="card p-4 mb-5">
        {u ? (
          o.speedSeries.length < 2 && o.cardioDurSeries.length < 2 ? (
            <p className="text-[12px] faint">
              Au moins 2 séances sont nécessaires pour tracer la courbe.
            </p>
          ) : (
            <>
              {o.speedSeries.length >= 2 && (
                <>
                  <div className="text-[11px] sub mb-1.5">Vitesse max (km/h)</div>
                  <ProgressChart points={o.speedSeries} unit="km/h" />
                </>
              )}
              {o.cardioDurSeries.length >= 2 && (
                <div className={o.speedSeries.length >= 2 ? 'mt-4' : ''}>
                  <div className="text-[11px] sub mb-1.5">Durée max</div>
                  <ProgressChart points={o.cardioDurSeries} fmt={(p) => formatMinSec(p)} />
                </div>
              )}
            </>
          )
        ) : c ? (
          <>
            <div className="text-[11px] sub mb-1.5">Meilleur temps par séance</div>
            <ProgressChart points={o.timedSeries} fmt={(p) => formatMinSec(p)} />
          </>
        ) : (
          (() => {
            let zc = zzChart(
              exercises.some((zq) => zq.id === exerciseView.id)
                ? '#' + exerciseView.id
                : exerciseView,
              zzSel,
              exerciseView.id,
            );
            let zp = (zq) =>
              zzSetSel({
                ex: zc.ex,
                progId: zq,
                routineId: '__all',
              });
            let zr = (zq) =>
              zzSetSel({
                ex: zc.ex,
                progId: zc.pid,
                routineId: zq,
              });
            if (zc.progs.length === 0) {
              return (
                <p className="text-[12px] faint">Aucune séance enregistrée pour cet exercice.</p>
              );
            } else {
              return (
                <>
                  {zc.progs.length > 1 ? (
                    <div
                      className="flex gap-1.5 overflow-x-auto pb-1 mb-1.5"
                      style={{
                        scrollbarWidth: 'none',
                      }}
                    >
                      {[
                        ...zc.progs.map((zq) => (
                          <button
                            key={zq.id}
                            onClick={() => zp(zq.id)}
                            className="pill shrink-0"
                            style={
                              zc.pid === zq.id
                                ? {
                                    background: 'var(--ac)',
                                    color: 'var(--onac)',
                                  }
                                : undefined
                            }
                          >
                            {zq.name}
                          </button>
                        )),
                        <button
                          key={'__all'}
                          onClick={() => zp('__all')}
                          className="pill shrink-0"
                          style={
                            zc.pid === '__all'
                              ? {
                                  background: 'var(--ac)',
                                  color: 'var(--onac)',
                                }
                              : undefined
                          }
                        >
                          Tout
                        </button>,
                      ]}
                    </div>
                  ) : null}
                  {zc.routs.length > 1 ? (
                    <div
                      className="flex gap-1.5 overflow-x-auto pb-1 mb-2.5"
                      style={{
                        scrollbarWidth: 'none',
                      }}
                    >
                      {[
                        <button
                          key={'__all'}
                          onClick={() => zr('__all')}
                          className="pill shrink-0"
                          style={
                            zc.rid === '__all'
                              ? {
                                  background: 'var(--ac)',
                                  color: 'var(--onac)',
                                }
                              : undefined
                          }
                        >
                          Toutes les séances
                        </button>,
                        ...zc.routs.map((zq) => (
                          <button
                            key={zq.id}
                            onClick={() => zr(zq.id)}
                            className="pill shrink-0"
                            style={
                              zc.rid === zq.id
                                ? {
                                    background: 'var(--ac)',
                                    color: 'var(--onac)',
                                  }
                                : undefined
                            }
                          >
                            {zq.name}
                          </button>
                        )),
                      ]}
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] sub">Charge ({weightUnit})</span>
                    {zc.best > 0 ? (
                      <span className="text-[11px] faint">
                        {'max '}
                        {zc.best} {weightUnit}
                      </span>
                    ) : null}
                  </div>
                  <ProgressChart points={zc.points} unit={weightUnit} />
                  <p className="text-[10px] faint mt-2 leading-relaxed">
                    {zc.noFloor
                      ? 'Aucune fourchette de reps définie ici : toutes les séries comptent.'
                      : `${zc.kept} s\u00e9ance${zc.kept > 1 ? 's' : ''} retenue${zc.kept > 1 ? 's' : ''} sur ${zc.total} \u00b7 une s\u00e9rie ne compte que si ses reps atteignent la fourchette de la s\u00e9ance.`}
                  </p>
                </>
              );
            }
          })()
        )}
      </div>
      <div className="lbl mb-2">Records</div>
      <div className="card p-4 mb-5">
        {u ? (
          o.maxSpeed == null && o.maxDurSec == null ? (
            <p className="text-[13px] faint">Aucune session enregistrée pour l'instant.</p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <div
                className="rounded-xl p-3 text-center"
                style={{
                  background: 'var(--surface2)',
                }}
              >
                <div className="data text-xl">{o.maxSpeed ?? '—'}</div>
                <div className="lbl mt-1">Vitesse max km/h</div>
              </div>
              <div
                className="rounded-xl p-3 text-center"
                style={{
                  background: 'var(--surface2)',
                }}
              >
                <div className="data text-xl">
                  {o.maxDurSec != null ? formatMinSec(o.maxDurSec) : '—'}
                </div>
                <div className="lbl mt-1">Durée max</div>
              </div>
            </div>
          )
        ) : c ? (
          o.maxTimedSec == null ? (
            <p className="text-[13px] faint">
              Aucune session enregistrée pour l'instant. Tes records de durée apparaîtront ici.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <div
                className="rounded-xl p-3 text-center"
                style={{
                  background: 'var(--surface2)',
                }}
              >
                <div className="data text-xl acc">{formatMinSec(o.maxTimedSec)}</div>
                <div className="lbl mt-1">Meilleur temps</div>
              </div>
              <div
                className="rounded-xl p-3 text-center"
                style={{
                  background: 'var(--surface2)',
                }}
              >
                <div className="data text-xl">{formatMinSec(o.totalTimedSec)}</div>
                <div className="lbl mt-1">Temps cumulé</div>
              </div>
            </div>
          )
        ) : o.table.length === 0 ? (
          <p className="text-[13px] faint">
            Aucune série enregistrée pour l'instant. Tes records par nombre de reps apparaîtront
            ici.
          </p>
        ) : (
          <div>
            {o.bestSet && (
              <div className="mb-3 pb-3 hl-b">
                <span className="data text-2xl acc">
                  {o.bestSet.weight} {weightUnit}
                </span>
                <span className="text-xs sub ml-2">
                  {'× '}
                  {o.bestSet.reps}
                  {' · meilleure charge · '}
                  {formatDayMonth(o.bestSet.date)}
                </span>
              </div>
            )}
            {o.table.map(([p, m]) => (
              <div key={p} className="flex items-center justify-between py-1.5">
                <span className="text-[13px] sub">
                  {p}
                  {' rep'}
                  {p > 1 ? 's' : ''}
                </span>
                <span className="data text-[15px]">
                  {m.weight} {weightUnit}{' '}
                  <span className="text-[10.5px] faint font-normal ml-1">
                    {formatDayMonth(m.date)}
                  </span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
      {(() => {
        let p = zzM(
          exercises.some((zq) => zq.id === exerciseView.id) ? '#' + exerciseView.id : exerciseView,
        );
        let m = history
          .map((_) => {
            let v = _.exercises.find((k) => p(k));
            if (!v || !v.sets?.length) {
              return null;
            } else {
              return {
                date: _.date,
                sets: v.sets,
                wName: _.name || 'Séance libre',
                program: _.program || null,
                routineId: _.routineId || null,
                note: v.sessionNote || null,
              };
            }
          })
          .filter(Boolean);
        if (!m.length) {
          return null;
        }
        let x = [...new Set(m.map((_) => _.wName))];
        let w = [...new Set(m.map((_) => _.program).filter(Boolean))];
        let N = m.filter((_) =>
          exerciseHistoryFilter === 'all'
            ? true
            : exerciseHistoryFilter.startsWith('s:')
              ? _.wName === exerciseHistoryFilter.slice(2)
              : exerciseHistoryFilter.startsWith('p:')
                ? _.program === exerciseHistoryFilter.slice(2)
                : true,
        );
        return (
          <>
            <div className="flex items-baseline justify-between mb-2">
              <span className="lbl">Historique</span>
              <span className="text-[10.5px] faint">
                {N.length}
                {' séance'}
                {N.length > 1 ? 's' : ''}
              </span>
            </div>
            {(x.length > 1 || w.length > 0) && (
              <div
                className="flex gap-1.5 overflow-x-auto pb-1.5 mb-1 -mx-5 px-5"
                style={{
                  scrollbarWidth: 'none',
                  WebkitOverflowScrolling: 'touch',
                }}
              >
                <button
                  onClick={() => setExerciseHistoryFilter('all')}
                  className="pill shrink-0"
                  style={
                    exerciseHistoryFilter === 'all'
                      ? {
                          background: 'var(--ac)',
                          color: 'var(--onac)',
                          borderColor: 'var(--ac)',
                        }
                      : {}
                  }
                >
                  Tout
                </button>
                {w.map((_) => (
                  <button
                    key={'p' + _}
                    onClick={() => setExerciseHistoryFilter('p:' + _)}
                    className="pill shrink-0"
                    style={
                      exerciseHistoryFilter === 'p:' + _
                        ? {
                            background: 'var(--ac)',
                            color: 'var(--onac)',
                            borderColor: 'var(--ac)',
                          }
                        : {}
                    }
                  >
                    {_}
                  </button>
                ))}
                {x.map((_) => (
                  <button
                    key={'s' + _}
                    onClick={() => setExerciseHistoryFilter('s:' + _)}
                    className="pill shrink-0"
                    style={
                      exerciseHistoryFilter === 's:' + _
                        ? {
                            background: 'var(--ac)',
                            color: 'var(--onac)',
                            borderColor: 'var(--ac)',
                          }
                        : {}
                    }
                  >
                    {_}
                  </button>
                ))}
              </div>
            )}
            <div className="card p-4 mb-5">
              {N.length === 0 ? (
                <p className="text-[12.5px] faint py-1">Aucune séance pour ce filtre.</p>
              ) : (
                N.slice(0, exerciseHistoryLimit).map((_, v) => (
                  <div
                    key={v}
                    className={`py-2.5 ${v < Math.min(N.length, exerciseHistoryLimit) - 1 ? 'hl-b' : ''}`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[12px] font-medium truncate">
                        {_.wName}
                        {_.program ? (
                          <span className="faint font-normal">
                            {' · '}
                            {_.program}
                          </span>
                        ) : (
                          ''
                        )}
                      </span>
                      <span className="text-[10.5px] faint shrink-0">
                        {formatShortDate(_.date)}
                      </span>
                    </div>
                    <div className="data text-[14px] sub tracking-wide mt-1">
                      {_.sets.map((k) => formatSet(k)).join('   ')}
                    </div>
                    {_.note && <div className="text-[10.5px] faint italic mt-1">{_.note}</div>}
                  </div>
                ))
              )}
              {N.length > exerciseHistoryLimit && (
                <button
                  onClick={() => setExerciseHistoryLimit((_) => _ + 20)}
                  className="w-full pt-3 text-[12.5px] acc font-medium"
                >
                  Voir plus ({N.length - exerciseHistoryLimit}
                  {' restantes)'}
                </button>
              )}
            </div>
          </>
        );
      })()}
      {!note && !video && (
        <button onClick={openEdit} className="w-full py-3 text-[13px] font-medium acc active-dim">
          + Ajouter une note ou un lien vidéo
        </button>
      )}
    </div>
  );
}
