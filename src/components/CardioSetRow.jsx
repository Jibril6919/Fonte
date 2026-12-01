import { CheckIcon } from 'lucide-react';
import { NumberInput } from './ui';

export function CardioSetRow({
  index: e,
  set: t,
  prev: a,
  withIncline: r,
  onChange: n,
  onToggle: l,
}) {
  let i = () => {
      a &&
        n({
          min: String(a.min ?? ''),
          sec: a.sec != null ? String(a.sec) : '',
          speed: String(a.speed ?? ''),
          incline: a.incline != null ? String(a.incline) : '',
        });
    },
    f = a
      ? `${a.min || 0}'${a.sec ? String(a.sec).padStart(2, '0') : '00'}\xB7${a.speed || 0}${a.incline != null && r ? `\xB7${a.incline}%` : ''}`
      : '\u2014';
  return (
    <div
      className="flex items-center gap-2 px-2 py-1 rounded-xl"
      style={
        t.done
          ? {
              background: 'color-mix(in srgb, var(--ac) 7%, transparent)',
            }
          : void 0
      }
    >
      <span className={`w-5 text-center data text-base ${t.done ? 'acc' : 'faint'}`}>{e + 1}</span>
      <button
        onClick={i}
        className="w-[68px] shrink-0 text-left text-[10.5px] leading-tight sub active-dim"
      >
        {f}
      </button>
      <NumberInput
        value={t.min ?? ''}
        placeholder={a ? String(a.min ?? '') : 'min'}
        step="1"
        onChange={(d) =>
          n({
            min: d,
          })
        }
      />
      <NumberInput
        value={t.sec ?? ''}
        placeholder={a && a.sec != null ? String(a.sec) : 'sec'}
        step="1"
        onChange={(d) =>
          n({
            sec: d,
          })
        }
      />
      <NumberInput
        value={t.speed ?? ''}
        placeholder={a ? String(a.speed ?? '') : 'km/h'}
        onChange={(d) =>
          n({
            speed: d,
          })
        }
      />
      {r && (
        <NumberInput
          value={t.incline ?? ''}
          placeholder={a && a.incline != null ? String(a.incline) : '%'}
          onChange={(d) =>
            n({
              incline: d,
            })
          }
        />
      )}
      <button onClick={l} className={`chk shrink-0 ${t.done ? 'on' : ''}`} aria-label="Valider">
        <CheckIcon size={15} strokeWidth={3} />
      </button>
    </div>
  );
}
