import { locale } from '../i18n/index';

export function ProgressChart({ points: e, unit: t = 'kg', fmt: a }) {
  if (!e || e.length < 2)
    return (
      <p className="text-[12px] faint">
        Au moins 2 séances sont nécessaires pour tracer la courbe.
      </p>
    );
  let r = 320,
    n = 130,
    l = 30,
    i = 8,
    f = 12,
    d = 18,
    g = e.map((ne) => ne.y),
    h = Math.min(...g),
    b = Math.max(...g),
    L = b - h || 1,
    T = e[0].x,
    D = e[e.length - 1].x - T || 1,
    j = (ne) => l + ((ne - T) / D) * (r - l - i),
    S = (ne) => f + (1 - (ne - h) / L) * (n - f - d),
    y = e.map((ne) => `${j(ne.x)},${S(ne.y)}`).join(' '),
    I = `${j(e[0].x)},${n - d} ${y} ${j(e[e.length - 1].x)},${n - d}`,
    E = e[e.length - 1],
    z = e[0],
    V = E.y - z.y,
    W = a || ((ne) => `${+ne.toFixed(1)}`),
    J = [h, h + L / 2, b];
  return (
    <div>
      <svg
        viewBox={`0 0 ${r} ${n}`}
        className="w-full"
        style={{
          height: n,
        }}
      >
        {J.map((ne, ae) => (
          <g key={ae}>
            <line
              x1={l}
              y1={S(ne)}
              x2={r - i}
              y2={S(ne)}
              stroke="var(--hairline)"
              strokeWidth="1"
            />
            <text
              x={l - 5}
              y={S(ne) + 3}
              textAnchor="end"
              fontSize="9"
              fill="var(--faint)"
              fontFamily="'Barlow Condensed',sans-serif"
            >
              {W(ne)}
            </text>
          </g>
        ))}
        <polygon points={I} fill="var(--ac)" opacity="0.08" />
        <polyline
          points={y}
          fill="none"
          stroke="var(--ac)"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {e.map((ne, ae) => (
          <circle
            key={ae}
            cx={j(ne.x)}
            cy={S(ne.y)}
            r={ae === e.length - 1 ? 4 : 2.5}
            fill="var(--ac)"
          />
        ))}
      </svg>
      <div className="flex items-center justify-between mt-1.5 px-0.5">
        <span className="text-[10px] faint">
          {new Date(z.x).toLocaleDateString(locale(), {
            day: 'numeric',
            month: 'short',
          })}
        </span>
        <span className="text-[11px] sub">
          {V === 0 ? (
            'Stable'
          ) : (
            <span
              style={{
                color: V > 0 ? 'var(--ac)' : '#E5484D',
              }}
            >
              {V > 0 ? '+' : ''}
              {W(V)} {typeof W(V) == 'string' && W(V).includes(':') ? '' : t}
            </span>
          )}
          {' depuis le début'}
        </span>
        <span className="text-[10px] faint">
          {new Date(E.x).toLocaleDateString(locale(), {
            day: 'numeric',
            month: 'short',
          })}
        </span>
      </div>
    </div>
  );
}

export function Sparkline({ values: e }) {
  if (!e || e.length < 2) return null;
  let t = 320,
    a = 56,
    r = 6,
    n = Math.min(...e),
    i = Math.max(...e) - n || 1,
    f = e.map((h, b) => {
      let L = r + (b * (t - 2 * r)) / (e.length - 1),
        T = a - r - ((h - n) / i) * (a - 2 * r);
      return [L, T];
    }),
    d = f.map((h) => h.join(',')).join(' '),
    g = f[f.length - 1];
  return (
    <svg
      viewBox={`0 0 ${t} ${a}`}
      className="w-full"
      style={{
        height: a,
      }}
    >
      <polyline
        points={d}
        fill="none"
        stroke="var(--ac)"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity="0.9"
      />
      <circle cx={g[0]} cy={g[1]} r="3.5" fill="var(--ac)" />
    </svg>
  );
}
