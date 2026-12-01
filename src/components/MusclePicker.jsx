import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

export function MusclePicker({ muscles: e, value: t, onChange: a, onAddMuscle: r }) {
  let [n, l] = useState(!1),
    [i, f] = useState(''),
    d = () => {
      let g = i.trim();
      if (!g) {
        l(!1);
        return;
      }
      let h = r(g);
      (h && a(h), f(''), l(!1));
    };
  return (
    <div className="flex flex-wrap gap-1.5">
      {e.map((g) => (
        <button
          key={g.id}
          onClick={() => a(g.id)}
          className="pill"
          style={
            t === g.id
              ? {
                  background: 'var(--ac)',
                  color: 'var(--onac)',
                }
              : void 0
          }
        >
          {g.l}
        </button>
      ))}
      {n ? (
        <span className="flex items-center gap-1">
          <input
            autoFocus
            value={i}
            onChange={(g) => f(g.target.value)}
            onKeyDown={(g) => {
              (g.key === 'Enter' && d(), g.key === 'Escape' && (l(!1), f('')));
            }}
            onBlur={d}
            placeholder="Muscle"
            className="ninput data"
            style={{
              height: 30,
              width: 96,
              fontSize: 13,
              textAlign: 'left',
              paddingLeft: 10,
            }}
          />
        </span>
      ) : (
        <button
          onClick={() => l(!0)}
          className="pill flex items-center gap-1"
          style={{
            borderStyle: 'dashed',
            boxShadow: 'inset 0 0 0 1px var(--hairline2)',
            background: 'transparent',
          }}
        >
          <PlusIcon size={11} />
          {' Muscle'}
        </button>
      )}
    </div>
  );
}
