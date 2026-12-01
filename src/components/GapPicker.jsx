import { NumberInput } from './ui';
import { locale } from '../i18n/index';
import { gapFloor, gapMax, gapRaw } from '../lib/nutrition';

export function GapPicker(o, N, set, unit) {
  o = o || {};
  let sc = o.scenario || 'maintain';
  if (sc !== 'cut' && sc !== 'bulk') {
    return null;
  }
  let cut = sc === 'cut';
  let key = sc + 'Gap';
  let ck = sc + 'GapCustom';
  let mx = gapMax(o, sc, N);
  let raw = gapRaw(o, sc);
  let g = Math.min(raw, mx);
  let fl = gapFloor(o);
  let P = cut
    ? [
        [200, 'Léger'],
        [350, 'Modéré'],
        [500, 'Agressif'],
      ]
    : [
        [200, 'Lean'],
        [350, 'Modérée'],
        [500, 'Rapide'],
      ];
  let custom = !!o[ck] || !P.some(([v]) => v === g);
  let sg = cut ? '−' : '+';
  let on = {
    background: 'var(--hl-b)',
    border: '1.5px solid var(--ac)',
  };
  let off = {
    background: 'var(--surface2)',
    border: '1.5px solid transparent',
  };
  let kg = (g * 7) / 7700;
  let wk = unit === 'lb' ? kg / 0.45359 : kg;
  let pct = N > 0 ? (g / N) * 100 : 0;
  let warn = cut
    ? pct > 25
      ? "Déficit très élevé (plus de 25 % du maintien) : risque de perdre du muscle et de manquer d'énergie."
      : null
    : pct > 20
      ? 'Surplus très élevé (plus de 20 % du maintien) : la prise sera surtout du gras.'
      : null;
  let hint =
    mx <= 0
      ? 'Ton maintien est déjà au minimum de ' +
        fl.toLocaleString(locale()) +
        ' kcal / j : pas de déficit possible.'
      : 'Maximum ' +
        sg +
        mx.toLocaleString(locale()) +
        ' kcal / j' +
        (cut && mx < 1000
          ? ' : ta cible ne descend jamais sous ' + fl.toLocaleString(locale()) + ' kcal / j.'
          : '.');
  let btn = (a, dis, l, d, fn, kk) => (
    <button
      key={kk}
      onClick={dis ? undefined : fn}
      disabled={dis}
      className="rounded-xl py-2 px-1 text-center"
      style={{
        ...(a ? on : off),
        ...(dis
          ? {
              opacity: 0.35,
            }
          : {}),
      }}
    >
      <div
        className="text-[11.5px] font-semibold"
        style={
          a
            ? {
                color: 'var(--ac)',
              }
            : {}
        }
      >
        {l}
      </div>
      <div className="data text-[11px] sub mt-0.5">{d}</div>
    </button>
  );
  let onTxt = (v) => {
    let n = Math.abs(parseFloat(String(v).replace(',', '.')));
    set({
      [key]: n > mx ? String(mx) : v,
      [ck]: true,
    });
  };
  return (
    <div className="mb-3">
      <div className="text-[10px] sub mb-1.5">{cut ? 'Déficit' : 'Surplus'}</div>
      <div className="grid grid-cols-4 gap-1.5">
        {[
          ...P.map(([v, l]) =>
            btn(
              !custom && g === v,
              v > mx,
              l,
              sg + v,
              () =>
                set({
                  [key]: v,
                  [ck]: false,
                }),
              v,
            ),
          ),
          btn(
            custom,
            false,
            'Perso',
            custom ? (g ? sg + g : '0') : 'kcal',
            () =>
              set({
                [key]: g,
                [ck]: true,
              }),
            'c',
          ),
        ]}
      </div>
      {custom && (
        <div className="flex items-center gap-2 mt-2">
          <span className="text-[13px] sub shrink-0">{sg}</span>
          <NumberInput
            value={raw > mx ? String(g) : (o[key] ?? String(g))}
            onChange={onTxt}
            placeholder="kcal"
            className="flex-1"
            enterHint="done"
          />
          <span className="text-[12px] sub shrink-0">kcal / j</span>
        </div>
      )}
      {(custom || mx < 500) && <div className="text-[11px] faint mt-1.5">{hint}</div>}
      {g > 0 && (
        <div className="text-[11px] faint mt-2">
          {'≈ ' +
            sg +
            wk.toLocaleString(locale(), {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }) +
            ' ' +
            (unit === 'lb' ? 'lb' : 'kg') +
            ' / semaine'}
        </div>
      )}
      {warn && (
        <div
          className="text-[11px] mt-1.5"
          style={{
            color: '#E5A23D',
          }}
        >
          {warn}
        </div>
      )}
    </div>
  );
}
