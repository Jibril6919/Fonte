// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import { ScreenHeader } from '../components/ScreenHeader';
import { Segmented } from '../components/ui';
import { SwipeToDelete } from '../components/SwipeToDelete';
import { CheckIcon, ChevronRightIcon, DownloadIcon, RepeatIcon, SearchIcon } from 'lucide-react';
import { uid } from '../data/catalog';
import { CreateExerciseForm } from '../components/CreateExerciseForm';
import { RotationEditor } from '../components/RotationEditor';

export function ProgramsListScreen({
  setProgramNav,
  createSoloSession,
  setProgramToast,
  c,
  libraryTab,
  exercises,
  myPrograms,
  openExercise,
  setSpaceSwitcherOpen,
  newExerciseFormOpen,
  markSeen,
  newProgramName,
  rotationEditorOpen,
  setRotationEditorOpen,
  swipeProps,
  muscleOptions,
  p,
  setImportCode,
  setNewProgramName,
  soloSessions,
  addMuscle,
  badges,
  seen,
  setExercises,
  setPrograms,
  settings,
  u,
  setNewExerciseFormOpen,
  user,
  setExerciseSearch,
  newSoloSessionName,
  exerciseSearch,
  setNewSoloSessionName,
  setLibraryTab,
  setImportSheetOpen,
  zzAddEq,
  zzEqAll,
  zzExoMus,
  zzFlt,
  zzSetExoMus,
}) {
  return (
    <div className="pb-32">
      <ScreenHeader
        title={libraryTab === 'programs' ? 'Programmes' : 'Exercices'}
        right={
          <Segmented
            options={[
              {
                v: 'programs',
                l: 'Prog.',
              },
              {
                v: 'exos',
                l: 'Exos',
              },
            ]}
            value={libraryTab}
            onChange={(m) => {
              setLibraryTab(m);
              setNewExerciseFormOpen(false);
            }}
          />
        }
        onMenu={user || settings.goalsOn ? () => setSpaceSwitcherOpen(true) : null}
        badge={badges.coaching}
      />
      <div className="px-5">
        {libraryTab === 'programs' ? (
          <>
            {myPrograms.length === 0 && soloSessions.length === 0 && (
              <p className="text-[13px] faint py-2 mb-2">
                Crée ton premier programme, puis ajoute tes séances (Push, Pull, Legs…).
              </p>
            )}
            {myPrograms.length > 0 && <div className="lbl mb-2">Mes programmes</div>}
            <div className={myPrograms.length > 0 ? 'card overflow-hidden mb-4' : 'mb-2'}>
              {myPrograms.map((m) => (
                <SwipeToDelete
                  key={m.id}
                  {...swipeProps('prog-' + m.id)}
                  onDelete={() => setPrograms((x) => x.filter((w) => w.id !== m.id))}
                >
                  <button
                    onClick={() => {
                      setProgramNav({
                        programId: m.id,
                      });
                      if (m.fromCoach) {
                        markSeen(m.id);
                      }
                    }}
                    className={
                      'w-full flex items-center justify-between px-3.5 py-3.5 hl-b text-left active-dim' +
                      (settings.followedProgramId === m.id ? ' hot' : '')
                    }
                    style={
                      settings.followedProgramId === m.id
                        ? {
                            background: 'color-mix(in srgb, var(--ac) 12%, transparent)',
                          }
                        : undefined
                    }
                  >
                    <div className="min-w-0">
                      <div className="text-[15px] font-medium tracking-tight flex items-center gap-2">
                        <span
                          className="truncate"
                          style={
                            settings.followedProgramId === m.id
                              ? {
                                  color: 'var(--ac)',
                                  fontWeight: 600,
                                }
                              : undefined
                          }
                        >
                          {m.name}
                        </span>
                        {settings.followedProgramId === m.id && (
                          <span
                            className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded shrink-0 flex items-center gap-1"
                            style={{
                              background: 'var(--ac)',
                              color: 'var(--onac)',
                            }}
                          >
                            <CheckIcon size={9} />
                            Suivi
                          </span>
                        )}
                        {m.fromCoach && (
                          <span
                            className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded shrink-0"
                            style={{
                              background: 'var(--hl-b)',
                              color: 'var(--ac)',
                            }}
                          >
                            Coach
                          </span>
                        )}
                        {m.fromCoach && m.coachUpdatedAt > ((seen.progs || {})[m.id] || 0) && (
                          <span
                            className="w-[15px] h-[15px] rounded-full flex items-center justify-center text-[9px] font-bold shrink-0"
                            style={{
                              background: 'var(--ac)',
                              color: 'var(--onac)',
                            }}
                          >
                            1
                          </span>
                        )}
                      </div>
                      <div className="text-xs sub mt-0.5">
                        {m.routines.length}
                        {' séance'}
                        {m.routines.length > 1 ? 's' : ''}
                      </div>
                    </div>
                    <ChevronRightIcon size={17} className="faint shrink-0" />
                  </button>
                </SwipeToDelete>
              ))}
            </div>
            {newProgramName !== null ? (
              <div className="mb-2">
                <div className="flex gap-2">
                  <input
                    autoFocus
                    value={newProgramName}
                    onChange={(m) => setNewProgramName(m.target.value)}
                    onKeyDown={(m) => {
                      if (m.key === 'Enter' && newProgramName.trim()) {
                        setPrograms((x) => [
                          ...x,
                          {
                            id: uid(),
                            name: newProgramName.trim(),
                            routines: [],
                          },
                        ]);
                        setNewProgramName(null);
                      }
                    }}
                    placeholder="Ex. PPL ×2, Full body…"
                    className="tinput flex-1"
                  />
                  <button
                    onClick={() => {
                      if (!newProgramName.trim()) {
                        return setNewProgramName(null);
                      }
                      setPrograms((m) => [
                        ...m,
                        {
                          id: uid(),
                          name: newProgramName.trim(),
                          routines: [],
                        },
                      ]);
                      setNewProgramName(null);
                    }}
                    className="btn-ac px-4"
                  >
                    OK
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setNewProgramName('')}
                  className="text-[14px] font-medium acc py-2"
                >
                  + Nouveau programme
                </button>
                <button
                  onClick={() => {
                    setImportSheetOpen(true);
                    setImportCode('');
                    setProgramToast(null);
                  }}
                  className="text-[14px] font-medium sub py-2 flex items-center gap-1.5"
                >
                  <DownloadIcon size={14} />
                  {' Importer'}
                </button>
              </div>
            )}
            <div className="mt-7">
              <div className="lbl mb-1">Séances seules</div>
              <p className="text-[11px] faint mb-2 leading-relaxed">
                Une séance autonome (ex. cardio + abdo) qui s'affiche directement sur l'accueil et
                se lance d'un tap.
              </p>
              <div className={soloSessions.length > 0 ? 'card overflow-hidden mb-2' : 'mb-2'}>
                {soloSessions.map(({ prog, routine }) => (
                  <SwipeToDelete
                    key={prog.id}
                    {...swipeProps('solo-' + prog.id)}
                    onDelete={() => setPrograms((w) => w.filter((N) => N.id !== prog.id))}
                  >
                    <button
                      onClick={() =>
                        setProgramNav({
                          programId: prog.id,
                          routineId: routine.id,
                        })
                      }
                      className="w-full flex items-center justify-between px-3.5 py-3.5 hl-b text-left active-dim"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="text-[15px] font-medium tracking-tight truncate">
                          {prog.name}
                        </div>
                        <div className="text-xs sub mt-0.5">
                          {routine.exercises.length}
                          {' exercice'}
                          {routine.exercises.length > 1 ? 's' : ''}
                        </div>
                      </div>
                      <ChevronRightIcon size={17} className="faint shrink-0" />
                    </button>
                  </SwipeToDelete>
                ))}
              </div>
              {newSoloSessionName !== null ? (
                <div className="flex gap-2">
                  <input
                    autoFocus
                    value={newSoloSessionName}
                    onChange={(m) => setNewSoloSessionName(m.target.value)}
                    onKeyDown={(m) => {
                      if (m.key === 'Enter') {
                        createSoloSession();
                      }
                      if (m.key === 'Escape') {
                        setNewSoloSessionName(null);
                      }
                    }}
                    placeholder="Ex. Cardio + abdo, Mobilité…"
                    className="tinput flex-1"
                  />
                  <button onClick={createSoloSession} className="btn-ac px-4">
                    OK
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setNewSoloSessionName('')}
                  className="text-[14px] font-medium acc py-2"
                >
                  + Nouvelle séance seule
                </button>
              )}
            </div>
            {(myPrograms.length > 0 || soloSessions.length > 0) && (
              <p className="text-[10.5px] faint mt-3">
                Glisse une ligne vers la gauche pour supprimer.
              </p>
            )}
          </>
        ) : (
          <>
            <div className="relative mb-3">
              <SearchIcon size={15} className="faint absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={exerciseSearch}
                onChange={(m) => setExerciseSearch(m.target.value)}
                placeholder="Rechercher…"
                className="tinput w-full"
                style={{
                  paddingLeft: 38,
                }}
              />
            </div>
            <div
              className="flex gap-1.5 overflow-x-auto pb-0.5 -mx-5 px-5 mb-3"
              style={{
                scrollbarWidth: 'none',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              <button
                onClick={() => zzSetExoMus(null)}
                className="pill shrink-0"
                style={
                  zzExoMus
                    ? undefined
                    : {
                        background: 'var(--ac)',
                        color: 'var(--onac)',
                      }
                }
              >
                Tous
              </button>
              {muscleOptions.map((zq) => (
                <button
                  key={zq.id}
                  onClick={() => zzSetExoMus(zzExoMus === zq.id ? null : zq.id)}
                  className="pill shrink-0"
                  style={
                    zzExoMus === zq.id
                      ? {
                          background: 'var(--ac)',
                          color: 'var(--onac)',
                        }
                      : undefined
                  }
                >
                  {zq.l}
                </button>
              ))}
              <button
                onClick={() => zzSetExoMus(zzExoMus === 'cardio' ? null : 'cardio')}
                className="pill shrink-0"
                style={
                  zzExoMus === 'cardio'
                    ? {
                        background: 'var(--ac)',
                        color: 'var(--onac)',
                      }
                    : undefined
                }
              >
                Cardio
              </button>
            </div>
            {newExerciseFormOpen ? (
              <div className="mb-4">
                <CreateExerciseForm
                  exercises={exercises}
                  muscles={muscleOptions}
                  onAddMuscle={addMuscle}
                  equips={zzEqAll}
                  onAddEquip={zzAddEq}
                  onCreate={(m) => {
                    setExercises((x) => [...x, m]);
                    setNewExerciseFormOpen(false);
                  }}
                  onUseExisting={(m) => {
                    setNewExerciseFormOpen(false);
                    openExercise(m.id);
                  }}
                  onCancel={() => setNewExerciseFormOpen(false)}
                />
              </div>
            ) : rotationEditorOpen ? (
              <div className="mb-4">
                <RotationEditor
                  equips={zzEqAll}
                  onAddEquip={zzAddEq}
                  exercises={exercises}
                  muscles={muscleOptions}
                  onCreateExo={(m) => setExercises((x) => [...x, m])}
                  onCreate={(m) => {
                    setExercises((x) => [...x, m]);
                    setRotationEditorOpen(false);
                  }}
                  onCancel={() => setRotationEditorOpen(false)}
                />
              </div>
            ) : (
              <div className="flex items-center gap-4 mb-2">
                <button
                  onClick={() => setNewExerciseFormOpen(true)}
                  className="text-[14px] font-medium acc py-1.5"
                >
                  + Nouvel exercice
                </button>
                <button
                  onClick={() => setRotationEditorOpen(true)}
                  className="text-[14px] font-medium sub py-1.5 flex items-center gap-1.5"
                >
                  <RepeatIcon size={14} />
                  {' Roulement'}
                </button>
              </div>
            )}
            {exercises.length === 0 && !newExerciseFormOpen && (
              <p className="text-[13px] faint py-3">
                Ta bibliothèque est vide. Crée un exercice ou ajoute-en un pendant une séance.
              </p>
            )}
            {zzFlt ? (
              <div>
                {u.map(p)}
                {u.length === 0 && <p className="text-[13px] faint py-3">Aucun résultat.</p>}
              </div>
            ) : (
              c.map((m) => (
                <div key={m.label} className="mb-5">
                  <div className="lbl mb-1">{m.label}</div>
                  <div>{m.list.map(p)}</div>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
}
