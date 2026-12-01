import {
  EllipsisIcon,
  HeartPulseIcon,
  HistoryIcon,
  PinIcon,
  RepeatIcon,
  StickyNoteIcon,
  TimerIcon,
  TrophyIcon,
} from 'lucide-react';
import { CardioSetRow } from './CardioSetRow';
import { StrengthSetRow } from './StrengthSetRow';
import { TimedSetRow } from './TimedSetRow';
import { cardioTypeLabel, equipLabel } from '../data/catalog';
import { formatDayMonth } from '../lib/format';

export function ExerciseCard({
  ex: e,
  prevSets: t,
  unit: a,
  showRpe: r,
  restLabel: n,
  permNote: l,
  lastNote: i = null,
  prBest: f = 0,
  prInfo: d = null,
  lpProps: g,
  onOpenMenu: h,
  onOpenNote: b,
  img: L = null,
  anchorId: T,
  onUpdateSet: M,
  onToggleSet: D,
  onAddSet: j,
  onRemoveLastSet: S,
}) {
  let y = e.kind === 'cardio',
    I = e.kind === 'timed',
    E = y && e.cardioType !== 'escalier',
    z = e.target || {},
    V =
      e.kind === 'strength' && (z.repLo || z.repHi)
        ? z.repLo && z.repHi && String(z.repLo) !== String(z.repHi)
          ? `${z.repLo}\u2013${z.repHi}`
          : String(z.repHi || z.repLo)
        : null,
    zzTop = e.kind === 'strength' ? parseFloat(z.repHi) || parseFloat(z.repLo) || 0 : 0,
    zzRgUp =
      zzTop > 0 &&
      Array.isArray(t) &&
      t.length > 0 &&
      t.every((q) => q && (parseFloat(q.reps) || 0) >= zzTop) &&
      !e.sets.some((q) => q.done),
    W = e.kind === 'strength' && z.rpe ? String(z.rpe) : null,
    J = e.kind === 'strength' && e.equip && e.equip !== 'autre' ? equipLabel(e.equip) : null,
    ne = -1;
  if (e.kind === 'strength' && f >= 0) {
    let ae = f;
    e.sets.forEach((ue, O) => {
      if (!ue.done) return;
      let le = parseFloat(ue.weight) || 0,
        he = parseFloat(ue.reps) || 0;
      if (le <= 0 || he <= 0) return;
      let $e = le * (1 + he / 30);
      $e > ae + 1e-6 && ((ae = $e), (ne = O));
    });
  }
  return (
    <section
      id={T}
      className="card overflow-hidden"
      style={{
        scrollMarginTop: 96,
      }}
    >
      <div className="flex items-start justify-between pl-4 pr-1.5 pt-3 pb-1">
        {L && (
          <img
            src={L}
            alt=""
            className="w-11 h-11 rounded-xl object-cover shrink-0 mr-3 mt-0.5"
            style={{
              background: 'var(--surface2)',
            }}
          />
        )}
        <div
          className="min-w-0 pt-0.5 flex-1 select-none"
          {...g}
          style={{
            WebkitUserSelect: 'none',
          }}
        >
          <h3 className="text-[15px] font-semibold tracking-tight truncate flex items-center gap-1.5">
            {y && <HeartPulseIcon size={14} className="acc shrink-0" />}
            {e.rotId && <RepeatIcon size={13} className="acc shrink-0" />}
            {e.name}
          </h3>
          {(n || e.tempo || y || I || V || W || J || e.rotId) && (
            <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] sub mt-1">
              {e.rotId && (
                <span className="acc">Roulement{e.rotName ? ` \xB7 ${e.rotName}` : ''}</span>
              )}
              {y && <span>{cardioTypeLabel(e.cardioType)}</span>}
              {I && <span>Durée</span>}
              {J && <span>{J}</span>}
              {V && (
                <span>
                  {'Objectif '}
                  {V}
                  {' reps'}
                </span>
              )}
              {zzRgUp && (
                <span className="acc font-medium">↑ Validé la dernière fois : monte la charge</span>
              )}
              {W && (
                <span>
                  {'RPE visé '}
                  {W}
                </span>
              )}
              {n && (
                <span className="flex items-center gap-1">
                  <TimerIcon size={10} /> {n}
                </span>
              )}
              {e.kind === 'strength' && e.tempo && (
                <span>
                  {'Tempo '}
                  {e.tempo}
                </span>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center shrink-0">
          {b && (
            <button
              onClick={b}
              className="p-2 active-dim"
              aria-label="Notes de l'exercice"
              style={{
                color: e.sessionNote ? 'var(--ac)' : 'var(--faint)',
              }}
            >
              <StickyNoteIcon size={17} />
            </button>
          )}
          <button onClick={h} className="sub p-2 active-dim" aria-label="Options de l'exercice">
            <EllipsisIcon size={18} />
          </button>
        </div>
      </div>
      {(l || e.sessionNote || i) && (
        <div className="px-4 pb-1 space-y-1">
          {l && (
            <p className="text-[11px] sub flex gap-1.5 leading-snug">
              <PinIcon size={11} className="faint shrink-0 mt-0.5" />
              <span className="whitespace-pre-wrap">{l}</span>
            </p>
          )}
          {e.sessionNote && (
            <p className="text-[11px] flex gap-1.5 leading-snug">
              <StickyNoteIcon size={11} className="acc shrink-0 mt-0.5" />
              <span className="whitespace-pre-wrap sub">{e.sessionNote}</span>
            </p>
          )}
          {!e.sessionNote && i && (
            <p className="text-[11px] flex gap-1.5 leading-snug faint">
              <HistoryIcon size={11} className="shrink-0 mt-0.5" />
              <span className="whitespace-pre-wrap">
                <span className="opacity-70">
                  {'Dernière fois · '}
                  {formatDayMonth(i.date)}
                  {' — '}
                </span>
                {i.note}
              </span>
            </p>
          )}
        </div>
      )}
      {e.kind === 'strength' && d && (d.maxWeight > 0 || d.lastWeight > 0) && (
        <div
          className="flex items-center gap-3 px-3 py-2 mb-1 text-[11px]"
          style={{
            background: 'color-mix(in srgb, var(--ac) 6%, transparent)',
          }}
        >
          {d.maxWeight > 0 && (
            <span className="flex items-center gap-1">
              <TrophyIcon size={12} className="acc" fill="currentColor" />
              <span className="sub">Record</span>
              <span className="data text-[14px]">{d.maxWeight}</span>
              <span className="sub">
                {a}
                {' × '}
                {d.maxReps}
              </span>
            </span>
          )}
          {d.lastWeight > 0 && (
            <span className="flex items-center gap-1">
              <span className="sub">Dernière</span>
              <span className="data text-[14px]">{d.lastWeight}</span>
              <span className="sub">
                {a}
                {' × '}
                {d.lastReps}
              </span>
            </span>
          )}
        </div>
      )}
      <div className="flex items-center gap-2 px-2 pb-1 pt-1">
        <span className="w-5" />
        <span className={`${y ? 'w-[68px]' : 'w-[72px]'} shrink-0 lbl`}>Préc.</span>
        {y ? (
          <>
            <span className="flex-1 text-center lbl">Min</span>
            <span className="flex-1 text-center lbl">Sec</span>
            <span className="flex-1 text-center lbl">Km/h</span>
            {E && <span className="flex-1 text-center lbl">Pente</span>}
          </>
        ) : I ? (
          <>
            <span className="flex-1 text-center lbl">Min</span>
            <span className="flex-1 text-center lbl">Sec</span>
          </>
        ) : (
          <>
            <span className="flex-1 text-center lbl">{a}</span>
            <span className="flex-1 text-center lbl">Reps</span>
            {r && <span className="flex-1 text-center lbl">RPE</span>}
          </>
        )}
        <span className="w-8 shrink-0" />
      </div>
      <div className="px-2 pb-2 space-y-1">
        {e.sets.map((ae, ue) =>
          y ? (
            <CardioSetRow
              key={ue}
              index={ue}
              set={ae}
              prev={t ? t[ue] : null}
              withIncline={E}
              onChange={(O) => M(ue, O)}
              onToggle={() => D(ue)}
            />
          ) : I ? (
            <TimedSetRow
              key={ue}
              index={ue}
              set={ae}
              prev={t ? t[ue] : null}
              onChange={(O) => M(ue, O)}
              onToggle={() => D(ue)}
            />
          ) : (
            <StrengthSetRow
              key={ue}
              index={ue}
              set={ae}
              prev={t ? t[ue] : null}
              unit={a}
              showRpe={r}
              repHint={V}
              rpeHint={W}
              isPR={ne === ue}
              onChange={(O) => M(ue, O)}
              onToggle={() => D(ue)}
            />
          ),
        )}
      </div>
      <div className="flex hl-t">
        <button
          onClick={S}
          disabled={e.sets.length <= 1}
          className="flex-1 py-2.5 text-[13px] sub active-dim disabled:opacity-30"
        >
          {'− '}
          {y || I ? 'Bloc' : 'S\xE9rie'}
        </button>
        <span
          className="w-px"
          style={{
            background: 'var(--hairline)',
          }}
        />
        <button onClick={j} className="flex-1 py-2.5 text-[13px] sub active-dim">
          {'+ '}
          {y || I ? 'Bloc' : 'S\xE9rie'}
        </button>
      </div>
    </section>
  );
}
