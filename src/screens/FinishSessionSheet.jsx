// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import { formatDuration, formatMinSec } from '../lib/format';
import { locale } from '../i18n/index';
import { ConfirmButton, Toggle } from '../components/ui';
import { MinusIcon } from 'lucide-react';

export function FinishSessionSheet({
  activeSession,
  setKeepUnvalidatedSets,
  sessionReviewDraft,
  cancelSession,
  renderNow,
  sessionStats,
  weightUnit,
  sessionProgramDiff,
  programChangesList,
  setHasData,
  finishSession,
  setFinishSheetOpen,
  setSaveToProgram,
  settings,
  setSessionReviewDraft,
  saveToProgram,
  keepUnvalidatedSets,
}) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center"
      style={{
        background: 'var(--overlay)',
      }}
      onClick={() => setFinishSheetOpen(false)}
    >
      <div
        className="w-full max-w-md p-5 pb-8 overflow-y-auto"
        style={{
          background: 'var(--surface)',
          borderRadius: '22px 22px 0 0',
          maxHeight: '88vh',
        }}
        onClick={(o) => o.stopPropagation()}
      >
        <h2 className="text-lg font-semibold tracking-tight mb-4">Terminer la séance ?</h2>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            {
              v: formatDuration(renderNow - activeSession.startTime),
              l: 'Durée',
            },
            {
              v: String(sessionStats.sets),
              l: 'Séries ✓',
            },
            sessionStats.volume > 0 || sessionStats.timeSec === 0
              ? {
                  v: Math.round(sessionStats.volume).toLocaleString(locale()),
                  l: `Volume ${weightUnit}`,
                }
              : {
                  v: formatMinSec(sessionStats.timeSec),
                  l: 'Temps',
                },
          ].map((o) => (
            <div
              key={o.l}
              className="rounded-2xl p-3 text-center"
              style={{
                background: 'var(--surface2)',
              }}
            >
              <div className="data text-xl tabular-nums">{o.v}</div>
              <div className="lbl mt-1">{o.l}</div>
            </div>
          ))}
        </div>
        {(() => {
          let o = 0;
          let u = 0;
          activeSession.exercises.forEach((p) => {
            p.sets.forEach((m) => {
              if (!m.done) {
                if (setHasData(m, p.kind)) {
                  o++;
                } else {
                  u++;
                }
              }
            });
          });
          let c = u > 0 && activeSession.routineId;
          if (o === 0 && !c) {
            return null;
          } else {
            return (
              <div className="mb-4 space-y-2">
                {o > 0 && (
                  <div
                    className="flex items-center justify-between gap-3 rounded-2xl p-3.5"
                    style={{
                      background: 'color-mix(in srgb, var(--ac) 10%, var(--surface2))',
                    }}
                  >
                    <div className="pr-1">
                      <div className="text-[14px] font-medium">
                        {'Valider '}
                        {o}
                        {' série'}
                        {o > 1 ? 's' : ''}
                        {' remplie'}
                        {o > 1 ? 's' : ''}
                      </div>
                      <div className="text-[11px] sub mt-0.5">
                        Tu as saisi ces séries sans les cocher. Les enregistrer comme faites ?
                      </div>
                    </div>
                    <Toggle value={keepUnvalidatedSets} onChange={setKeepUnvalidatedSets} />
                  </div>
                )}
                {c && (
                  <div
                    className="flex items-center gap-2.5 rounded-2xl p-3 text-[12.5px]"
                    style={{
                      background: 'var(--surface2)',
                    }}
                  >
                    <MinusIcon
                      size={15}
                      className="shrink-0"
                      style={{
                        color: '#E5A23D',
                      }}
                    />
                    <span className="sub">
                      {'Il te manque '}
                      <span
                        className="font-semibold"
                        style={{
                          color: 'var(--text)',
                        }}
                      >
                        {u}
                      </span>
                      {' série'}
                      {u > 1 ? 's' : ''}
                      {' prévue'}
                      {u > 1 ? 's' : ''}
                      {' au programme.'}
                    </span>
                  </div>
                )}
              </div>
            );
          }
        })()}
        {sessionProgramDiff &&
          (() => {
            let o = programChangesList();
            return (
              <div
                className="rounded-2xl p-3.5 mb-4"
                style={{
                  background: 'var(--surface2)',
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="pr-1">
                    <div className="text-[14px]">Mettre à jour le modèle</div>
                    <div className="text-[11px] sub mt-0.5">
                      {'Appliquer ces changements à « '}
                      {activeSession.name}
                      {' »'}
                      {activeSession.program ? ` dans ${activeSession.program}` : ''}
                      {' ?'}
                    </div>
                  </div>
                  <Toggle value={saveToProgram} onChange={setSaveToProgram} />
                </div>
                {o.length > 0 && (
                  <div
                    className="mt-3 pt-2.5 space-y-1"
                    style={{
                      borderTop: '1px solid var(--hairline)',
                    }}
                  >
                    {o.map((u, c) => (
                      <div key={c} className="flex items-start gap-2 text-[11.5px]">
                        <span
                          className="shrink-0 font-bold data"
                          style={{
                            color:
                              u.t === 'add'
                                ? 'var(--ac)'
                                : u.t === 'del'
                                  ? '#E5484D'
                                  : 'var(--faint)',
                          }}
                        >
                          {u.t === 'add' ? '+' : u.t === 'del' ? '−' : '~'}
                        </span>
                        <span className="sub">{u.s}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        {settings.reviewsOn && (
          <div className="mb-4">
            <div className="lbl mb-1.5">Bilan de séance (optionnel)</div>
            <textarea
              value={sessionReviewDraft}
              onChange={(o) => setSessionReviewDraft(o.target.value)}
              rows={2}
              className="tinput w-full resize-none"
              placeholder="Ressenti, points à retravailler…"
            />
          </div>
        )}
        {(() => {
          let o =
            keepUnvalidatedSets &&
            activeSession.exercises.some((c) =>
              c.sets.some((p) => !p.done && setHasData(p, c.kind)),
            );
          let u = sessionStats.sets === 0 && !o;
          return (
            <>
              {u && (
                <p className="text-xs sub mb-3">
                  Aucune série validée — rien à enregistrer pour l'instant.
                </p>
              )}
              <button
                onClick={finishSession}
                disabled={u}
                className="btn-ac w-full py-3.5 text-[15px] disabled:opacity-40 mb-2"
              >
                Enregistrer
              </button>
            </>
          );
        })()}
        <button
          onClick={() => setFinishSheetOpen(false)}
          className="w-full py-3 rounded-full text-[14px] font-medium"
          style={{
            background: 'var(--surface2)',
          }}
        >
          Continuer la séance
        </button>
        <div className="text-center mt-3">
          <ConfirmButton
            onConfirm={cancelSession}
            className="text-xs faint py-2 px-4"
            label="Abandonner sans enregistrer ?"
          >
            Abandonner la séance
          </ConfirmButton>
        </div>
      </div>
    </div>
  );
}
