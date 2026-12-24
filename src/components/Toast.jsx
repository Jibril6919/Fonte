// Petit message en haut de l'écran (nouveau message, demande d'ami, fourchette validée…).
// Affiché par App, donc visible partout : avant la v183, il n'apparaissait que dans Coaching.
export function Toast({ toast, onClose }) {
  if (!toast) return null;
  return (
    <button
      onClick={() => {
        const act = toast.act;
        onClose();
        if (act) {
          act();
        }
      }}
      className="fixed left-1/2 z-[90] w-[92%] max-w-md flex items-center gap-3 px-4 py-3 rounded-2xl text-left"
      style={{
        top: 'calc(env(safe-area-inset-top, 0px) + 10px)',
        transform: 'translateX(-50%)',
        background: 'var(--raise)',
        border: '1px solid var(--hairline)',
        boxShadow: '0 12px 34px rgba(0,0,0,.45)',
      }}
    >
      <span
        className="shrink-0 rounded-full"
        style={{
          width: 8,
          height: 8,
          background: 'var(--ac)',
        }}
      />
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold tracking-tight truncate">{toast.name}</div>
        <div
          className="text-[12px] sub leading-snug overflow-hidden"
          style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}
        >
          {toast.text}
        </div>
      </div>
      {toast.act ? <span className="acc text-[11.5px] font-medium shrink-0">Ouvrir</span> : null}
    </button>
  );
}
