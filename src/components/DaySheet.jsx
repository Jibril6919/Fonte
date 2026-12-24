// Page Programme, vue Semaine : « + » sur un jour ouvre cette feuille.
// On coche les séances du programme à faire ce jour-là (autant qu'on veut), on décoche pour enlever.
import { useState } from 'react';
import { CheckIcon } from 'lucide-react';
import { WEEKDAYS } from '../data/constants';

export function DaySheet({ day, routines, onToggle, onCreate, onClose }) {
  const [name, setName] = useState(null);
  const label = WEEKDAYS[day].l;
  const creating = name !== null || routines.length === 0;
  const create = () => {
    const n = (name || '').trim();
    if (n) onCreate(n);
    setName(null);
  };
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center"
      style={{ background: 'var(--overlay)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label={label}
        className="w-full max-w-md rounded-t-3xl p-5 flex flex-col"
        style={{
          background: 'var(--surface)',
          maxHeight: '85vh',
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-[19px] font-bold tracking-tight">{label}</div>
        <p className="text-[13px] sub mt-0.5 mb-3.5">
          {routines.length
            ? 'Coche les séances à faire ce jour-là.'
            : "Ce programme n'a pas encore de séance. Crée la première."}
        </p>
        <div className="overflow-y-auto space-y-2 min-h-0">
          {routines.map((r) => {
            const days = r.days || [];
            const on = days.includes(day);
            const others = days.filter((d) => d !== day).map((d) => WEEKDAYS[d].s);
            return (
              <button
                key={r.id}
                onClick={() => onToggle(r.id)}
                aria-pressed={on}
                className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-left active-dim"
                style={{
                  background: on
                    ? 'color-mix(in srgb, var(--ac) 12%, var(--surface2))'
                    : 'var(--surface2)',
                  border: `1px solid ${on ? 'color-mix(in srgb, var(--ac) 45%, transparent)' : 'transparent'}`,
                }}
              >
                <span className="flex-1 min-w-0">
                  <span className="block text-[15px] font-semibold tracking-tight truncate">
                    {r.name}
                  </span>
                  <span className="block text-[12px] sub mt-0.5 truncate">
                    <span>{`${r.exercises.length} exercice${r.exercises.length > 1 ? 's' : ''}`}</span>
                    {others.length > 0 && (
                      <>
                        {' · '}
                        <span>aussi</span> <span>{others.join(', ')}</span>
                      </>
                    )}
                  </span>
                </span>
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                  style={
                    on
                      ? { background: 'var(--ac)' }
                      : { border: '1.5px solid var(--faint)', background: 'transparent' }
                  }
                >
                  {on && <CheckIcon size={14} strokeWidth={3} style={{ color: 'var(--onac)' }} />}
                </span>
              </button>
            );
          })}
        </div>
        {creating ? (
          <div className="flex gap-2 mt-3">
            <input
              autoFocus
              value={name || ''}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') create();
              }}
              placeholder="Ex. Push, Pull, Legs…"
              className="tinput flex-1 min-w-0"
            />
            <button onClick={create} className="btn-ac px-4">
              Créer
            </button>
          </div>
        ) : (
          <button
            onClick={() => setName('')}
            className="text-[14px] font-semibold acc py-3 mt-1 text-left active-dim"
          >
            + Nouvelle séance
          </button>
        )}
        <button
          onClick={() => {
            create(); // un nom tapé mais pas encore validé n'est pas perdu
            onClose();
          }}
          className="btn-ac w-full py-3.5 mt-2"
        >
          Terminé
        </button>
      </div>
    </div>
  );
}
