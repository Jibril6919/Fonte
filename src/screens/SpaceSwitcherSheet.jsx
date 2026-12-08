// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import { Avatar } from '../components/ui';
import { CheckIcon, ChevronRightIcon, DumbbellIcon, XIcon } from 'lucide-react';
import { IconPlanning, IconProgram } from '../components/icons';

export function SpaceSwitcherSheet({
  athletes,
  setSpaceSwitcherOpen,
  myProfile,
  badges,
  setSpace,
  setTab,
  space,
  myCoach,
  user,
  settings,
  setProgramNav,
  setLibraryTab,
}) {
  return (
    <div
      className="fixed inset-0 z-[58] flex items-end justify-center"
      style={{
        background: 'var(--overlay)',
      }}
      onClick={() => setSpaceSwitcherOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-t-3xl p-5 pb-8"
        style={{
          background: 'var(--surface)',
        }}
        onClick={(o) => o.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar src={myProfile?.avatar} name={myProfile?.username || '?'} size={38} />
            <div className="min-w-0">
              <div className="text-[14.5px] font-semibold truncate">
                {myProfile ? '@' + myProfile.username : 'Sans profil'}
              </div>
              <div className="text-[11px] sub">{user ? "Changer d'espace" : 'Menu'}</div>
            </div>
          </div>
          <button
            onClick={() => setSpaceSwitcherOpen(false)}
            className="p-1.5 sub shrink-0"
            aria-label="Fermer"
          >
            <XIcon size={20} />
          </button>
        </div>
        {settings && settings.goalsOn && (
          <button
            onClick={() => {
              setSpace('carnet');
              setProgramNav && setProgramNav({});
              setLibraryTab && setLibraryTab('programs');
              setTab('programs');
              setSpaceSwitcherOpen(false);
            }}
            className="w-full flex items-center gap-3.5 rounded-2xl px-4 py-3.5 mb-4 text-left active-dim"
            style={{
              background: 'var(--surface2)',
            }}
          >
            <IconPlanning size={22} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-semibold flex items-center gap-2">
                Programmes
                {badges.progs > 0 && (
                  <span
                    className="min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[10px] font-bold"
                    style={{
                      background: 'var(--ac)',
                      color: 'var(--onac)',
                    }}
                  >
                    {badges.progs}
                  </span>
                )}
              </div>
              <div className="text-[11.5px] sub">Tes programmes et tes séances</div>
            </div>
            <ChevronRightIcon size={16} className="faint shrink-0" />
          </button>
        )}
        {user && settings && settings.goalsOn && <div className="lbl mb-2">Espaces</div>}
        {user && (
          <>
            <button
              onClick={() => {
                setSpace('carnet');
                setTab('workout');
                setSpaceSwitcherOpen(false);
              }}
              className="w-full flex items-center gap-3.5 rounded-2xl p-4 mb-2.5 text-left active-dim"
              style={
                space === 'carnet'
                  ? {
                      background: 'var(--hl-b)',
                      border: '1.5px solid var(--ac)',
                    }
                  : {
                      background: 'var(--surface2)',
                      border: '1.5px solid transparent',
                    }
              }
            >
              <DumbbellIcon
                size={24}
                className="shrink-0"
                style={{
                  color: space === 'carnet' ? 'var(--ac)' : 'var(--sub)',
                }}
              />
              <div className="min-w-0 flex-1">
                <div
                  className="data text-[20px] font-bold"
                  style={
                    space === 'carnet'
                      ? {
                          color: 'var(--ac)',
                        }
                      : {}
                  }
                >
                  CARNET
                </div>
                <div className="text-[11.5px] sub">Tes séances, programmes, suivi et amis</div>
              </div>
              {space === 'carnet' && <CheckIcon size={18} className="acc shrink-0" />}
            </button>
            <button
              onClick={() => {
                setSpace('coaching');
                setTab(athletes.length > 0 ? 'athletes' : 'mycoach');
                setSpaceSwitcherOpen(false);
              }}
              className="w-full flex items-center gap-3.5 rounded-2xl p-4 text-left active-dim"
              style={
                space === 'coaching'
                  ? {
                      background: 'var(--hl-b)',
                      border: '1.5px solid var(--ac)',
                    }
                  : {
                      background: 'var(--surface2)',
                      border: '1.5px solid transparent',
                    }
              }
            >
              <IconProgram
                size={24}
                className="shrink-0"
                style={{
                  color: space === 'coaching' ? 'var(--ac)' : 'var(--sub)',
                }}
              />
              <div className="min-w-0 flex-1">
                <div
                  className="data text-[20px] font-bold flex items-center gap-2"
                  style={
                    space === 'coaching'
                      ? {
                          color: 'var(--ac)',
                        }
                      : {}
                  }
                >
                  COACHING
                  {badges.coaching > 0 && (
                    <span
                      className="min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[10px] font-bold"
                      style={{
                        background: 'var(--ac)',
                        color: 'var(--onac)',
                      }}
                    >
                      {badges.coaching}
                    </span>
                  )}
                </div>
                <div className="text-[11.5px] sub">
                  {athletes.length > 0 && myCoach
                    ? `${athletes.length} coach\xE9${athletes.length > 1 ? 's' : ''} \xB7 coach\xE9 par @${myCoach.username}`
                    : athletes.length > 0
                      ? `${athletes.length} athl\xE8te${athletes.length > 1 ? 's' : ''} suivi${athletes.length > 1 ? 's' : ''}`
                      : myCoach
                        ? `Coach\xE9 par @${myCoach.username}`
                        : "Coacher quelqu'un ou être coaché"}
                </div>
              </div>
              {space === 'coaching' && <CheckIcon size={18} className="acc shrink-0" />}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
