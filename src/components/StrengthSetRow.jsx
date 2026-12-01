import { CheckIcon, TrophyIcon } from 'lucide-react';
import { NumberInput, RpeInput } from './ui';

export function StrengthSetRow({
  index: e,
  set: t,
  prev: a,
  unit: r,
  showRpe: n,
  repHint: l,
  rpeHint: i,
  isPR: f,
  onChange: d,
  onToggle: g,
}) {
  let h = () => {
    a &&
      d({
        weight: String(a.weight ?? ''),
        reps: String(a.reps ?? ''),
        rpe: a.rpe != null ? String(a.rpe) : '',
      });
  };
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
        onClick={h}
        className="w-[72px] shrink-0 text-left text-[11px] leading-tight sub active-dim"
      >
        {a ? `${a.weight || 0}\xD7${a.reps || 0}${n && a.rpe ? ` @${a.rpe}` : ''}` : '\u2014'}
      </button>
      <NumberInput
        value={t.weight ?? ''}
        placeholder={a ? String(a.weight ?? '') : r}
        onChange={(b) =>
          d({
            weight: b,
          })
        }
      />
      <NumberInput
        value={t.reps ?? ''}
        placeholder={a ? String(a.reps ?? '') : l || 'reps'}
        step="1"
        onChange={(b) =>
          d({
            reps: b,
          })
        }
      />
      {n && (
        <RpeInput
          value={t.rpe ?? ''}
          placeholder={a && a.rpe != null ? String(a.rpe) : i || 'RPE'}
          onChange={(b) =>
            d({
              rpe: b,
            })
          }
        />
      )}
      {f ? (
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
        onClick={g}
        className={`chk shrink-0 ${t.done ? 'on' : ''}`}
        aria-label="Valider la série"
      >
        <CheckIcon size={15} strokeWidth={3} />
      </button>
    </div>
  );
}
