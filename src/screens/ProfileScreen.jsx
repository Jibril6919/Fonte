// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import { ChevronRightIcon, MenuIcon, PencilIcon, Settings2Icon } from 'lucide-react';
import { Avatar } from '../components/ui';
import { IconClock, IconFood, IconFriends, IconNote, IconScale } from '../components/icons';
import { formatDayMonth, formatDuration } from '../lib/format';
import { locale } from '../i18n/index';

export function ProfileScreen({
  body,
  setFriendsView,
  setFriendsMessage,
  setProfilePage,
  history,
  setProfileDraft,
  thisWeekReview,
  setSpaceSwitcherOpen,
  setNutritionPageOpen,
  thisWeekStart,
  weightUnit,
  openWeekReview,
  latestSession,
  myProfile,
  badges,
  setTab,
  settings,
  calorieTarget,
  friendsList,
  user,
  friendActivity,
}) {
  return (
    <div className="pb-32 safe-top">
      <div className="px-5 pt-4">
        <div className="flex items-center justify-between mb-5">
          <h1 className="data text-[34px] leading-none font-bold">PROFIL</h1>
          <div className="flex items-center">
            <button
              onClick={() => setProfilePage('account')}
              className="p-2 sub active-dim"
              aria-label="Compte et cloud"
            >
              <Settings2Icon size={20} />
            </button>
            {(user || settings.goalsOn) && (
              <button
                onClick={() => setSpaceSwitcherOpen(true)}
                className="relative p-2 -mr-2 sub active-dim"
                aria-label="Changer d'espace"
              >
                <MenuIcon size={20} />
                {badges.coaching > 0 && (
                  <span
                    className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full flex items-center justify-center text-[9px] font-bold"
                    style={{
                      background: 'var(--ac)',
                      color: 'var(--onac)',
                    }}
                  >
                    {badges.coaching}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4 mb-5">
          <Avatar src={myProfile?.avatar} name={myProfile?.username || '?'} size={64} />
          <div className="flex-1 min-w-0">
            <div className="text-[20px] font-bold tracking-tight truncate">
              {myProfile ? `@${myProfile.username}` : 'Sans profil'}
            </div>
            {user ? (
              <div className="text-[11px] sub truncate">{user.email}</div>
            ) : (
              <button
                onClick={() => setProfilePage('account')}
                className="text-[12px] acc font-medium"
              >
                Se connecter
              </button>
            )}
          </div>
          {user && (
            <button
              onClick={() => {
                setTab('friends');
                setFriendsView('profile');
                setFriendsMessage(null);
                if (myProfile) {
                  setProfileDraft({
                    username: myProfile.username || '',
                    avatar: myProfile.avatar || '',
                  });
                }
              }}
              className="p-2.5 rounded-full active-dim shrink-0"
              style={{
                background: 'var(--surface2)',
              }}
              aria-label="Modifier le profil"
            >
              <PencilIcon size={15} className="sub" />
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2.5 mb-7">
          <button onClick={() => setTab('friends')} className="card py-3.5 text-center active-dim">
            <div className="data text-[26px]">{user ? friendsList.length : '—'}</div>
            <div className="text-[11px] sub">ami{friendsList.length > 1 ? 's' : ''}</div>
          </button>
          <div className="card py-3.5 text-center">
            <div className="data text-[26px]">{history.length}</div>
            <div className="text-[11px] sub">entraînement{history.length > 1 ? 's' : ''}</div>
          </div>
        </div>
        <div className="lbl mb-2 mt-1">Mon suivi</div>
        <div className="card overflow-hidden mb-6">
          <button
            onClick={() => setProfilePage('history')}
            className="w-full flex items-center gap-3 px-3.5 py-3 text-left active-dim hl-b"
          >
            <span
              className="tile"
              style={{
                background: 'color-mix(in srgb, #9B8CFF 16%, transparent)',
                color: '#9B8CFF',
              }}
            >
              <IconClock />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14.5px] font-semibold tracking-tight">Historique</span>
              <span className="block text-[11.5px] sub truncate mt-0.5">
                {latestSession
                  ? `${latestSession.name} \xB7 ${formatDayMonth(latestSession.date)} \xB7 ${formatDuration(latestSession.duration)}`
                  : 'Aucune séance enregistrée'}
              </span>
            </span>
            <ChevronRightIcon size={16} className="faint shrink-0" />
          </button>
          {settings.bodyTracking && (
            <button
              onClick={() => setProfilePage('body')}
              className="w-full flex items-center gap-3 px-3.5 py-3 text-left active-dim hl-b"
            >
              <span
                className="tile"
                style={{
                  background: 'color-mix(in srgb, #5FC48E 16%, transparent)',
                  color: '#5FC48E',
                }}
              >
                <IconScale />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14.5px] font-semibold tracking-tight">
                  Suivi du corps
                </span>
                <span className="block text-[11.5px] sub truncate mt-0.5">
                  {body.entries.length > 0
                    ? `${body.entries[0].weight != null && body.entries[0].weight !== '' ? body.entries[0].weight + ' ' + weightUnit : 'Relevé'} \xB7 ${formatDayMonth(body.entries[0].date)}${body.entries[0].weighins ? ' · moyenne' : ''}`
                    : 'Poids, mensurations, photos'}
                </span>
              </span>
              <ChevronRightIcon size={16} className="faint shrink-0" />
            </button>
          )}
          {settings.reviewsOn && (
            <button
              onClick={() => {
                if (!thisWeekReview) {
                  openWeekReview(thisWeekStart);
                }
                setProfilePage('reviews');
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-3 text-left active-dim ${thisWeekReview ? '' : 'hot'}`}
            >
              <span
                className="tile"
                style={{
                  background: 'color-mix(in srgb, var(--ac) 16%, transparent)',
                  color: 'var(--ac)',
                }}
              >
                <IconNote />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14.5px] font-semibold tracking-tight">Bilans</span>
                <span className="block text-[11.5px] sub truncate mt-0.5">
                  {thisWeekReview ? 'Bilan de la semaine rédigé' : 'Bilan de la semaine à rédiger'}
                </span>
              </span>
              {!thisWeekReview && (
                <span
                  className="w-[19px] h-[19px] rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                  style={{
                    background: 'var(--ac)',
                    color: 'var(--onac)',
                  }}
                >
                  1
                </span>
              )}
              <ChevronRightIcon size={16} className="faint shrink-0" />
            </button>
          )}
        </div>
        <div className="lbl mb-2">Nutrition</div>
        <div className="card overflow-hidden mb-6">
          <button
            onClick={() => setNutritionPageOpen(true)}
            className="w-full flex items-center gap-3 px-3.5 py-3 text-left active-dim"
          >
            <span
              className="tile"
              style={{
                background: 'color-mix(in srgb, #E09A55 16%, transparent)',
                color: '#E09A55',
              }}
            >
              <IconFood />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14.5px] font-semibold tracking-tight">
                Besoins caloriques
              </span>
              <span className="block text-[11.5px] sub truncate mt-0.5">
                {calorieTarget
                  ? `${calorieTarget.target.toLocaleString(locale())} kcal / j \xB7 ${calorieTarget.scenario === 'cut' ? 'Sèche' : calorieTarget.scenario === 'bulk' ? 'Prise' : 'Maintien'} \xB7 ${calorieTarget.diet.l}`
                  : 'Calcule tes besoins et tes macros'}
              </span>
            </span>
            <ChevronRightIcon size={16} className="faint shrink-0" />
          </button>
        </div>
        {user && friendActivity.length > 0 && (
          <>
            <div className="lbl mb-2">Amis</div>
            <div className="card overflow-hidden mb-4">
              <button
                onClick={() => setProfilePage('feed')}
                className="w-full flex items-center gap-3 px-3.5 py-3 text-left active-dim"
              >
                <span
                  className="tile"
                  style={{
                    background: 'color-mix(in srgb, #E0B455 16%, transparent)',
                    color: '#E0B455',
                  }}
                >
                  <IconFriends />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14.5px] font-semibold tracking-tight">
                    Activité des amis
                  </span>
                  <span className="block text-[11.5px] sub truncate mt-0.5">
                    @{friendActivity[0].username}
                    {' · '}
                    {friendActivity[0].workout.name || 'séance'}
                    {' · '}
                    {formatDayMonth(friendActivity[0].workout.date)}
                  </span>
                </span>
                <ChevronRightIcon size={16} className="faint shrink-0" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
