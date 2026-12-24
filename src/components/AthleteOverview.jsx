// Coaching : la liste « Mes coachés » (ceux à regarder en premier) et la page « Suivi » d'un coaché.
import { ChevronRightIcon } from 'lucide-react';
import { Avatar } from './ui';
import { WEEKDAYS } from '../data/constants';
import { athleteSummary, daysAgo, sortAthletes } from '../lib/athleteSummary';
import { weekdayOf } from '../lib/weekPlan';
import { formatMonthYear } from '../lib/format';
import { locale } from '../i18n/index';

const shortDate = (d) =>
  new Date(d).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });

/** « aujourd'hui », « hier », « lundi » (moins d'une semaine), sinon « 18 déc. » */
export function whenLabel(date) {
  const n = daysAgo(date);
  if (n === 0) return "aujourd'hui";
  if (n === 1) return 'hier';
  if (n < 7) return WEEKDAYS[weekdayOf(date)].l.toLowerCase();
  return shortDate(date);
}

function Bar({ value }) {
  return (
    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--surface2)' }}>
      <div
        className="h-full rounded-full"
        style={{ width: `${Math.min(100, value * 100)}%`, background: 'var(--ac)' }}
      />
    </div>
  );
}

function Badge({ color, children }) {
  return (
    <span
      className="text-[12px] font-semibold rounded-full px-2.5 py-1"
      style={{ color, background: `color-mix(in srgb, ${color} 17%, transparent)` }}
    >
      {children}
    </span>
  );
}

function AthleteCard({ athlete, sum, known, onOpen }) {
  const { last, days, done, target, unread, review, idle } = sum;
  const line = !known
    ? "Rien publié pour l'instant"
    : !last
      ? 'Aucune séance'
      : days < 7
        ? null
        : `Dernière séance il y a ${days} jours`;
  return (
    <button onClick={onOpen} className="card w-full p-4 text-left active-dim">
      <span className="flex items-center gap-3">
        <Avatar src={athlete.avatar} name={athlete.username} size={44} />
        <span className="flex-1 min-w-0">
          <span className="block text-[15.5px] font-semibold truncate">@{athlete.username}</span>
          <span className="block text-[12.5px] sub mt-0.5 truncate">
            {line || (
              <>
                <span>{last.name || 'Séance'}</span>
                {' · '}
                <span>{whenLabel(last.date)}</span>
              </>
            )}
          </span>
        </span>
        {last && (
          <span className="data text-[24px] leading-none shrink-0">
            {done}
            {target ? <span className="text-[15px] sub">{` / ${target}`}</span> : null}
          </span>
        )}
        <ChevronRightIcon size={16} className="faint shrink-0" />
      </span>
      {last && target ? (
        <span className="block mt-3">
          <Bar value={done / target} />
        </span>
      ) : null}
      {(idle || review || unread > 0) && (
        <span className="flex flex-wrap gap-1.5 mt-3">
          {idle && <Badge color="#E5A23D">Aucune séance cette semaine</Badge>}
          {review && <Badge color="var(--ac)">Bilan à lire</Badge>}
          {unread > 0 && (
            <Badge color="#4D9DFF">{`${unread} message${unread > 1 ? 's' : ''}`}</Badge>
          )}
        </span>
      )}
    </button>
  );
}

export function AthleteList({ athletes, infos, unread, seenReviews, onOpen }) {
  if (!athletes.length) {
    return (
      <p className="text-[13.5px] sub pb-5 leading-relaxed">
        Aucun athlète pour l'instant. Cherche un pseudo pour proposer un coaching.
      </p>
    );
  }
  const list = sortAthletes(
    athletes.map((a) => ({
      ...a,
      sum: athleteSummary(infos[a.id], {
        seenReview: seenReviews[a.id] || 0,
        unread: unread[a.id] || 0,
      }),
    })),
  );
  const first = list.filter((a) => a.sum.score > 0);
  const others = list.filter((a) => a.sum.score === 0);
  const groups = [
    { t: 'À regarder en premier', l: first },
    { t: first.length ? 'Les autres' : 'Mes coachés', l: others },
  ].filter((g) => g.l.length);
  return groups.map((g) => (
    <div key={g.t} className="mb-5">
      <div className="lbl mb-2">{g.t}</div>
      <div className="space-y-2.5">
        {g.l.map((a) => (
          <AthleteCard
            key={a.linkId}
            athlete={a}
            sum={a.sum}
            known={!!infos[a.id]}
            onOpen={() => onOpen(athletes.find((x) => x.linkId === a.linkId))}
          />
        ))}
      </div>
    </div>
  ));
}

function Row({ title, value, onClick, hot = false }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3.5 text-left active-dim hl-b last:border-b-0 ${hot ? 'hot' : ''}`}
    >
      <span className="flex-1 min-w-0 text-[14.5px] font-semibold tracking-tight truncate">
        {title}
      </span>
      {value && <span className="text-[13px] sub shrink-0">{value}</span>}
      <ChevronRightIcon size={15} className="faint shrink-0 -ml-1.5" />
    </button>
  );
}

function Num({ value, label, first }) {
  return (
    <div className="px-3.5 py-3" style={first ? {} : { borderLeft: '1px solid var(--hairline)' }}>
      <div className="data text-[24px] leading-none truncate">{value}</div>
      <div className="text-[11.5px] sub mt-1.5 leading-tight">{label}</div>
    </div>
  );
}

export function AthleteHome({ data, seenReview, onReviews, onWorkout, onTab }) {
  const workouts = [...(data.workouts || [])].sort((a, b) => b.date - a.date);
  const body = [...(data.body || [])].sort((a, b) => b.date - a.date);
  const weighed = body.find((b) => b.weight != null);
  const reviews = (data.reviews || []).length + (data.monthReviews || []).length;
  const sum = athleteSummary({ ...data, last: workouts[0] }, { seenReview });
  const { review } = sum;
  return (
    <>
      {workouts.length > 0 && (
        <div className="card grid grid-cols-3 mb-4">
          <Num
            first
            value={sum.target ? `${sum.done} / ${sum.target}` : sum.done}
            label="séances cette semaine"
          />
          <Num value={`${sum.held} / ${sum.weeks}`} label="semaines tenues" />
          <Num value={whenLabel(workouts[0].date)} label="dernière séance" />
        </div>
      )}
      {review && (
        <div className="card overflow-hidden mb-4">
          <Row
            hot
            title={
              review.month
                ? `Bilan de ${formatMonthYear(review.start).toLowerCase()}`
                : `Bilan de la semaine du ${shortDate(review.start)}`
            }
            value="À lire"
            onClick={onReviews}
          />
        </div>
      )}
      {workouts.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-2">
            <span className="lbl">Dernières séances</span>
            <button
              onClick={() => onWorkout(null)}
              className="text-[12px] acc font-semibold flex items-center gap-0.5 active-dim"
            >
              {'Tout voir '}
              <ChevronRightIcon size={12} />
            </button>
          </div>
          <div className="card overflow-hidden mb-4">
            {workouts.slice(0, 4).map((w) => (
              <Row
                key={w.id}
                title={w.name || 'Séance'}
                value={
                  <>
                    <span>{whenLabel(w.date)}</span>
                    {w.duration ? ` · ${Math.round(w.duration / 60000)} min` : ''}
                  </>
                }
                onClick={() => onWorkout(w.id)}
              />
            ))}
          </div>
        </>
      )}
      <div className="card overflow-hidden">
        <Row
          title="Assiduité"
          value={sum.weeks ? `${sum.weeks} semaines` : null}
          onClick={() => onTab('adherence')}
        />
        <Row
          title="Corps"
          value={
            weighed
              ? `${weighed.weight} ${data.unit || 'kg'} · ${shortDate(weighed.date)}`
              : 'Aucun relevé'
          }
          onClick={() => onTab('body')}
        />
        <Row title="Tous les bilans" value={reviews || 'Aucun'} onClick={onReviews} />
      </div>
    </>
  );
}
