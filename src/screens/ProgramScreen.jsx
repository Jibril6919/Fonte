// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import {
  ArrowUpDownIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PencilIcon,
  PinIcon,
  PlusIcon,
  Share2Icon,
  Trash2Icon,
} from 'lucide-react';
import { ConfirmButton } from '../components/ui';
import { MuscleBreakdown } from '../components/MuscleBreakdown';
import { WEEKDAYS } from '../data/constants';
import { todayWeekday } from '../lib/dates';
import { SwipeToDelete } from '../components/SwipeToDelete';
import { uid, uniqueSessionName } from '../data/catalog';

export function ProgramScreen({
  setNewRoutineDay,
  updateProgram,
  setProgramNav,
  newRoutineName,
  setReorderMode,
  programsView,
  setProgramsView,
  setCoachingTab,
  newRoutineDay,
  athletes,
  setProgramNameDraft,
  swipeProps,
  openAthlete,
  currentProgram,
  setPrograms,
  setSettings,
  setSpace,
  setTab,
  settings,
  setNewRoutineName,
  shareProgram,
  muscleBreakdownOf,
  longPressProps,
  setLibraryTab,
  programNameDraft,
}) {
  return (
    <div className="px-5 pt-5 pb-32">
      <button
        onClick={() => {
          if (currentProgram.forAthlete) {
            let o = athletes.find((u) => u.id === currentProgram.forAthlete);
            setProgramNav({});
            setLibraryTab('programs');
            setSpace('coaching');
            setCoachingTab('athletes');
            setTab('athletes');
            if (o) {
              openAthlete(o);
            }
            return;
          }
          setProgramNav({});
        }}
        className="flex items-center gap-1 text-[13px] sub mb-4"
      >
        <ChevronLeftIcon size={15} />{' '}
        {currentProgram.forAthlete
          ? '@' +
            ((athletes.find((o) => o.id === currentProgram.forAthlete) || {}).username ||
              'Mes coachés')
          : 'Programmes'}
      </button>
      <div className="flex items-center justify-between mb-5">
        {programNameDraft !== null ? (
          <input
            autoFocus
            value={programNameDraft}
            onChange={(o) => setProgramNameDraft(o.target.value)}
            onBlur={() => {
              let o = programNameDraft.trim();
              if (o && o !== currentProgram.name) {
                updateProgram(currentProgram.id, (u) => ({
                  ...u,
                  name: o,
                }));
              }
              setProgramNameDraft(null);
            }}
            onKeyDown={(o) => {
              if (o.key === 'Enter') {
                o.currentTarget.blur();
              }
              if (o.key === 'Escape') {
                setProgramNameDraft(null);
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
            onClick={() => setProgramNameDraft(currentProgram.name)}
            className="text-left flex-1 min-w-0 active-dim"
          >
            <h1
              className="data font-bold uppercase tracking-tight leading-[0.9] truncate"
              style={{
                fontSize: 'clamp(30px, 8vw, 40px)',
              }}
            >
              {currentProgram.name}
            </h1>
            {currentProgram.fromCoach ? (
              <span className="text-[10px] flex items-center gap-1 mt-1 acc font-semibold">
                Programme de ton coach
              </span>
            ) : (
              <span className="text-[10px] faint flex items-center gap-1 mt-1">
                <PencilIcon size={9} />
                {' toucher pour renommer'}
              </span>
            )}
          </button>
        )}
        <div className="flex items-center gap-1">
          {currentProgram.routines.length > 1 && !currentProgram.fromCoach && (
            <button
              onClick={() => setReorderMode('routines')}
              className="text-xs sub px-2 py-1.5 active-dim flex items-center gap-1"
              aria-label="Réorganiser les séances"
            >
              <ArrowUpDownIcon size={16} />
            </button>
          )}
          <button
            onClick={() => shareProgram(currentProgram)}
            className="text-xs sub px-2 py-1.5 active-dim flex items-center gap-1"
            aria-label="Partager"
          >
            <Share2Icon size={16} />
          </button>
          <ConfirmButton
            onConfirm={() => {
              setPrograms((o) => o.filter((u) => u.id !== currentProgram.id));
              setProgramNav({});
            }}
            className="text-xs faint px-2 py-1.5"
            label="Supprimer ?"
          >
            <Trash2Icon size={16} />
          </ConfirmButton>
        </div>
      </div>
      {!currentProgram.solo && (
        <button
          onClick={() =>
            setSettings((o) => ({
              ...o,
              followedProgramId:
                o.followedProgramId === currentProgram.id ? null : currentProgram.id,
            }))
          }
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-medium mb-5 active-dim"
          style={
            settings.followedProgramId === currentProgram.id
              ? {
                  background: 'var(--hl-b)',
                  color: 'var(--ac)',
                  border: '1px solid var(--ac)',
                }
              : {
                  background: 'var(--surface2)',
                  border: '1px solid transparent',
                }
          }
        >
          {settings.followedProgramId === currentProgram.id ? (
            <>
              <CheckIcon size={15} />
              {" Programme suivi — seul affiché à l'accueil"}
            </>
          ) : (
            <>
              <PinIcon size={15} />
              {' Suivre ce programme'}
            </>
          )}
        </button>
      )}
      {currentProgram.routines.some((o) => o.exercises.length > 0) && (
        <MuscleBreakdown
          breakdown={muscleBreakdownOf(currentProgram.routines.flatMap((o) => o.exercises))}
          extra={{
            value: currentProgram.routines.length,
            label: currentProgram.routines.length > 1 ? 'séances' : 'séance',
          }}
        />
      )}
      {currentProgram.forAthlete && (
        <div className="card p-3 mb-3">
          <p className="text-[11.5px] leading-relaxed">
            <span className="acc font-semibold">
              Programme pour @
              {(athletes.find((o) => o.id === currentProgram.forAthlete) || {}).username ||
                'ton athlète'}
            </span>
            <br />
            <span className="faint">Chaque modification lui est envoyée automatiquement.</span>
          </p>
        </div>
      )}
      <div className="seg mb-3">
        <button
          onClick={() => setProgramsView('week')}
          className={programsView === 'week' ? 'on' : ''}
        >
          Semaine
        </button>
        <button
          onClick={() => setProgramsView('list')}
          className={programsView === 'list' ? 'on' : ''}
        >
          Liste
        </button>
      </div>
      {programsView === 'week' ? (
        <div className="card overflow-hidden mb-4">
          {WEEKDAYS.map((o) => {
            let u = currentProgram.routines.filter((p) => (p.days || []).includes(o.i));
            let c = o.i === todayWeekday();
            return (
              <div key={o.i} className="flex items-stretch hl-b">
                <div
                  className="w-[86px] shrink-0 px-3 py-3 flex flex-col justify-center"
                  style={{
                    borderRight: '1px solid var(--hairline)',
                  }}
                >
                  <div
                    className="text-[13px] font-semibold"
                    style={
                      c
                        ? {
                            color: 'var(--ac)',
                          }
                        : {}
                    }
                  >
                    {o.l}
                  </div>
                  {c && <div className="text-[9.5px] faint">Aujourd'hui</div>}
                </div>
                <div className="flex-1 min-w-0 p-2 space-y-1.5">
                  {u.map((p) => (
                    <button
                      key={p.id}
                      onClick={() =>
                        setProgramNav({
                          programId: currentProgram.id,
                          routineId: p.id,
                        })
                      }
                      className="w-full flex items-center gap-2 rounded-xl px-3 py-2.5 text-left active-dim"
                      style={{
                        background: 'var(--surface2)',
                      }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-[13.5px] font-semibold tracking-tight truncate">
                          {p.name}
                        </div>
                        <div className="text-[10.5px] faint">
                          {p.exercises.length}
                          {' exercice'}
                          {p.exercises.length > 1 ? 's' : ''}
                        </div>
                      </div>
                      <ChevronRightIcon size={14} className="faint shrink-0" />
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      setNewRoutineDay(o.i);
                      setNewRoutineName('');
                    }}
                    className="w-full rounded-xl py-2.5 text-[12.5px] font-medium active-dim flex items-center justify-center gap-1.5"
                    style={
                      u.length
                        ? {
                            color: 'var(--faint)',
                          }
                        : {
                            border: '1px dashed var(--hairline2)',
                            color: 'var(--sub)',
                          }
                    }
                  >
                    <PlusIcon size={13} />
                    {' Ajouter'}
                  </button>
                </div>
              </div>
            );
          })}
          {(() => {
            let o = currentProgram.routines.filter((u) => !(u.days || []).length);
            if (o.length) {
              return (
                <div
                  className="p-3"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  <div className="lbl mb-2">Sans jour attribué</div>
                  <div className="space-y-1.5">
                    {o.map((u) => (
                      <button
                        key={u.id}
                        onClick={() =>
                          setProgramNav({
                            programId: currentProgram.id,
                            routineId: u.id,
                          })
                        }
                        className="w-full flex items-center gap-2 rounded-xl px-3 py-2.5 text-left active-dim"
                        style={{
                          background: 'var(--surface)',
                        }}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-[13.5px] font-semibold tracking-tight truncate">
                            {u.name}
                          </div>
                          <div className="text-[10.5px] faint">
                            {u.exercises.length}
                            {' exercice'}
                            {u.exercises.length > 1 ? 's' : ''}
                            {' · touche pour attribuer un jour'}
                          </div>
                        </div>
                        <ChevronRightIcon size={14} className="faint shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              );
            } else {
              return null;
            }
          })()}
        </div>
      ) : (
        <>
          <div
            className={currentProgram.routines.length > 0 ? 'card overflow-hidden mb-4' : 'mb-4'}
          >
            {currentProgram.routines.map((o) => (
              <SwipeToDelete
                key={o.id}
                {...swipeProps('rout-' + o.id)}
                onDelete={() =>
                  updateProgram(currentProgram.id, (u) => {
                    u.routines = u.routines.filter((c) => c.id !== o.id);
                    return u;
                  })
                }
              >
                <button
                  {...(currentProgram.routines.length > 1 && !currentProgram.fromCoach
                    ? longPressProps(() => {
                        globalThis.zzRtLP = Date.now();
                        setReorderMode('routines');
                      })
                    : {})}
                  onClick={() => {
                    if (Date.now() - (globalThis.zzRtLP || 0) < 800) {
                      return;
                    }
                    setProgramNav({
                      programId: currentProgram.id,
                      routineId: o.id,
                    });
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-3.5 hl-b text-left active-dim select-none"
                  style={{
                    WebkitUserSelect: 'none',
                  }}
                >
                  <div>
                    <div className="text-[15px] font-medium tracking-tight">{o.name}</div>
                    <div className="text-xs sub mt-0.5">
                      {o.exercises.length}
                      {' exercice'}
                      {o.exercises.length > 1 ? 's' : ''}
                      {(o.days || []).length
                        ? ` \xB7 ${o.days
                            .slice()
                            .sort((u, c) => u - c)
                            .map((u) => WEEKDAYS[u].s)
                            .join(', ')}`
                        : ''}
                    </div>
                  </div>
                  <ChevronRightIcon size={17} className="faint" />
                </button>
              </SwipeToDelete>
            ))}
          </div>
          {currentProgram.routines.length > 1 && !currentProgram.fromCoach && (
            <p className="text-[10.5px] faint -mt-2 mb-4">
              Appui long sur une séance pour réorganiser · glisser à gauche : supprimer.
            </p>
          )}
        </>
      )}
      {newRoutineName !== null ? (
        <div className="flex gap-2">
          <input
            autoFocus
            value={newRoutineName}
            onChange={(o) => setNewRoutineName(o.target.value)}
            onKeyDown={(o) => {
              if (o.key === 'Enter' && newRoutineName.trim()) {
                updateProgram(currentProgram.id, (u) => {
                  u.routines.push({
                    id: uid(),
                    name: uniqueSessionName(u.routines, newRoutineName),
                    exercises: [],
                    days: newRoutineDay != null ? [newRoutineDay] : [],
                  });
                  return u;
                });
                setNewRoutineName(null);
                setNewRoutineDay(null);
              }
            }}
            placeholder={
              newRoutineDay != null
                ? `S\xE9ance du ${WEEKDAYS[newRoutineDay].l.toLowerCase()}\u2026`
                : 'Ex. Push, Pull, Legs…'
            }
            className="tinput flex-1"
          />
          <button
            onClick={() => {
              if (!newRoutineName.trim()) {
                setNewRoutineName(null);
                setNewRoutineDay(null);
                return;
              }
              updateProgram(currentProgram.id, (o) => {
                o.routines.push({
                  id: uid(),
                  name: uniqueSessionName(o.routines, newRoutineName),
                  exercises: [],
                  days: newRoutineDay != null ? [newRoutineDay] : [],
                });
                return o;
              });
              setNewRoutineName(null);
              setNewRoutineDay(null);
            }}
            className="btn-ac px-4"
          >
            OK
          </button>
        </div>
      ) : currentProgram.fromCoach ? null : (
        <button
          onClick={() => {
            setNewRoutineDay(null);
            setNewRoutineName('');
          }}
          className="text-[14px] font-medium acc py-2"
        >
          + Nouvelle séance
        </button>
      )}
    </div>
  );
}
