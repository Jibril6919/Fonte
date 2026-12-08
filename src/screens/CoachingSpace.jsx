// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import { GoalsReport } from '../components/GoalsReport';
import { ScreenHeader } from '../components/ScreenHeader';
import { Avatar, ConfirmButton, NumberInput, Toggle } from '../components/ui';
import { ChevronLeftIcon, ChevronRightIcon, PencilIcon, PlusIcon, XIcon } from 'lucide-react';
import {
  ACTIVITY_LEVELS,
  BODY_MEASURES,
  MACRO_SPLITS,
  MONTH_REVIEW_FIELDS,
  WEEK_REVIEW_FIELDS,
  reviewCadenceLabel,
} from '../data/constants';
import { startOfMonth, startOfWeek } from '../lib/dates';
import {
  capitalize,
  dayLabel,
  formatDayMonth,
  formatLongDate,
  formatMinSec,
  formatMonthYear,
  formatTime,
  weekLabel,
} from '../lib/format';
import { equipDisplay, uid } from '../data/catalog';
import { Sparkline } from '../components/charts';
import { gapOf, scenarioSettings } from '../lib/nutrition';
import { GapPicker } from '../components/GapPicker';
import { locale } from '../i18n/index';
import { AthleteLibrary } from '../components/AthleteLibrary';

export function CoachingSpace({
  sendDietPlan,
  athleteSearchResults,
  updateCoachingCadence,
  setProgramNav,
  setCoachOfferSheet,
  chatMessages,
  sentCoachingOffers,
  sendProgramToAthlete,
  dietPlanSending,
  removeProgramFromAthlete,
  athleteDataLoading,
  searchAthletes,
  setChatDraft,
  unreadCoachMessages,
  myPrograms,
  expandedAthleteWorkoutId,
  setDietPlanDraft,
  declineCoaching,
  setProfilePage,
  setCoachingTab,
  loadChatMessages,
  coachingTab,
  coachReviewView,
  athletes,
  setAthletePeriod,
  setUnreadAthleteMessages,
  setSpaceSwitcherOpen,
  athleteDataUpdatedAt,
  chatDraft,
  sendSettingsToAthlete,
  athletePrograms,
  athleteTab,
  selectedAthlete,
  unsubscribeChat,
  setUnreadCoachMessages,
  athletePeriod,
  monthReviews,
  setCoachReviewView,
  coachingBusy,
  newAthleteProgramName,
  coachManages,
  openAthlete,
  setSelectedAthlete,
  setAthleteSearch,
  setExpandedAthleteWorkoutId,
  acceptCoaching,
  coachOfferSheet,
  reviews,
  setAthleteTab,
  myProfile,
  dietPlanDraft,
  badges,
  setPrograms,
  setSpace,
  setTab,
  setToast,
  coachingMessage,
  space,
  unreadAthleteMessages,
  tab,
  setNewAthleteProgramName,
  toast,
  setAthleteData,
  athleteSearch,
  updateCoachManages,
  user,
  chatSending,
  coachingView,
  W,
  athleteData,
  sendChatMessage,
  myCoach,
  setLibraryTab,
  proposeCoaching,
  coachingOffers,
  zzBk,
  zzChat,
  zzCoachKcal,
  zzDelLib,
  zzLb,
  zzMeal,
  zzMore,
  zzOld,
  zzOlder,
  zzPhoto,
  zzPrevH,
  zzScroll,
  zzSetChat,
  zzSetLb,
  zzSetMeal,
  zzStick,
  zzUp,
}) {
  return (
    <div className="pb-32">
      <ScreenHeader
        onMenu={() => setSpaceSwitcherOpen(true)}
        badge={badges.coaching}
        title={tab === 'mycoach' ? 'Mon coach' : 'Mes coachés'}
        sub={
          tab === 'mycoach'
            ? myCoach
              ? '@' + myCoach.username
              : coachingOffers.length
                ? 'Proposition en attente'
                : 'Aucun coach'
            : athletes.length
              ? `${athletes.length} athl\xE8te${athletes.length > 1 ? 's' : ''} suivi${athletes.length > 1 ? 's' : ''}`
              : "Aucun athlète pour l'instant"
        }
      />
      <div className="px-5">
        {myProfile ? (
          <>
            {space !== 'coaching' && (
              <div className="seg mb-4">
                <button
                  onClick={() => setCoachingTab('athletes')}
                  className={coachingTab === 'athletes' ? 'on' : ''}
                >
                  Mes coachés
                </button>
                <button
                  onClick={() => setCoachingTab('coach')}
                  className={coachingTab === 'coach' ? 'on' : ''}
                >
                  Mon coach
                </button>
              </div>
            )}
            {coachingMessage && (
              <p
                className="text-[12px] mb-3"
                style={{
                  color: coachingMessage.ok ? 'var(--ac)' : '#E5484D',
                }}
              >
                {coachingMessage.text}
              </p>
            )}
            {coachingView === 'athletes' ? (
              <>
                <div className="lbl mb-1.5">Proposer un coaching</div>
                <div className="flex gap-2 mb-4">
                  <input
                    value={athleteSearch}
                    onChange={(o) => setAthleteSearch(o.target.value)}
                    onKeyDown={(o) => {
                      if (o.key === 'Enter') {
                        searchAthletes();
                      }
                    }}
                    placeholder="Pseudo de l'athlète"
                    autoCapitalize="none"
                    autoCorrect="off"
                    className="tinput flex-1 min-w-0"
                  />
                  <button
                    onClick={searchAthletes}
                    disabled={coachingBusy}
                    className="btn-ac px-4 disabled:opacity-50"
                  >
                    Chercher
                  </button>
                </div>
                {athleteSearchResults.length > 0 && (
                  <div className="card mb-4">
                    {athleteSearchResults.map((o) => (
                      <div key={o.id} className="flex items-center gap-3 px-4 py-3 hl-b">
                        <Avatar src={o.avatar} name={o.username} size={34} />
                        <span className="text-[14px] flex-1 truncate">@{o.username}</span>
                        {o.known ? (
                          <span className="text-[11px] faint shrink-0">Déjà lié</span>
                        ) : (
                          <button
                            onClick={() => proposeCoaching(o.id)}
                            disabled={coachingBusy}
                            className="btn-ac px-3 py-1.5 text-[12.5px] shrink-0 disabled:opacity-50"
                          >
                            Proposer
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {sentCoachingOffers.length > 0 && (
                  <>
                    <div className="lbl mb-1.5">En attente de réponse</div>
                    <div className="card mb-4">
                      {sentCoachingOffers.map((o) => (
                        <div key={o.linkId} className="flex items-center gap-3 px-4 py-3 hl-b">
                          <Avatar src={o.avatar} name={o.username} size={34} />
                          <span className="text-[14px] flex-1 truncate">@{o.username}</span>
                          <button
                            onClick={() => declineCoaching(o.linkId)}
                            className="text-[12px] shrink-0"
                            style={{
                              color: '#E5484D',
                            }}
                          >
                            Annuler
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
                <div className="lbl mb-1.5">Mes coachés</div>
                {athletes.length === 0 ? (
                  <p className="text-[13px] faint py-3">
                    Aucun athlète pour l'instant. Cherche un pseudo ci-dessus pour proposer un
                    coaching.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {athletes.map((o) => {
                      let u = o.manages || {};
                      let c = [u.reviews && 'bilans', u.body && 'suivi', u.rpe && 'RPE'].filter(
                        Boolean,
                      );
                      return (
                        <button
                          key={o.linkId}
                          onClick={() => openAthlete(o)}
                          className="card w-full flex items-center gap-3 p-3.5 text-left active-dim"
                        >
                          <Avatar src={o.avatar} name={o.username} size={44} />
                          <div className="min-w-0 flex-1">
                            <div className="text-[15px] font-semibold truncate">@{o.username}</div>
                            <div className="text-[11px] sub mt-0.5 truncate">
                              {(unreadAthleteMessages[o.id] || 0) > 0
                                ? `${unreadAthleteMessages[o.id]} message${unreadAthleteMessages[o.id] > 1 ? 's' : ''} non lu${unreadAthleteMessages[o.id] > 1 ? 's' : ''}`
                                : c.length
                                  ? `Tu g\xE8res : ${c.join(' · ')}`
                                  : 'Suivi seul — tu ne gères aucun réglage'}
                            </div>
                          </div>
                          {(unreadAthleteMessages[o.id] || 0) > 0 && (
                            <span
                              className="min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                              style={{
                                background: 'var(--ac)',
                                color: 'var(--onac)',
                              }}
                            >
                              {unreadAthleteMessages[o.id]}
                            </span>
                          )}
                          <ChevronRightIcon size={16} className="faint shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                )}
                <p className="text-[10.5px] faint mt-3 leading-relaxed">
                  Touche un coaché pour voir son suivi complet.
                </p>
              </>
            ) : (
              <>
                {coachingOffers.length > 0 && (
                  <>
                    <div className="lbl mb-1.5">
                      Proposition{coachingOffers.length > 1 ? 's' : ''}
                      {' reçue'}
                      {coachingOffers.length > 1 ? 's' : ''}
                    </div>
                    <div className="card mb-4">
                      {coachingOffers.map((o) => (
                        <div key={o.linkId} className="flex items-center gap-3 px-4 py-3 hl-b">
                          <Avatar src={o.avatar} name={o.username} size={34} />
                          <div className="min-w-0 flex-1">
                            <div className="text-[14px] truncate">@{o.username}</div>
                            <div className="text-[10.5px] faint">veut devenir ton coach</div>
                          </div>
                          <button
                            onClick={() => setCoachOfferSheet(o)}
                            className="btn-ac px-3 py-1.5 text-[12.5px] shrink-0"
                          >
                            Voir
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
                <div className="lbl mb-1.5">Mon coach</div>
                {myCoach ? (
                  <div className="card p-4">
                    <div className="flex items-center gap-3">
                      <Avatar src={myCoach.avatar} name={myCoach.username} size={44} />
                      <div className="min-w-0 flex-1">
                        <div className="text-[15px] font-semibold truncate">
                          @{myCoach.username}
                        </div>
                        <div className="text-[11px] sub">{reviewCadenceLabel(myCoach.cadence)}</div>
                      </div>
                    </div>
                    <div
                      className="rounded-xl p-3 mt-3"
                      style={{
                        background: 'var(--surface2)',
                      }}
                    >
                      <div className="text-[11.5px] font-semibold mb-1">
                        Ce que ton coach peut voir
                      </div>
                      <div className="text-[11px] sub leading-relaxed">
                        Tes séances détaillées et leurs notes · ton suivi de poids · tes
                        mensurations et photos · ta nutrition · ton assiduité et tes bilans.
                      </div>
                    </div>
                    {Object.keys(coachManages).filter((o) => coachManages[o]).length > 0 && (
                      <div
                        className="rounded-xl p-3 mt-2"
                        style={{
                          background: 'var(--hl-b)',
                        }}
                      >
                        <div className="text-[11.5px] font-semibold mb-1 acc">
                          Ce qu'il gère pour toi
                        </div>
                        <div
                          className="text-[11px] leading-relaxed acc"
                          style={{
                            opacity: 0.85,
                          }}
                        >
                          {[
                            coachManages.reviews && 'tes bilans',
                            coachManages.body && 'ton suivi du corps',
                            coachManages.rpe && "l'affichage du RPE",
                            coachManages.kcal && 'ton suivi des calories',
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                          {' — verrouillé dans tes Réglages tant que le coaching dure.'}
                        </div>
                      </div>
                    )}
                    <ConfirmButton
                      onConfirm={() => declineCoaching(myCoach.linkId)}
                      className="w-full mt-3 py-2.5 rounded-xl text-[13px] font-medium"
                      label="Mettre fin au coaching ?"
                      style={{
                        background: 'var(--surface2)',
                      }}
                    >
                      <span
                        style={{
                          color: '#E5484D',
                        }}
                      >
                        Mettre fin au coaching
                      </span>
                    </ConfirmButton>
                  </div>
                ) : (
                  <p className="text-[13px] faint py-3">
                    Tu n'as pas de coach. Quand quelqu'un te proposera un coaching, la demande
                    apparaîtra ici.
                  </p>
                )}
                {myCoach &&
                  (() => {
                    let o = myCoach.cadence || 'week';
                    let u = !!reviews.find((m) => m.weekStart === startOfWeek(Date.now()));
                    let c = !!monthReviews.find((m) => m.monthStart === startOfMonth(Date.now()));
                    let p = [];
                    if (o !== 'month' && !u) {
                      p.push('hebdo');
                    }
                    if (o !== 'week' && !c) {
                      p.push('mensuel');
                    }
                    return (
                      <div className="mt-4">
                        <div className="lbl mb-2">Bilans à rendre</div>
                        <button
                          onClick={() => {
                            setProfilePage('reviews');
                            W(p.includes('mensuel') && !p.includes('hebdo') ? 'month' : 'week');
                          }}
                          className="card w-full flex items-center gap-3 p-3.5 text-left active-dim"
                        >
                          <PencilIcon
                            size={17}
                            className="shrink-0"
                            style={{
                              color: p.length ? 'var(--ac)' : 'var(--faint)',
                            }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-[13.5px] font-semibold">
                              {p.length === 0
                                ? 'Tout est à jour'
                                : `Bilan ${p.join(' et ')} \xE0 r\xE9diger`}
                            </div>
                            <div className="text-[11px] sub mt-0.5">
                              {reviewCadenceLabel(myCoach.cadence)}
                            </div>
                          </div>
                          <ChevronRightIcon size={15} className="faint shrink-0" />
                        </button>
                      </div>
                    );
                  })()}
                {myCoach && (
                  <div className="mt-4">
                    <div className="lbl mb-2">Messages</div>
                    <button
                      onClick={() => {
                        zzSetChat({
                          coach: myCoach.id,
                          athlete: user.id,
                          name: myCoach.username,
                          avatar: myCoach.avatar,
                        });
                        loadChatMessages(myCoach.id, user.id);
                        setUnreadCoachMessages(0);
                      }}
                      className="card w-full flex items-center gap-3 p-3.5 text-left active-dim"
                    >
                      <Avatar src={myCoach.avatar} name={myCoach.username} size={42} />
                      <div className="min-w-0 flex-1">
                        <div className="text-[14.5px] font-semibold tracking-tight truncate">
                          @{myCoach.username}
                        </div>
                        <div className="text-[11.5px] sub truncate">
                          {unreadCoachMessages > 0
                            ? `${unreadCoachMessages} message${unreadCoachMessages > 1 ? 's' : ''} non lu${unreadCoachMessages > 1 ? 's' : ''}`
                            : 'Ouvrir la conversation'}
                        </div>
                      </div>
                      {unreadCoachMessages > 0 ? (
                        <span
                          className="text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                          style={{
                            background: 'var(--ac)',
                            color: 'var(--onac)',
                          }}
                        >
                          {unreadCoachMessages}
                        </span>
                      ) : (
                        <span className="faint text-[18px] shrink-0">›</span>
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <p className="text-[13px] sub py-4">
            Crée d'abord ton profil (pseudo) depuis l'onglet Amis pour utiliser le coaching.
          </p>
        )}
      </div>
      {toast && (
        <button
          onClick={() => {
            let zq = toast.act;
            setToast(null);
            if (zq) {
              zq();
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
            <div className="text-[11.5px] sub truncate">{toast.text}</div>
          </div>
          {toast.act ? (
            <span className="acc text-[11.5px] font-medium shrink-0">Ouvrir</span>
          ) : null}
        </button>
      )}
      {zzChat && (
        <div
          className="fixed inset-0 z-[70] flex flex-col"
          style={{
            background: 'var(--bg)',
          }}
        >
          <div
            className="flex items-center gap-3 px-4 shrink-0"
            style={{
              paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
              paddingBottom: 12,
              borderBottom: '1px solid var(--hairline)',
            }}
          >
            <button
              onClick={() => {
                zzSetChat(null);
                unsubscribeChat();
              }}
              className="acc shrink-0"
              aria-label="Retour"
            >
              <span className="text-[20px] leading-none">‹</span>
            </button>
            <Avatar src={zzChat.avatar} name={zzChat.name} size={36} />
            <div className="min-w-0 flex-1">
              <div className="text-[14.5px] font-semibold tracking-tight truncate">
                @{zzChat.name}
              </div>
              <div className="text-[11px] sub">{zzUp ? 'Envoi de la photo…' : 'Conversation'}</div>
            </div>
          </div>
          <div
            ref={zzScroll}
            onScroll={(zo) => {
              let zt = zo.currentTarget;
              zzStick.current = zt.scrollHeight - zt.scrollTop - zt.clientHeight < 90;
              if (zt.scrollTop < 70 && zzMore && !zzOlder) {
                zzPrevH.current = zt.scrollHeight;
                zzOld(zzChat.coach, zzChat.athlete);
              }
            }}
            className="flex-1 overflow-y-auto px-4 py-2"
            style={{
              overscrollBehavior: 'contain',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            <div className="max-w-md mx-auto w-full">
              {zzOlder ? <p className="text-[11px] faint text-center py-3">Chargement…</p> : null}
              {!zzMore && chatMessages.length > 0 ? (
                <p className="text-[10px] faint text-center py-3">Début de la conversation</p>
              ) : null}
              {chatMessages.length === 0 ? (
                <p className="text-[13px] faint text-center py-10">Aucun message pour l'instant.</p>
              ) : (
                chatMessages.map((zo, zi) => {
                  let zu = zo.sender === user?.id;
                  let zp = zi > 0 ? chatMessages[zi - 1] : null;
                  let zd =
                    !zp ||
                    new Date(zp.created_at).toDateString() !==
                      new Date(zo.created_at).toDateString();
                  return (
                    <div key={zo.id}>
                      {zd ? (
                        <div className="text-[10px] faint text-center py-2.5">
                          {dayLabel(zo.created_at)}
                        </div>
                      ) : null}
                      <div className={`flex mb-1.5 ${zu ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className="rounded-2xl px-3 py-2"
                          style={{
                            maxWidth: 'min(78%, 30rem)',
                            minWidth: 0,
                            overflowWrap: 'anywhere',
                            wordBreak: 'break-word',
                            background: zu ? 'var(--ac)' : 'var(--surface2)',
                            color: zu ? 'var(--onac)' : 'var(--text)',
                          }}
                        >
                          {zo.image_url ? (
                            <img
                              src={zo.image_url}
                              alt=""
                              loading="lazy"
                              onClick={() => zzSetLb(zo.image_url)}
                              className="rounded-xl mb-1 block"
                              style={{
                                maxWidth: '100%',
                                maxHeight: '48vh',
                                cursor: 'pointer',
                              }}
                            />
                          ) : null}
                          {zo.text ? (
                            <div className="text-[13.5px] whitespace-pre-wrap leading-relaxed">
                              {zo.text}
                            </div>
                          ) : null}
                          <div
                            className="text-[9.5px] mt-0.5 text-right"
                            style={{
                              opacity: 0.65,
                            }}
                          >
                            {formatTime(zo.created_at)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          <div
            className="shrink-0"
            style={{
              borderTop: '1px solid var(--hairline)',
              paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 10px)',
              paddingTop: 10,
            }}
          >
            <div className="max-w-md mx-auto w-full flex items-end gap-2 px-3">
              <label
                className="shrink-0 rounded-xl flex items-center justify-center"
                style={{
                  width: 38,
                  height: 38,
                  background: 'var(--surface2)',
                  color: 'var(--sub)',
                  cursor: 'pointer',
                  opacity: zzUp ? 0.4 : 1,
                }}
              >
                <PlusIcon size={17} />
                <input
                  type="file"
                  accept="image/*"
                  disabled={zzUp}
                  style={{
                    display: 'none',
                  }}
                  onChange={(zo) => {
                    let zt = zo.target.files && zo.target.files[0];
                    zo.target.value = '';
                    if (zt) {
                      zzPhoto(zzChat.coach, zzChat.athlete, zt);
                    }
                  }}
                />
              </label>
              <textarea
                value={chatDraft}
                rows={1}
                placeholder="Message…"
                className="tinput flex-1 min-w-0 resize-none"
                style={{
                  maxHeight: 120,
                  overflowY: 'auto',
                }}
                onChange={(zo) => {
                  setChatDraft(zo.target.value);
                  zo.target.style.height = 'auto';
                  zo.target.style.height = Math.min(zo.target.scrollHeight, 120) + 'px';
                }}
              />
              <button
                onClick={() => {
                  zzStick.current = true;
                  sendChatMessage(zzChat.coach, zzChat.athlete);
                }}
                disabled={chatSending || !chatDraft.trim()}
                className="btn-ac shrink-0 disabled:opacity-40 rounded-xl"
                style={{
                  width: 38,
                  height: 38,
                  padding: 0,
                }}
              >
                ↑
              </button>
            </div>
          </div>
        </div>
      )}
      {zzMeal && (
        <div
          onClick={() => zzSetMeal(null)}
          className="fixed inset-0 z-[72] flex items-end"
          style={{
            background: 'rgba(0,0,0,.5)',
          }}
        >
          <div
            onClick={(zo) => zo.stopPropagation()}
            className="w-full max-w-md mx-auto px-5 pt-5"
            style={{
              background: 'var(--surface)',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              maxHeight: '82vh',
              overflowY: 'auto',
              paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)',
            }}
          >
            <div className="flex items-baseline justify-between gap-3 mb-3">
              <span className="text-[17px] font-semibold tracking-tight">
                {zzMeal.name || 'Repas'}
              </span>
              {zzMeal.kcal ? (
                <span className="data text-[19px] acc shrink-0">
                  {zzMeal.kcal} <span className="text-[10px] sub font-normal">kcal</span>
                </span>
              ) : null}
            </div>
            <p
              className="text-[13.5px] sub whitespace-pre-wrap leading-relaxed"
              style={{
                overflowWrap: 'anywhere',
              }}
            >
              {zzMeal.note || 'Aucun détail pour ce repas.'}
            </p>
            <button onClick={() => zzSetMeal(null)} className="btn-ac w-full py-3.5 mt-5">
              Fermer
            </button>
          </div>
        </div>
      )}
      {zzLb && (
        <div
          onClick={() => zzSetLb(null)}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          style={{
            background: 'rgba(0,0,0,.93)',
          }}
        >
          <img
            src={zzLb}
            alt=""
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              borderRadius: 12,
            }}
          />
        </div>
      )}
      {selectedAthlete && (
        <div
          className="fixed inset-0 z-[58] flex flex-col"
          style={{
            background: 'var(--bg)',
          }}
        >
          <div className="flex-1 overflow-y-auto app-scroll px-5 pb-10 max-w-md mx-auto w-full safe-top">
            <div
              className="sticky top-0 z-20 pt-4 pb-2"
              style={{
                background: 'color-mix(in srgb, var(--bg) 88%, transparent)',
              }}
            >
              <button
                onClick={() => {
                  setSelectedAthlete(null);
                  setAthleteData(null);
                }}
                className="flex items-center gap-1 text-[13px] sub"
              >
                <ChevronLeftIcon size={15} />
                {' Coaching'}
              </button>
            </div>
            <div className="flex items-center gap-3 mt-2 mb-4">
              <Avatar src={selectedAthlete.avatar} name={selectedAthlete.username} size={52} />
              <div className="min-w-0">
                <div className="text-[20px] font-bold tracking-tight truncate">
                  @{selectedAthlete.username}
                </div>
                <div className="text-[11px] sub">
                  {reviewCadenceLabel(selectedAthlete.cadence)}
                  {athleteDataUpdatedAt
                    ? ` \xB7 maj ${formatDayMonth(new Date(athleteDataUpdatedAt).getTime())}`
                    : ''}
                </div>
              </div>
            </div>
            {athleteDataLoading ? (
              <p className="text-[13px] sub py-6 text-center">Chargement du suivi…</p>
            ) : athleteData ? (
              (() => {
                let o = athleteData.unit || 'kg';
                let u = Date.now();
                let c = {
                  '1m': 30,
                  '3m': 90,
                  '6m': 182,
                };
                let p = (v) =>
                  athletePeriod === 'all' ? true : u - v <= c[athletePeriod] * 86400000;
                let m = (athleteData.workouts || [])
                  .filter((v) => p(v.date))
                  .sort((v, k) => k.date - v.date);
                let x = (athleteData.body || []).filter((v) => p(v.date));
                let w = x
                  .filter((v) => v.weight != null)
                  .map((v) => ({
                    date: v.date,
                    weight: v.weight,
                  }))
                  .sort((v, k) => v.date - k.date);
                let N = athleteData.adherence?.goal || {
                  type: 'none',
                };
                let _ = N.type === 'count' ? N.target : null;
                return (
                  <>
                    <div className="grid grid-cols-3 gap-1.5 mb-3">
                      {[
                        ['workouts', 'Séances'],
                        ['body', 'Corps'],
                        ['adherence', 'Assiduité'],
                        ['reviews', 'Bilans'],
                        ['progs', 'Progr.'],
                        ['msg', 'Messages'],
                        ['diet', 'Diète'],
                        ['settings', 'Réglages'],
                      ].map(([v, k]) => (
                        <button
                          key={v}
                          onClick={() => {
                            setAthleteTab(v);
                            if (v === 'msg') {
                              loadChatMessages(user.id, selectedAthlete.id);
                              setUnreadAthleteMessages((P) => ({
                                ...P,
                                [selectedAthlete.id]: 0,
                              }));
                            }
                          }}
                          className="relative py-2 rounded-xl text-[12px] font-medium"
                          style={
                            athleteTab === v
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
                          {k}
                          {v === 'msg' && (unreadAthleteMessages[selectedAthlete.id] || 0) > 0 && (
                            <span
                              className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-1 rounded-full flex items-center justify-center text-[9px] font-bold"
                              style={{
                                background: 'var(--ac)',
                                color: 'var(--onac)',
                              }}
                            >
                              {unreadAthleteMessages[selectedAthlete.id]}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                    {!(athleteData.workouts || []).length && !(athleteData.body || []).length && (
                      <p className="text-[11.5px] faint mb-3 leading-relaxed">
                        Il n'a encore rien publié. Tu peux déjà régler son suivi, lui envoyer un
                        programme, un plan alimentaire ou un message.
                      </p>
                    )}
                    {(athleteTab === 'workouts' || athleteTab === 'body') && (
                      <div className="flex gap-1.5 mb-3 flex-wrap">
                        {[
                          ['all', 'Tout'],
                          ['1m', '1 mois'],
                          ['3m', '3 mois'],
                          ['6m', '6 mois'],
                        ].map(([v, k]) => (
                          <button
                            key={v}
                            onClick={() => setAthletePeriod(v)}
                            className="px-3 py-1 rounded-full text-[12px]"
                            style={
                              athletePeriod === v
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
                    )}
                    {athleteTab === 'workouts' &&
                      (m.length === 0 ? (
                        <p className="text-[13px] faint py-4">Aucune séance sur cette période.</p>
                      ) : (
                        <div className="space-y-2">
                          {m.map((v) => {
                            let k = expandedAthleteWorkoutId === v.id;
                            return (
                              <div key={v.id} className="card overflow-hidden">
                                <button
                                  onClick={() => setExpandedAthleteWorkoutId(k ? null : v.id)}
                                  className="w-full p-3.5 text-left"
                                >
                                  <div className="flex items-baseline justify-between gap-2">
                                    <span className="text-[14.5px] font-semibold tracking-tight truncate">
                                      {v.name || 'Séance'}
                                    </span>
                                    <span className="text-[11px] faint shrink-0">
                                      {formatDayMonth(v.date)}
                                    </span>
                                  </div>
                                  <div className="text-[11px] sub mt-0.5">
                                    {v.exercises?.length || 0}
                                    {' exo'}
                                    {(v.exercises?.length || 0) > 1 ? 's' : ''}
                                    {v.duration
                                      ? ` \xB7 ${Math.round(v.duration / 60000)} min`
                                      : ''}
                                    {v.program ? ` \xB7 ${v.program}` : ''}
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
                                          <div className="text-[13px] font-medium mb-0.5">
                                            {equipDisplay(P)
                                              ? P.name + ' · ' + equipDisplay(P)
                                              : P.name}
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
                                                      : `${R.weight ?? '–'} ${o} \xD7 ${R.reps ?? '–'}`}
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
                                            <div
                                              className="text-[10.5px] mt-0.5 italic"
                                              style={{
                                                color: '#E5A23D',
                                              }}
                                            >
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
                    {athleteTab === 'body' &&
                      (() => {
                        let v = athleteData.modules || {};
                        let k = v.bodyTracking !== false;
                        let P = v.bodyMode || 'day';
                        return (
                          <>
                            {x.length === 0 ? (
                              <p className="text-[13px] faint py-4">
                                Aucun relevé sur cette période.
                              </p>
                            ) : (
                              <>
                                {w.length > 1 && (
                                  <div className="card p-4 mb-2.5">
                                    <div className="flex items-baseline justify-between mb-1">
                                      <span className="lbl">Poids</span>
                                      <span className="data text-[22px]">
                                        {w[w.length - 1].weight}{' '}
                                        <span className="text-[12px] sub">{o}</span>
                                      </span>
                                    </div>
                                    <Sparkline values={w.map((A) => parseFloat(A.weight) || 0)} />
                                  </div>
                                )}
                                <div className="space-y-2">
                                  {x.map((A) => (
                                    <div key={A.id} className="card p-3.5">
                                      <div className="flex items-baseline justify-between">
                                        <span className="text-[13px] font-semibold">
                                          {A.weighins
                                            ? capitalize(weekLabel(startOfWeek(A.date)))
                                            : formatLongDate(A.date)}
                                        </span>
                                        {A.weight != null && (
                                          <span className="data text-[18px]">
                                            {A.weight} <span className="text-[11px] sub">{o}</span>
                                          </span>
                                        )}
                                      </div>
                                      {A.vals && Object.keys(A.vals).length > 0 && (
                                        <div className="text-[11.5px] sub mt-1.5">
                                          {BODY_MEASURES.filter((R) => A.vals[R.id] != null)
                                            .map((R) => `${R.l} ${A.vals[R.id]}`)
                                            .join(' · ')}
                                        </div>
                                      )}
                                      {A.nutrition && Object.keys(A.nutrition).length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 mt-2">
                                          {A.nutrition.kcal != null && (
                                            <span
                                              className="px-2 py-0.5 rounded-full text-[11px]"
                                              style={{
                                                background: 'var(--hl-b)',
                                                color: 'var(--ac)',
                                              }}
                                            >
                                              {A.nutrition.kcal}
                                              {' kcal'}
                                            </span>
                                          )}
                                          {A.nutrition.prot != null && (
                                            <span
                                              className="px-2 py-0.5 rounded-full text-[11px] sub"
                                              style={{
                                                border: '0.5px solid var(--hairline)',
                                              }}
                                            >
                                              {'P '}
                                              {A.nutrition.prot}
                                              {' g'}
                                            </span>
                                          )}
                                          {A.nutrition.carb != null && (
                                            <span
                                              className="px-2 py-0.5 rounded-full text-[11px] sub"
                                              style={{
                                                border: '0.5px solid var(--hairline)',
                                              }}
                                            >
                                              {'G '}
                                              {A.nutrition.carb}
                                              {' g'}
                                            </span>
                                          )}
                                          {A.nutrition.fat != null && (
                                            <span
                                              className="px-2 py-0.5 rounded-full text-[11px] sub"
                                              style={{
                                                border: '0.5px solid var(--hairline)',
                                              }}
                                            >
                                              {'L '}
                                              {A.nutrition.fat}
                                              {' g'}
                                            </span>
                                          )}
                                        </div>
                                      )}
                                      {A.note && (
                                        <div className="text-[11.5px] sub italic mt-1.5">
                                          {'« '}
                                          {A.note}
                                          {' »'}
                                        </div>
                                      )}
                                      {(A.photoKeys || []).some((R) => athleteData.photos?.[R]) && (
                                        <div
                                          className="flex gap-1.5 mt-2 overflow-x-auto"
                                          style={{
                                            scrollbarWidth: 'none',
                                          }}
                                        >
                                          {(A.photoKeys || [])
                                            .filter((R) => athleteData.photos?.[R])
                                            .map((R) => (
                                              <img
                                                key={R}
                                                src={athleteData.photos[R]}
                                                alt=""
                                                className="w-20 h-24 rounded-lg object-cover shrink-0"
                                              />
                                            ))}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </>
                            )}
                          </>
                        );
                      })()}
                    {athleteTab === 'adherence' && (
                      <div className="card p-4">
                        <div className="lbl mb-1">Objectif</div>
                        <div className="text-[13px] mb-3">
                          {N.type === 'count'
                            ? `${N.target} s\xE9ance${N.target > 1 ? 's' : ''} par semaine`
                            : N.type === 'program'
                              ? 'Terminer son programme chaque semaine'
                              : 'Aucun objectif défini'}
                        </div>
                        <div className="lbl mb-2">12 dernières semaines</div>
                        <div className="space-y-1.5">
                          {(athleteData.adherence?.weeks || []).map((v, k) => {
                            let P = _ ? v.done >= _ : v.done > 0;
                            let A = _ ? Math.min(100, (v.done / _) * 100) : v.done > 0 ? 100 : 0;
                            return (
                              <div key={k} className="flex items-center gap-2.5">
                                <span className="text-[10.5px] faint w-[92px] shrink-0">
                                  {weekLabel(v.weekStart).replace('Semaine du ', '')}
                                </span>
                                <div
                                  className="flex-1 h-2 rounded-full overflow-hidden"
                                  style={{
                                    background: 'var(--surface2)',
                                  }}
                                >
                                  <div
                                    className="h-full rounded-full"
                                    style={{
                                      width: `${A}%`,
                                      background: P ? 'var(--ac)' : '#E5A23D',
                                    }}
                                  />
                                </div>
                                <span
                                  className="text-[11px] data w-8 text-right shrink-0"
                                  style={{
                                    color: P ? 'var(--ac)' : 'var(--sub)',
                                  }}
                                >
                                  {v.done}
                                  {_ ? `/${_}` : ''}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    {athleteTab === 'diet' && zzCoachKcal(athleteData)}
                    {athleteTab === 'diet' &&
                      (() => {
                        let v = !!(
                          athletes.find((H) => H.id === selectedAthlete.id) || selectedAthlete
                        ).manages?.diet;
                        let k = dietPlanDraft || {
                          tdee: {
                            ...(athleteData.tdee || {
                              gender: 'm',
                              activity: 1,
                              scenario: 'maintain',
                              diet: 'moderate',
                            }),
                          },
                          meals: (athleteData.dietPlan?.meals || []).map((H) => ({
                            ...H,
                          })),
                        };
                        let P = (H) =>
                          setDietPlanDraft({
                            ...k,
                            ...H,
                          });
                        let A = (H, se) =>
                          P({
                            tdee: {
                              ...k.tdee,
                              [H]: se,
                            },
                          });
                        let R = (H, se) =>
                          P({
                            meals: k.meals.map((Ce, Ne) =>
                              Ne === H
                                ? {
                                    ...Ce,
                                    ...se,
                                  }
                                : Ce,
                            ),
                          });
                        let q = parseFloat(String(k.tdee.weight ?? '').replace(',', '.'));
                        let F = parseFloat(k.tdee.age);
                        let re = parseFloat(k.tdee.height);
                        let we = parseFloat(String(k.tdee.bf ?? '').replace(',', '.'));
                        let fe = 0;
                        let Z = 0;
                        let $ = null;
                        if (q > 0 && F > 0 && re > 0) {
                          Z =
                            we > 0 && we < 70
                              ? 370 + q * 21.6 * (1 - we / 100)
                              : k.tdee.gender === 'f'
                                ? q * 10 + re * 6.25 - F * 5 - 161
                                : q * 10 + re * 6.25 - F * 5 + 5;
                          let H = Math.round(
                            Z * (ACTIVITY_LEVELS[k.tdee.activity ?? 1] || ACTIVITY_LEVELS[1]).m,
                          );
                          let se = k.tdee.scenario || 'maintain';
                          fe = H + gapOf(k.tdee, H);
                          let Ce =
                            MACRO_SPLITS.find((Ne) => Ne.id === (k.tdee.diet || 'moderate')) ||
                            MACRO_SPLITS[0];
                          $ = {
                            prot: Math.round((fe * Ce.p) / 100 / 4),
                            carb: Math.round((fe * Ce.c) / 100 / 4),
                            fat: Math.round((fe * Ce.f) / 100 / 9),
                            l: Ce.l,
                          };
                        }
                        let ee = k.meals.reduce((H, se) => H + (parseFloat(se.kcal) || 0), 0);
                        if (v) {
                          return (
                            <>
                              <div className="card p-4 mb-3">
                                <div className="lbl mb-2">Ses données</div>
                                <div className="grid grid-cols-2 gap-2 mb-3">
                                  <div>
                                    <div className="text-[10px] sub mb-1">Âge</div>
                                    <NumberInput
                                      value={k.tdee.age ?? ''}
                                      onChange={(H) => A('age', H)}
                                      placeholder="ans"
                                      className="w-full"
                                    />
                                  </div>
                                  <div>
                                    <div className="text-[10px] sub mb-1">Taille (cm)</div>
                                    <NumberInput
                                      value={k.tdee.height ?? ''}
                                      onChange={(H) => A('height', H)}
                                      placeholder="cm"
                                      className="w-full"
                                    />
                                  </div>
                                  <div>
                                    <div className="text-[10px] sub mb-1">Poids ({o})</div>
                                    <NumberInput
                                      value={k.tdee.weight ?? ''}
                                      onChange={(H) => A('weight', H)}
                                      placeholder={o}
                                      className="w-full"
                                    />
                                  </div>
                                  <div>
                                    <div className="text-[10px] sub mb-1">Masse grasse %</div>
                                    <NumberInput
                                      value={k.tdee.bf ?? ''}
                                      onChange={(H) => A('bf', H)}
                                      placeholder="—"
                                      className="w-full"
                                    />
                                  </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2 mb-3">
                                  {[
                                    ['m', 'Homme'],
                                    ['f', 'Femme'],
                                  ].map(([H, se]) => (
                                    <button
                                      key={H}
                                      onClick={() => A('gender', H)}
                                      className="rounded-xl py-2.5 text-center text-[13px] font-semibold"
                                      style={
                                        (k.tdee.gender || 'm') === H
                                          ? {
                                              background: 'var(--hl-b)',
                                              border: '1.5px solid var(--ac)',
                                              color: 'var(--ac)',
                                            }
                                          : {
                                              background: 'var(--surface2)',
                                              border: '1.5px solid transparent',
                                            }
                                      }
                                    >
                                      {se}
                                    </button>
                                  ))}
                                </div>
                                <div className="lbl mb-1.5">Activité</div>
                                <div className="space-y-1.5">
                                  {ACTIVITY_LEVELS.map((H, se) => (
                                    <button
                                      key={se}
                                      onClick={() => A('activity', se)}
                                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left"
                                      style={
                                        (k.tdee.activity ?? 1) === se
                                          ? {
                                              background: 'var(--hl-b)',
                                              border: '1px solid var(--ac)',
                                            }
                                          : {
                                              background: 'var(--surface2)',
                                              border: '1px solid transparent',
                                            }
                                      }
                                    >
                                      <span
                                        className="text-[13px] font-medium"
                                        style={
                                          (k.tdee.activity ?? 1) === se
                                            ? {
                                                color: 'var(--ac)',
                                              }
                                            : {}
                                        }
                                      >
                                        {H.l}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div className="card p-4 mb-3">
                                <div className="lbl mb-1.5">Objectif</div>
                                <div className="grid grid-cols-3 gap-2 mb-3">
                                  {[
                                    ['cut', 'Sèche'],
                                    ['maintain', 'Maintien'],
                                    ['bulk', 'Prise'],
                                  ].map(([H, se]) => (
                                    <button
                                      key={H}
                                      onClick={() =>
                                        P({
                                          tdee: {
                                            ...k.tdee,
                                            ...scenarioSettings(k.tdee, H),
                                          },
                                        })
                                      }
                                      className="rounded-xl py-2.5 text-center text-[12.5px] font-semibold"
                                      style={
                                        (k.tdee.scenario || 'maintain') === H
                                          ? {
                                              background: 'var(--hl-b)',
                                              border: '1.5px solid var(--ac)',
                                              color: 'var(--ac)',
                                            }
                                          : {
                                              background: 'var(--surface2)',
                                              border: '1.5px solid transparent',
                                            }
                                      }
                                    >
                                      {se}
                                    </button>
                                  ))}
                                </div>
                                {GapPicker(
                                  k.tdee,
                                  Z > 0
                                    ? Math.round(
                                        Z *
                                          (
                                            ACTIVITY_LEVELS[k.tdee.activity ?? 1] ||
                                            ACTIVITY_LEVELS[1]
                                          ).m,
                                      )
                                    : 0,
                                  (x) =>
                                    P({
                                      tdee: {
                                        ...k.tdee,
                                        ...x,
                                      },
                                    }),
                                  athleteData.unit,
                                )}
                                <div className="lbl mb-1.5">Répartition des macros</div>
                                <div className="grid grid-cols-3 gap-2 mb-2">
                                  {MACRO_SPLITS.slice(0, 3).map((H) => (
                                    <button
                                      key={H.id}
                                      onClick={() => A('diet', H.id)}
                                      className="rounded-xl py-2.5 px-1 text-center"
                                      style={
                                        (k.tdee.diet || 'moderate') === H.id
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
                                      <div
                                        className="text-[12px] font-semibold"
                                        style={
                                          (k.tdee.diet || 'moderate') === H.id
                                            ? {
                                                color: 'var(--ac)',
                                              }
                                            : {}
                                        }
                                      >
                                        {H.l}
                                      </div>
                                    </button>
                                  ))}
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  {MACRO_SPLITS.slice(3).map((H) => (
                                    <button
                                      key={H.id}
                                      onClick={() => A('diet', H.id)}
                                      className="rounded-xl py-2.5 px-1 text-center"
                                      style={
                                        (k.tdee.diet || 'moderate') === H.id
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
                                      <div
                                        className="text-[12px] font-semibold"
                                        style={
                                          (k.tdee.diet || 'moderate') === H.id
                                            ? {
                                                color: 'var(--ac)',
                                              }
                                            : {}
                                        }
                                      >
                                        {H.l}
                                      </div>
                                    </button>
                                  ))}
                                </div>
                                {fe > 0 && (
                                  <div
                                    className="rounded-xl p-3 mt-3 text-center"
                                    style={{
                                      background: 'var(--surface2)',
                                    }}
                                  >
                                    <div className="data text-[28px] leading-none">
                                      {fe.toLocaleString(locale())}{' '}
                                      <span className="text-[12px] sub font-normal">kcal / j</span>
                                    </div>
                                    {$ && (
                                      <div className="text-[11px] sub mt-2">
                                        <span
                                          style={{
                                            color: '#9B8CFF',
                                          }}
                                        >
                                          {$.prot}
                                          {' g'}
                                        </span>
                                        {' prot ·'}{' '}
                                        <span
                                          style={{
                                            color: '#E0B455',
                                          }}
                                        >
                                          {$.carb}
                                          {' g'}
                                        </span>
                                        {' gluc ·'}{' '}
                                        <span
                                          style={{
                                            color: '#5FC48E',
                                          }}
                                        >
                                          {$.fat}
                                          {' g'}
                                        </span>
                                        {' lip'}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                              <div className="card p-4 mb-3">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="lbl">Repas de la journée</span>
                                  <span className="text-[10.5px] faint">
                                    {ee > 0
                                      ? `${Math.round(ee)} kcal r\xE9partis${fe > 0 ? ` / ${fe}` : ''}`
                                      : `${k.meals.length} repas`}
                                  </span>
                                </div>
                                <div className="space-y-2.5">
                                  {k.meals.map((H, se) => (
                                    <div
                                      key={H.id || se}
                                      className="rounded-xl p-3"
                                      style={{
                                        background: 'var(--surface2)',
                                      }}
                                    >
                                      <div className="flex gap-2 mb-2">
                                        <input
                                          value={H.name}
                                          onChange={(Ce) =>
                                            R(se, {
                                              name: Ce.target.value,
                                            })
                                          }
                                          placeholder={`Repas ${se + 1}`}
                                          className="tinput flex-1 min-w-0"
                                          style={{
                                            fontSize: 13,
                                          }}
                                        />
                                        <NumberInput
                                          value={H.kcal ?? ''}
                                          onChange={(Ce) =>
                                            R(se, {
                                              kcal: Ce,
                                            })
                                          }
                                          placeholder="kcal"
                                          className="w-20 shrink-0"
                                        />
                                        <button
                                          onClick={() =>
                                            P({
                                              meals: k.meals.filter((Ce, Ne) => Ne !== se),
                                            })
                                          }
                                          className="p-1.5 faint shrink-0"
                                          aria-label="Retirer"
                                        >
                                          <XIcon size={15} />
                                        </button>
                                      </div>
                                      <textarea
                                        value={H.note || ''}
                                        onChange={(Ce) =>
                                          R(se, {
                                            note: Ce.target.value,
                                          })
                                        }
                                        rows={2}
                                        placeholder="Ce qu'il mange à ce repas…"
                                        className="tinput w-full resize-none"
                                        style={{
                                          fontSize: 12.5,
                                        }}
                                      />
                                    </div>
                                  ))}
                                </div>
                                <button
                                  onClick={() =>
                                    P({
                                      meals: [
                                        ...k.meals,
                                        {
                                          id: uid(),
                                          name: '',
                                          kcal: '',
                                          note: '',
                                        },
                                      ],
                                    })
                                  }
                                  className="text-[12.5px] acc font-medium mt-2.5 flex items-center gap-1"
                                >
                                  <PlusIcon size={13} />
                                  {' Ajouter un repas'}
                                </button>
                              </div>
                              <button
                                onClick={() =>
                                  sendDietPlan(selectedAthlete.id, {
                                    tdee: k.tdee,
                                    plan: {
                                      meals: k.meals.filter(
                                        (H) =>
                                          (H.name || '').trim() || H.kcal || (H.note || '').trim(),
                                      ),
                                    },
                                  })
                                }
                                disabled={dietPlanSending}
                                className="btn-ac w-full py-3.5 disabled:opacity-50"
                              >
                                {dietPlanSending ? '…' : 'Envoyer le plan alimentaire'}
                              </button>
                              <p className="text-[10.5px] faint mt-2 leading-relaxed">
                                Il recevra un onglet Nutrition dans son carnet, avec ses besoins,
                                ses macros et ses repas.
                              </p>
                            </>
                          );
                        } else {
                          return (
                            <div className="card p-4">
                              <div className="text-[13.5px] font-medium mb-1">
                                Alimentation non prise en charge
                              </div>
                              <p className="text-[11.5px] sub mb-3 leading-relaxed">
                                Active « Alimentation » dans l'onglet Réglages pour lui préparer ses
                                besoins caloriques et son plan de repas.
                              </p>
                              <button
                                onClick={() => setAthleteTab('settings')}
                                className="btn-ac w-full py-2.5 text-[12.5px]"
                              >
                                Ouvrir les réglages
                              </button>
                            </div>
                          );
                        }
                      })()}
                    {athleteTab === 'settings' &&
                      (() => {
                        let v =
                          athletes.find((A) => A.id === selectedAthlete.id) || selectedAthlete;
                        let k = v.manages || {};
                        let P = athleteData.modules || {};
                        return (
                          <>
                            <div className="card p-4 mb-3">
                              <div className="lbl mb-1.5">Ce que je prends en charge</div>
                              <p className="text-[11px] faint mb-3 leading-relaxed">
                                Ce que tu actives est verrouillé chez lui : il le voit mais ne peut
                                plus le modifier. Le reste lui appartient.
                              </p>
                              {[
                                ['reviews', 'Bilans', 'Bilans de séance, hebdo et mensuels'],
                                ['body', 'Suivi du corps', 'Poids, mensurations, photos'],
                                ['rpe', 'RPE', "Colonne d'intensité en séance"],
                                ['diet', 'Alimentation', 'Besoins caloriques et plan de repas'],
                                [
                                  'kcal',
                                  'Suivi des calories',
                                  'Saisie du jour et bilan de la semaine',
                                ],
                              ].map(([A, R, q]) => (
                                <div
                                  key={A}
                                  className="flex items-center justify-between gap-3 py-2.5"
                                  style={{
                                    borderTop: '1px solid var(--hairline)',
                                  }}
                                >
                                  <div className="min-w-0">
                                    <div className="text-[13.5px] font-medium">{R}</div>
                                    <div className="text-[10.5px] sub mt-0.5">{q}</div>
                                  </div>
                                  <Toggle
                                    value={!!k[A]}
                                    onChange={(F) => updateCoachManages(v.linkId, A, F)}
                                  />
                                </div>
                              ))}
                            </div>
                            {k.reviews && (
                              <div className="card p-4 mb-3">
                                <div className="flex items-center justify-between gap-3 mb-3">
                                  <div>
                                    <div className="text-[13.5px] font-medium">Module bilans</div>
                                    <div className="text-[10.5px] sub mt-0.5">
                                      {P.reviewsOn === false
                                        ? 'Désactivé chez lui'
                                        : 'Actif chez lui'}
                                    </div>
                                  </div>
                                  <Toggle
                                    value={P.reviewsOn !== false}
                                    onChange={(A) =>
                                      sendSettingsToAthlete(
                                        selectedAthlete.id,
                                        {
                                          reviewsOn: A,
                                        },
                                        A ? 'Bilans activés' : 'Bilans désactivés',
                                      )
                                    }
                                  />
                                </div>
                                {P.reviewsOn !== false && (
                                  <>
                                    <div className="lbl mb-1.5">Cadence demandée</div>
                                    <div className="flex gap-1.5">
                                      {[
                                        ['week', 'Hebdo'],
                                        ['month', 'Mensuel'],
                                        ['both', 'Les deux'],
                                      ].map(([A, R]) => (
                                        <button
                                          key={A}
                                          onClick={() => updateCoachingCadence(v.linkId, A)}
                                          className="pill flex-1"
                                          style={
                                            (v.cadence || 'week') === A
                                              ? {
                                                  background: 'var(--ac)',
                                                  color: 'var(--onac)',
                                                  borderColor: 'var(--ac)',
                                                }
                                              : {}
                                          }
                                        >
                                          {R}
                                        </button>
                                      ))}
                                    </div>
                                  </>
                                )}
                              </div>
                            )}
                            {k.body && (
                              <div className="card p-4 mb-3">
                                <div className="flex items-center justify-between gap-3 mb-3">
                                  <div>
                                    <div className="text-[13.5px] font-medium">
                                      Module suivi du corps
                                    </div>
                                    <div className="text-[10.5px] sub mt-0.5">
                                      {P.bodyTracking === false
                                        ? 'Désactivé chez lui'
                                        : 'Actif chez lui'}
                                    </div>
                                  </div>
                                  <Toggle
                                    value={P.bodyTracking !== false}
                                    onChange={(A) =>
                                      sendSettingsToAthlete(
                                        selectedAthlete.id,
                                        {
                                          bodyTracking: A,
                                        },
                                        A ? 'Suivi du corps activé' : 'Suivi du corps désactivé',
                                      )
                                    }
                                  />
                                </div>
                                {P.bodyTracking !== false && (
                                  <>
                                    <div className="lbl mb-1.5">Fréquence des relevés</div>
                                    <div className="flex gap-1.5">
                                      <button
                                        onClick={() =>
                                          sendSettingsToAthlete(
                                            selectedAthlete.id,
                                            {
                                              bodyMode: 'day',
                                            },
                                            'Relevés au jour',
                                          )
                                        }
                                        disabled={dietPlanSending}
                                        className="pill flex-1"
                                        style={
                                          (P.bodyMode || 'day') === 'day'
                                            ? {
                                                background: 'var(--ac)',
                                                color: 'var(--onac)',
                                                borderColor: 'var(--ac)',
                                              }
                                            : {}
                                        }
                                      >
                                        Par jour
                                      </button>
                                      <button
                                        onClick={() =>
                                          sendSettingsToAthlete(
                                            selectedAthlete.id,
                                            {
                                              bodyMode: 'week',
                                            },
                                            'Relevés en moyenne hebdo',
                                          )
                                        }
                                        disabled={dietPlanSending}
                                        className="pill flex-1"
                                        style={
                                          P.bodyMode === 'week'
                                            ? {
                                                background: 'var(--ac)',
                                                color: 'var(--onac)',
                                                borderColor: 'var(--ac)',
                                              }
                                            : {}
                                        }
                                      >
                                        Moyenne hebdo
                                      </button>
                                    </div>
                                    <p className="text-[10px] faint mt-2 leading-relaxed">
                                      La moyenne hebdo lisse les variations d'eau : plus fiable pour
                                      juger une sèche ou une prise.
                                    </p>
                                  </>
                                )}
                              </div>
                            )}
                            {k.rpe && (
                              <div className="card p-4 mb-3">
                                <div className="flex items-center justify-between gap-3">
                                  <div>
                                    <div className="text-[13.5px] font-medium">Colonne RPE</div>
                                    <div className="text-[10.5px] sub mt-0.5">
                                      Lui faire noter l'intensité de chaque série
                                    </div>
                                  </div>
                                  <Toggle
                                    value={!!P.showRpe}
                                    onChange={(A) =>
                                      sendSettingsToAthlete(
                                        selectedAthlete.id,
                                        {
                                          showRpe: A,
                                        },
                                        A ? 'RPE activé' : 'RPE désactivé',
                                      )
                                    }
                                  />
                                </div>
                              </div>
                            )}
                            {k.kcal && (
                              <div className="card p-4 mb-3">
                                <div className="flex items-center justify-between gap-3">
                                  <div>
                                    <div className="text-[13.5px] font-medium">
                                      Suivi des calories
                                    </div>
                                    <div className="text-[10.5px] sub mt-0.5">
                                      {P.kcalOn === true
                                        ? 'Actif chez lui'
                                        : P.kcalOn === false
                                          ? 'Désactivé chez lui'
                                          : 'Lui faire noter ses calories chaque jour'}
                                    </div>
                                  </div>
                                  <Toggle
                                    value={P.kcalOn === true}
                                    onChange={(A) =>
                                      sendSettingsToAthlete(
                                        selectedAthlete.id,
                                        A
                                          ? {
                                              alimOn: true,
                                              kcalOn: true,
                                            }
                                          : {
                                              kcalOn: false,
                                            },
                                        A
                                          ? 'Suivi des calories activé'
                                          : 'Suivi des calories désactivé',
                                      )
                                    }
                                  />
                                </div>
                              </div>
                            )}
                            <ConfirmButton
                              onConfirm={() => {
                                declineCoaching(v.linkId);
                                setSelectedAthlete(null);
                              }}
                              className="w-full py-3 rounded-2xl text-[13.5px] font-medium"
                              label="Mettre fin au coaching ?"
                              style={{
                                background: 'var(--surface2)',
                              }}
                            >
                              <span
                                style={{
                                  color: '#E5484D',
                                }}
                              >
                                Mettre fin au coaching
                              </span>
                            </ConfirmButton>
                          </>
                        );
                      })()}
                    {athleteTab === 'progs' && (
                      <>
                        <div className="lbl mb-2">Ses programmes</div>
                        {(athleteData.programs || []).filter((v) => !v.solo).length === 0 ? (
                          <p className="text-[13px] faint py-2 mb-3">Aucun programme.</p>
                        ) : (
                          <div className="space-y-2 mb-4">
                            {(athleteData.programs || [])
                              .filter((v) => !v.solo)
                              .map((v, k) => (
                                <div key={k} className="card p-3">
                                  <div className="flex items-center gap-2">
                                    <div className="min-w-0 flex-1">
                                      <div className="text-[14px] font-semibold truncate">
                                        {v.name}
                                      </div>
                                      <div className="text-[11px] sub">
                                        {(v.routines || []).length}
                                        {' séance'}
                                        {(v.routines || []).length > 1 ? 's' : ''}
                                      </div>
                                    </div>
                                    <ConfirmButton
                                      onConfirm={() =>
                                        removeProgramFromAthlete(selectedAthlete.id, v.id, v.name)
                                      }
                                      className="text-[12px] py-1 px-2 shrink-0"
                                      label="Retirer ce programme ?"
                                    >
                                      <span
                                        style={{
                                          color: '#E5484D',
                                        }}
                                      >
                                        Retirer
                                      </span>
                                    </ConfirmButton>
                                  </div>
                                  <div className="text-[10.5px] faint mt-1 truncate">
                                    {(v.routines || []).map((P) => P.name).join(' · ')}
                                  </div>
                                </div>
                              ))}
                          </div>
                        )}
                        <div className="lbl mb-2">Programmes que je lui construis</div>
                        {athletePrograms.filter((v) => v.forAthlete === selectedAthlete.id)
                          .length === 0 ? (
                          <p className="text-[12.5px] faint py-1 mb-2">
                            Aucun. Crée-lui un programme ci-dessous : tu l'édites comme les tiens,
                            et chaque modification lui est envoyée automatiquement.
                          </p>
                        ) : (
                          <div className="space-y-2 mb-2">
                            {athletePrograms
                              .filter((v) => v.forAthlete === selectedAthlete.id)
                              .map((v) => (
                                <div key={v.id} className="card flex items-center gap-2 p-3">
                                  <button
                                    onClick={() => {
                                      setProfilePage(null);
                                      setSelectedAthlete(null);
                                      setProgramNav({
                                        programId: v.id,
                                      });
                                      setLibraryTab('programs');
                                      setSpace('carnet');
                                      setTab('programs');
                                    }}
                                    className="min-w-0 flex-1 text-left active-dim"
                                  >
                                    <div className="text-[14px] font-medium truncate">{v.name}</div>
                                    <div className="text-[11px] sub">
                                      {v.routines.length}
                                      {' séance'}
                                      {v.routines.length > 1 ? 's' : ''}
                                      {' · synchronisé · toucher pour éditer'}
                                    </div>
                                  </button>
                                  <ConfirmButton
                                    onConfirm={() => {
                                      removeProgramFromAthlete(selectedAthlete.id, v.id, v.name);
                                      setPrograms((k) => k.filter((P) => P.id !== v.id));
                                    }}
                                    className="text-[12px] py-1 px-2 shrink-0"
                                    label="Retirer des deux côtés ?"
                                  >
                                    <span
                                      style={{
                                        color: '#E5484D',
                                      }}
                                    >
                                      Retirer
                                    </span>
                                  </ConfirmButton>
                                </div>
                              ))}
                          </div>
                        )}
                        {newAthleteProgramName !== null ? (
                          <div className="flex gap-2 mb-4">
                            <input
                              autoFocus
                              value={newAthleteProgramName}
                              onChange={(v) => setNewAthleteProgramName(v.target.value)}
                              onKeyDown={(v) => {
                                if (v.key === 'Enter' && newAthleteProgramName.trim()) {
                                  let k = {
                                    id: uid(),
                                    name: newAthleteProgramName.trim(),
                                    routines: [],
                                    forAthlete: selectedAthlete.id,
                                  };
                                  setPrograms((P) => [...P, k]);
                                  setNewAthleteProgramName(null);
                                  setProfilePage(null);
                                  setSelectedAthlete(null);
                                  setProgramNav({
                                    programId: k.id,
                                  });
                                  setLibraryTab('programs');
                                  setSpace('carnet');
                                  setTab('programs');
                                }
                              }}
                              placeholder="Nom du programme"
                              className="tinput flex-1"
                            />
                            <button
                              onClick={() => {
                                if (!newAthleteProgramName.trim()) {
                                  return setNewAthleteProgramName(null);
                                }
                                let v = {
                                  id: uid(),
                                  name: newAthleteProgramName.trim(),
                                  routines: [],
                                  forAthlete: selectedAthlete.id,
                                };
                                setPrograms((k) => [...k, v]);
                                setNewAthleteProgramName(null);
                                setProfilePage(null);
                                setSelectedAthlete(null);
                                setProgramNav({
                                  programId: v.id,
                                });
                                setLibraryTab('programs');
                                setSpace('carnet');
                                setTab('programs');
                              }}
                              className="btn-ac px-4"
                            >
                              OK
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setNewAthleteProgramName('')}
                            className="text-[13.5px] font-medium acc py-2 mb-4"
                          >
                            + Créer un programme pour lui
                          </button>
                        )}
                        <AthleteLibrary
                          lib={zzBk(selectedAthlete.id)}
                          onDel={(v, k) => zzDelLib(selectedAthlete.id, v, k)}
                        />
                        <div className="lbl mb-2">Ou lui envoyer un de mes programmes</div>
                        {myPrograms.length === 0 ? (
                          <p className="text-[13px] faint py-2">
                            Tu n'as aucun programme à envoyer.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {myPrograms.map((v) => (
                              <div key={v.id} className="card flex items-center gap-2 p-3">
                                <div className="min-w-0 flex-1">
                                  <div className="text-[14px] font-medium truncate">{v.name}</div>
                                  <div className="text-[11px] sub">
                                    {v.routines.length}
                                    {' séance'}
                                    {v.routines.length > 1 ? 's' : ''}
                                  </div>
                                </div>
                                <button
                                  onClick={() => sendProgramToAthlete(selectedAthlete.id, v)}
                                  disabled={dietPlanSending}
                                  className="btn-ac px-3 py-1.5 text-[12.5px] shrink-0 disabled:opacity-50"
                                >
                                  Envoyer
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                        <p className="text-[10.5px] faint mt-3 leading-relaxed">
                          Le programme envoyé apparaîtra chez lui marqué « Coach », sans qu'il ait à
                          copier quoi que ce soit.
                        </p>
                      </>
                    )}
                    {athleteTab === 'msg' && (
                      <>
                        <button
                          onClick={() => {
                            zzSetChat({
                              coach: user.id,
                              athlete: selectedAthlete.id,
                              name: selectedAthlete.username,
                              avatar: selectedAthlete.avatar,
                            });
                            loadChatMessages(user.id, selectedAthlete.id);
                            setUnreadAthleteMessages((zo) => ({
                              ...zo,
                              [selectedAthlete.id]: 0,
                            }));
                          }}
                          className="card w-full flex items-center gap-3 p-3.5 text-left active-dim"
                        >
                          <Avatar
                            src={selectedAthlete.avatar}
                            name={selectedAthlete.username}
                            size={42}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-[14.5px] font-semibold tracking-tight truncate">
                              @{selectedAthlete.username}
                            </div>
                            <div className="text-[11.5px] sub truncate">Ouvrir la conversation</div>
                          </div>
                          <span className="faint text-[18px] shrink-0">›</span>
                        </button>
                        <p className="text-[10.5px] faint mt-3 leading-relaxed">
                          La conversation s'ouvre en plein écran : photos, remontée du fil au
                          scroll, et messages marqués comme lus automatiquement.
                        </p>
                      </>
                    )}
                    {athleteTab === 'reviews' &&
                      (() => {
                        let v = athleteData.modules ? athleteData.modules.reviewsOn : true;
                        let k = (athleteData.workouts || []).filter((F) => F.review).slice(0, 20);
                        let P = (athleteData.reviews || [])
                          .slice()
                          .sort((F, re) => re.weekStart - F.weekStart);
                        let A = (athleteData.monthReviews || [])
                          .slice()
                          .sort((F, re) => re.monthStart - F.monthStart);
                        let R = A.length > 0;
                        let q = R && coachReviewView === 'month' ? A : P;
                        return (
                          <>
                            {k.length > 0 && (
                              <>
                                <div className="lbl mb-2">Bilans de séance</div>
                                <div className="space-y-1.5 mb-4">
                                  {k.map((F, re) => (
                                    <div key={re} className="card p-3">
                                      <div className="flex items-baseline justify-between gap-2 mb-1">
                                        <span className="text-[12.5px] font-semibold truncate">
                                          {F.name}
                                        </span>
                                        <span className="text-[10.5px] faint shrink-0">
                                          {formatDayMonth(F.date)}
                                        </span>
                                      </div>
                                      <p className="text-[12px] sub italic whitespace-pre-wrap leading-relaxed">
                                        {'« '}
                                        {F.review}
                                        {' »'}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                                <div className="lbl mb-2">Bilans périodiques</div>
                              </>
                            )}
                            {R && (
                              <div className="seg mb-3">
                                <button
                                  onClick={() => setCoachReviewView('week')}
                                  className={coachReviewView !== 'month' ? 'on' : ''}
                                >
                                  Hebdo
                                </button>
                                <button
                                  onClick={() => setCoachReviewView('month')}
                                  className={coachReviewView === 'month' ? 'on' : ''}
                                >
                                  Mensuel
                                </button>
                              </div>
                            )}
                            {q.length === 0 ? (
                              <p className="text-[13px] faint py-4">Aucun bilan rédigé.</p>
                            ) : (
                              <div className="space-y-2">
                                {q.map((F, re) => {
                                  let we = F.monthStart != null;
                                  let fe = we ? MONTH_REVIEW_FIELDS : WEEK_REVIEW_FIELDS;
                                  return (
                                    <div key={re} className="card p-3.5">
                                      <div className="text-[13px] font-semibold mb-1.5">
                                        {we
                                          ? formatMonthYear(F.monthStart)
                                          : capitalize(weekLabel(F.weekStart))}
                                      </div>
                                      {F.goalsSnap && (
                                        <div className="mb-2.5">
                                          <GoalsReport snap={F.goalsSnap} month={we} />
                                        </div>
                                      )}
                                      {fe
                                        .filter((Z) => (F.fields || {})[Z.id])
                                        .map((Z) => (
                                          <div key={Z.id} className="mb-1.5">
                                            <div className="text-[10px] faint uppercase tracking-wide">
                                              {Z.l}
                                            </div>
                                            <div className="text-[12.5px] sub whitespace-pre-wrap">
                                              {F.fields[Z.id]}
                                            </div>
                                          </div>
                                        ))}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </>
                        );
                      })()}
                  </>
                );
              })()
            ) : (
              <div className="card p-4">
                <p className="text-[13px] sub leading-relaxed">
                  Aucune donnée publiée pour l'instant. Ton coaché doit ouvrir FONTE une fois après
                  avoir accepté pour que son suivi remonte.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
      {coachOfferSheet && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => setCoachOfferSheet(null)}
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
            <div className="flex items-center gap-3 mb-3">
              <Avatar src={coachOfferSheet.avatar} name={coachOfferSheet.username} size={44} />
              <div className="min-w-0">
                <div className="text-[16px] font-semibold truncate">
                  @{coachOfferSheet.username}
                </div>
                <div className="text-[12px] sub">veut devenir ton coach</div>
              </div>
            </div>
            <div
              className="rounded-2xl p-3.5 mb-3"
              style={{
                background: 'var(--surface2)',
              }}
            >
              <div className="text-[12.5px] font-semibold mb-1.5">
                En acceptant, il pourra voir :
              </div>
              <ul className="text-[12px] sub leading-relaxed space-y-1">
                <li>· Tes séances en détail, avec tes notes d'exercices</li>
                <li>· Ton suivi de poids</li>
                <li>· Tes mensurations et tes photos de suivi</li>
                <li>· Ta nutrition et tes bilans</li>
                <li>· Ton assiduité par rapport à ton programme</li>
              </ul>
            </div>
            <div
              className="rounded-2xl p-3.5 mb-3"
              style={{
                background: 'var(--surface2)',
              }}
            >
              <div className="text-[12.5px] font-semibold mb-1.5">Il pourra aussi gérer :</div>
              <ul className="text-[12px] sub leading-relaxed space-y-1">
                <li>· Tes programmes : en créer, les modifier, en retirer</li>
                <li>
                  · Certains réglages qu'il choisit de prendre en charge (bilans, suivi du corps,
                  RPE, suivi des calories) — tu les verras alors verrouillés
                </li>
              </ul>
            </div>
            <p className="text-[11px] faint mb-4 leading-relaxed">
              C'est bien plus que ce que voient tes amis. N'accepte que si tu lui fais confiance —
              tu peux mettre fin au coaching à tout moment : il perdra l'accès et tu récupéreras
              aussitôt le contrôle de tous tes réglages.
            </p>
            <button
              onClick={() => acceptCoaching(coachOfferSheet.linkId)}
              disabled={coachingBusy}
              className="btn-ac w-full py-3.5 mb-2 disabled:opacity-50"
            >
              J'accepte
            </button>
            <button
              onClick={() => declineCoaching(coachOfferSheet.linkId)}
              className="w-full py-3 rounded-xl text-[14px] font-medium"
              style={{
                background: 'var(--surface2)',
                color: '#E5484D',
              }}
            >
              Refuser
            </button>
            <button
              onClick={() => setCoachOfferSheet(null)}
              className="w-full py-2.5 text-[13px] sub mt-1"
            >
              Plus tard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
