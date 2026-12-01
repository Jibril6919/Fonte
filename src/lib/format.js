import { locale } from '../i18n/index';

export const formatMonthYear = (e) =>
  capitalize(
    new Date(e).toLocaleDateString(locale(), {
      month: 'long',
      year: 'numeric',
    }),
  );

export const capitalize = (e) => e.charAt(0).toUpperCase() + e.slice(1);

export const formatDuration = (e) => {
  let t = Math.max(0, Math.floor(e / 1e3)),
    a = Math.floor(t / 3600),
    r = Math.floor((t % 3600) / 60),
    n = t % 60,
    l = (i) => String(i).padStart(2, '0');
  return a > 0 ? `${a}:${l(r)}:${l(n)}` : `${r}:${l(n)}`;
};

export const formatSeconds = (e) => formatDuration(e * 1e3);

export const formatMinSec = (e) => {
  let t = Math.max(0, Math.round(e || 0));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

export const formatShortDate = (e) =>
  capitalize(
    new Date(e).toLocaleDateString(locale(), {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }),
  );

export const formatLongDate = (e) =>
  capitalize(
    new Date(e).toLocaleDateString(locale(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }),
  );

export const formatShortDateRaw = (e) =>
  new Date(e).toLocaleDateString(locale(), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

export const formatDayMonth = (e) =>
  new Date(e).toLocaleDateString(locale(), {
    day: '2-digit',
    month: '2-digit',
  });

export const formatTime = (e) =>
  new Date(e).toLocaleTimeString(locale(), {
    hour: '2-digit',
    minute: '2-digit',
  });

export const dayLabel = (e) => {
  let t = new Date(e),
    a = new Date(),
    r = new Date(a.getTime() - 864e5);
  return t.toDateString() === a.toDateString()
    ? "Aujourd'hui"
    : t.toDateString() === r.toDateString()
      ? 'Hier'
      : t.toLocaleDateString(locale(), {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
        });
};

export const todayLabel = () =>
  capitalize(
    new Date().toLocaleDateString(locale(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }),
  );

export const weekLabel = (e) =>
  'Semaine du ' +
  new Date(e).toLocaleDateString(locale(), {
    day: 'numeric',
    month: 'long',
  });
