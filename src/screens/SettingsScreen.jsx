// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import { ScreenHeader } from '../components/ScreenHeader';
import { ChevronRightIcon, PinIcon, PlusIcon, XIcon } from 'lucide-react';
import { ConfirmButton, Segmented, Toggle } from '../components/ui';
import { ACCENTS } from '../theme';
import { DEFAULT_EQUIPMENT, DEFAULT_MUSCLES } from '../data/catalog';
import { formatSeconds } from '../lib/format';
import { PushSettings } from '../components/PushSettings';

export function SettingsScreen({
  starterExerciseCount,
  equipments,
  myPrograms,
  setRestMinutesDraft,
  muscleInputOpen,
  newMuscleName,
  setSpaceSwitcherOpen,
  removeStarterExercises,
  muscles,
  restSecondsDraft,
  connectSupabase,
  coachManages,
  restMinutesDraft,
  addMuscle,
  restoreStarterExercises,
  badges,
  setEquipments,
  setExercises,
  setMuscles,
  setSettings,
  settings,
  setNewMuscleName,
  user,
  weeklyGoal,
  myCoach,
  setRestSecondsDraft,
  setMuscleInputOpen,
  followedProgram,
  zzAddEq,
  zzAlimOn,
  zzCtySelect,
  zzEqAdd,
  zzEqTxt,
  zzKOn,
  zzLangNote,
  zzLangSelect,
  zzSetCountry,
  zzSetEqAdd,
  zzSetEqTxt,
  zzSetTour,
  zzUnitTo,
}) {
  return (
    <div className="pb-32">
      <ScreenHeader
        title="Réglages"
        onMenu={user || settings.goalsOn ? () => setSpaceSwitcherOpen(true) : null}
        badge={badges.coaching + (settings.goalsOn ? badges.progs || 0 : 0)}
      />
      <div className="px-5">
        <div className="mb-7">
          <button
            onClick={() => zzSetTour(0)}
            className="card w-full flex items-center gap-3 px-4 py-3.5 text-left active-dim"
          >
            <span className="tile">🧭</span>
            <span className="flex-1 min-w-0">
              <span className="block text-[14.5px] font-medium">Visite guidée</span>
              <span className="block text-[11.5px] sub mt-0.5">
                Chaque écran de FONTE expliqué simplement
              </span>
            </span>
            <ChevronRightIcon size={16} className="faint shrink-0" />
          </button>
          {settings.fsHide && (
            <button
              onClick={() =>
                setSettings((u) => ({
                  ...u,
                  fsHide: false,
                }))
              }
              className="text-[12px] acc font-semibold mt-2.5 px-1 active-dim"
            >
              Réafficher « Tes premiers pas » sur l'accueil
            </button>
          )}
        </div>
        <div className="lbl mb-2">Pays et langue</div>
        <div className="card mb-7">
          <div className="flex items-center justify-between gap-3 px-4 py-3.5">
            <div className="text-[14px] shrink-0">Pays</div>
            {zzCtySelect(settings.country || 'FR', (v) => zzSetCountry(v, false), {
              maxWidth: 190,
            })}
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3.5 hl-t">
            <div className="text-[14px] shrink-0">Langue</div>
            {zzLangSelect()}
          </div>
          <p className="text-[11px] faint leading-relaxed px-4 pb-3.5">
            {zzLangNote(settings.country || 'FR')}
          </p>
        </div>
        <div className="lbl mb-2">Apparence</div>
        <div className="card mb-7">
          <div className="flex items-center justify-between px-4 py-3.5 hl-b">
            <span className="text-[14px]">Thème</span>
            <Segmented
              options={[
                {
                  v: 'dark',
                  l: 'Sombre',
                },
                {
                  v: 'black',
                  l: 'Noir',
                },
                {
                  v: 'light',
                  l: 'Clair',
                },
              ]}
              value={settings.theme}
              onChange={(o) =>
                setSettings((u) => ({
                  ...u,
                  theme: o,
                }))
              }
            />
          </div>
          <div className="px-4 py-3.5">
            <div className="text-[14px] mb-3">Couleur d'accent</div>
            <div className="flex items-center gap-2.5 flex-wrap">
              {ACCENTS.map((o) => {
                let u = o[settings.theme === 'light' ? 'light' : 'dark'];
                let c = settings.accent === o.id;
                return (
                  <button
                    key={o.id}
                    onClick={() =>
                      setSettings((p) => ({
                        ...p,
                        accent: o.id,
                      }))
                    }
                    aria-label={o.name}
                    className="w-8 h-8 rounded-full shrink-0"
                    style={{
                      background: u,
                      border: '1px solid var(--hairline2)',
                      boxShadow: c ? `0 0 0 2px var(--surface), 0 0 0 4px ${u}` : 'none',
                    }}
                  />
                );
              })}
              <label
                className="relative w-8 h-8 rounded-full shrink-0 cursor-pointer"
                style={{
                  background:
                    settings.accent === 'custom'
                      ? settings.customColor
                      : 'conic-gradient(#ff5959,#ffd159,#7bf07b,#59c9ff,#b07bff,#ff5959)',
                  border: '1px solid var(--hairline2)',
                  boxShadow:
                    settings.accent === 'custom'
                      ? `0 0 0 2px var(--surface), 0 0 0 4px ${settings.customColor}`
                      : 'none',
                }}
                aria-label="Couleur personnalisée"
              >
                <input
                  type="color"
                  value={settings.customColor}
                  onChange={(o) =>
                    setSettings((u) => ({
                      ...u,
                      accent: 'custom',
                      customColor: o.target.value,
                    }))
                  }
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </label>
            </div>
            <p className="text-[11px] faint mt-2.5">
              La dernière pastille ouvre un sélecteur de couleur libre.
            </p>
          </div>
        </div>
        <div className="lbl mb-2">Muscles</div>
        <div className="card p-4 mb-7">
          <p className="text-[11.5px] sub mb-3 leading-relaxed">
            Muscles disponibles à la création d'un exercice. Tu peux en ajouter d'autres (ils
            apparaissent aussi via le bouton « + Muscle » dans le formulaire d'exercice).
          </p>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {DEFAULT_MUSCLES.filter((o) => o.id !== 'autre').map((o) => (
              <span
                key={o.id}
                className="pill"
                style={{
                  opacity: 0.7,
                }}
              >
                {o.l}
              </span>
            ))}
          </div>
          {muscles.length > 0 && (
            <>
              <div className="lbl mb-1.5">Mes muscles</div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {muscles.map((o) => (
                  <span
                    key={o.id}
                    className="pill flex items-center gap-1.5"
                    style={{
                      background: 'var(--surface2)',
                    }}
                  >
                    {o.l}
                    <button
                      onClick={() => {
                        setMuscles((u) => u.filter((c) => c.id !== o.id));
                        setExercises((u) =>
                          u.map((c) =>
                            c.muscle === o.id
                              ? {
                                  ...c,
                                  muscle: 'autre',
                                }
                              : c,
                          ),
                        );
                      }}
                      className="faint"
                      aria-label={'Supprimer ' + o.l}
                    >
                      <XIcon size={12} />
                    </button>
                  </span>
                ))}
              </div>
            </>
          )}
          {muscleInputOpen ? (
            <div className="flex gap-2">
              <input
                autoFocus
                value={newMuscleName}
                onChange={(o) => setNewMuscleName(o.target.value)}
                onKeyDown={(o) => {
                  if (o.key === 'Enter' && newMuscleName.trim()) {
                    addMuscle(newMuscleName);
                    setNewMuscleName('');
                    setMuscleInputOpen(false);
                  }
                  if (o.key === 'Escape') {
                    setMuscleInputOpen(false);
                    setNewMuscleName('');
                  }
                }}
                placeholder="Nom du muscle"
                className="tinput flex-1"
              />
              <button
                onClick={() => {
                  if (newMuscleName.trim()) {
                    addMuscle(newMuscleName);
                  }
                  setNewMuscleName('');
                  setMuscleInputOpen(false);
                }}
                className="btn-ac px-4"
              >
                OK
              </button>
            </div>
          ) : (
            <button
              onClick={() => setMuscleInputOpen(true)}
              className="text-[14px] font-medium acc py-1 flex items-center gap-1.5"
            >
              <PlusIcon size={15} />
              {' Ajouter un muscle'}
            </button>
          )}
        </div>
        <div className="lbl mb-2">Matériel</div>
        <div className="card p-4 mb-7">
          <p className="text-[11.5px] sub mb-3 leading-relaxed">
            Matériel disponible à la création d'un exercice. Tu peux en ajouter d'autres (ils
            apparaissent aussi via le bouton « + Matériel » dans le formulaire d'exercice).
          </p>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {DEFAULT_EQUIPMENT.filter((o) => o.id !== 'autre').map((o) => (
              <span
                key={o.id}
                className="pill"
                style={{
                  opacity: 0.7,
                }}
              >
                {o.l}
              </span>
            ))}
          </div>
          {equipments.length > 0 && (
            <>
              <div className="lbl mb-1.5">Mon matériel</div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {equipments.map((o) => (
                  <span
                    key={o.id}
                    className="pill flex items-center gap-1.5"
                    style={{
                      background: 'var(--surface2)',
                    }}
                  >
                    {o.l}
                    <button
                      onClick={() => {
                        setEquipments((u) => u.filter((c) => c.id !== o.id));
                        setExercises((u) =>
                          u.map((c) =>
                            c.equip === o.id
                              ? {
                                  ...c,
                                  equip: 'autre',
                                }
                              : c,
                          ),
                        );
                      }}
                      className="faint"
                      aria-label={'Supprimer ' + o.l}
                    >
                      <XIcon size={12} />
                    </button>
                  </span>
                ))}
              </div>
            </>
          )}
          {zzEqAdd ? (
            <div className="flex gap-2">
              <input
                autoFocus
                value={zzEqTxt}
                onChange={(o) => zzSetEqTxt(o.target.value)}
                onKeyDown={(o) => {
                  if (o.key === 'Enter' && zzEqTxt.trim()) {
                    zzAddEq(zzEqTxt);
                    zzSetEqTxt('');
                    zzSetEqAdd(false);
                  }
                  if (o.key === 'Escape') {
                    zzSetEqAdd(false);
                    zzSetEqTxt('');
                  }
                }}
                placeholder="Nom du matériel"
                className="tinput flex-1"
              />
              <button
                onClick={() => {
                  if (zzEqTxt.trim()) {
                    zzAddEq(zzEqTxt);
                  }
                  zzSetEqTxt('');
                  zzSetEqAdd(false);
                }}
                className="btn-ac px-4"
              >
                OK
              </button>
            </div>
          ) : (
            <button
              onClick={() => zzSetEqAdd(true)}
              className="text-[14px] font-medium acc py-1 flex items-center gap-1.5"
            >
              <PlusIcon size={15} />
              {' Ajouter un matériel'}
            </button>
          )}
        </div>
        <div className="lbl mb-2">Objectif hebdomadaire</div>
        <div className="card p-4 mb-7">
          <p className="text-[11.5px] sub mb-3 leading-relaxed">
            Fixe-toi un objectif pour la semaine. Il s'affiche sur l'accueil avec ta progression et
            ta série de semaines tenues.
          </p>
          <Segmented
            options={[
              {
                v: 'none',
                l: 'Aucun',
              },
              {
                v: 'count',
                l: 'Nb séances',
              },
              {
                v: 'program',
                l: 'Programme',
              },
            ]}
            value={weeklyGoal.type}
            onChange={(o) =>
              setSettings((u) => ({
                ...u,
                goal: {
                  ...(u.goal || {}),
                  type: o,
                  target: u.goal?.target || 4,
                  programId:
                    o === 'program'
                      ? settings.followedProgramId ||
                        u.goal?.programId ||
                        (myPrograms[0]?.id ?? null)
                      : u.goal?.programId || null,
                },
              }))
            }
          />
          {weeklyGoal.type === 'count' && (
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <span className="text-xs sub">Cible</span>
              <div className="flex items-center gap-1">
                {[2, 3, 4, 5, 6].map((o) => (
                  <button
                    key={o}
                    onClick={() =>
                      setSettings((u) => ({
                        ...u,
                        goal: {
                          ...u.goal,
                          type: 'count',
                          target: o,
                        },
                      }))
                    }
                    className="w-9 h-9 rounded-xl data text-[16px] flex items-center justify-center"
                    style={
                      (weeklyGoal.target || 4) === o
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
                    {o}
                  </button>
                ))}
              </div>
              <span className="text-xs sub">séances / semaine</span>
            </div>
          )}
          {weeklyGoal.type === 'program' && (
            <div className="mt-3">
              {myPrograms.length === 0 ? (
                <p className="text-[12px] faint">Crée d'abord un programme pour le suivre.</p>
              ) : followedProgram ? (
                <>
                  <div className="lbl mb-1.5">Programme à tenir</div>
                  <div
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5"
                    style={{
                      background: 'color-mix(in srgb, var(--ac) 12%, transparent)',
                      border: '1px solid color-mix(in srgb, var(--ac) 40%, transparent)',
                    }}
                  >
                    <PinIcon size={14} className="acc shrink-0" />
                    <span className="text-[13.5px] font-semibold truncate">
                      {followedProgram.name}
                    </span>
                    <span className="text-[10px] faint ml-auto shrink-0">Programme suivi</span>
                  </div>
                  <p className="text-[10.5px] faint mt-2">
                    Ton objectif suit automatiquement ton programme suivi. Change-le depuis l'onglet
                    Programmes.
                  </p>
                </>
              ) : (
                <>
                  <div className="lbl mb-1.5">Programme à tenir</div>
                  <div className="flex flex-wrap gap-1.5">
                    {myPrograms.map((o) => (
                      <button
                        key={o.id}
                        onClick={() =>
                          setSettings((u) => ({
                            ...u,
                            goal: {
                              ...u.goal,
                              type: 'program',
                              programId: o.id,
                            },
                          }))
                        }
                        className="pill"
                        style={
                          weeklyGoal.programId === o.id
                            ? {
                                background: 'var(--ac)',
                                color: 'var(--onac)',
                              }
                            : undefined
                        }
                      >
                        {o.name}
                      </button>
                    ))}
                  </div>
                  <p className="text-[10.5px] faint mt-2">
                    L'objectif est atteint quand toutes les séances du programme sont faites dans la
                    semaine.
                  </p>
                </>
              )}
            </div>
          )}
        </div>
        <div className="lbl mb-2">Bibliothèque d'exercices</div>
        <div className="card p-4 mb-7">
          <p className="text-[11.5px] sub mb-3 leading-relaxed">
            FONTE fournit une liste d'exercices courants prêts à l'emploi. Tu peux tous les retirer
            d'un coup, ou les remettre quand tu veux. Tes propres exercices ne sont jamais touchés.
          </p>
          <div className="flex items-center justify-between mb-3">
            <span className="text-[13px] sub">Exercices pré-remplis présents</span>
            <span className="data text-[20px]">{starterExerciseCount}</span>
          </div>
          {starterExerciseCount > 0 ? (
            <ConfirmButton
              onConfirm={removeStarterExercises}
              className="w-full py-2.5 text-[14px] font-medium"
              label="Retirer tous les exercices pré-remplis ?"
            >
              <span
                style={{
                  color: '#E5484D',
                }}
              >
                Tout retirer
              </span>
            </ConfirmButton>
          ) : (
            <button
              onClick={restoreStarterExercises}
              className="btn-ac w-full py-2.5 text-[14px] flex items-center justify-center gap-1.5"
            >
              <PlusIcon size={15} />
              {' Ajouter les exercices pré-remplis'}
            </button>
          )}
          {starterExerciseCount > 0 && (
            <button
              onClick={restoreStarterExercises}
              className="w-full py-2.5 mt-1.5 text-[13px] font-medium acc"
            >
              Compléter ceux qui manquent
            </button>
          )}
        </div>
        <div className="lbl mb-2">Entraînement</div>
        <div className="card mb-7">
          <div className="flex items-center justify-between px-4 py-3.5 hl-b">
            <div className="min-w-0 pr-3">
              <div className="text-[14px]">Unité</div>
              <div className="text-[11px] faint leading-snug mt-0.5">
                Tes charges et ton poids sont convertis automatiquement.
              </div>
            </div>
            <Segmented
              options={[
                {
                  v: 'kg',
                  l: 'kg',
                },
                {
                  v: 'lb',
                  l: 'lb',
                },
              ]}
              value={settings.unit}
              onChange={(o) => zzUnitTo(o)}
            />
          </div>
          <div className="flex items-center justify-between px-4 py-3.5 hl-b">
            <span className="text-[14px]">Afficher le RPE</span>
            {coachManages.rpe ? (
              <span className="text-[10px] acc font-semibold shrink-0 text-right leading-tight">
                Géré par
                <br />@{myCoach.username}
              </span>
            ) : (
              <Toggle
                value={settings.showRpe}
                onChange={(o) =>
                  setSettings((u) => ({
                    ...u,
                    showRpe: o,
                  }))
                }
              />
            )}
          </div>
          <div className="px-4 py-3.5">
            <div className="flex items-center justify-between">
              <div className="pr-3">
                <div className="text-[14px]">Minuteur de repos</div>
                <div className="text-xs sub mt-0.5">
                  Compte à rebours lancé à chaque série validée. Réglable par exercice via le menu
                  ⋯.
                </div>
              </div>
              <Toggle
                value={settings.restOn}
                onChange={(o) =>
                  setSettings((u) => ({
                    ...u,
                    restOn: o,
                  }))
                }
              />
            </div>
            {settings.restOn && (
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                <span className="text-xs sub">Durée par défaut</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={restMinutesDraft}
                  onChange={(o) => {
                    setRestMinutesDraft(o.target.value);
                    let u =
                      (parseInt(o.target.value) || 0) * 60 + (parseInt(restSecondsDraft) || 0);
                    if (u > 0) {
                      setSettings((c) => ({
                        ...c,
                        restTarget: u,
                      }));
                    }
                  }}
                  onBlur={() => {
                    let o = settings.restTarget || 90;
                    setRestMinutesDraft(String(Math.floor(o / 60)));
                    setRestSecondsDraft(String(o % 60));
                  }}
                  className="ninput data w-12"
                  style={{
                    fontSize: 15,
                    height: 38,
                  }}
                />
                <span className="text-xs sub">min</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={restSecondsDraft}
                  onChange={(o) => {
                    setRestSecondsDraft(o.target.value);
                    let u =
                      (parseInt(restMinutesDraft) || 0) * 60 + (parseInt(o.target.value) || 0);
                    if (u > 0) {
                      setSettings((c) => ({
                        ...c,
                        restTarget: u,
                      }));
                    }
                  }}
                  onBlur={() => {
                    let o = settings.restTarget || 90;
                    setRestMinutesDraft(String(Math.floor(o / 60)));
                    setRestSecondsDraft(String(o % 60));
                  }}
                  className="ninput data w-12"
                  style={{
                    fontSize: 15,
                    height: 38,
                  }}
                />
                <span className="text-xs sub">
                  {'s '}
                  <span className="faint">
                    {'= '}
                    {formatSeconds(settings.restTarget || 90)}
                  </span>
                </span>
              </div>
            )}
          </div>
        </div>
        <PushSettings user={user} getSupabase={connectSupabase} />
        <div className="lbl mb-2">Modules</div>
        <div className="card mb-7">
          <div className="flex items-center justify-between px-4 py-3.5 hl-b">
            <div className="pr-3">
              <div className="text-[14px]">Objectifs</div>
              <div className="text-xs sub mt-0.5">
                Objectifs du jour ou de la semaine (eau, pas, diète, séance, bilan…), différents les
                jours on et les jours off. Prend la place de Programmes dans la barre du bas :
                Programmes passe dans le menu ☰. Désactiver les masque sans supprimer ton suivi.
              </div>
            </div>
            <Toggle
              value={!!settings.goalsOn}
              onChange={(o) =>
                setSettings((u) => ({
                  ...u,
                  goalsOn: o,
                }))
              }
            />
          </div>
          <div className="flex items-center justify-between px-4 py-3.5 hl-b">
            <div className="pr-3">
              <div className="text-[14px]">Suivi du corps</div>
              <div className="text-xs sub mt-0.5">
                Poids, photos et mensurations groupés par date dans un onglet Mesures.
              </div>
            </div>
            {coachManages.body ? (
              <span className="text-[10px] acc font-semibold shrink-0 text-right leading-tight">
                Géré par
                <br />@{myCoach.username}
              </span>
            ) : (
              <Toggle
                value={settings.bodyTracking}
                onChange={(o) =>
                  setSettings((u) => ({
                    ...u,
                    bodyTracking: o,
                  }))
                }
              />
            )}
          </div>
          {settings.bodyTracking && (
            <div className="px-4 py-3.5 hl-b">
              <div className="text-[13px] mb-0.5">Fréquence des relevés</div>
              <div className="text-[11px] sub mb-2.5 leading-relaxed">
                En hebdomadaire, un relevé regroupe plusieurs pesées de la semaine et affiche leur
                moyenne (plus fiable que le poids d'un seul jour).
              </div>
              {coachManages.body ? (
                <p className="text-[12px] acc font-medium">
                  {(settings.bodyMode || 'day') === 'week' ? 'Moyenne hebdomadaire' : 'Par jour'}
                  {' — choisi par @'}
                  {myCoach.username}
                </p>
              ) : (
                <div className="seg">
                  <button
                    onClick={() =>
                      setSettings((o) => ({
                        ...o,
                        bodyMode: 'day',
                      }))
                    }
                    className={(settings.bodyMode || 'day') === 'day' ? 'on' : ''}
                  >
                    Par jour
                  </button>
                  <button
                    onClick={() =>
                      setSettings((o) => ({
                        ...o,
                        bodyMode: 'week',
                      }))
                    }
                    className={settings.bodyMode === 'week' ? 'on' : ''}
                  >
                    Par semaine
                  </button>
                </div>
              )}
            </div>
          )}
          <div className="flex items-center justify-between px-4 py-3.5 hl-b">
            <div className="pr-3">
              <div className="text-[14px]">Alimentation</div>
              <div className="text-xs sub mt-0.5">
                Raccourci en bas de l'accueil vers tes calories de référence et ton suivi de la
                semaine. Désactiver le masque sans supprimer tes saisies.
              </div>
            </div>
            {coachManages.kcal ? (
              <span className="text-[10px] acc font-semibold shrink-0 text-right leading-tight">
                Géré par
                <br />@{myCoach && myCoach.username}
              </span>
            ) : (
              <Toggle
                value={zzAlimOn}
                onChange={(o) =>
                  setSettings((u) => ({
                    ...u,
                    alimOn: o,
                  }))
                }
              />
            )}
          </div>
          {zzAlimOn && (
            <div className="flex items-center justify-between px-4 py-3.5 hl-b">
              <div className="pr-3">
                <div className="text-[13px] mb-0.5">Noter mes calories</div>
                <div className="text-[11px] sub leading-relaxed">
                  Saisie des calories du jour et bilan surplus / déficit de la semaine par rapport à
                  ton besoin selon ton objectif. Un jour non noté compte comme ce besoin.
                </div>
              </div>
              {coachManages.kcal ? (
                <span className="text-[10px] acc font-semibold shrink-0 text-right leading-tight">
                  Géré par
                  <br />@{myCoach && myCoach.username}
                </span>
              ) : (
                <Toggle
                  value={zzKOn()}
                  onChange={(o) =>
                    setSettings((u) => ({
                      ...u,
                      kcalOn: o,
                    }))
                  }
                />
              )}
            </div>
          )}
          {zzAlimOn && zzKOn() && (
            <div className="flex items-center justify-between px-4 py-3.5 hl-b">
              <div className="pr-3">
                <div className="text-[13px] mb-0.5">Maintien adaptatif</div>
                <div className="text-[11px] sub leading-relaxed">
                  Mesure ton vrai maintien avec tes calories notées et l'évolution de ton poids.
                  Désactiver revient au calcul par formule.
                </div>
              </div>
              <Toggle
                value={settings.adaptMod ?? true}
                onChange={(o) =>
                  setSettings((u) => ({
                    ...u,
                    adaptMod: o,
                  }))
                }
              />
            </div>
          )}
          <div className="flex items-center justify-between px-4 py-3.5">
            <div className="pr-3">
              <div className="text-[14px]">Bilans</div>
              <div className="text-xs sub mt-0.5">
                Bilans hebdomadaires et de séance dans l'Historique. Désactiver les masque sans
                supprimer tes bilans existants.
              </div>
            </div>
            {coachManages.reviews ? (
              <span className="text-[10px] acc font-semibold shrink-0 text-right leading-tight">
                Géré par
                <br />@{myCoach.username}
              </span>
            ) : (
              <Toggle
                value={settings.reviewsOn}
                onChange={(o) =>
                  setSettings((u) => ({
                    ...u,
                    reviewsOn: o,
                  }))
                }
              />
            )}
          </div>
        </div>
        <p className="text-center text-[11px] faint">
          FONTE · tes données sont synchronisées dans le cloud
        </p>
      </div>
    </div>
  );
}
