// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import { CheckIcon, FlameIcon, TrophyIcon } from 'lucide-react';
import { locale } from '../i18n/index';
import { estimate1RM } from '../lib/stats';

export function SessionDoneScreen({
  goalStreak,
  weekProgress,
  finishedSession,
  settings,
  setFinishedSession,
  zzPrF,
}) {
  return (
    <div
      className="fixed inset-0 z-[65] flex flex-col safe-top"
      style={{
        background: 'var(--bg)',
      }}
    >
      <div className="flex-1 overflow-y-auto px-6 flex flex-col justify-center max-w-md mx-auto w-full text-center">
        <div
          className="mx-auto w-14 h-14 rounded-full flex items-center justify-center mb-3"
          style={{
            background: 'var(--hl-b)',
          }}
        >
          <CheckIcon size={28} strokeWidth={3} className="acc" />
        </div>
        <h2 className="data text-[30px] leading-none">SÉANCE TERMINÉE</h2>
        <p className="text-[13px] sub mt-1.5">
          {finishedSession.name}
          {' · '}
          {Math.max(1, Math.round(finishedSession.duration / 60000))}
          {' min'}
        </p>
        <div className="grid grid-cols-2 gap-2.5 mt-6">
          <div className="card py-3.5">
            <div className="data text-[24px]">{finishedSession.sets}</div>
            <div className="text-[11px] sub">série{finishedSession.sets > 1 ? 's' : ''}</div>
          </div>
          <div className="card py-3.5">
            <div className="data text-[24px]">
              {finishedSession.volume > 0 ? finishedSession.volume.toLocaleString(locale()) : '—'}
              {finishedSession.volume > 0 && (
                <span className="text-[12px] sub font-normal"> {settings.unit || 'kg'}</span>
              )}
            </div>
            <div className="text-[11px] sub">volume total</div>
          </div>
        </div>
        {finishedSession.prs.length > 0 && (
          <div
            className="rounded-xl p-3.5 mt-2.5 text-left"
            style={{
              background: 'var(--hl-b)',
            }}
          >
            <div className="flex items-center gap-2 mb-2.5">
              <TrophyIcon size={20} className="acc shrink-0" />
              <div className="text-[14px] font-semibold acc">
                {finishedSession.prs.reduce((a, o) => a + (o.types || [0]).length, 0)}
                {finishedSession.prs.reduce((a, o) => a + (o.types || [0]).length, 0) > 1
                  ? ' records battus'
                  : ' record battu'}
              </div>
            </div>
            <div className="space-y-2.5">
              {finishedSession.prs.map((o, zi) => (
                <div key={zi}>
                  <div className="text-[13px] font-semibold truncate">{o.name}</div>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {(
                      o.types || [
                        {
                          k: 'e',
                          v: estimate1RM(o.weight, o.reps),
                          d: 0,
                        },
                      ]
                    ).map((t) => (
                      <span
                        key={t.k}
                        className="text-[11.5px] rounded-full"
                        style={{
                          background: 'var(--surface)',
                          padding: '3px 9px',
                        }}
                      >
                        {t.k === 'w' ? 'Charge max :' : t.k === 'e' ? '1RM estimé :' : 'Volume :'}{' '}
                        <span className="font-semibold">{zzPrF(t)}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {weekProgress && (
          <div className="card p-3.5 mt-2.5 text-left flex items-center gap-3">
            <FlameIcon
              size={22}
              className="shrink-0"
              style={{
                color: '#E5A23D',
              }}
              fill={weekProgress.met ? '#E5A23D' : 'none'}
            />
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-semibold">
                {weekProgress.met
                  ? 'Objectif de la semaine atteint !'
                  : `${weekProgress.done}/${weekProgress.target} s\xE9ances cette semaine`}
              </div>
              <div
                className="h-1.5 rounded-full overflow-hidden mt-1.5"
                style={{
                  background: 'var(--surface2)',
                }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, (weekProgress.done / weekProgress.target) * 100)}%`,
                    background: '#E5A23D',
                  }}
                />
              </div>
            </div>
            {goalStreak > 0 && (
              <div
                className="text-[14px] font-semibold shrink-0"
                style={{
                  color: '#E5A23D',
                }}
              >
                {goalStreak}
                {' sem.'}
              </div>
            )}
          </div>
        )}
        <button onClick={() => setFinishedSession(null)} className="btn-ac w-full py-3.5 mt-7">
          Continuer
        </button>
      </div>
    </div>
  );
}
