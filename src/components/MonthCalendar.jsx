import { useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { MONTH_NAMES } from '../data/constants';
import { currentLang } from '../i18n/index';
import { startOfDay } from '../lib/dates';
import { capitalize } from '../lib/format';

export function MonthCalendar({ month, onMonth, selected, onSelect, marks }) {
  let [l, i] = useState(false);
  let f = month.getFullYear();
  let d = month.getMonth();
  let g = (new Date(f, d, 1).getDay() + 6) % 7;
  let h = new Date(f, d + 1, 0).getDate();
  let b = startOfDay(Date.now());
  return (
    <div className="card p-3 mb-4">
      <div className="flex items-center justify-between mb-2">
        <button onClick={() => onMonth(new Date(f, d - 1, 1))} className="sub p-2 active-dim">
          <ChevronLeftIcon size={17} />
        </button>
        <button
          onClick={() => i(!l)}
          className="text-[14px] font-semibold tracking-tight px-3 py-1.5 active-dim"
        >
          {capitalize(MONTH_NAMES[d])} {f}
        </button>
        <button onClick={() => onMonth(new Date(f, d + 1, 1))} className="sub p-2 active-dim">
          <ChevronRightIcon size={17} />
        </button>
      </div>
      {l ? (
        <div>
          <div className="flex items-center justify-center gap-5 mb-2">
            <button onClick={() => onMonth(new Date(f - 1, d, 1))} className="sub p-1.5">
              <ChevronLeftIcon size={15} />
            </button>
            <span className="data text-lg">{f}</span>
            <button onClick={() => onMonth(new Date(f + 1, d, 1))} className="sub p-1.5">
              <ChevronRightIcon size={15} />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {MONTH_NAMES.map((L, T) => (
              <button
                key={L}
                onClick={() => {
                  onMonth(new Date(f, T, 1));
                  i(false);
                }}
                className="py-2 rounded-xl text-[12px]"
                style={
                  T === d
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
                {capitalize(L.slice(0, 4))}
                {L.length > 4 ? '.' : ''}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <div className="grid grid-cols-7 mb-1">
            {[
              ...({
                en: 'MTWTFSS',
                es: 'LMXJVSD',
              }[currentLang] || 'LMMJVSD'),
            ].map((L, T) => (
              <div key={T} className="text-center lbl py-1">
                {L}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-0.5">
            {Array.from({
              length: g,
            }).map((L, T) => (
              <div key={'e' + T} className="h-9" />
            ))}
            {Array.from({
              length: h,
            }).map((L, T) => {
              let M = new Date(f, d, T + 1).getTime();
              let D = selected === M;
              let j = M === b;
              let S = marks.has(M);
              return (
                <button
                  key={T}
                  onClick={() => onSelect(D ? null : M)}
                  className="h-9 relative flex flex-col items-center justify-center"
                >
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[12.5px] tabular-nums"
                    style={
                      D
                        ? {
                            background: 'var(--ac)',
                            color: 'var(--onac)',
                            fontWeight: 600,
                          }
                        : j
                          ? {
                              boxShadow: 'inset 0 0 0 1.5px var(--hairline2)',
                            }
                          : undefined
                    }
                  >
                    {T + 1}
                  </span>
                  {S && !D && (
                    <span
                      className="absolute bottom-0.5 w-1 h-1 rounded-full"
                      style={{
                        background: 'var(--ac)',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
