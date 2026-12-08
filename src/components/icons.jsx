const EmojiIcon = ({ ch, size = 17, strokeWidth, className = '', style }) => (
  <span
    className={className}
    style={{
      fontSize: size,
      lineHeight: 1,
      display: 'inline-block',
      ...style,
    }}
    aria-hidden="true"
  >
    {ch}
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

export const IconGoals = (e) => <EmojiIcon {...e} ch="🎯" />;

export const IconProgram = (e) => <EmojiIcon {...e} ch="📋" />;

export const IconCoaching = (e) => <EmojiIcon {...e} ch="👥" />;

export const IconProtein = (e) => <EmojiIcon {...e} ch="🥚" />;

export const IconCarbs = (e) => <EmojiIcon {...e} ch="🌾" />;

export const IconFat = (e) => <EmojiIcon {...e} ch="🥑" />;
