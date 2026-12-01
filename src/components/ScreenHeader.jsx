import { MenuIcon } from 'lucide-react';

export function ScreenHeader({ title, right, sub, onMenu, badge = 0 }) {
  return (
    <div className="px-5 pt-5 pb-4">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h1
            className="data font-bold tracking-tight leading-[0.9] uppercase"
            style={{
              fontSize: 'clamp(34px, 9vw, 44px)',
            }}
          >
            {title}
          </h1>
          {sub && <p className="text-[12px] sub mt-1">{sub}</p>}
        </div>
        <div className="shrink-0 flex items-center gap-1 pb-1">
          {right}
          {onMenu && (
            <button
              onClick={onMenu}
              className="relative p-2 -mr-2 sub active-dim"
              aria-label="Changer d'espace"
            >
              <MenuIcon size={22} />
              {badge > 0 && (
                <span
                  className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full flex items-center justify-center text-[9px] font-bold"
                  style={{
                    background: 'var(--ac)',
                    color: 'var(--onac)',
                  }}
                >
                  {badge}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
      <div
        className="h-px mt-3.5"
        style={{
          background: 'var(--hairline)',
        }}
      />
    </div>
  );
}
