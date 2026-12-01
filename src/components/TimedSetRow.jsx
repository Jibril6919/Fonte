import { CheckIcon } from 'lucide-react';
import { NumberInput } from './ui';

export function TimedSetRow({ index: e, set: t, prev: a, onChange: r, onToggle: n }) {
  let l = () => {
      a &&
        r({
          min: String(a.min ?? ''),
          sec: a.sec != null ? String(a.sec) : '',
        });
    },
    i = a ? `${a.min || 0}'${a.sec ? String(a.sec).padStart(2, '0') : '00'}` : '\u2014';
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
        onClick={l}
        className="w-[72px] shrink-0 text-left text-[11px] leading-tight sub active-dim"
      >
        {i}
      </button>
      <NumberInput
        value={t.min ?? ''}
        placeholder={a ? String(a.min ?? '') : 'min'}
        step="1"
        onChange={(f) =>
          r({
            min: f,
          })
        }
      />
      <NumberInput
        value={t.sec ?? ''}
        placeholder={a && a.sec != null ? String(a.sec) : 'sec'}
        step="1"
        onChange={(f) =>
          r({
            sec: f,
          })
        }
      />
      <button onClick={n} className={`chk shrink-0 ${t.done ? 'on' : ''}`} aria-label="Valider">
        <CheckIcon size={15} strokeWidth={3} />
      </button>
    </div>
  );
}
