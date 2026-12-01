import { useEffect, useState } from 'react';
import { focusNextInput } from '../lib/utils';

export function ConfirmButton({
  onConfirm,
  className = '',
  children,
  label = 'Confirmer ?',
  style,
}) {
  let [l, i] = useState(false);
  useEffect(() => {
    if (!l) {
      return;
    }
    let f = setTimeout(() => i(false), 2600);
    return () => clearTimeout(f);
  }, [l]);
  return (
    <button
      onClick={() => (l ? (i(false), onConfirm()) : i(true))}
      className={`${className} ${l ? 'acc font-medium' : ''}`}
      style={style}
    >
      {l ? label : children}
    </button>
  );
}

export function Toggle({ value, onChange }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="tgl"
      style={{
        background: value ? 'var(--ac)' : 'var(--surface2)',
      }}
      aria-pressed={value}
    >
      <span
        className="tgl-dot"
        style={{
          transform: value ? 'translateX(18px)' : 'translateX(0)',
        }}
      />
    </button>
  );
}

export function Segmented({ options, value, onChange }) {
  return (
    <div className="seg">
      {options.map((r) => (
        <button
          key={String(r.v)}
          onClick={() => onChange(r.v)}
          className="seg-opt"
          style={
            value === r.v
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
  value,
  onChange,
  placeholder,
  step = 'any',
  className = 'flex-1',
  enterHint = 'next',
}) {
  return (
    <input
      type="number"
      inputMode="decimal"
      step={step}
      enterKeyHint={enterHint}
      value={value}
      placeholder={placeholder || ''}
      onChange={(i) => onChange(i.target.value)}
      onKeyDown={(i) => {
        if (i.key === 'Enter') {
          i.preventDefault();
          focusNextInput(i.currentTarget);
        }
      }}
      className={`ninput data min-w-0 ${className}`}
    />
  );
}

export function Avatar({ src, name, size = 44 }) {
  if (src) {
    return (
      <img
        src={src}
        alt=""
        className="rounded-full object-cover shrink-0"
        style={{
          width: size,
          height: size,
        }}
      />
    );
  } else {
    return (
      <div
        className="rounded-full shrink-0 flex items-center justify-center font-semibold"
        style={{
          width: size,
          height: size,
          background: 'var(--surface2)',
          color: 'var(--sub)',
          fontSize: size * 0.4,
        }}
      >
        {(name || '?').trim().charAt(0).toUpperCase()}
      </div>
    );
  }
}

export function RpeInput({ value, placeholder, onChange }) {
  let r = (l) => {
    let i = l.replace(',', '.').replace(/[^0-9.]/g, '');
    let f = i.split('.');
    if (f.length > 2) {
      i = f[0] + '.' + f.slice(1).join('');
    }
    let d = parseFloat(i);
    if (!isNaN(d) && d > 10) {
      i = '10';
    }
    return i;
  };
  let n = () => {
    if (value === '' || value == null) {
      return;
    }
    let l = parseFloat(String(value).replace(',', '.'));
    if (isNaN(l)) {
      onChange('');
      return;
    }
    l = Math.max(0, Math.min(10, l));
    l = Math.round(l * 100) / 100;
    onChange(String(l));
  };
  return (
    <input
      type="text"
      inputMode="decimal"
      enterKeyHint="next"
      value={value}
      placeholder={placeholder || 'RPE'}
      onChange={(l) => onChange(r(l.target.value))}
      onBlur={n}
      onKeyDown={(l) => {
        if (l.key === 'Enter') {
          l.preventDefault();
          n();
          focusNextInput(l.currentTarget);
        }
      }}
      className="ninput data min-w-0 flex-1"
    />
  );
}
