export function FonteLogo({ bg: e, fg: t, size: a = 56 }) {
  return (
    <svg
      width={a}
      height={a}
      viewBox="0 0 1024 1024"
      style={{
        borderRadius: a * 0.24,
        flexShrink: 0,
      }}
    >
      <rect width="1024" height="1024" fill={e} />
      <rect x="170" y="486" width="684" height="52" rx="26" fill={t} />
      <rect x="248" y="322" width="104" height="380" rx="44" fill={t} />
      <rect x="672" y="322" width="104" height="380" rx="44" fill={t} />
      <rect x="140" y="380" width="88" height="264" rx="40" fill={t} />
      <rect x="796" y="380" width="88" height="264" rx="40" fill={t} />
    </svg>
  );
}
