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

/** Une note dans la carte : un petit titre, puis le texte bien lisible */
function NoteLine({ icon: Icon, label, text }) {
  return (
    <span className="flex gap-2.5">
      <Icon size={15} className="acc shrink-0 mt-[2px]" />
      <span className="min-w-0">
        <span className="block text-[11.5px] sub leading-snug">{label}</span>
        <span
          className="block text-[14px] leading-snug whitespace-pre-wrap overflow-hidden"
          style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}
        >
          {text}
        </span>
      </span>
    </span>
  );
}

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
    prevSets.every((q) => q && (parseFloat(q.reps) || 0) >= zzTop);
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
        scrollMarginTop: 118,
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
          <h3 className="text-[16px] font-semibold tracking-tight leading-snug flex items-start gap-1.5">
            {y && <HeartPulseIcon size={15} className="acc shrink-0 mt-[3px]" />}
            {ex.rotId && <RepeatIcon size={14} className="acc shrink-0 mt-[3px]" />}
            <span
              className="min-w-0 overflow-hidden"
              style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}
            >
              {ex.name}
            </span>
          </h3>
          {(restLabel || ex.tempo || y || I || V || W || J || ex.rotId) && (
            <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[12px] sub mt-1">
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
              {W && (
                <span>
                  {'RPE visé '}
                  {W}
                </span>
              )}
              {restLabel && (
                <span className="flex items-center gap-1">
                  <TimerIcon size={12} /> {restLabel}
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
          {zzRgUp && (
            <div className="text-[12px] acc font-semibold mt-1">
              ↑ Validé la dernière fois : monte la charge
            </div>
          )}
        </div>
        <div className="flex items-center shrink-0">
          <button
            onClick={onOpenMenu}
            className="w-10 h-10 flex items-center justify-center sub active-dim"
            aria-label="Options de l'exercice"
          >
            <EllipsisIcon size={20} />
          </button>
        </div>
      </div>
      {(permNote || ex.sessionNote || lastNote) && (
        <button
          onClick={onOpenNote}
          className="block mx-3 mt-1 mb-1.5 px-3 py-2.5 rounded-xl text-left active-dim space-y-2"
          style={{ width: 'calc(100% - 24px)', background: 'var(--surface2)' }}
        >
          {permNote && <NoteLine icon={PinIcon} label="Note définitive" text={permNote} />}
          {ex.sessionNote ? (
            <NoteLine icon={StickyNoteIcon} label="Aujourd'hui" text={ex.sessionNote} />
          ) : lastNote ? (
            <NoteLine
              icon={HistoryIcon}
              label={`Dernière fois · ${formatDayMonth(lastNote.date)}`}
              text={lastNote.note}
            />
          ) : null}
        </button>
      )}
      {ex.kind === 'strength' && prInfo && (prInfo.maxWeight > 0 || prInfo.lastWeight > 0) && (
        <div className="flex items-center gap-4 px-4 pt-1 pb-1.5 text-[12px]">
          {prInfo.maxWeight > 0 && (
            <span className="flex items-center gap-1">
              <TrophyIcon size={12} className="acc" fill="currentColor" />
              <span className="sub">Record</span>
              <span className="data text-[15.5px]">{prInfo.maxWeight}</span>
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
              <span className="data text-[15.5px]">{prInfo.lastWeight}</span>
              <span className="sub">
                {unit}
                {' × '}
                {prInfo.lastReps}
              </span>
            </span>
          )}
        </div>
      )}
      <div className="flex items-center gap-2 px-4 pb-1 pt-1">
        <span className="w-5 shrink-0" />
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
        <span className="w-9 shrink-0" />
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
          className="flex-1 py-3 text-[13.5px] sub active-dim disabled:opacity-30"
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
        {onOpenNote && (
          <>
            <button
              onClick={onOpenNote}
              className="flex-1 py-3 text-[13.5px] sub active-dim flex items-center justify-center gap-1.5"
            >
              <StickyNoteIcon size={15} />
              Note
            </button>
            <span className="w-px" style={{ background: 'var(--hairline)' }} />
          </>
        )}
        <button onClick={onAddSet} className="flex-1 py-3 text-[13.5px] sub active-dim">
          {'+ '}
          {y || I ? 'Bloc' : 'Série'}
        </button>
      </div>
    </section>
  );
}
