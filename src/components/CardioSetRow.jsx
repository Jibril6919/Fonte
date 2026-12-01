import { CheckIcon } from 'lucide-react';
import { NumberInput } from './ui';

export function CardioSetRow({ index, set, prev, withIncline, onChange, onToggle }) {
  let i = () => {
    if (prev) {
      onChange({
        min: String(prev.min ?? ''),
        sec: prev.sec != null ? String(prev.sec) : '',
        speed: String(prev.speed ?? ''),
        incline: prev.incline != null ? String(prev.incline) : '',
      });
    }
  };
  let f = prev
    ? `${prev.min || 0}'${prev.sec ? String(prev.sec).padStart(2, '0') : '00'}\xB7${prev.speed || 0}${prev.incline != null && withIncline ? `\xB7${prev.incline}%` : ''}`
    : '—';
  return (
    <div
      className="flex items-center gap-2 px-2 py-1 rounded-xl"
      style={
        set.done
          ? {
              background: 'color-mix(in srgb, var(--ac) 7%, transparent)',
            }
          : undefined
      }
    >
      <span className={`w-5 text-center data text-base ${set.done ? 'acc' : 'faint'}`}>
        {index + 1}
      </span>
      <button
        onClick={i}
        className="w-[68px] shrink-0 text-left text-[10.5px] leading-tight sub active-dim"
      >
        {f}
      </button>
      <NumberInput
        value={set.min ?? ''}
        placeholder={prev ? String(prev.min ?? '') : 'min'}
        step="1"
        onChange={(d) =>
          onChange({
            min: d,
          })
        }
      />
      <NumberInput
        value={set.sec ?? ''}
        placeholder={prev && prev.sec != null ? String(prev.sec) : 'sec'}
        step="1"
        onChange={(d) =>
          onChange({
            sec: d,
          })
        }
      />
      <NumberInput
        value={set.speed ?? ''}
        placeholder={prev ? String(prev.speed ?? '') : 'km/h'}
        onChange={(d) =>
          onChange({
            speed: d,
          })
        }
      />
      {withIncline && (
        <NumberInput
          value={set.incline ?? ''}
          placeholder={prev && prev.incline != null ? String(prev.incline) : '%'}
          onChange={(d) =>
            onChange({
              incline: d,
            })
          }
        />
      )}
      <button
        onClick={onToggle}
        className={`chk shrink-0 ${set.done ? 'on' : ''}`}
        aria-label="Valider"
      >
        <CheckIcon size={15} strokeWidth={3} />
      </button>
    </div>
  );
}
