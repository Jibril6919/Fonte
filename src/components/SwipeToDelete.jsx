import { useEffect, useRef, useState } from 'react';

export function SwipeToDelete({ open, onOpenChange, onDelete, children }) {
  let [l, i] = useState(null);
  let [f, d] = useState(false);
  let g = useRef(null);
  let h = useRef(null);
  let b = useRef(false);
  let L = (y) => {
    h.current = y;
    i(y);
  };
  let T = l ?? (open ? -92 : 0);
  useEffect(() => {
    if (!open) {
      d(false);
    }
  }, [open]);
  useEffect(() => {
    if (!f) {
      return;
    }
    let y = setTimeout(() => d(false), 2600);
    return () => clearTimeout(y);
  }, [f]);
  let M = (y, I, E) => {
    g.current = {
      x: y,
      y: I,
      axis: null,
      base: open ? -92 : 0,
      mouse: !!E,
    };
    b.current = false;
  };
  let D = (y, I) => {
    let E = g.current;
    if (!E) {
      return;
    }
    let z = y - E.x;
    let V = I - E.y;
    if (!E.axis) {
      if (Math.abs(z) < 7 && Math.abs(V) < 7) {
        return;
      }
      E.axis = Math.abs(z) > Math.abs(V) * 1.2 ? 'h' : 'v';
    }
    if (E.axis === 'h') {
      b.current = true;
      L(Math.max(-118, Math.min(0, E.base + z)));
    }
  };
  let j = () => {
    let y = g.current;
    g.current = null;
    if (!y || y.axis !== 'h') {
      L(null);
      return;
    }
    let I = h.current ?? (open ? -92 : 0);
    L(null);
    onOpenChange(I < -46);
  };
  useEffect(() => {
    let y = (E) => {
      if (g.current && g.current.mouse) {
        D(E.clientX, E.clientY);
      }
    };
    let I = () => {
      if (g.current && g.current.mouse) {
        j();
      }
    };
    window.addEventListener('mousemove', y);
    window.addEventListener('mouseup', I);
    return () => {
      window.removeEventListener('mousemove', y);
      window.removeEventListener('mouseup', I);
    };
  });
  return (
    <div className="relative overflow-hidden">
      <div
        className="absolute inset-y-0 right-0"
        style={{
          width: 92,
        }}
      >
        <button
          onClick={() => {
            if (f) {
              d(false);
              onOpenChange(false);
              onDelete();
            } else {
              d(true);
            }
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
        onTouchStart={(y) => M(y.touches[0].clientX, y.touches[0].clientY, false)}
        onTouchMove={(y) => D(y.touches[0].clientX, y.touches[0].clientY)}
        onTouchEnd={j}
        onTouchCancel={j}
        onMouseDown={(y) => M(y.clientX, y.clientY, true)}
        onClickCapture={(y) => {
          if (b.current) {
            y.preventDefault();
            y.stopPropagation();
            b.current = false;
            return;
          }
          if (open) {
            y.preventDefault();
            y.stopPropagation();
            onOpenChange(false);
          }
        }}
        style={{
          transform: `translateX(${T}px)`,
          transition: l != null ? 'none' : 'transform .22s cubic-bezier(.25,.8,.35,1)',
          touchAction: 'pan-y',
          background: 'var(--bg)',
          position: 'relative',
        }}
      >
        {children}
      </div>
    </div>
  );
}
