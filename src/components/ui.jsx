import { useEffect, useState } from 'react';
import { focusNextInput } from '../lib/utils';

export function ConfirmButton({
  onConfirm: e,
  className: t = '',
  children: a,
  label: r = 'Confirmer ?',
  style: n,
}) {
  let [l, i] = useState(!1);
  return (
    useEffect(() => {
      if (!l) return;
      let f = setTimeout(() => i(!1), 2600);
      return () => clearTimeout(f);
    }, [l]),
    (
      <button
        onClick={() => (l ? (i(!1), e()) : i(!0))}
        className={`${t} ${l ? 'acc font-medium' : ''}`}
        style={n}
      >
        {l ? r : a}
      </button>
    )
  );
}

export function Toggle({ value: e, onChange: t }) {
  return (
    <button
      onClick={() => t(!e)}
      className="tgl"
      style={{
        background: e ? 'var(--ac)' : 'var(--surface2)',
      }}
      aria-pressed={e}
    >
      <span
        className="tgl-dot"
        style={{
          transform: e ? 'translateX(18px)' : 'translateX(0)',
        }}
      />
    </button>
  );
}

export function Segmented({ options: e, value: t, onChange: a }) {
  return (
    <div className="seg">
      {e.map((r) => (
        <button
          key={String(r.v)}
          onClick={() => a(r.v)}
          className="seg-opt"
          style={
            t === r.v
              ? {
                  background: 'var(--raise)',
                  color: 'var(--text)',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
                }
              : {
                  color: 'var(--sub)',
                }
          }
        >
          {r.l}
        </button>
      ))}
    </div>
  );
}

export function NumberInput({
  value: e,
  onChange: t,
  placeholder: a,
  step: r = 'any',
  className: n = 'flex-1',
  enterHint: l = 'next',
}) {
  return (
    <input
      type="number"
      inputMode="decimal"
      step={r}
      enterKeyHint={l}
      value={e}
      placeholder={a || ''}
      onChange={(i) => t(i.target.value)}
      onKeyDown={(i) => {
        i.key === 'Enter' && (i.preventDefault(), focusNextInput(i.currentTarget));
      }}
      className={`ninput data min-w-0 ${n}`}
    />
  );
}

export function Avatar({ src: e, name: t, size: a = 44 }) {
  return e ? (
    <img
      src={e}
      alt=""
      className="rounded-full object-cover shrink-0"
      style={{
        width: a,
        height: a,
      }}
    />
  ) : (
    <div
      className="rounded-full shrink-0 flex items-center justify-center font-semibold"
      style={{
        width: a,
        height: a,
        background: 'var(--surface2)',
        color: 'var(--sub)',
        fontSize: a * 0.4,
      }}
    >
      {(t || '?').trim().charAt(0).toUpperCase()}
    </div>
  );
}

export function RpeInput({ value: e, placeholder: t, onChange: a }) {
  let r = (l) => {
      let i = l.replace(',', '.').replace(/[^0-9.]/g, ''),
        f = i.split('.');
      f.length > 2 && (i = f[0] + '.' + f.slice(1).join(''));
      let d = parseFloat(i);
      return (!isNaN(d) && d > 10 && (i = '10'), i);
    },
    n = () => {
      if (e === '' || e == null) return;
      let l = parseFloat(String(e).replace(',', '.'));
      if (isNaN(l)) {
        a('');
        return;
      }
      ((l = Math.max(0, Math.min(10, l))), (l = Math.round(l * 100) / 100), a(String(l)));
    };
  return (
    <input
      type="text"
      inputMode="decimal"
      enterKeyHint="next"
      value={e}
      placeholder={t || 'RPE'}
      onChange={(l) => a(r(l.target.value))}
      onBlur={n}
      onKeyDown={(l) => {
        l.key === 'Enter' && (l.preventDefault(), n(), focusNextInput(l.currentTarget));
      }}
      className="ninput data min-w-0 flex-1"
    />
  );
}
