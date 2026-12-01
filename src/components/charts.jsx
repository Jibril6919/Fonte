import { locale } from '../i18n/index';

export function ProgressChart({ points, unit = 'kg', fmt }) {
  if (!points || points.length < 2) {
    return (
      <p className="text-[12px] faint">
        Au moins 2 séances sont nécessaires pour tracer la courbe.
      </p>
    );
  }
  let r = 320;
  let n = 130;
  let l = 30;
  let i = 8;
  let f = 12;
  let d = 18;
  let g = points.map((ne) => ne.y);
  let h = Math.min(...g);
  let b = Math.max(...g);
  let L = b - h || 1;
  let T = points[0].x;
  let D = points[points.length - 1].x - T || 1;
  let j = (ne) => l + ((ne - T) / D) * (r - l - i);
  let S = (ne) => f + (1 - (ne - h) / L) * (n - f - d);
  let y = points.map((ne) => `${j(ne.x)},${S(ne.y)}`).join(' ');
  let I = `${j(points[0].x)},${n - d} ${y} ${j(points[points.length - 1].x)},${n - d}`;
  let E = points[points.length - 1];
  let z = points[0];
  let V = E.y - z.y;
  let W = fmt || ((ne) => `${+ne.toFixed(1)}`);
  let J = [h, h + L / 2, b];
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
        {points.map((ne, ae) => (
          <circle
            key={ae}
            cx={j(ne.x)}
            cy={S(ne.y)}
            r={ae === points.length - 1 ? 4 : 2.5}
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
              {W(V)} {typeof W(V) == 'string' && W(V).includes(':') ? '' : unit}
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

export function Sparkline({ values }) {
  if (!values || values.length < 2) {
    return null;
  }
  let t = 320;
  let a = 56;
  let r = 6;
  let n = Math.min(...values);
  let i = Math.max(...values) - n || 1;
  let f = values.map((h, b) => {
    let L = r + (b * (t - r * 2)) / (values.length - 1);
    let T = a - r - ((h - n) / i) * (a - r * 2);
    return [L, T];
  });
  let d = f.map((h) => h.join(',')).join(' ');
  let g = f[f.length - 1];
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
