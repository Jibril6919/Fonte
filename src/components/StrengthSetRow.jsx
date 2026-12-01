import { CheckIcon, TrophyIcon } from 'lucide-react';
import { NumberInput, RpeInput } from './ui';

export function StrengthSetRow({
  index,
  set,
  prev,
  unit,
  showRpe,
  repHint,
  rpeHint,
  isPR,
  onChange,
  onToggle,
}) {
  let h = () => {
    if (prev) {
      onChange({
        weight: String(prev.weight ?? ''),
        reps: String(prev.reps ?? ''),
        rpe: prev.rpe != null ? String(prev.rpe) : '',
      });
    }
  };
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
        onClick={h}
        className="w-[72px] shrink-0 text-left text-[11px] leading-tight sub active-dim"
      >
        {prev
          ? `${prev.weight || 0}\xD7${prev.reps || 0}${showRpe && prev.rpe ? ` @${prev.rpe}` : ''}`
          : '—'}
      </button>
      <NumberInput
        value={set.weight ?? ''}
        placeholder={prev ? String(prev.weight ?? '') : unit}
        onChange={(b) =>
          onChange({
            weight: b,
          })
        }
      />
      <NumberInput
        value={set.reps ?? ''}
        placeholder={prev ? String(prev.reps ?? '') : repHint || 'reps'}
        step="1"
        onChange={(b) =>
          onChange({
            reps: b,
          })
        }
      />
      {showRpe && (
        <RpeInput
          value={set.rpe ?? ''}
          placeholder={prev && prev.rpe != null ? String(prev.rpe) : rpeHint || 'RPE'}
          onChange={(b) =>
            onChange({
              rpe: b,
            })
          }
        />
      )}
      {isPR ? (
        <span
          className="shrink-0 flex items-center justify-center"
          title="Record personnel"
          style={{
            width: 30,
          }}
        >
          <TrophyIcon size={15} className="acc" fill="currentColor" />
        </span>
      ) : null}
      <button
        onClick={onToggle}
        className={`chk shrink-0 ${set.done ? 'on' : ''}`}
        aria-label="Valider la série"
      >
        <CheckIcon size={15} strokeWidth={3} />
      </button>
    </div>
  );
}
