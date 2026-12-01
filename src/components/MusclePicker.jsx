import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

export function MusclePicker({ muscles, value, onChange, onAddMuscle }) {
  let [n, l] = useState(false);
  let [i, f] = useState('');
  let d = () => {
    let g = i.trim();
    if (!g) {
      l(false);
      return;
    }
    let h = onAddMuscle(g);
    if (h) {
      onChange(h);
    }
    f('');
    l(false);
  };
  return (
    <div className="flex flex-wrap gap-1.5">
      {muscles.map((g) => (
        <button
          key={g.id}
          onClick={() => onChange(g.id)}
          className="pill"
          style={
            value === g.id
              ? {
                  background: 'var(--ac)',
                  color: 'var(--onac)',
                }
              : undefined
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
              if (g.key === 'Enter') {
                d();
              }
              if (g.key === 'Escape') {
                l(false);
                f('');
              }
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
          onClick={() => l(true)}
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
