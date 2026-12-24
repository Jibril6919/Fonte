// Haut de la séance : chrono, temps depuis la dernière série, avancement et repos.
// La hauteur ne change jamais : le repos prend la place du nom, donc rien ne bouge sous le doigt.
import { ChevronDownIcon, TimerIcon, XIcon } from 'lucide-react';
import { Tick } from '../lib/clock';
import { formatDuration } from '../lib/format';

function RestBar({ rest, restLeft, adjustRest, stopRest }) {
  const btn = 'relative h-full px-3.5 text-[13px] font-semibold active-dim';
  return (
    <Tick>
      {(now) => {
        const left = restLeft(now);
        const over = left <= 0;
        const pct = Math.max(0, Math.min(100, (left / (rest.duration * 1000)) * 100));
        return (
          <div
            className="relative h-[38px] rounded-full overflow-hidden flex items-center"
            style={{
              background: over ? 'var(--ac)' : 'var(--surface2)',
              color: over ? 'var(--onac)' : 'var(--text)',
            }}
          >
            {!over && (
              <span
                className="absolute inset-y-0 left-0"
                style={{
                  width: `${pct}%`,
                  background: 'color-mix(in srgb, var(--ac) 32%, transparent)',
                  transition: 'width 1s linear',
                }}
              />
            )}
            <button
              onClick={() => adjustRest(-15)}
              className={btn}
              aria-label="15 secondes de moins"
            >
              −15
            </button>
            <span className="relative flex-1 text-center data text-[25px] leading-none tabular-nums">
              {over ? 'Go !' : formatDuration(left)}
            </span>
            <button onClick={() => adjustRest(15)} className={btn} aria-label="15 secondes de plus">
              +15
            </button>
            <button onClick={stopRest} className={btn} aria-label="Arrêter le repos">
              <XIcon size={16} />
            </button>
          </div>
        );
      }}
    </Tick>
  );
}

export function SessionHeader({ session, onMinimize, onFinish, restLeft, adjustRest, stopRest }) {
  const sets = session.exercises.flatMap((e) => e.sets || []);
  const done = sets.filter((s) => s.done).length;
  return (
    <header
      className="sticky top-0 z-20 px-4 hl-b blur-head"
      style={{
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        marginTop: 'calc(-1 * env(safe-area-inset-top, 0px))',
      }}
    >
      <div className="flex items-center gap-2.5 h-10">
        <span
          className="rec-dot w-2 h-2 rounded-full shrink-0"
          style={{ background: 'var(--ac)' }}
        />
        <span className="data text-[36px] leading-none font-bold tabular-nums">
          <Tick>{(now) => formatDuration(now - session.startTime)}</Tick>
        </span>
        {session.lastSetAt && done > 0 && done < sets.length && (
          <span
            className="flex items-center gap-1 sub self-end pb-1"
            title="Depuis la dernière série validée"
          >
            <TimerIcon size={14} />
            <span className="data text-[17px] leading-none tabular-nums">
              <Tick>{(now) => formatDuration(now - session.lastSetAt)}</Tick>
            </span>
          </span>
        )}
        <span className="flex-1" />
        <button
          onClick={onMinimize}
          className="w-10 h-10 flex items-center justify-center sub active-dim shrink-0"
          aria-label="Réduire la séance"
          title="Réduire — la séance continue"
        >
          <ChevronDownIcon size={22} />
        </button>
        <button onClick={onFinish} className="btn-ac px-4 h-9 shrink-0">
          Terminer
        </button>
      </div>
      <div className="mt-2 h-[38px] flex flex-col justify-center">
        {session.rest ? (
          <RestBar
            rest={session.rest}
            restLeft={restLeft}
            adjustRest={adjustRest}
            stopRest={stopRest}
          />
        ) : (
          <div className="flex items-center justify-between gap-3">
            <span className="text-[14px] truncate">
              <span className="font-semibold">{session.name}</span>
              {session.program ? <span className="sub"> · {session.program}</span> : null}
            </span>
            <span className="text-[13px] sub shrink-0">{`${done} / ${sets.length} séries`}</span>
          </div>
        )}
      </div>
      <div className="h-[3px] mt-2 -mx-4" style={{ background: 'var(--surface2)' }}>
        <div
          className="h-full"
          style={{
            width: `${sets.length ? (done / sets.length) * 100 : 0}%`,
            background: 'var(--ac)',
            transition: 'width .3s ease',
          }}
        />
      </div>
    </header>
  );
}

/** Accueil, séance réduite : on propose de la reprendre au lieu d'en démarrer une autre */
export function ResumeCard({ session, onResume }) {
  const sets = session.exercises.flatMap((e) => e.sets || []);
  const done = sets.filter((s) => s.done).length;
  return (
    <div
      className="rounded-[20px] p-[18px]"
      style={{
        background: 'color-mix(in srgb, var(--ac) 11%, var(--surface))',
        border: '1px solid color-mix(in srgb, var(--ac) 45%, transparent)',
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="lbl flex items-center gap-2" style={{ color: 'var(--ac)' }}>
          <span className="rec-dot w-2 h-2 rounded-full" style={{ background: 'var(--ac)' }} />
          Séance en cours
        </span>
        <span className="data text-[20px] tabular-nums">
          <Tick>{(now) => formatDuration(now - session.startTime)}</Tick>
        </span>
      </div>
      <h2
        className="data font-bold leading-[0.95] tracking-tight mt-1.5"
        style={{ fontSize: 'clamp(32px, 10vw, 42px)', overflowWrap: 'anywhere' }}
      >
        {session.name}
      </h2>
      <p className="text-[13.5px] sub mt-1.5">{`${done} / ${sets.length} séries`}</p>
      <button onClick={onResume} className="btn-ac w-full py-4 mt-4" style={{ fontSize: 16 }}>
        Reprendre
      </button>
    </div>
  );
}
