// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import { Avatar, ConfirmButton } from '../components/ui';
import { CheckIcon, XIcon } from 'lucide-react';

export function UserActionsSheet({
  friendsMessage,
  setFriendsMessage,
  socialBusy,
  zzBlock,
  zzMod,
  zzRep,
  zzReport,
  zzSetMod,
  zzSetRep,
}) {
  return (
    <div
      className="fixed inset-0 z-[72] flex items-end justify-center"
      style={{
        background: 'var(--overlay)',
      }}
      onClick={() => {
        if (!socialBusy) {
          zzSetMod(null);
          zzSetRep(null);
        }
      }}
    >
      <div
        className="w-full max-w-md rounded-t-3xl p-5 pb-8"
        style={{
          background: 'var(--surface)',
          maxHeight: '88vh',
          overflowY: 'auto',
        }}
        onClick={(o) => o.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <Avatar src={zzMod.avatar} name={zzMod.username} size={40} />
          <div className="flex-1 min-w-0 text-[16px] font-semibold truncate">@{zzMod.username}</div>
          <button
            onClick={() => {
              zzSetMod(null);
              zzSetRep(null);
            }}
            className="sub p-1.5"
            aria-label="Fermer"
          >
            <XIcon size={18} />
          </button>
        </div>
        {friendsMessage && !friendsMessage.ok && (
          <p
            className="text-[12px] mb-3"
            style={{
              color: '#E5484D',
            }}
          >
            {friendsMessage.text}
          </p>
        )}
        {zzRep ? (
          <>
            <div className="lbl mb-2">Pourquoi signales-tu ce compte ?</div>
            <div className="space-y-1.5 mb-3">
              {[
                ['nom', 'Pseudo ou photo inappropriés'],
                ['spam', 'Spam ou faux compte'],
                ['harcelement', 'Harcèlement ou insultes'],
                ['autre', 'Autre raison'],
              ].map(([k, lb]) => (
                <button
                  key={k}
                  onClick={() =>
                    zzSetRep((q) => ({
                      ...q,
                      reason: k,
                    }))
                  }
                  className="w-full flex items-center justify-between rounded-xl px-4 py-3 text-left text-[14px] active-dim"
                  style={
                    zzRep.reason === k
                      ? {
                          background: 'var(--hl-b)',
                          color: 'var(--ac)',
                        }
                      : {
                          background: 'var(--surface2)',
                        }
                  }
                  aria-pressed={zzRep.reason === k}
                >
                  {lb}
                  {zzRep.reason === k && <CheckIcon size={16} strokeWidth={3} />}
                </button>
              ))}
            </div>
            <textarea
              value={zzRep.details}
              onChange={(o) =>
                zzSetRep((q) => ({
                  ...q,
                  details: o.target.value.slice(0, 500),
                }))
              }
              rows={3}
              placeholder="Détails (optionnel)"
              className="tinput w-full resize-none text-[14px] mb-3"
            />
            <button
              onClick={() =>
                zzSetRep((q) => ({
                  ...q,
                  block: !q.block,
                }))
              }
              className="w-full flex items-center justify-between py-2 mb-3 text-[14px] text-left"
              aria-pressed={!!zzRep.block}
            >
              Bloquer aussi cet utilisateur
              <span
                className="rounded-full flex items-center justify-center shrink-0"
                style={
                  zzRep.block
                    ? {
                        width: 22,
                        height: 22,
                        background: 'var(--ac)',
                        color: 'var(--onac)',
                      }
                    : {
                        width: 22,
                        height: 22,
                        border: '1.5px solid var(--hairline2)',
                      }
                }
              >
                {zzRep.block && <CheckIcon size={13} strokeWidth={3} />}
              </span>
            </button>
            <button
              onClick={zzReport}
              disabled={socialBusy || !zzRep.reason}
              className="btn-ac w-full py-3 disabled:opacity-50"
            >
              {socialBusy ? '…' : 'Envoyer le signalement'}
            </button>
            <p className="text-[11.5px] sub mt-3 leading-relaxed">
              Il ne sait pas que tu l'as signalé. Les comptes qui ne respectent pas les règles sont
              supprimés.
            </p>
            <button
              onClick={() => zzSetRep(null)}
              className="w-full text-center text-[13px] sub py-2.5 mt-1"
            >
              Retour
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => {
                setFriendsMessage(null);
                zzSetRep({
                  reason: null,
                  details: '',
                  block: true,
                });
              }}
              className="w-full rounded-xl px-4 py-3.5 text-left text-[14px] font-medium mb-2 active-dim"
              style={{
                background: 'var(--surface2)',
              }}
            >
              Signaler ce compte
            </button>
            <ConfirmButton
              onConfirm={() => zzBlock(zzMod)}
              className="w-full rounded-xl px-4 py-3.5 text-left text-[14px] font-medium active-dim"
              style={{
                background: 'var(--surface2)',
                color: '#E5484D',
              }}
              label="Touche encore pour bloquer"
            >
              Bloquer
            </ConfirmButton>
            <p className="text-[11.5px] sub mt-3 leading-relaxed">
              Bloquer retire cet utilisateur de tes amis et met fin au coaching entre vous. Il ne
              peut plus t'ajouter ni te proposer de coaching. Il n'est pas prévenu.
            </p>
            <button
              onClick={() => {
                zzSetMod(null);
                zzSetRep(null);
              }}
              className="w-full text-center text-[13px] sub py-2.5 mt-2"
            >
              Annuler
            </button>
          </>
        )}
      </div>
    </div>
  );
}
