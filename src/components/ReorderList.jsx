import { useEffect, useRef, useState } from 'react';
import { GripVerticalIcon } from 'lucide-react';

export function ReorderList({ title: e, initial: t, onApply: a, onClose: r }) {
  let [l, i] = useState(() =>
      t.map((j, S) => ({
        ...j,
        _i: S,
        _k: 'k' + S,
      })),
    ),
    [f, d] = useState(null),
    [g, h] = useState(0),
    b = useRef(null),
    L = (j, S) => {
      ((b.current = {
        idx: j,
        y: S,
      }),
        d(j),
        h(0));
      try {
        navigator.vibrate && navigator.vibrate(8);
      } catch {}
    },
    T = (j) => {
      let S = b.current;
      if (!S) return;
      let y = j - S.y;
      if ((h(y), Math.abs(y) > 56 * 0.55)) {
        let I = y > 0 ? 1 : -1,
          E = S.idx + I;
        E >= 0 &&
          E < l.length &&
          (i((z) => {
            let V = [...z],
              [W] = V.splice(S.idx, 1);
            return (V.splice(E, 0, W), V);
          }),
          (b.current = {
            idx: E,
            y: j,
          }),
          d(E),
          h(0));
      }
    },
    M = () => {
      ((b.current = null), d(null), h(0));
    };
  useEffect(() => {
    if (f == null) return;
    let j = (y) => T(y.clientY),
      S = () => M();
    return (
      window.addEventListener('mousemove', j),
      window.addEventListener('mouseup', S),
      () => {
        (window.removeEventListener('mousemove', j), window.removeEventListener('mouseup', S));
      }
    );
  });
  let D = () => {
    (a(l.map((j) => j._i)), r());
  };
  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center"
      style={{
        background: 'var(--overlay)',
      }}
      onClick={D}
    >
      <div
        className="w-full max-w-md p-5 pb-8"
        style={{
          background: 'var(--surface)',
          borderRadius: '22px 22px 0 0',
          maxHeight: '85vh',
          overflowY: 'auto',
        }}
        onClick={(j) => j.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold tracking-tight">{e}</h2>
          <button onClick={D} className="btn-ac px-4 py-2">
            OK
          </button>
        </div>
        <p className="text-[11px] faint mb-3">
          Glisse les exercices avec la poignée pour changer l'ordre.
        </p>
        <div>
          {l.map((j, S) => (
            <div
              key={j._k}
              className="flex items-center gap-3 rounded-xl px-2"
              style={{
                height: 56,
                background: f === S ? 'var(--raise)' : 'transparent',
                transform: f === S ? `translateY(${g}px) scale(1.02)` : 'none',
                boxShadow: f === S ? '0 6px 18px rgba(0,0,0,0.3)' : 'none',
                position: 'relative',
                zIndex: f === S ? 10 : 1,
                borderBottom: '1px solid var(--hairline)',
              }}
            >
              <span
                className="faint p-2 -ml-1"
                style={{
                  touchAction: 'none',
                  cursor: 'grab',
                }}
                onTouchStart={(y) => L(S, y.touches[0].clientY)}
                onTouchMove={(y) => T(y.touches[0].clientY)}
                onTouchEnd={M}
                onMouseDown={(y) => L(S, y.clientY)}
              >
                <GripVerticalIcon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] truncate">{j.name}</div>
                {j.sub && <div className="text-[10.5px] faint truncate">{j.sub}</div>}
              </div>
              <span className="data text-base faint w-6 text-center">{S + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
