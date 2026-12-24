// Page d'un programme : sa semaine (« + » sur un jour pour choisir ses séances) ou sa liste.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import { useState } from 'react';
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
import { DaySheet } from '../components/DaySheet';
import { toggleDay } from '../lib/weekPlan';

export function ProgramScreen({
  updateProgram,
  setProgramNav,
  newRoutineName,
  setReorderMode,
  programsView,
  setProgramsView,
  setCoachingTab,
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
  // jour dont on choisit les séances (feuille ouverte par « + »)
  const [day, setDay] = useState(null);
  const noDay = currentProgram.routines.filter((r) => !(r.days || []).length);
  const openRoutine = (r) => setProgramNav({ programId: currentProgram.id, routineId: r.id });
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
          {WEEKDAYS.map((d) => {
            const list = currentProgram.routines.filter((r) => (r.days || []).includes(d.i));
            const today = d.i === todayWeekday();
            return (
              <div
                key={d.i}
                className="flex items-center gap-2 pl-4 pr-1.5 hl-b last:border-b-0"
                style={{ minHeight: 48 }}
              >
                <span
                  className="w-[76px] shrink-0 text-[13.5px] font-semibold"
                  style={{
                    color: today ? 'var(--ac)' : list.length ? 'var(--text)' : 'var(--sub)',
                  }}
                >
                  {d.l}
                </span>
                <div className="flex-1 min-w-0 py-1">
                  {list.length === 0 && <div className="text-[13px] faint">Repos</div>}
                  {list.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => openRoutine(r)}
                      className="block w-full py-1.5 text-left active-dim"
                    >
                      <span className="block text-[15px] font-semibold tracking-tight truncate">
                        {r.name}
                      </span>
                      <span className="block text-[12px] sub mt-0.5 truncate">
                        {r.exercises.length
                          ? r.exercises.map((e) => e.name).join(' · ')
                          : 'Vide — ajoute des exercices'}
                      </span>
                    </button>
                  ))}
                </div>
                {!currentProgram.fromCoach && (
                  <button
                    onClick={() => setDay(d.i)}
                    className="w-11 h-11 shrink-0 flex items-center justify-center sub active-dim"
                    aria-label={`Séances du ${d.l.toLowerCase()}`}
                  >
                    <PlusIcon size={19} />
                  </button>
                )}
              </div>
            );
          })}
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
      {programsView === 'week' && noDay.length > 0 && (
        <>
          <div className="lbl mb-2">Sans jour</div>
          <div className="card overflow-hidden mb-4">
            {noDay.map((r) => (
              <button
                key={r.id}
                onClick={() => openRoutine(r)}
                className="w-full flex items-center gap-2 px-4 py-3 text-left active-dim hl-b last:border-b-0"
              >
                <span className="flex-1 min-w-0">
                  <span className="block text-[15px] font-semibold tracking-tight truncate">
                    {r.name}
                  </span>
                  <span className="block text-[12px] sub mt-0.5 truncate">
                    {r.exercises.length
                      ? r.exercises.map((e) => e.name).join(' · ')
                      : 'Vide — ajoute des exercices'}
                  </span>
                </span>
                <ChevronRightIcon size={16} className="faint shrink-0" />
              </button>
            ))}
          </div>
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
                    days: [],
                  });
                  return u;
                });
                setNewRoutineName(null);
              }
            }}
            placeholder="Ex. Push, Pull, Legs…"
            className="tinput flex-1"
          />
          <button
            onClick={() => {
              if (!newRoutineName.trim()) {
                setNewRoutineName(null);
                return;
              }
              updateProgram(currentProgram.id, (o) => {
                o.routines.push({
                  id: uid(),
                  name: uniqueSessionName(o.routines, newRoutineName),
                  exercises: [],
                  days: [],
                });
                return o;
              });
              setNewRoutineName(null);
            }}
            className="btn-ac px-4"
          >
            OK
          </button>
        </div>
      ) : currentProgram.fromCoach ? null : (
        <button
          onClick={() => {
            setNewRoutineName('');
          }}
          className="text-[14px] font-medium acc py-2"
        >
          + Nouvelle séance
        </button>
      )}
      {day !== null && (
        <DaySheet
          day={day}
          routines={currentProgram.routines}
          onToggle={(id) =>
            updateProgram(currentProgram.id, (p) => ({
              ...p,
              routines: p.routines.map((r) => (r.id === id ? toggleDay(r, day) : r)),
            }))
          }
          onCreate={(name) =>
            updateProgram(currentProgram.id, (p) => ({
              ...p,
              routines: [
                ...p.routines,
                {
                  id: uid(),
                  name: uniqueSessionName(p.routines, name),
                  exercises: [],
                  days: [day],
                },
              ],
            }))
          }
          onClose={() => setDay(null)}
        />
      )}
    </div>
  );
}
