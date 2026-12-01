const EmojiIcon = ({ ch: e, size: t = 17, strokeWidth: a, className: r = '', style: n }) => (
  <span
    className={r}
    style={{
      fontSize: t,
      lineHeight: 1,
      display: 'inline-block',
      ...n,
    }}
    aria-hidden="true"
  >
    {e}
  </span>
);

export const IconWorkout = (e) => <EmojiIcon {...e} ch="🏋️" />;

export const IconPlanning = (e) => <EmojiIcon {...e} ch="📅" />;

export const IconFriends = (e) => <EmojiIcon {...e} ch="👥" />;

export const IconProfile = (e) => <EmojiIcon {...e} ch="🧑" />;

export const IconSettings = (e) => <EmojiIcon {...e} ch="⚙️" />;

export const IconClock = (e) => <EmojiIcon {...e} ch="🕒" />;

export const IconScale = (e) => <EmojiIcon {...e} ch="⚖️" />;

export const IconNote = (e) => <EmojiIcon {...e} ch="📝" />;

export const IconFood = (e) => <EmojiIcon {...e} ch="🍗" />;

export const IconProgram = (e) => <EmojiIcon {...e} ch="📋" />;

export const IconCoaching = (e) => <EmojiIcon {...e} ch="👥" />;

export const IconProtein = (e) => <EmojiIcon {...e} ch="🥚" />;

export const IconCarbs = (e) => <EmojiIcon {...e} ch="🌾" />;

export const IconFat = (e) => <EmojiIcon {...e} ch="🥑" />;
