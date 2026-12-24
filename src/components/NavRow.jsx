import { ChevronRightIcon } from 'lucide-react';

/** Ligne qui ouvre une page : icône, titre, résumé, flèche */
export function NavRow({ icon: Icon, title, sub, value, onClick, hot = false }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3.5 text-left active-dim hl-b last:border-b-0 ${hot ? 'hot' : ''}`}
    >
      {Icon && (
        <span className="tile acc" style={{ background: 'var(--surface2)' }}>
          <Icon size={17} />
        </span>
      )}
      <span className="flex-1 min-w-0">
        <span className="block text-[14.5px] font-semibold tracking-tight truncate">{title}</span>
        {sub && <span className="block text-[12px] sub mt-0.5 truncate">{sub}</span>}
      </span>
      {value && <span className="text-[12.5px] sub shrink-0">{value}</span>}
      <ChevronRightIcon size={16} className="faint shrink-0" />
    </button>
  );
}
