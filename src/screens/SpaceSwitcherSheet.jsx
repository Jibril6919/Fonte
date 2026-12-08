// Menu ☰ : les espaces (Carnet, Coaching) et, quand le module Objectifs a pris sa place dans la
// barre du bas, Programmes. Les trois cartes ont le même style ; celle où l'on se trouve est
// encadrée (sur Programmes, c'est Programmes qui est encadré, pas Carnet).
import { Avatar } from '../components/ui';
import { CalendarDaysIcon, CheckIcon, DumbbellIcon, XIcon } from 'lucide-react';
import { IconProgram } from '../components/icons';

function MenuCard({ active, icon: Icon, title, badge = 0, sub, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3.5 rounded-2xl p-4 mb-2.5 text-left active-dim"
      style={
        active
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
      <Icon
        size={24}
        className="shrink-0"
        style={{
          color: active ? 'var(--ac)' : 'var(--sub)',
        }}
      />
      <div className="min-w-0 flex-1">
        <div
          className="data text-[20px] font-bold flex items-center gap-2"
          style={active ? { color: 'var(--ac)' } : {}}
        >
          {title}
          {badge > 0 && (
            <span
              className="min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[10px] font-bold"
              style={{
                background: 'var(--ac)',
                color: 'var(--onac)',
              }}
            >
              {badge}
            </span>
          )}
        </div>
        <div className="text-[11.5px] sub">{sub}</div>
      </div>
      {active && <CheckIcon size={18} className="acc shrink-0" />}
    </button>
  );
}

export function SpaceSwitcherSheet({
  athletes,
  setSpaceSwitcherOpen,
  myProfile,
  badges,
  setSpace,
  setTab,
  tab,
  space,
  myCoach,
  user,
  settings,
  setProgramNav,
  setLibraryTab,
}) {
  const progsInMenu = !!(settings && settings.goalsOn);
  const onProgs = progsInMenu && space === 'carnet' && tab === 'programs';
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
        {user && (
          <MenuCard
            active={space === 'carnet' && !onProgs}
            icon={DumbbellIcon}
            title="CARNET"
            sub={
              progsInMenu
                ? 'Tes séances, objectifs, suivi et amis'
                : 'Tes séances, programmes, suivi et amis'
            }
            onClick={() => {
              setSpace('carnet');
              setTab('workout');
              setSpaceSwitcherOpen(false);
            }}
          />
        )}
        {progsInMenu && (
          <MenuCard
            active={onProgs}
            icon={CalendarDaysIcon}
            title="PROGRAMMES"
            badge={badges.progs}
            sub="Tes programmes et tes séances"
            onClick={() => {
              setSpace('carnet');
              setProgramNav && setProgramNav({});
              setLibraryTab && setLibraryTab('programs');
              setTab('programs');
              setSpaceSwitcherOpen(false);
            }}
          />
        )}
        {user && (
          <MenuCard
            active={space === 'coaching'}
            icon={IconProgram}
            title="COACHING"
            badge={badges.coaching}
            sub={
              athletes.length > 0 && myCoach
                ? `${athletes.length} coach\xE9${athletes.length > 1 ? 's' : ''} \xB7 coach\xE9 par @${myCoach.username}`
                : athletes.length > 0
                  ? `${athletes.length} athl\xE8te${athletes.length > 1 ? 's' : ''} suivi${athletes.length > 1 ? 's' : ''}`
                  : myCoach
                    ? `Coach\xE9 par @${myCoach.username}`
                    : "Coacher quelqu'un ou être coaché"
            }
            onClick={() => {
              setSpace('coaching');
              setTab(athletes.length > 0 ? 'athletes' : 'mycoach');
              setSpaceSwitcherOpen(false);
            }}
          />
        )}
      </div>
    </div>
  );
}
