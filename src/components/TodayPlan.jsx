// Accueil, programme avec des jours fixes : la journée en cours en haut, la semaine repliée.
//   « Mardi ▾ » déplie la semaine entière : chaque séance s'y lance d'un tap, même un jour de repos.
//   En dessous, une note par séance ratée cette semaine (« Upper de lundi pas effectué ») :
//   un tap la lance, la croix la masque. Aucun décalage automatique : l'utilisateur choisit.
import { useState } from 'react';
import { AlertTriangleIcon, CheckIcon, ChevronDownIcon, PlayIcon, XIcon } from 'lucide-react';
import { WEEKDAYS } from '../data/constants';
import { weekPlan } from '../lib/weekPlan';

function RoutineButton({ routine, done, missed, onStart }) {
  return (
    <button
      onClick={onStart}
      className="w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left active-dim"
      style={{
        background: 'var(--surface2)',
        border: '1px solid transparent',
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
          {missed && <span className="text-[10px] font-semibold faint shrink-0">Pas faite</span>}
        </div>
        {routine.exercises.length > 0 && (
          <div className="text-[10.5px] faint truncate mt-0.5">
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

export function TodayPlan({
  program,
  history,
  startSession,
  settings,
  setSettings,
  knownRoutineIds,
}) {
  const [open, setOpen] = useState(false);
  const plan = weekPlan(program, history, Date.now(), knownRoutineIds);
  const today = WEEKDAYS[plan.today];
  const hide = settings.planHide && settings.planHide.w === plan.week ? settings.planHide.k : [];
  const notes = plan.missed.filter((s) => !hide.includes(s.key));
  const todaySlots = plan.slots.filter((s) => s.day === plan.today);
  const noDay = program.routines.filter((r) => !(r.days || []).length);
  const start = (r) => startSession(r, program.name);
  const dismiss = (key) =>
    setSettings((u) => ({
      ...u,
      planHide: { w: plan.week, k: [...hide, key] },
    }));

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 px-4 py-2.5 hl-t text-left active-dim"
        aria-expanded={open}
      >
        <span className="flex items-baseline gap-2 min-w-0">
          <span className="text-[14px] font-bold acc">{today.l}</span>
          <span className="text-[10.5px] faint">Aujourd'hui</span>
        </span>
        <span className="flex items-center gap-1 text-[11px] sub shrink-0">
          {open ? 'Replier' : 'Voir la semaine'}
          <ChevronDownIcon
            size={15}
            style={{
              transform: open ? 'rotate(180deg)' : 'none',
              transition: 'transform .18s ease',
            }}
          />
        </span>
      </button>

      {!open && (
        <div className="px-1.5 pb-1.5 space-y-1.5">
          {todaySlots.length === 0 ? (
            <div className="px-2.5 py-2.5">
              <div className="text-[13px] font-semibold">Repos</div>
              <div className="text-[11px] faint mt-0.5">
                Pour faire une séance quand même, ouvre la semaine.
              </div>
            </div>
          ) : (
            todaySlots.map((s) => (
              <RoutineButton
                key={s.key}
                routine={s.routine}
                done={s.done}
                onStart={() => start(s.routine)}
              />
            ))
          )}
        </div>
      )}

      {open && (
        <div>
          {WEEKDAYS.map((d) => {
            const daySlots = plan.slots.filter((s) => s.day === d.i);
            const isToday = d.i === plan.today;
            return (
              <div key={d.i} className="flex items-stretch hl-t">
                <div
                  className="w-[74px] shrink-0 px-3 py-2.5 flex flex-col justify-center"
                  style={{ borderRight: '1px solid var(--hairline)' }}
                >
                  <div
                    className="text-[12.5px] font-semibold"
                    style={isToday ? { color: 'var(--ac)' } : {}}
                  >
                    {d.s}
                  </div>
                  {isToday && <div className="text-[9px] faint">Aujourd'hui</div>}
                </div>
                <div className="flex-1 min-w-0 p-1.5 space-y-1.5">
                  {daySlots.length === 0 ? (
                    <div className="px-2.5 py-2.5 text-[12px] faint">Repos</div>
                  ) : (
                    daySlots.map((s) => (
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
            <div className="hl-t">
              <div className="px-3 pt-2.5 text-[11px] faint">Sans jour fixe</div>
              <div className="p-1.5 space-y-1.5">
                {noDay.map((r) => (
                  <RoutineButton key={r.id} routine={r} onStart={() => start(r)} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {notes.length > 0 && (
        <div className="px-1.5 pb-1.5 space-y-1.5">
          {notes.map((s) => (
            <div
              key={s.key}
              className="flex items-center rounded-xl"
              style={{ background: 'color-mix(in srgb, #E5A23D 13%, transparent)' }}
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
                  <span className="block text-[10.5px] sub mt-0.5">
                    Touche pour la lancer maintenant
                  </span>
                </span>
              </button>
              <button
                onClick={() => dismiss(s.key)}
                className="p-2.5 faint shrink-0 active-dim"
                aria-label="Masquer cette note"
              >
                <XIcon size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
