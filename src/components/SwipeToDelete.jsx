import { useEffect, useRef, useState } from 'react';

export function SwipeToDelete({ open: e, onOpenChange: t, onDelete: a, children: r }) {
  let [l, i] = useState(null),
    [f, d] = useState(!1),
    g = useRef(null),
    h = useRef(null),
    b = useRef(!1),
    L = (y) => {
      ((h.current = y), i(y));
    },
    T = l ?? (e ? -92 : 0);
  (useEffect(() => {
    e || d(!1);
  }, [e]),
    useEffect(() => {
      if (!f) return;
      let y = setTimeout(() => d(!1), 2600);
      return () => clearTimeout(y);
    }, [f]));
  let M = (y, I, E) => {
      ((g.current = {
        x: y,
        y: I,
        axis: null,
        base: e ? -92 : 0,
        mouse: !!E,
      }),
        (b.current = !1));
    },
    D = (y, I) => {
      let E = g.current;
      if (!E) return;
      let z = y - E.x,
        V = I - E.y;
      if (!E.axis) {
        if (Math.abs(z) < 7 && Math.abs(V) < 7) return;
        E.axis = Math.abs(z) > Math.abs(V) * 1.2 ? 'h' : 'v';
      }
      E.axis === 'h' && ((b.current = !0), L(Math.max(-118, Math.min(0, E.base + z))));
    },
    j = () => {
      let y = g.current;
      if (((g.current = null), !y || y.axis !== 'h')) {
        L(null);
        return;
      }
      let I = h.current != null ? h.current : e ? -92 : 0;
      (L(null), t(I < -92 * 0.5));
    };
  return (
    useEffect(() => {
      let y = (E) => {
          g.current && g.current.mouse && D(E.clientX, E.clientY);
        },
        I = () => {
          g.current && g.current.mouse && j();
        };
      return (
        window.addEventListener('mousemove', y),
        window.addEventListener('mouseup', I),
        () => {
          (window.removeEventListener('mousemove', y), window.removeEventListener('mouseup', I));
        }
      );
    }),
    (
      <div className="relative overflow-hidden">
        <div
          className="absolute inset-y-0 right-0"
          style={{
            width: 92,
          }}
        >
          <button
            onClick={() => {
              f ? (d(!1), t(!1), a()) : d(!0);
            }}
            className="w-full h-full flex items-center justify-center text-[11.5px] font-semibold"
            style={{
              background: '#E5484D',
              color: '#FFFFFF',
            }}
          >
            {f ? 'Confirmer ?' : 'Supprimer'}
          </button>
        </div>
        <div
          onTouchStart={(y) => M(y.touches[0].clientX, y.touches[0].clientY, !1)}
          onTouchMove={(y) => D(y.touches[0].clientX, y.touches[0].clientY)}
          onTouchEnd={j}
          onTouchCancel={j}
          onMouseDown={(y) => M(y.clientX, y.clientY, !0)}
          onClickCapture={(y) => {
            if (b.current) {
              (y.preventDefault(), y.stopPropagation(), (b.current = !1));
              return;
            }
            e && (y.preventDefault(), y.stopPropagation(), t(!1));
          }}
          style={{
            transform: `translateX(${T}px)`,
            transition: l != null ? 'none' : 'transform .22s cubic-bezier(.25,.8,.35,1)',
            touchAction: 'pan-y',
            background: 'var(--bg)',
            position: 'relative',
          }}
        >
          {r}
        </div>
      </div>
    )
  );
}
