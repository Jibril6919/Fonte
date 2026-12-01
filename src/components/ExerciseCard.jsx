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
  ex,
  prevSets,
  unit,
  showRpe,
  restLabel,
  permNote,
  lastNote = null,
  prBest = 0,
  prInfo = null,
  lpProps,
  onOpenMenu,
  onOpenNote,
  img: L = null,
  anchorId,
  onUpdateSet,
  onToggleSet,
  onAddSet,
  onRemoveLastSet,
}) {
  let y = ex.kind === 'cardio';
  let I = ex.kind === 'timed';
  let E = y && ex.cardioType !== 'escalier';
  let z = ex.target || {};
  let V =
    ex.kind === 'strength' && (z.repLo || z.repHi)
      ? z.repLo && z.repHi && String(z.repLo) !== String(z.repHi)
        ? `${z.repLo}\u2013${z.repHi}`
        : String(z.repHi || z.repLo)
      : null;
  let zzTop = ex.kind === 'strength' ? parseFloat(z.repHi) || parseFloat(z.repLo) || 0 : 0;
  let zzRgUp =
    zzTop > 0 &&
    Array.isArray(prevSets) &&
    prevSets.length > 0 &&
    prevSets.every((q) => q && (parseFloat(q.reps) || 0) >= zzTop) &&
    !ex.sets.some((q) => q.done);
  let W = ex.kind === 'strength' && z.rpe ? String(z.rpe) : null;
  let J = ex.kind === 'strength' && ex.equip && ex.equip !== 'autre' ? equipLabel(ex.equip) : null;
  let ne = -1;
  if (ex.kind === 'strength' && prBest >= 0) {
    let ae = prBest;
    ex.sets.forEach((ue, O) => {
      if (!ue.done) {
        return;
      }
      let le = parseFloat(ue.weight) || 0;
      let he = parseFloat(ue.reps) || 0;
      if (le <= 0 || he <= 0) {
        return;
      }
      let $e = le * (1 + he / 30);
      if ($e > ae + 0.000001) {
        ae = $e;
        ne = O;
      }
    });
  }
  return (
    <section
      id={anchorId}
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
          {...lpProps}
          style={{
            WebkitUserSelect: 'none',
          }}
        >
          <h3 className="text-[15px] font-semibold tracking-tight truncate flex items-center gap-1.5">
            {y && <HeartPulseIcon size={14} className="acc shrink-0" />}
            {ex.rotId && <RepeatIcon size={13} className="acc shrink-0" />}
            {ex.name}
          </h3>
          {(restLabel || ex.tempo || y || I || V || W || J || ex.rotId) && (
            <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] sub mt-1">
              {ex.rotId && (
                <span className="acc">Roulement{ex.rotName ? ` \xB7 ${ex.rotName}` : ''}</span>
              )}
              {y && <span>{cardioTypeLabel(ex.cardioType)}</span>}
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
              {restLabel && (
                <span className="flex items-center gap-1">
                  <TimerIcon size={10} /> {restLabel}
                </span>
              )}
              {ex.kind === 'strength' && ex.tempo && (
                <span>
                  {'Tempo '}
                  {ex.tempo}
                </span>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center shrink-0">
          {onOpenNote && (
            <button
              onClick={onOpenNote}
              className="p-2 active-dim"
              aria-label="Notes de l'exercice"
              style={{
                color: ex.sessionNote ? 'var(--ac)' : 'var(--faint)',
              }}
            >
              <StickyNoteIcon size={17} />
            </button>
          )}
          <button
            onClick={onOpenMenu}
            className="sub p-2 active-dim"
            aria-label="Options de l'exercice"
          >
            <EllipsisIcon size={18} />
          </button>
        </div>
      </div>
      {(permNote || ex.sessionNote || lastNote) && (
        <div className="px-4 pb-1 space-y-1">
          {permNote && (
            <p className="text-[11px] sub flex gap-1.5 leading-snug">
              <PinIcon size={11} className="faint shrink-0 mt-0.5" />
              <span className="whitespace-pre-wrap">{permNote}</span>
            </p>
          )}
          {ex.sessionNote && (
            <p className="text-[11px] flex gap-1.5 leading-snug">
              <StickyNoteIcon size={11} className="acc shrink-0 mt-0.5" />
              <span className="whitespace-pre-wrap sub">{ex.sessionNote}</span>
            </p>
          )}
          {!ex.sessionNote && lastNote && (
            <p className="text-[11px] flex gap-1.5 leading-snug faint">
              <HistoryIcon size={11} className="shrink-0 mt-0.5" />
              <span className="whitespace-pre-wrap">
                <span className="opacity-70">
                  {'Dernière fois · '}
                  {formatDayMonth(lastNote.date)}
                  {' — '}
                </span>
                {lastNote.note}
              </span>
            </p>
          )}
        </div>
      )}
      {ex.kind === 'strength' && prInfo && (prInfo.maxWeight > 0 || prInfo.lastWeight > 0) && (
        <div
          className="flex items-center gap-3 px-3 py-2 mb-1 text-[11px]"
          style={{
            background: 'color-mix(in srgb, var(--ac) 6%, transparent)',
          }}
        >
          {prInfo.maxWeight > 0 && (
            <span className="flex items-center gap-1">
              <TrophyIcon size={12} className="acc" fill="currentColor" />
              <span className="sub">Record</span>
              <span className="data text-[14px]">{prInfo.maxWeight}</span>
              <span className="sub">
                {unit}
                {' × '}
                {prInfo.maxReps}
              </span>
            </span>
          )}
          {prInfo.lastWeight > 0 && (
            <span className="flex items-center gap-1">
              <span className="sub">Dernière</span>
              <span className="data text-[14px]">{prInfo.lastWeight}</span>
              <span className="sub">
                {unit}
                {' × '}
                {prInfo.lastReps}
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
            <span className="flex-1 text-center lbl">{unit}</span>
            <span className="flex-1 text-center lbl">Reps</span>
            {showRpe && <span className="flex-1 text-center lbl">RPE</span>}
          </>
        )}
        <span className="w-8 shrink-0" />
      </div>
      <div className="px-2 pb-2 space-y-1">
        {ex.sets.map((ae, ue) =>
          y ? (
            <CardioSetRow
              key={ue}
              index={ue}
              set={ae}
              prev={prevSets ? prevSets[ue] : null}
              withIncline={E}
              onChange={(O) => onUpdateSet(ue, O)}
              onToggle={() => onToggleSet(ue)}
            />
          ) : I ? (
            <TimedSetRow
              key={ue}
              index={ue}
              set={ae}
              prev={prevSets ? prevSets[ue] : null}
              onChange={(O) => onUpdateSet(ue, O)}
              onToggle={() => onToggleSet(ue)}
            />
          ) : (
            <StrengthSetRow
              key={ue}
              index={ue}
              set={ae}
              prev={prevSets ? prevSets[ue] : null}
              unit={unit}
              showRpe={showRpe}
              repHint={V}
              rpeHint={W}
              isPR={ne === ue}
              onChange={(O) => onUpdateSet(ue, O)}
              onToggle={() => onToggleSet(ue)}
            />
          ),
        )}
      </div>
      <div className="flex hl-t">
        <button
          onClick={onRemoveLastSet}
          disabled={ex.sets.length <= 1}
          className="flex-1 py-2.5 text-[13px] sub active-dim disabled:opacity-30"
        >
          {'− '}
          {y || I ? 'Bloc' : 'Série'}
        </button>
        <span
          className="w-px"
          style={{
            background: 'var(--hairline)',
          }}
        />
        <button onClick={onAddSet} className="flex-1 py-2.5 text-[13px] sub active-dim">
          {'+ '}
          {y || I ? 'Bloc' : 'Série'}
        </button>
      </div>
    </section>
  );
}
