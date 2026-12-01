import { HeartPulseIcon, StickyNoteIcon, TimerIcon } from 'lucide-react';
import { equipLabel } from '../data/catalog';
import { formatMinSec } from '../lib/format';

export function HistoryExerciseRow({ ex: e, unit: t }) {
  let a = e.sets || [],
    r = a.some((d) => d.min != null || d.sec != null),
    n = a.some((d) => d.durSec != null),
    l = !r && !n,
    i = l && a.some((d) => d.rpe != null),
    f = r && a.some((d) => d.incline != null);
  return (
    <div className="py-2.5 hl-b">
      <div className="flex items-baseline justify-between gap-2 mb-1.5">
        <div className="min-w-0">
          <div className="text-[14px] font-semibold tracking-tight flex items-center gap-1.5 min-w-0">
            {r && <HeartPulseIcon size={12} className="acc shrink-0" />}
            {n && <TimerIcon size={12} className="acc shrink-0" />}
            <span className="truncate">{e.name}</span>
          </div>
          {l && e.equip && e.equip !== 'autre' && (
            <div className="text-[10px] faint mt-0.5">{equipLabel(e.equip)}</div>
          )}
        </div>
        <span className="text-[11px] faint shrink-0">
          {a.length}{' '}
          {l ? (a.length > 1 ? 's\xE9ries' : 's\xE9rie') : 'bloc' + (a.length > 1 ? 's' : '')}
        </span>
      </div>
      <div className="flex items-center gap-2 px-2 pb-1">
        <span className="w-5 lbl">#</span>
        {l && (
          <>
            <span className="flex-1 lbl text-center">{t}</span>
            <span className="flex-1 lbl text-center">Reps</span>
            {i && <span className="flex-1 lbl text-center">RPE</span>}
          </>
        )}
        {r && (
          <>
            <span className="flex-1 lbl text-center">Temps</span>
            <span className="flex-1 lbl text-center">Km/h</span>
            {f && <span className="flex-1 lbl text-center">Pente</span>}
          </>
        )}
        {n && <span className="flex-1 lbl text-center">Temps</span>}
      </div>
      <div className="space-y-px">
        {a.map((d, g) => (
          <div
            key={g}
            className="flex items-center gap-2 px-2 py-1 rounded-lg"
            style={{
              background: 'var(--surface2)',
            }}
          >
            <span className="w-5 data text-[15px] faint text-center">{g + 1}</span>
            {l && (
              <>
                <span className="flex-1 data text-[16px] text-center">{d.weight}</span>
                <span className="flex-1 data text-[16px] text-center">{d.reps}</span>
                {i && (
                  <span className="flex-1 data text-[16px] text-center">
                    {d.rpe != null ? d.rpe : '\u2014'}
                  </span>
                )}
              </>
            )}
            {r && (
              <>
                <span className="flex-1 data text-[16px] text-center">
                  {formatMinSec((parseFloat(d.min) || 0) * 60 + (parseFloat(d.sec) || 0))}
                </span>
                <span className="flex-1 data text-[16px] text-center">{d.speed}</span>
                {f && (
                  <span className="flex-1 data text-[16px] text-center">
                    {d.incline != null ? d.incline + '%' : '\u2014'}
                  </span>
                )}
              </>
            )}
            {n && (
              <span className="flex-1 data text-[16px] text-center">{formatMinSec(d.durSec)}</span>
            )}
          </div>
        ))}
      </div>
      {e.sessionNote && (
        <p className="text-[11px] sub flex gap-1.5 mt-1.5 leading-snug">
          <StickyNoteIcon size={11} className="acc shrink-0 mt-0.5" />
          <span className="whitespace-pre-wrap">{e.sessionNote}</span>
        </p>
      )}
    </div>
  );
}
