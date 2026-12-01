// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import { Tick } from '../lib/clock';
import { formatDuration, formatShortDate, todayLabel } from '../lib/format';
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  FlameIcon,
  HistoryIcon,
  Link2Icon,
  MenuIcon,
  MinusIcon,
  PencilIcon,
  PlayIcon,
  PlusIcon,
  RulerIcon,
  TargetIcon,
  TimerIcon,
  XIcon,
} from 'lucide-react';
import { AddExerciseSheet } from '../components/AddExerciseSheet';
import { ConfirmButton } from '../components/ui';
import { startOfWeek, todayWeekday } from '../lib/dates';
import { WEEKDAYS } from '../data/constants';
import { sessionVolume } from '../lib/utils';
import { locale } from '../i18n/index';
import { IconFood } from '../components/icons';

export function WorkoutScreen({
  goalStreak,
  activeSession,
  setKeepUnvalidatedSets,
  setProgramNav,
  renderExerciseCard,
  cancelSession,
  supersetBlocks,
  weekProgress,
  exercises,
  myPrograms,
  setOpenedHistoryId,
  setProfilePage,
  history,
  exerciseRanking,
  setSessionMinimized,
  statsForWeek,
  openNewBodyEntry,
  setSpaceSwitcherOpen,
  setNutritionPageOpen,
  setExpandedProgramId,
  weightUnit,
  setHistoryWeekFilter,
  adjustRest,
  muscleOptions,
  expandedProgramId,
  addPickedExercise,
  setHistoryFilterOpen,
  setFinishSheetOpen,
  openWeekReview,
  addExerciseOpen,
  restLeft,
  reviews,
  setSaveToProgram,
  soloSessions,
  addMuscle,
  lastWorkout,
  badges,
  setExercises,
  setSpace,
  setTab,
  settings,
  sessionMinimized,
  calorieTarget,
  goalProgram,
  user,
  setAddExerciseOpen,
  weeklyGoal,
  startSession,
  setHistoryDayFilter,
  homePrograms,
  nextRoutine,
  followedProgram,
  stopRest,
  setLibraryTab,
  zzAddEq,
  zzAlimShow,
  zzAlimSub,
  zzEqAll,
  zzFsCard,
  zzRecOf,
  zzRet,
  zzSetAlim,
  zzWk,
}) {
  return activeSession && !sessionMinimized ? (
    <div className="pb-32">
      <header
        className="sticky top-0 z-20 px-5 pb-3 hl-b blur-head"
        style={{
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 14px)',
          marginTop: 'calc(-1 * env(safe-area-inset-top, 0px))',
        }}
      >
        <div className="flex items-end justify-between">
          <div className="flex items-end gap-2.5">
            <span
              className="rec-dot w-2 h-2 rounded-full mb-2.5"
              style={{
                background: 'var(--ac)',
              }}
            />
            <span className="data text-[40px] leading-none font-bold tabular-nums">
              <Tick>{(now) => formatDuration(now - activeSession.startTime)}</Tick>
            </span>
            {(() => {
              let o = activeSession.exercises.some((c) => (c.sets || []).some((p) => p.done));
              let u =
                activeSession.exercises.length > 0 &&
                activeSession.exercises.every((c) => (c.sets || []).every((p) => p.done));
              if (!activeSession.lastSetAt || !o || u) {
                return null;
              } else {
                return (
                  <span
                    className="flex items-center gap-1 mb-1 sub"
                    title="Depuis la dernière série validée"
                  >
                    <TimerIcon size={13} />
                    <span className="data text-[15px] tabular-nums">
                      <Tick>{(now) => formatDuration(now - activeSession.lastSetAt)}</Tick>
                    </span>
                  </span>
                );
              }
            })()}
          </div>
          <div className="flex items-center gap-1.5 mb-0.5">
            <button
              onClick={() => {
                setSessionMinimized(true);
                let z = zzRet.current;
                zzRet.current = null;
                if (z) {
                  setSpace(z.k);
                  setTab(z.t);
                }
              }}
              className="p-2 sub active-dim"
              aria-label="Réduire la séance"
              title="Réduire — la séance continue"
            >
              <ChevronDownIcon size={20} />
            </button>
            <button
              onClick={() => {
                setFinishSheetOpen(true);
                setSaveToProgram(false);
                setKeepUnvalidatedSets(true);
              }}
              className="btn-ac px-4 py-2"
            >
              Terminer
            </button>
          </div>
        </div>
        <div className="text-xs sub mt-1.5 truncate">
          {activeSession.name}
          {activeSession.program ? (
            <span className="faint">
              {' · '}
              {activeSession.program}
            </span>
          ) : (
            ''
          )}
        </div>
        {activeSession.rest && (
          <div className="mt-2.5">
            <div className="flex items-center gap-2">
              <button onClick={() => adjustRest(-15)} className="rest-btn">
                <MinusIcon size={14} />
              </button>
              <Tick>
                {(now) => {
                  let Es = restLeft(now);
                  return (
                    <div
                      className={`data text-[26px] leading-none tabular-nums flex-1 text-center ${Es <= 0 ? 'acc rec-dot' : ''}`}
                    >
                      {Es > 0 ? formatDuration(Es) : 'Go !'}
                    </div>
                  );
                }}
              </Tick>
              <button onClick={() => adjustRest(15)} className="rest-btn">
                <PlusIcon size={14} />
              </button>
              <button onClick={stopRest} className="rest-btn">
                <XIcon size={14} />
              </button>
            </div>
            <div
              className="h-0.5 mt-2 rounded-full overflow-hidden"
              style={{
                background: 'var(--surface2)',
              }}
            >
              <Tick>
                {(now) => (
                  <div
                    className="h-full rounded-full"
                    style={{
                      background: 'var(--ac)',
                      width: `${Math.max(0, Math.min(100, (restLeft(now) / (activeSession.rest.duration * 1000)) * 100))}%`,
                      transition: 'width 1s linear',
                    }}
                  />
                )}
              </Tick>
            </div>
          </div>
        )}
      </header>
      <div className="px-3 pt-3 space-y-3">
        {supersetBlocks(activeSession.exercises).map((o, u) =>
          o.length > 1 ? (
            <div key={'b' + u} className="ss-wrap">
              <div className="lbl acc mb-1.5 flex items-center gap-1">
                <Link2Icon size={10} />
                {' Superset'}
              </div>
              <div className="space-y-2">{o.map(renderExerciseCard)}</div>
            </div>
          ) : (
            renderExerciseCard(o[0])
          ),
        )}
        {addExerciseOpen ? (
          <AddExerciseSheet
            exercises={exercises}
            muscles={muscleOptions}
            onAddMuscle={addMuscle}
            equips={zzEqAll}
            onAddEquip={zzAddEq}
            showRpe={settings.showRpe}
            multi
            recent={zzRecOf(exercises)}
            onPick={addPickedExercise}
            onCreateRotation={(o, u) => {
              if (u === 'lib') {
                setExercises((c) => [...c, o]);
                return;
              }
              setExercises((c) => [...c, o]);
              addPickedExercise(o, 1, false, null);
              setAddExerciseOpen(false);
            }}
            onCancel={() => setAddExerciseOpen(false)}
          />
        ) : (
          <button
            onClick={() => setAddExerciseOpen(true)}
            className="card w-full py-3.5 text-[14px] font-medium acc active-dim"
          >
            + Ajouter un exercice
          </button>
        )}
        <p className="text-center text-[10.5px] faint pt-1">
          Appui long sur un exercice pour réorganiser.
        </p>
        <div className="pt-1 text-center">
          <ConfirmButton
            onConfirm={cancelSession}
            className="text-xs faint py-2 px-4"
            label="Abandonner sans enregistrer ?"
          >
            Annuler la séance
          </ConfirmButton>
        </div>
      </div>
    </div>
  ) : (
    <div className="pb-32 wide-cols">
      <div className="px-5 pt-5 pb-1">
        <div className="flex items-start justify-between">
          <h1
            className="data font-bold leading-[0.82] tracking-tight"
            style={{
              fontSize: 'clamp(64px, 22vw, 92px)',
              color: 'var(--ac)',
            }}
          >
            FONTE
          </h1>
          {user && (
            <button
              onClick={() => setSpaceSwitcherOpen(true)}
              className="relative p-2 -mr-2 mt-1 sub active-dim shrink-0"
              aria-label="Coaching"
            >
              <MenuIcon size={24} />
              {badges.coaching > 0 && (
                <span
                  className="absolute top-0 right-0 min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center text-[9px] font-bold"
                  style={{
                    background: 'var(--ac)',
                    color: 'var(--onac)',
                  }}
                >
                  {badges.coaching}
                </span>
              )}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 mt-2.5">
          <span
            className="h-px flex-1"
            style={{
              background: 'var(--hairline2)',
            }}
          />
          <p className="text-[11px] sub capitalize tracking-wide">{todayLabel()}</p>
        </div>
      </div>
      {zzFsCard()}
      {zzWk.count > 0 ? (
        <div className="px-5 mt-5">
          <div className="flex items-center justify-between mb-2">
            <span className="lbl">Cette semaine</span>
            <span className="text-[11px] acc font-semibold flex items-center gap-0.5">
              {'Historique '}
              <ChevronRightIcon size={12} />
            </span>
          </div>
          <button
            onClick={() => {
              setHistoryWeekFilter(startOfWeek(Date.now()));
              setHistoryDayFilter(null);
              setHistoryFilterOpen(false);
              setTab('profile');
              setProfilePage('history');
            }}
            className="card w-full text-left active-dim overflow-hidden"
          >
            <div className="grid grid-cols-3">
              <div className="px-4 pt-2 pb-3.5">
                <div className="data text-[30px] leading-none">{zzWk.count}</div>
                <div className="lbl mt-1.5">séance{zzWk.count > 1 ? 's' : ''}</div>
                {zzWk.live && (
                  <div className="text-[10.5px] acc font-medium mt-1">dont 1 en cours</div>
                )}
              </div>
              <div
                className="px-3 pt-2 pb-3.5"
                style={{
                  borderLeft: '1px solid var(--hairline)',
                }}
              >
                <div className="data text-[30px] leading-none">{zzWk.sets}</div>
                <div className="lbl mt-1.5">séries</div>
              </div>
              <div
                className="px-3 pt-2 pb-3.5"
                style={{
                  borderLeft: '1px solid var(--hairline)',
                }}
              >
                <div className="data text-[30px] leading-none tabular-nums">
                  {formatDuration(zzWk.dur)}
                </div>
                <div className="lbl mt-1.5">temps</div>
              </div>
            </div>
          </button>
        </div>
      ) : lastWorkout ? (
        <div className="px-5 mt-5">
          <button
            onClick={() => {
              setHistoryWeekFilter(startOfWeek(lastWorkout.date));
              setHistoryDayFilter(null);
              setHistoryFilterOpen(false);
              setTab('profile');
              setProfilePage('history');
            }}
            className="card w-full text-left active-dim px-4 py-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="data text-[22px] leading-none">Nouvelle semaine</div>
                <p className="text-[12px] sub mt-2">Aucune séance depuis lundi</p>
                {((lw) =>
                  lw.count > 0 && (
                    <p className="text-[12px] faint mt-1 truncate">
                      <span>Semaine dernière</span>
                      {' · '}
                      {String(lw.count)} séance{lw.count > 1 ? 's' : ''}
                      {' · '}
                      {formatDuration(lw.dur)}
                    </p>
                  ))(statsForWeek(startOfWeek(startOfWeek(Date.now()) - 86400000)))}
              </div>
              <ChevronRightIcon size={16} className="faint shrink-0" />
            </div>
          </button>
        </div>
      ) : (
        <div className="px-5 mt-5">
          <div className="card px-4 py-5 text-center">
            <div className="data text-[26px] leading-none">Première séance</div>
            <p className="text-[12px] sub mt-2">
              Lance une séance libre ou choisis un programme ci-dessous.
            </p>
          </div>
        </div>
      )}
      {weekProgress && (
        <div className="px-5 mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="lbl flex items-center gap-1.5">
              <TargetIcon size={12} className="acc" />
              {' Objectif de la semaine'}
            </span>
            {goalStreak > 0 && (
              <span
                className="text-[11px] font-semibold flex items-center gap-1"
                style={{
                  color: 'var(--ac)',
                }}
              >
                <FlameIcon size={12} fill="currentColor" /> {goalStreak}
                {' sem.'}
              </span>
            )}
          </div>
          <div className="card w-full px-4 py-3.5 text-left block">
            <div className="flex items-baseline gap-2 mb-2">
              <span className="data text-[28px] leading-none">{weekProgress.done}</span>
              <span className="text-[14px] sub">
                {'/ '}
                {weekProgress.target}
                {' séance'}
                {weekProgress.target > 1 ? 's' : ''}
              </span>
              {weekProgress.met && (
                <span className="text-[11px] font-semibold acc ml-auto flex items-center gap-1">
                  <CheckIcon size={13} strokeWidth={3} />
                  {' Atteint'}
                </span>
              )}
            </div>
            <div
              className="h-2 rounded-full overflow-hidden"
              style={{
                background: 'var(--surface2)',
              }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.min(100, (weekProgress.done / weekProgress.target) * 100)}%`,
                  background: 'var(--ac)',
                  transition: 'width .3s ease',
                }}
              />
            </div>
            {!weekProgress.met &&
              (() => {
                let o = weekProgress.target - weekProgress.done;
                let u = history[0]?.date;
                let c = u ? Math.floor((Date.now() - u) / 86400000) : null;
                let p = goalStreak > 0;
                return (
                  <div
                    className="flex items-center gap-2.5 rounded-2xl px-3 py-2.5 mt-3"
                    style={{
                      background: p
                        ? 'color-mix(in srgb, #E5A23D 13%, transparent)'
                        : 'var(--surface2)',
                    }}
                  >
                    <FlameIcon
                      size={15}
                      className="shrink-0"
                      style={{
                        color: p ? '#E5A23D' : 'var(--faint)',
                      }}
                      fill={p ? '#E5A23D' : 'none'}
                    />
                    <div className="min-w-0">
                      <div
                        className="text-[12.5px] font-semibold leading-tight"
                        style={
                          p
                            ? {
                                color: '#E5A23D',
                              }
                            : {}
                        }
                      >
                        {'Plus que '}
                        {o}
                        {' séance'}
                        {o > 1 ? 's' : ''}
                        {' pour valider ta semaine'}
                      </div>
                      {(p || (c != null && c >= 2)) && (
                        <div
                          className="text-[10.5px] mt-0.5"
                          style={{
                            color: p
                              ? 'color-mix(in srgb, #E5A23D 70%, var(--sub))'
                              : 'var(--faint)',
                          }}
                        >
                          {p ? `S\xE9rie de ${goalStreak} sem. en jeu` : ''}
                          {p && c != null && c >= 2 ? ' · ' : ''}
                          {c != null && c >= 2 ? `derni\xE8re s\xE9ance il y a ${c} j` : ''}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            {weeklyGoal.type === 'program' && goalProgram && (
              <p className="text-[10.5px] faint mt-2">
                {'Programme « '}
                {goalProgram.name}
                {' »'}
              </p>
            )}
          </div>
        </div>
      )}
      {(() => {
        let o = settings.reviewsOn && !reviews.find((c) => c.weekStart === startOfWeek(Date.now()));
        let u = settings.bodyTracking;
        if (!o && !u) {
          return null;
        } else {
          return (
            <div className="px-5 mt-4">
              <div className={`grid ${o && u ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5`}>
                {o && (
                  <button
                    onClick={() => {
                      setTab('profile');
                      openWeekReview(startOfWeek(Date.now()));
                      setProfilePage('reviews');
                    }}
                    className="card px-3.5 py-3 text-left active-dim flex items-center gap-2.5"
                  >
                    <PencilIcon size={17} className="acc shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold leading-tight">
                        Bilan de la semaine
                      </div>
                      <div className="text-[10.5px] sub mt-0.5">À rédiger</div>
                    </div>
                  </button>
                )}
                {u && (
                  <button
                    onClick={() => {
                      setTab('profile');
                      setProfilePage('body');
                      openNewBodyEntry();
                    }}
                    className="card px-3.5 py-3 text-left active-dim flex items-center gap-2.5"
                  >
                    <RulerIcon size={17} className="acc shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold leading-tight">
                        Nouveau relevé
                      </div>
                      <div className="text-[10.5px] sub mt-0.5">Poids, mesures…</div>
                    </div>
                  </button>
                )}
              </div>
            </div>
          );
        }
      })()}
      {exerciseRanking && (
        <div className="px-5 mt-4">
          <div className="card px-4 py-3.5 flex items-center gap-3">
            <HistoryIcon size={20} className="acc shrink-0" />
            <div className="min-w-0">
              <div className="lbl mb-0.5">Il y a un an</div>
              <div className="text-[13px]">
                <span className="font-medium">{exerciseRanking.now.name}</span>
                <span className="sub">
                  {' : '}
                  {exerciseRanking.old.weight} {settings.unit || 'kg'}
                  {' × '}
                  {exerciseRanking.old.reps}
                  {' → '}
                </span>
                <span className="data acc">
                  {exerciseRanking.now.weight} {settings.unit || 'kg'}
                  {' × '}
                  {exerciseRanking.now.reps}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="px-5 mt-4">
        <button
          onClick={() => startSession(null, null)}
          className="btn-ac w-full flex items-center justify-center gap-2 py-4 text-[15px]"
        >
          <PlayIcon size={16} fill="currentColor" />
          {' Démarrer une séance libre'}
        </button>
      </div>
      <div className="px-5 mt-8">
        {followedProgram ? (
          <>
            <div className="flex items-center justify-between mb-2">
              <span className="lbl">Programme suivi</span>
              <button
                onClick={() => {
                  setProgramNav({});
                  setLibraryTab('programs');
                  setTab('programs');
                }}
                className="text-[11px] acc font-semibold flex items-center gap-0.5"
              >
                {'Gérer '}
                <ChevronRightIcon size={12} />
              </button>
            </div>
            <div className="card overflow-hidden">
              <div className="px-4 pt-3 pb-3">
                <div className="text-[17px] font-bold tracking-tight truncate">
                  {followedProgram.name}
                </div>
                <div className="text-[11.5px] sub mt-0.5">
                  {followedProgram.routines.length}
                  {' séance'}
                  {followedProgram.routines.length > 1 ? 's' : ''}
                  {(() => {
                    let o = followedProgram.routines.reduce((u, c) => u + c.exercises.length, 0);
                    if (o > 0) {
                      return ` \xB7 ${o} exercice${o > 1 ? 's' : ''}`;
                    } else {
                      return '';
                    }
                  })()}
                </div>
              </div>
              {(() => {
                if (followedProgram.routines.some((u) => (u.days || []).length)) {
                  let u = todayWeekday();
                  return (
                    <div>
                      {WEEKDAYS.map((c) => {
                        let p = followedProgram.routines.filter((x) =>
                          (x.days || []).includes(c.i),
                        );
                        let m = c.i === u;
                        return (
                          <div key={c.i} className="flex items-stretch hl-t">
                            <div
                              className="w-[74px] shrink-0 px-3 py-2.5 flex flex-col justify-center"
                              style={{
                                borderRight: '1px solid var(--hairline)',
                              }}
                            >
                              <div
                                className="text-[12.5px] font-semibold"
                                style={
                                  m
                                    ? {
                                        color: 'var(--ac)',
                                      }
                                    : {}
                                }
                              >
                                {c.s}
                              </div>
                              {m && <div className="text-[9px] faint">Aujourd'hui</div>}
                            </div>
                            <div className="flex-1 min-w-0 p-1.5 space-y-1.5">
                              {p.length === 0 ? (
                                <div className="px-2.5 py-2.5 text-[12px] faint">Repos</div>
                              ) : (
                                p.map((x) => {
                                  let w = nextRoutine && nextRoutine.routine.id === x.id;
                                  return (
                                    <button
                                      key={x.id}
                                      onClick={() => startSession(x, followedProgram.name)}
                                      className="w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left active-dim"
                                      style={
                                        w
                                          ? {
                                              background:
                                                'color-mix(in srgb, var(--ac) 12%, transparent)',
                                              border:
                                                '1px solid color-mix(in srgb, var(--ac) 45%, transparent)',
                                            }
                                          : {
                                              background: 'var(--surface2)',
                                              border: '1px solid transparent',
                                            }
                                      }
                                    >
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-[13.5px] font-semibold tracking-tight truncate">
                                            {x.name}
                                          </span>
                                          {w && (
                                            <span
                                              className="text-[8.5px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded shrink-0"
                                              style={{
                                                background: 'var(--ac)',
                                                color: 'var(--onac)',
                                              }}
                                            >
                                              Suggérée
                                            </span>
                                          )}
                                        </div>
                                        {x.exercises.length > 0 && (
                                          <div className="text-[10.5px] faint truncate mt-0.5">
                                            {x.exercises.length}
                                            {' exercice'}
                                            {x.exercises.length > 1 ? 's' : ''}
                                          </div>
                                        )}
                                      </div>
                                      <span
                                        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                                        style={{
                                          background: 'var(--ac)',
                                        }}
                                      >
                                        <PlayIcon
                                          size={12}
                                          fill="var(--onac)"
                                          style={{
                                            color: 'var(--onac)',
                                            marginLeft: 1,
                                          }}
                                        />
                                      </span>
                                    </button>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        );
                      })}
                      {(() => {
                        let q = followedProgram.routines.filter((x) => !(x.days || []).length);
                        if (q.length) {
                          return (
                            <div className="hl-t">
                              <div className="px-3 pt-2.5 text-[11px] faint">Sans jour fixe</div>
                              <div className="p-1.5 space-y-1.5">
                                {q.map((x) => {
                                  let w = nextRoutine && nextRoutine.routine.id === x.id;
                                  return (
                                    <button
                                      key={x.id}
                                      onClick={() => startSession(x, followedProgram.name)}
                                      className="w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left active-dim"
                                      style={
                                        w
                                          ? {
                                              background:
                                                'color-mix(in srgb, var(--ac) 12%, transparent)',
                                              border:
                                                '1px solid color-mix(in srgb, var(--ac) 45%, transparent)',
                                            }
                                          : {
                                              background: 'var(--surface2)',
                                              border: '1px solid transparent',
                                            }
                                      }
                                    >
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-[13.5px] font-semibold tracking-tight truncate">
                                            {x.name}
                                          </span>
                                          {w && (
                                            <span
                                              className="text-[8.5px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded shrink-0"
                                              style={{
                                                background: 'var(--ac)',
                                                color: 'var(--onac)',
                                              }}
                                            >
                                              Suggérée
                                            </span>
                                          )}
                                        </div>
                                        {x.exercises.length > 0 && (
                                          <div className="text-[10.5px] faint truncate mt-0.5">
                                            {x.exercises.length}
                                            {' exercice'}
                                            {x.exercises.length > 1 ? 's' : ''}
                                          </div>
                                        )}
                                      </div>
                                      <span
                                        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                                        style={{
                                          background: 'var(--ac)',
                                        }}
                                      >
                                        <PlayIcon
                                          size={12}
                                          fill="var(--onac)"
                                          style={{
                                            color: 'var(--onac)',
                                            marginLeft: 1,
                                          }}
                                        />
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        } else {
                          return null;
                        }
                      })()}
                    </div>
                  );
                }
                return (
                  <div className="px-2.5 pb-2.5 space-y-1.5">
                    {followedProgram.routines.length === 0 && (
                      <p className="text-[12.5px] faint py-2 px-1.5">
                        Aucune séance. Ajoute-en dans l'onglet Programmes.
                      </p>
                    )}
                    {followedProgram.routines.map((u) => {
                      let c = nextRoutine && nextRoutine.routine.id === u.id;
                      return (
                        <button
                          key={u.id}
                          onClick={() => startSession(u, followedProgram.name)}
                          className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-left active-dim"
                          style={
                            c
                              ? {
                                  background: 'color-mix(in srgb, var(--ac) 12%, transparent)',
                                  border:
                                    '1px solid color-mix(in srgb, var(--ac) 45%, transparent)',
                                }
                              : {
                                  background: 'var(--surface2)',
                                  border: '1px solid transparent',
                                }
                          }
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[14.5px] font-semibold tracking-tight truncate">
                                {u.name}
                              </span>
                              {c && (
                                <span
                                  className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded shrink-0"
                                  style={{
                                    background: 'var(--ac)',
                                    color: 'var(--onac)',
                                  }}
                                >
                                  Suggérée
                                </span>
                              )}
                            </div>
                            {u.exercises.length > 0 && (
                              <div className="text-[11px] faint truncate mt-0.5">
                                {u.exercises.map((p) => p.name).join(' · ')}
                              </div>
                            )}
                          </div>
                          <span
                            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                            style={{
                              background: 'var(--ac)',
                            }}
                          >
                            <PlayIcon
                              size={14}
                              fill="var(--onac)"
                              style={{
                                color: 'var(--onac)',
                                marginLeft: 1,
                              }}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between mb-2">
              <span className="lbl">Mes programmes</span>
              <button
                onClick={() => {
                  setProgramNav({});
                  setLibraryTab('programs');
                  setTab('programs');
                }}
                className="text-[11px] acc font-semibold flex items-center gap-0.5"
              >
                {'Gérer '}
                <ChevronRightIcon size={12} />
              </button>
            </div>
            <div className="card overflow-hidden">
              {myPrograms.length === 0 && soloSessions.length === 0 ? (
                <button
                  onClick={() => setTab('programs')}
                  className="w-full px-4 py-5 text-center active-dim"
                >
                  <PlusIcon size={22} className="acc mx-auto mb-1.5" />
                  <div className="text-[14px] font-medium">Créer un programme</div>
                  <div className="text-[12px] sub mt-0.5">
                    Organise tes séances (Push, Pull, Legs…)
                  </div>
                </button>
              ) : myPrograms.length === 0 ? (
                <p className="text-[12.5px] faint px-4 pb-3.5 pt-1">
                  Aucun programme. Tu as des séances seules ci-dessous.
                </p>
              ) : (
                <div>
                  {homePrograms.map((o) => {
                    let u = expandedProgramId === o.id;
                    let c = o.routines.reduce((p, m) => p + m.exercises.length, 0);
                    return (
                      <div key={o.id} className="card overflow-hidden">
                        <button
                          onClick={() => setExpandedProgramId(u ? null : o.id)}
                          className="w-full flex items-center gap-3 px-4 py-3.5 text-left active-dim"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="text-[16px] font-semibold tracking-tight">{o.name}</div>
                            <div className="text-[11.5px] sub mt-0.5">
                              {o.routines.length}
                              {' séance'}
                              {o.routines.length > 1 ? 's' : ''}
                              {c > 0 && (
                                <span className="faint">
                                  {' · '}
                                  {c}
                                  {' exercice'}
                                  {c > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                          </div>
                          <ChevronRightIcon
                            size={18}
                            className="faint shrink-0"
                            style={{
                              transform: u ? 'rotate(90deg)' : 'none',
                              transition: 'transform .18s ease',
                            }}
                          />
                        </button>
                        {u && (
                          <div className="px-2.5 pb-2.5 pt-0.5 space-y-1.5">
                            {o.routines.length === 0 && (
                              <p className="text-[12.5px] faint py-2 px-1.5">
                                Aucune séance. Ajoute-en dans l'onglet Programmes.
                              </p>
                            )}
                            {o.routines.map((p) => (
                              <button
                                key={p.id}
                                onClick={() => startSession(p, o.name)}
                                className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-left active-dim"
                                style={{
                                  background: 'var(--surface2)',
                                }}
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="text-[14.5px] font-medium tracking-tight">
                                    {p.name}
                                  </div>
                                  {p.exercises.length > 0 && (
                                    <div className="text-[11px] faint truncate mt-0.5">
                                      {p.exercises.map((m) => m.name).join(' · ')}
                                    </div>
                                  )}
                                </div>
                                <span
                                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                                  style={{
                                    background: 'var(--ac)',
                                  }}
                                >
                                  <PlayIcon
                                    size={14}
                                    fill="var(--onac)"
                                    style={{
                                      color: 'var(--onac)',
                                      marginLeft: 1,
                                    }}
                                  />
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
      {soloSessions.length > 0 && (
        <div className="px-5 mt-8">
          <div className="card overflow-hidden">
            <div className="px-4 pt-3.5 pb-1">
              <span className="lbl">Séances seules</span>
            </div>
            <div className="px-2.5 pb-2.5 space-y-1.5">
              {soloSessions.map(({ prog, routine }) => (
                <button
                  key={prog.id}
                  onClick={() => startSession(routine, null)}
                  disabled={routine.exercises.length === 0}
                  className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-left active-dim disabled:opacity-50"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-[14.5px] font-semibold tracking-tight truncate">
                      {prog.name}
                    </div>
                    <div className="text-[11px] faint mt-0.5 truncate">
                      {routine.exercises.length === 0
                        ? 'Vide — ajoute des exercices'
                        : routine.exercises.map((c) => c.name).join(' · ')}
                    </div>
                  </div>
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      background: 'var(--ac)',
                    }}
                  >
                    <PlayIcon
                      size={14}
                      fill="var(--onac)"
                      style={{
                        color: 'var(--onac)',
                        marginLeft: 1,
                      }}
                    />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {lastWorkout && (
        <div className="px-5 mt-8">
          <div className="lbl mb-2">Dernière séance</div>
          <button
            onClick={() => {
              setOpenedHistoryId(lastWorkout.id);
              setHistoryWeekFilter(null);
              setHistoryDayFilter(null);
              setTab('profile');
              setProfilePage('history');
            }}
            className="card w-full text-left active-dim overflow-hidden"
          >
            <div className="px-4 py-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-semibold tracking-tight truncate">
                  {lastWorkout.name}
                </span>
                <span className="text-[11px] faint shrink-0">
                  {formatShortDate(lastWorkout.date)}
                </span>
              </div>
              <div className="flex items-center gap-4 mt-2">
                <span className="text-[12px] sub">
                  <span className="data text-[17px] text-[var(--text)]">
                    {formatDuration(lastWorkout.duration)}
                  </span>
                </span>
                <span className="text-[12px] sub">
                  <span className="data text-[17px] text-[var(--text)]">
                    {lastWorkout.exercises.reduce((o, u) => o + u.sets.length, 0)}
                  </span>
                  {' séries'}
                </span>
                {sessionVolume(lastWorkout) > 0 && (
                  <span className="text-[12px] sub">
                    <span className="data text-[17px] text-[var(--text)]">
                      {Math.round(sessionVolume(lastWorkout)).toLocaleString(locale())}
                    </span>{' '}
                    {weightUnit}
                  </span>
                )}
              </div>
            </div>
          </button>
        </div>
      )}
      {zzAlimShow && (
        <div className="px-5 mt-8">
          <button
            onClick={() => zzSetAlim(true)}
            className="card w-full flex items-center gap-3 px-4 py-3.5 text-left active-dim"
          >
            <span
              className="tile"
              style={{
                background: 'color-mix(in srgb, #E09A55 16%, transparent)',
                color: '#E09A55',
              }}
            >
              <IconFood />
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-[14.5px] font-semibold tracking-tight">Alimentation</div>
              <div className="text-[11.5px] sub">{zzAlimSub()}</div>
            </div>
            <ChevronRightIcon size={16} className="faint shrink-0" />
          </button>
        </div>
      )}
      {!zzAlimShow && settings.modules?.dietOn === true && !settings.dietPlan?.meals?.length && (
        <div className="px-5 mt-8">
          <button
            onClick={() => setNutritionPageOpen(true)}
            className="card w-full flex items-center gap-3 px-4 py-3.5 text-left active-dim"
          >
            <span
              className="tile"
              style={{
                background: 'color-mix(in srgb, #E09A55 16%, transparent)',
                color: '#E09A55',
              }}
            >
              <IconFood />
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-[14.5px] font-semibold tracking-tight">Nutrition</div>
              <div className="text-[11.5px] sub">
                {calorieTarget
                  ? `${calorieTarget.target.toLocaleString(locale())} kcal / j \xB7 ${calorieTarget.scenario === 'cut' ? 'Sèche' : calorieTarget.scenario === 'bulk' ? 'Prise de masse' : 'Maintien'}`
                  : 'Calcule tes besoins et découvre tes macros'}
              </div>
            </div>
            <ChevronRightIcon size={16} className="faint shrink-0" />
          </button>
        </div>
      )}
    </div>
  );
}
