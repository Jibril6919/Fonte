import { CheckIcon } from 'lucide-react';
import { NumberInput } from './ui';

export function TimedSetRow({ index, set, prev, onChange, onToggle }) {
  let l = () => {
    if (prev) {
      onChange({
        min: String(prev.min ?? ''),
        sec: prev.sec != null ? String(prev.sec) : '',
      });
    }
  };
  let i = prev ? `${prev.min || 0}'${prev.sec ? String(prev.sec).padStart(2, '0') : '00'}` : '—';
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
      <span className={`w-5 text-center data text-base ${set.done ? 'acc' : 'sub'}`}>
        {index + 1}
      </span>
      <button
        onClick={l}
        className="w-[72px] shrink-0 text-left text-[11.5px] tracking-tight whitespace-nowrap sub active-dim"
      >
        {i}
      </button>
      <NumberInput
        value={set.min ?? ''}
        placeholder={prev ? String(prev.min ?? '') : 'min'}
        step="1"
        onChange={(f) =>
          onChange({
            min: f,
          })
        }
      />
      <NumberInput
        value={set.sec ?? ''}
        placeholder={prev && prev.sec != null ? String(prev.sec) : 'sec'}
        step="1"
        onChange={(f) =>
          onChange({
            sec: f,
          })
        }
      />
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
