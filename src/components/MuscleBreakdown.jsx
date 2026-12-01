import { useState } from 'react';
import { ChevronRightIcon } from 'lucide-react';

export function MuscleBreakdown({ breakdown: e, extra: t }) {
  let [a, r] = useState(!1),
    [n, l] = useState(null),
    { rows: i, totalEx: f, totalSets: d } = e;
  return f === 0 ? null : (
    <div className="card overflow-hidden mb-5">
      <button
        onClick={() => r((g) => !g)}
        className="w-full flex items-center justify-between px-4 py-3.5 text-left active-dim"
      >
        <div className="flex items-baseline gap-4">
          <div>
            <div className="data text-[24px] leading-none">{d}</div>
            <div className="lbl mt-1">séries</div>
          </div>
          <div>
            <div className="data text-[24px] leading-none">{f}</div>
            <div className="lbl mt-1">exos</div>
          </div>
          {t && (
            <div>
              <div className="data text-[24px] leading-none">{t.value}</div>
              <div className="lbl mt-1">{t.label}</div>
            </div>
          )}
        </div>
        <ChevronRightIcon
          size={18}
          className="faint shrink-0"
          style={{
            transform: a ? 'rotate(90deg)' : 'none',
            transition: 'transform .18s ease',
          }}
        />
      </button>
      {a && (
        <div className="hl-t px-4 py-3">
          <div className="lbl mb-2">Par muscle · touche pour voir les exos</div>
          <div className="space-y-2">
            {i.map((g) => {
              let h = d > 0 ? Math.round((g.sets / d) * 100) : 0,
                b = n === g.id;
              return (
                <div key={g.id}>
                  <button
                    onClick={() => l(b ? null : g.id)}
                    className="w-full text-left active-dim"
                  >
                    <div className="flex items-center justify-between text-[12.5px] mb-1">
                      <span className="flex items-center gap-1">
                        <ChevronRightIcon
                          size={13}
                          className="faint"
                          style={{
                            transform: b ? 'rotate(90deg)' : 'none',
                            transition: 'transform .15s ease',
                          }}
                        />
                        {g.label}
                      </span>
                      <span className="sub">
                        <span className="data text-[15px] text-[var(--text)]">{g.sets}</span>
                        {' séries · '}
                        {g.exos}
                        {' exo'}
                        {g.exos > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div
                      className="h-1.5 rounded-full overflow-hidden"
                      style={{
                        background: 'var(--surface2)',
                      }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${h}%`,
                          background: 'var(--ac)',
                        }}
                      />
                    </div>
                  </button>
                  {b && (
                    <div
                      className="mt-2 mb-1 ml-4 pl-2 space-y-1"
                      style={{
                        borderLeft: '1.5px solid var(--hairline)',
                      }}
                    >
                      {g.items.map((L, T) => (
                        <div key={T} className="flex items-center justify-between text-[12px]">
                          <span className="sub truncate pr-2">{L.name}</span>
                          <span className="faint shrink-0">
                            <span className="data text-[13px] text-[var(--text)]">{L.sets}</span>
                            {' série'}
                            {L.sets > 1 ? 's' : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
