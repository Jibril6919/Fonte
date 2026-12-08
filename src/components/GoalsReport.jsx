// Bloc « Objectifs » d'un bilan (semaine ou mois) : rempli tout seul, enregistré avec le bilan.
// Le coach voit le même bloc dans les bilans de son athlète.
import { CheckIcon, RefreshCwIcon } from 'lucide-react';
import { locale } from '../i18n/index';

const plural = (n, one, many) => n + ' ' + (n > 1 ? many : one);

export function GoalsReport({ snap, onRefresh, live, month }) {
  if (!snap) return null;
  const rows = [
    ...snap.daily.map((x) => ({ ...x, txt: `${x.hit} / ${x.of} j` })),
    ...snap.weekly.map((x) => ({
      ...x,
      txt:
        x.target != null
          ? x.target > 1
            ? `${x.value} / ${x.target}`
            : x.hit
              ? 'Atteint'
              : 'Pas atteint'
          : `${x.hit} / ${x.of} sem.`,
    })),
  ];
  const worst = rows.find((x) => x.id === snap.worst);
  return (
    <div className="rounded-2xl p-3.5" style={{ background: 'var(--surface2)' }}>
      <div className="flex items-center justify-between mb-1">
        <span className="lbl">{month ? 'Objectifs du mois' : 'Objectifs de la semaine'}</span>
        {onRefresh && (
          <button
            onClick={onRefresh}
            className="text-[11px] acc font-semibold flex items-center gap-1 active-dim"
          >
            <RefreshCwIcon size={11} />
            {' Mettre à jour'}
          </button>
        )}
      </div>
      <p className="text-[11.5px] sub mb-2.5">
        {`${plural(snap.perfect, 'jour parfait', 'jours parfaits')} sur ${snap.days} · ${snap.on} on · ${snap.off} off`}
      </p>
      <div className="space-y-1.5">
        {rows.map((x) => {
          const ok = x.of > 0 && x.hit === x.of;
          return (
            <div key={x.id} className="flex items-center gap-2.5 text-[12.5px]">
              <span className="w-5 text-center shrink-0">{x.icon}</span>
              <span className="flex-1 min-w-0 truncate">{x.name}</span>
              <span className="data tabular-nums shrink-0" style={ok ? { color: 'var(--ac)' } : {}}>
                {x.txt}
              </span>
              <span className="w-3.5 shrink-0">
                {ok && <CheckIcon size={13} strokeWidth={3} className="acc" />}
              </span>
            </div>
          );
        })}
      </div>
      {worst && (
        <p className="text-[11.5px] mt-2.5" style={{ color: '#E5A23D' }}>
          {`À travailler : ${worst.name} (${worst.txt})`}
        </p>
      )}
      <p className="text-[10.5px] faint mt-2">
        {live
          ? 'Ces chiffres seront enregistrés avec ton bilan, puis figés.'
          : `Figé le ${new Date(snap.at).toLocaleDateString(locale(), { day: 'numeric', month: 'long' })}`}
      </p>
    </div>
  );
}
