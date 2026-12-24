// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import { ScreenHeader } from '../components/ScreenHeader';
import { ChevronLeftIcon, ChevronRightIcon, EllipsisIcon } from 'lucide-react';
import { Avatar, ConfirmButton } from '../components/ui';
import { formatDayMonth, formatMinSec } from '../lib/format';
import { locale } from '../i18n/index';
import { equipDisplay } from '../data/catalog';
import { Sparkline } from '../components/charts';

export function FriendsScreen({
  friendDataTab,
  expandedFriendWorkoutId,
  friendSearch,
  friendsMessage,
  blockedUsers,
  setFriendsView,
  setFriendPeriod,
  saveProfile,
  selectedFriend,
  friendSearchResults,
  incomingRequests,
  setFriendDateFilter,
  sendFriendRequest,
  setFriendDataTab,
  openFriend,
  setFriendsMessage,
  copyFriendProgram,
  pickAvatar,
  profileDraft,
  friendDataLoading,
  setProfileDraft,
  setSpaceSwitcherOpen,
  friendDateFilter,
  socialBusy,
  friendsView,
  searchUsers,
  setFriendSearch,
  setExpandedFriendWorkoutId,
  acceptFriendRequest,
  setSelectedFriend,
  myProfile,
  badges,
  settings,
  friendsList,
  user,
  removeFriendship,
  friendPeriod,
  outgoingRequests,
  setFriendData,
  friendData,
  zzSetMod,
  zzUnblock,
}) {
  return (
    <div className="pb-32">
      <ScreenHeader
        title="Amis"
        onMenu={user || settings.goalsOn ? () => setSpaceSwitcherOpen(true) : null}
        badge={badges.coaching + (settings.goalsOn ? badges.progs || 0 : 0)}
      />
      <div className="px-5">
        {friendsView === 'friend' && selectedFriend ? (
          <>
            <button
              onClick={() => {
                setFriendsView('list');
                setSelectedFriend(null);
                setFriendData(null);
              }}
              className="flex items-center gap-1 text-[13px] sub mb-4"
            >
              <ChevronLeftIcon size={15} />
              {' Mes amis'}
            </button>
            <div className="flex items-center gap-3 mb-5">
              <Avatar src={selectedFriend.avatar} name={selectedFriend.username} size={56} />
              <div className="min-w-0">
                <div className="text-[19px] font-bold tracking-tight truncate">
                  @{selectedFriend.username}
                </div>
                {friendData && friendData.updated_at && (
                  <div className="text-[11px] faint">
                    {'Actif '}
                    {formatDayMonth(friendData.updated_at)}
                  </div>
                )}
              </div>
              <button
                onClick={() => zzSetMod(selectedFriend)}
                className="sub p-2 shrink-0"
                style={{
                  marginLeft: 'auto',
                }}
                aria-label="Bloquer ou signaler"
              >
                <EllipsisIcon size={18} />
              </button>
            </div>
            {friendDataLoading ? (
              <p className="text-[13px] faint py-4 text-center">Chargement…</p>
            ) : friendData?.empty ? (
              <p className="text-[13px] faint py-4">
                Cet ami n'a pas encore partagé de données. Il doit ouvrir l'app pour synchroniser.
              </p>
            ) : friendData?.error ? (
              <p
                className="text-[13px] py-4"
                style={{
                  color: '#E5484D',
                }}
              >
                Impossible de charger ses données.
              </p>
            ) : friendData ? (
              (() => {
                let o = Date.now();
                let u = {
                  '1m': 30,
                  '3m': 90,
                  '6m': 182,
                };
                let c = (v) => {
                  if (friendPeriod === 'all') {
                    return true;
                  }
                  if (friendPeriod === 'day') {
                    if (!friendDateFilter) {
                      return true;
                    }
                    let k = new Date(v);
                    let P = new Date(friendDateFilter + 'T00:00:00');
                    return (
                      k.getFullYear() === P.getFullYear() &&
                      k.getMonth() === P.getMonth() &&
                      k.getDate() === P.getDate()
                    );
                  }
                  return o - v <= u[friendPeriod] * 24 * 60 * 60 * 1000;
                };
                let p = friendData.recentWorkouts || [];
                let m = friendData.weights || [];
                let x = p.filter((v) => c(v.date));
                let w = m.filter((v) => c(v.date));
                let N = m.length > 0;
                let _ = (friendData.programs || []).length > 0;
                return (
                  <>
                    <div className="flex gap-1.5 mb-4">
                      <button
                        onClick={() => setFriendDataTab('workouts')}
                        className="flex-1 py-2 rounded-xl text-[13px] font-medium"
                        style={
                          friendDataTab === 'workouts'
                            ? {
                                background: 'var(--ac)',
                                color: 'var(--onac)',
                              }
                            : {
                                background: 'var(--surface2)',
                                color: 'var(--sub)',
                              }
                        }
                      >
                        Séances
                      </button>
                      {N && (
                        <button
                          onClick={() => setFriendDataTab('weight')}
                          className="flex-1 py-2 rounded-xl text-[13px] font-medium"
                          style={
                            friendDataTab === 'weight'
                              ? {
                                  background: 'var(--ac)',
                                  color: 'var(--onac)',
                                }
                              : {
                                  background: 'var(--surface2)',
                                  color: 'var(--sub)',
                                }
                          }
                        >
                          Poids
                        </button>
                      )}
                      {_ && (
                        <button
                          onClick={() => setFriendDataTab('programs')}
                          className="flex-1 py-2 rounded-xl text-[13px] font-medium"
                          style={
                            friendDataTab === 'programs'
                              ? {
                                  background: 'var(--ac)',
                                  color: 'var(--onac)',
                                }
                              : {
                                  background: 'var(--surface2)',
                                  color: 'var(--sub)',
                                }
                          }
                        >
                          Programmes
                        </button>
                      )}
                    </div>
                    {(friendDataTab === 'workouts' || friendDataTab === 'weight') && (
                      <>
                        <div className="flex gap-1.5 mb-2 flex-wrap">
                          {[
                            ['all', 'Tout'],
                            ['1m', '1 mois'],
                            ['3m', '3 mois'],
                            ['6m', '6 mois'],
                            ['day', 'Un jour'],
                          ].map(([v, k]) => (
                            <button
                              key={v}
                              onClick={() => setFriendPeriod(v)}
                              className="px-3 py-1 rounded-full text-[12px]"
                              style={
                                friendPeriod === v
                                  ? {
                                      background: 'var(--hl-b)',
                                      color: 'var(--ac)',
                                    }
                                  : {
                                      border: '0.5px solid var(--hairline)',
                                      color: 'var(--sub)',
                                    }
                              }
                            >
                              {k}
                            </button>
                          ))}
                        </div>
                        {friendPeriod === 'day' && (
                          <input
                            type="date"
                            value={friendDateFilter}
                            onChange={(v) => setFriendDateFilter(v.target.value)}
                            className="tinput w-full mb-3"
                          />
                        )}
                      </>
                    )}
                    {friendDataTab === 'workouts' &&
                      (x.length === 0 ? (
                        <p className="text-[13px] faint py-4">Aucune séance sur cette période.</p>
                      ) : (
                        <div className="space-y-2">
                          <div className="text-[11px] faint mb-1">
                            {x.length}
                            {' séance'}
                            {x.length > 1 ? 's' : ''}
                          </div>
                          {x.map((v) => {
                            let k = expandedFriendWorkoutId === v.id;
                            return (
                              <div key={v.id} className="card overflow-hidden">
                                <button
                                  onClick={() => setExpandedFriendWorkoutId(k ? null : v.id)}
                                  className="w-full p-3.5 text-left"
                                >
                                  <div className="flex items-baseline justify-between mb-0.5">
                                    <span className="text-[14.5px] font-semibold tracking-tight">
                                      {v.name || 'Séance'}
                                    </span>
                                    <span className="text-[11px] faint">
                                      {new Date(v.date).toLocaleDateString(locale(), {
                                        day: '2-digit',
                                        month: 'short',
                                        year: '2-digit',
                                      })}
                                    </span>
                                  </div>
                                  <div className="text-[11px] sub">
                                    {v.exercises?.length || 0}
                                    {' exo'}
                                    {(v.exercises?.length || 0) > 1 ? 's' : ''}
                                    {v.duration
                                      ? ` \xB7 ${Math.round(v.duration / 60000)} min`
                                      : ''}
                                    <ChevronRightIcon
                                      size={12}
                                      className="inline ml-1"
                                      style={{
                                        transform: k ? 'rotate(90deg)' : 'none',
                                        transition: 'transform .15s',
                                      }}
                                    />
                                  </div>
                                </button>
                                {k && (
                                  <div className="px-3.5 pb-3.5 -mt-1">
                                    {v.review && (
                                      <p className="text-[12px] sub italic mb-2 whitespace-pre-wrap">
                                        {'« '}
                                        {v.review}
                                        {' »'}
                                      </p>
                                    )}
                                    <div className="space-y-2.5">
                                      {(v.exercises || []).map((P, A) => (
                                        <div key={A}>
                                          <div className="flex items-baseline justify-between mb-0.5">
                                            <span className="text-[13px] font-medium">
                                              {P.name}
                                            </span>
                                            {equipDisplay(P) && (
                                              <span className="text-[10px] faint">
                                                {equipDisplay(P)}
                                              </span>
                                            )}
                                          </div>
                                          <div className="space-y-0.5">
                                            {(P.sets || []).map((R, q) => (
                                              <div
                                                key={q}
                                                className="flex items-baseline gap-2 text-[12px]"
                                              >
                                                <span className="faint w-4">{q + 1}</span>
                                                <span className="data">
                                                  {R.durSec != null
                                                    ? formatMinSec(R.durSec)
                                                    : R.min != null || R.sec != null
                                                      ? `${R.min || 0}:${String(R.sec || 0).padStart(2, '0')}${R.speed ? ` \xB7 ${R.speed}km/h` : ''}`
                                                      : `${R.weight ?? '–'} ${settings.unit || 'kg'} \xD7 ${R.reps ?? '–'}`}
                                                </span>
                                                {R.rpe != null && R.rpe !== '' && (
                                                  <span className="text-[10px] faint">
                                                    {'RPE '}
                                                    {R.rpe}
                                                  </span>
                                                )}
                                              </div>
                                            ))}
                                          </div>
                                          {P.sessionNote && (
                                            <div className="text-[10.5px] faint mt-0.5 italic">
                                              {P.sessionNote}
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    {friendDataTab === 'weight' &&
                      N &&
                      (w.length === 0 ? (
                        <p className="text-[13px] faint py-4">
                          Aucune donnée de poids sur cette période.
                        </p>
                      ) : (
                        <div className="card p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="lbl">Poids</span>
                            <div className="text-right">
                              <span className="data text-[22px]">
                                {w[w.length - 1].weight}{' '}
                                <span className="text-[12px] sub">{settings.unit || 'kg'}</span>
                              </span>
                              <div className="text-[10px] faint">
                                {formatDayMonth(w[w.length - 1].date)}
                              </div>
                            </div>
                          </div>
                          {w.length > 1 && (
                            <Sparkline values={w.map((v) => parseFloat(v.weight) || 0)} />
                          )}
                          <div className="mt-3 space-y-1">
                            {[...w].reverse().map((v, k) => (
                              <div
                                key={k}
                                className="flex items-center justify-between text-[12px] py-0.5"
                                style={{
                                  borderBottom: '0.5px solid var(--hairline)',
                                }}
                              >
                                <span className="faint">
                                  {new Date(v.date).toLocaleDateString(locale(), {
                                    weekday: 'short',
                                    day: '2-digit',
                                    month: 'short',
                                    year: '2-digit',
                                  })}
                                </span>
                                <span className="data sub">
                                  {v.weight} {settings.unit || 'kg'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    {friendDataTab === 'programs' && _ && (
                      <>
                        {friendsMessage && (
                          <p
                            className="text-[12px] mb-2"
                            style={{
                              color: friendsMessage.ok ? 'var(--ac)' : '#E5484D',
                            }}
                          >
                            {friendsMessage.text}
                          </p>
                        )}
                        <div className="space-y-2">
                          {friendData.programs.map((v, k) => (
                            <div key={k} className="card p-3">
                              <div className="flex items-center gap-3 mb-1">
                                <div className="min-w-0 flex-1">
                                  <div className="text-[14px] font-medium truncate">{v.name}</div>
                                  <div className="text-[11px] sub">
                                    {v.routines?.length || 0}
                                    {' séance'}
                                    {(v.routines?.length || 0) > 1 ? 's' : ''}
                                  </div>
                                </div>
                                <button
                                  onClick={() => copyFriendProgram(v)}
                                  className="btn-ac px-3 py-1.5 text-[13px] shrink-0"
                                >
                                  Copier
                                </button>
                              </div>
                              <div className="text-[11px] faint">
                                {(v.routines || []).map((P) => P.name).join(' · ')}
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </>
                );
              })()
            ) : null}
          </>
        ) : !myProfile && friendsView !== 'profile' ? (
          <div className="card p-4 mb-5">
            <p className="text-[12.5px] sub mb-3 leading-relaxed">
              Choisis un pseudo pour que tes amis puissent te trouver et voir tes séances. Tu peux
              ajouter une photo si tu veux.
            </p>
            <button
              onClick={() => {
                setFriendsView('profile');
                setFriendsMessage(null);
              }}
              className="btn-ac w-full py-3"
            >
              Créer mon profil
            </button>
          </div>
        ) : friendsView === 'profile' ? (
          <div className="card p-4 mb-5">
            <div className="flex items-center gap-3 mb-4">
              <Avatar src={profileDraft.avatar} name={profileDraft.username} size={60} />
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] acc font-medium active-dim cursor-pointer">
                  {profileDraft.avatar ? 'Changer la photo' : 'Ajouter une photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(o) => pickAvatar(o.target.files?.[0])}
                  />
                </label>
                {profileDraft.avatar && (
                  <button
                    onClick={() =>
                      setProfileDraft((o) => ({
                        ...o,
                        avatar: '',
                      }))
                    }
                    className="text-[11px] sub text-left"
                  >
                    Retirer
                  </button>
                )}
              </div>
            </div>
            <div className="lbl mb-1.5">Pseudo</div>
            <div className="flex items-center gap-1 mb-1">
              <span className="text-[15px] sub">@</span>
              <input
                value={profileDraft.username}
                onChange={(o) =>
                  setProfileDraft((u) => ({
                    ...u,
                    username: o.target.value,
                  }))
                }
                placeholder="ton_pseudo"
                autoCapitalize="none"
                autoCorrect="off"
                className="tinput flex-1"
              />
            </div>
            <p className="text-[10.5px] faint mb-3">
              3 à 20 caractères : lettres, chiffres, _ ou .
            </p>
            {friendsMessage && (
              <p
                className="text-[12px] mb-2"
                style={{
                  color: friendsMessage.ok ? 'var(--ac)' : '#E5484D',
                }}
              >
                {friendsMessage.text}
              </p>
            )}
            <div className="flex gap-2">
              <button
                onClick={saveProfile}
                disabled={socialBusy}
                className="btn-ac flex-1 py-2.5 disabled:opacity-50"
              >
                {socialBusy ? '…' : 'Enregistrer'}
              </button>
              {myProfile && (
                <button
                  onClick={() => {
                    setFriendsView('list');
                    setFriendsMessage(null);
                    setProfileDraft({
                      username: myProfile.username || '',
                      avatar: myProfile.avatar || '',
                    });
                  }}
                  className="px-3 py-2.5 rounded-xl text-[13px] sub"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  Annuler
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="mb-5">
              <div className="lbl mb-1.5">Ajouter un ami</div>
              <div className="flex gap-2">
                <input
                  value={friendSearch}
                  onChange={(o) => setFriendSearch(o.target.value)}
                  onKeyDown={(o) => {
                    if (o.key === 'Enter') {
                      searchUsers();
                    }
                  }}
                  placeholder="Pseudo de ton ami"
                  autoCapitalize="none"
                  autoCorrect="off"
                  className="tinput flex-1 min-w-0"
                />
                <button
                  onClick={searchUsers}
                  disabled={socialBusy}
                  className="btn-ac px-4 disabled:opacity-50"
                >
                  Chercher
                </button>
              </div>
              {friendSearchResults.length > 0 && (
                <div
                  className="card mt-2 divide-y"
                  style={{
                    borderColor: 'var(--hairline)',
                  }}
                >
                  {friendSearchResults.map((o) => (
                    <div key={o.id} className="flex items-center gap-2.5 p-2.5">
                      <Avatar src={o.avatar} name={o.username} size={36} />
                      <span className="text-[14px] flex-1 truncate">@{o.username}</span>
                      {o.relation === 'known' ? (
                        <span className="text-[11px] faint px-2">Déjà en lien</span>
                      ) : (
                        <button
                          onClick={() => sendFriendRequest(o.id)}
                          disabled={socialBusy}
                          className="text-[12px] font-medium acc px-2 py-1 active-dim disabled:opacity-50"
                        >
                          + Ajouter
                        </button>
                      )}
                      <button
                        onClick={() => zzSetMod(o)}
                        className="faint p-1.5 shrink-0"
                        aria-label="Bloquer ou signaler"
                      >
                        <EllipsisIcon size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {friendsMessage && (
              <p
                className="text-[12px] mb-3"
                style={{
                  color: friendsMessage.ok ? 'var(--ac)' : '#E5484D',
                }}
              >
                {friendsMessage.text}
              </p>
            )}
            {incomingRequests.length > 0 && (
              <div className="mb-5">
                <div className="lbl mb-2">Demandes reçues</div>
                <div className="space-y-2">
                  {incomingRequests.map((o) => (
                    <div key={o.friendshipId} className="card flex items-center gap-2.5 p-2.5">
                      <Avatar src={o.avatar} name={o.username} size={40} />
                      <span className="text-[14px] flex-1 truncate">@{o.username}</span>
                      <button
                        onClick={() => acceptFriendRequest(o.friendshipId)}
                        disabled={socialBusy}
                        className="btn-ac px-3 py-1.5 text-[13px] disabled:opacity-50"
                      >
                        Accepter
                      </button>
                      <button
                        onClick={() => removeFriendship(o.friendshipId)}
                        disabled={socialBusy}
                        className="text-[12px] sub px-1.5 disabled:opacity-50"
                      >
                        Refuser
                      </button>
                      <button
                        onClick={() => zzSetMod(o)}
                        className="faint p-1.5 shrink-0"
                        aria-label="Bloquer ou signaler"
                      >
                        <EllipsisIcon size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="lbl mb-2">Mes amis</div>
            {friendsList.length === 0 ? (
              <p className="text-[13px] faint py-2">
                Tu n'as pas encore d'amis. Cherche un pseudo ci-dessus pour en ajouter.
              </p>
            ) : (
              <div className="space-y-2">
                {friendsList.map((o) => (
                  <div key={o.friendshipId} className="card flex items-center gap-3 p-3">
                    <button
                      onClick={() => openFriend(o)}
                      className="flex items-center gap-3 flex-1 min-w-0 text-left active-dim"
                    >
                      <Avatar src={o.avatar} name={o.username} size={44} />
                      <div className="min-w-0 flex-1">
                        <div className="text-[14.5px] font-medium truncate">@{o.username}</div>
                        <div className="text-[11px] sub">Voir son profil</div>
                      </div>
                      <ChevronRightIcon size={15} className="faint shrink-0" />
                    </button>
                    <ConfirmButton
                      onConfirm={() => removeFriendship(o.friendshipId)}
                      className="text-[11px] faint px-2 py-1 shrink-0"
                      label="Retirer ?"
                    >
                      Retirer
                    </ConfirmButton>
                  </div>
                ))}
              </div>
            )}
            {outgoingRequests.length > 0 && (
              <div className="mt-5">
                <div className="lbl mb-2">Demandes envoyées</div>
                <div className="space-y-2">
                  {outgoingRequests.map((o) => (
                    <div
                      key={o.friendshipId}
                      className="card flex items-center gap-2.5 p-2.5 opacity-70"
                    >
                      <Avatar src={o.avatar} name={o.username} size={36} />
                      <span className="text-[14px] flex-1 truncate">@{o.username}</span>
                      <span className="text-[11px] faint">En attente</span>
                      <button
                        onClick={() => removeFriendship(o.friendshipId)}
                        disabled={socialBusy}
                        className="text-[12px] sub px-1.5 disabled:opacity-50"
                      >
                        Annuler
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {blockedUsers.length > 0 && (
              <div className="mt-5">
                <div className="lbl mb-2">Utilisateurs bloqués</div>
                <div className="space-y-2">
                  {blockedUsers.map((o) => (
                    <div key={o.id} className="card flex items-center gap-2.5 p-2.5">
                      <Avatar src={o.avatar} name={o.username} size={32} />
                      <span className="text-[14px] flex-1 truncate sub">@{o.username}</span>
                      <ConfirmButton
                        onConfirm={() => zzUnblock(o.id)}
                        className="text-[12px] sub px-1.5"
                        label="Débloquer ?"
                      >
                        Débloquer
                      </ConfirmButton>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
