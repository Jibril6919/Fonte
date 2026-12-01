export function FonteLogo({ bg, fg, size = 56 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 1024 1024"
      style={{
        borderRadius: size * 0.24,
        flexShrink: 0,
      }}
    >
      <rect width="1024" height="1024" fill={bg} />
      <rect x="170" y="486" width="684" height="52" rx="26" fill={fg} />
      <rect x="248" y="322" width="104" height="380" rx="44" fill={fg} />
      <rect x="672" y="322" width="104" height="380" rx="44" fill={fg} />
      <rect x="140" y="380" width="88" height="264" rx="40" fill={fg} />
      <rect x="796" y="380" width="88" height="264" rx="40" fill={fg} />
    </svg>
  );
}
