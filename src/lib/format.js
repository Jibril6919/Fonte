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
  let t = Math.max(0, Math.floor(e / 1000));
  let a = Math.floor(t / 3600);
  let r = Math.floor((t % 3600) / 60);
  let n = t % 60;
  let l = (i) => String(i).padStart(2, '0');
  if (a > 0) {
    return `${a}:${l(r)}:${l(n)}`;
  } else {
    return `${r}:${l(n)}`;
  }
};

export const formatSeconds = (e) => formatDuration(e * 1000);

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
  let t = new Date(e);
  let a = new Date();
  let r = new Date(a.getTime() - 86400000);
  if (t.toDateString() === a.toDateString()) {
    return "Aujourd'hui";
  } else if (t.toDateString() === r.toDateString()) {
    return 'Hier';
  } else {
    return t.toLocaleDateString(locale(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  }
};

/** « jeudi 24 décembre » (sans majuscule) */
export const todayLabelRaw = () =>
  new Date().toLocaleDateString(locale(), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

export const weekLabel = (e) =>
  'Semaine du ' +
  new Date(e).toLocaleDateString(locale(), {
    day: 'numeric',
    month: 'long',
  });
