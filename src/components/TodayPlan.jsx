// Accueil : la séance à faire, tout en haut, avec son bouton pour la lancer.
//   Programme avec des jours fixes : la séance prévue aujourd'hui (ou « Repos »).
//   Programme sans jours : la suivante dans l'ordre du programme.
//   « Voir la semaine » déplie tout le programme : chaque séance s'y lance d'un tap.
//   Une note par séance ratée cette semaine (« Upper de lundi pas effectué ») : un tap la lance,
//   la croix la masque. Aucun décalage automatique : l'utilisateur choisit.
import { useState } from 'react';
import {
  AlertTriangleIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  PlayIcon,
  XIcon,
} from 'lucide-react';
import { WEEKDAYS } from '../data/constants';
import { hasWeekDays, weekPlan } from '../lib/weekPlan';
import { nextSlot, routineInfo, routineLine } from '../lib/routineInfo';

function RoutineButton({ routine, done, missed, onStart }) {
  return (
    <button
      onClick={onStart}
      className="w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left active-dim"
      style={{
        background: 'color-mix(in srgb, var(--text) 6%, transparent)',
        opacity: done ? 0.75 : 1,
      }}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-[13.5px] font-semibold tracking-tight truncate">
            {routine.name}
          </span>
          {done && (
            <span className="text-[10px] font-semibold acc flex items-center gap-0.5 shrink-0">
              <CheckIcon size={11} strokeWidth={3} />
              {' Faite'}
            </span>
          )}
          {missed && <span className="text-[10px] font-semibold sub shrink-0">Pas faite</span>}
        </div>
        {routine.exercises.length > 0 && (
          <div className="text-[11px] sub truncate mt-0.5">
            {routine.exercises.length}
            {' exercice'}
            {routine.exercises.length > 1 ? 's' : ''}
          </div>
        )}
      </div>
      <span
        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
        style={{ background: done ? 'var(--hairline2)' : 'var(--ac)' }}
      >
        <PlayIcon
          size={12}
          fill={done ? 'var(--sub)' : 'var(--onac)'}
          style={{ color: done ? 'var(--sub)' : 'var(--onac)', marginLeft: 1 }}
        />
      </span>
    </button>
  );
}

/** La semaine entière, un jour par ligne */
function WeekList({ plan, noDay, start }) {
  return (
    <div className="mt-1">
      {WEEKDAYS.map((d) => {
        const slots = plan.slots.filter((s) => s.day === d.i);
        return (
          <div key={d.i} className="flex items-center gap-2 py-1.5 hl-t">
            <span
              className="w-10 shrink-0 text-[12.5px] font-semibold"
              style={{ color: d.i === plan.today ? 'var(--ac)' : 'var(--sub)' }}
            >
              {d.s}
            </span>
            <div className="flex-1 min-w-0 space-y-1.5">
              {slots.length === 0 ? (
                <div className="px-2.5 py-1 text-[12px] faint">Repos</div>
              ) : (
                slots.map((s) => (
                  <RoutineButton
                    key={s.key}
                    routine={s.routine}
                    done={s.done}
                    missed={s.missed}
                    onStart={() => start(s.routine)}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
      {noDay.length > 0 && (
        <div className="hl-t pt-2 space-y-1.5">
          <div className="text-[11.5px] sub">Sans jour fixe</div>
          {noDay.map((r) => (
            <RoutineButton key={r.id} routine={r} onStart={() => start(r)} />
          ))}
        </div>
      )}
    </div>
  );
}

export function TodayPlan({
  program,
  nextRoutine,
  history,
  startSession,
  settings,
  setSettings,
  knownRoutineIds,
  onOpenProgram,
}) {
  const [open, setOpen] = useState(false);
  const fixed = hasWeekDays(program);
  const plan = weekPlan(program, history, Date.now(), knownRoutineIds);
  const hide = settings.planHide && settings.planHide.w === plan.week ? settings.planHide.k : [];
  const notes = plan.missed.filter((s) => !hide.includes(s.key));
  const todaySlots = plan.slots.filter((s) => s.day === plan.today);
  const todo = todaySlots.filter((s) => !s.done);
  const start = (r) => startSession(r, program.name);
  const dismiss = (key) =>
    setSettings((u) => ({
      ...u,
      planHide: { w: plan.week, k: [...hide, key] },
    }));

  // la séance à lancer avec le gros bouton (null : repos, déjà faite, ou programme vide)
  const main = fixed ? todo[0]?.routine || null : nextRoutine?.routine || null;
  const finished = fixed && !main && todaySlots.length > 0;
  const after = fixed && !main ? nextSlot(plan) : null;
  const empty = program.routines.length === 0;
  const title = main
    ? main.name
    : finished
      ? todaySlots[todaySlots.length - 1].routine.name
      : empty
        ? 'Aucune séance'
        : 'Repos';

  return (
    <div
      className="rounded-[20px] px-[18px] pt-4 pb-1.5"
      style={{
        background: main
          ? 'color-mix(in srgb, var(--ac) 11%, var(--surface))'
          : 'color-mix(in srgb, var(--ac) 4%, var(--surface))',
        border: `1px solid color-mix(in srgb, var(--ac) ${main ? 45 : 18}%, transparent)`,
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="lbl shrink-0" style={{ color: 'var(--ac)' }}>
          {!fixed ? 'Prochaine séance' : main || finished ? 'Séance du jour' : "Aujourd'hui"}
        </span>
        <button
          onClick={onOpenProgram}
          className="flex items-center gap-0.5 min-w-0 py-1 text-[12px] sub active-dim"
        >
          <span className="truncate">{program.name}</span>
          <ChevronRightIcon size={13} className="shrink-0" />
        </button>
      </div>

      <h2
        className="data font-bold leading-[0.95] tracking-tight mt-1.5 flex items-center gap-2.5"
        style={{ fontSize: 'clamp(32px, 10vw, 42px)' }}
      >
        <span className="min-w-0" style={{ overflowWrap: 'anywhere' }}>
          {title}
        </span>
        {finished && (
          <span
            className="flex items-center justify-center w-7 h-7 rounded-full shrink-0"
            style={{ background: 'var(--ac)' }}
          >
            <CheckIcon size={16} strokeWidth={3} style={{ color: 'var(--onac)' }} />
          </span>
        )}
      </h2>

      {main && (
        <>
          <p className="text-[13.5px] sub mt-1.5">
            {main.exercises.length
              ? routineLine(routineInfo(main, history))
              : 'Vide — ajoute des exercices'}
          </p>
          {main.exercises.length > 0 && (
            <p
              className="text-[13px] sub mt-1 leading-snug overflow-hidden"
              style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}
            >
              {main.exercises.map((e) => e.name).join(' · ')}
            </p>
          )}
          <button
            onClick={() => start(main)}
            className="btn-ac w-full flex items-center justify-center gap-2 py-4 px-4 mt-4"
            style={{ fontSize: 16 }}
          >
            <PlayIcon size={16} fill="currentColor" className="shrink-0" />
            <span className="truncate">{`Démarrer ${main.name}`}</span>
          </button>
        </>
      )}

      {(finished || after) && (
        <p className="text-[13.5px] sub mt-1.5">
          {finished && <span className="acc font-semibold">Séance faite</span>}
          {finished && after ? ' · ' : ''}
          {after && (
            <span>
              {`Prochaine : ${after.routine.name}, ${WEEKDAYS[after.day].l.toLowerCase()}`}
            </span>
          )}
        </p>
      )}

      {empty && (
        <button onClick={onOpenProgram} className="btn-ac w-full py-3.5 mt-4">
          Ajouter des séances
        </button>
      )}

      {fixed && todo.length > 1 && (
        <div className="mt-3 space-y-1.5">
          {todo.slice(1).map((s) => (
            <RoutineButton key={s.key} routine={s.routine} onStart={() => start(s.routine)} />
          ))}
        </div>
      )}

      {notes.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {notes.map((s) => (
            <div
              key={s.key}
              className="flex items-center rounded-xl"
              style={{ background: 'color-mix(in srgb, #E5A23D 15%, transparent)' }}
            >
              <button
                onClick={() => start(s.routine)}
                className="flex-1 min-w-0 flex items-center gap-2.5 px-2.5 py-2 text-left active-dim"
              >
                <AlertTriangleIcon size={15} className="shrink-0" style={{ color: '#E5A23D' }} />
                <span className="min-w-0">
                  <span
                    className="block text-[12.5px] font-semibold leading-tight"
                    style={{ color: '#E5A23D' }}
                  >
                    {`${s.routine.name} de ${WEEKDAYS[s.day].l.toLowerCase()} pas effectué`}
                  </span>
                  <span className="block text-[11px] sub mt-0.5">
                    Touche pour la lancer maintenant
                  </span>
                </span>
              </button>
              <button
                onClick={() => dismiss(s.key)}
                className="p-2.5 sub shrink-0 active-dim"
                aria-label="Masquer cette note"
              >
                <XIcon size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mt-1.5">
        {empty ? (
          <span />
        ) : (
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-1 py-2.5 pr-3 text-[13px] sub active-dim"
            aria-expanded={open}
          >
            {open ? 'Replier' : fixed ? 'Voir la semaine' : 'Voir les séances'}
            <ChevronDownIcon
              size={15}
              style={{
                transform: open ? 'rotate(180deg)' : 'none',
                transition: 'transform .18s ease',
              }}
            />
          </button>
        )}
        <button
          onClick={() => startSession(null, null)}
          className="flex items-center gap-0.5 py-2.5 pl-3 text-[13px] sub active-dim"
        >
          Séance libre
          <ChevronRightIcon size={14} />
        </button>
      </div>

      {open && (
        <div className="pb-2.5">
          {fixed ? (
            <WeekList
              plan={plan}
              noDay={program.routines.filter((r) => !(r.days || []).length)}
              start={start}
            />
          ) : (
            <div className="space-y-1.5">
              {program.routines.map((r) => (
                <RoutineButton key={r.id} routine={r} onStart={() => start(r)} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
