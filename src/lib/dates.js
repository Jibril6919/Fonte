export const todayWeekday = () => (new Date().getDay() + 6) % 7;

export const startOfMonth = (e) => {
  let t = new Date(e);
  return new Date(t.getFullYear(), t.getMonth(), 1).getTime();
};

export const startOfDay = (e) => {
  let t = new Date(e);
  return (t.setHours(0, 0, 0, 0), t.getTime());
};

export const startOfWeek = (e) => {
  let t = new Date(e),
    a = (t.getDay() + 6) % 7;
  return (t.setHours(0, 0, 0, 0), t.setDate(t.getDate() - a), t.getTime());
};

export const toISODate = (e) => {
  let t = new Date(e),
    a = (r) => String(r).padStart(2, '0');
  return `${t.getFullYear()}-${a(t.getMonth() + 1)}-${a(t.getDate())}`;
};

export const parseISODate = (e) => {
  try {
    let [t, a, r] = e.split('-').map(Number);
    return new Date(t, a - 1, r, 12).getTime();
  } catch {
    return Date.now();
  }
};
