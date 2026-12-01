// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import { XIcon } from 'lucide-react';
import { ACTIVITY_LEVELS, MACRO_LIMITS, MACRO_SPLITS } from '../data/constants';
import { NumberInput } from '../components/ui';
import { locale } from '../i18n/index';
import { gapAmount, scenarioSettings } from '../lib/nutrition';
import { GapPicker } from '../components/GapPicker';

export function CaloriesSheet({
  weightUnit,
  applyCalorieTarget,
  setSettings,
  settings,
  calorieTarget,
  setCaloriesSheetOpen,
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center"
      style={{
        background: 'var(--overlay)',
      }}
      onClick={() => setCaloriesSheetOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-t-3xl p-5 pb-8"
        style={{
          background: 'var(--surface)',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
        onClick={(o) => o.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="text-[17px] font-semibold tracking-tight">Besoins caloriques</div>
          <button
            onClick={() => setCaloriesSheetOpen(false)}
            className="p-1.5 sub"
            aria-label="Fermer"
          >
            <XIcon size={18} />
          </button>
        </div>
        {(() => {
          let o = settings.tdee || {};
          let u = (F, re) =>
            setSettings((we) => ({
              ...we,
              tdee: {
                ...(we.tdee || {}),
                [F]: re,
              },
            }));
          let c = o.gender || 'm';
          let p = o.activity ?? 1;
          let m = ACTIVITY_LEVELS;
          let x = !!calorieTarget;
          let w = calorieTarget?.bmr || 0;
          let N = calorieTarget?.tdee || 0;
          let _ = calorieTarget?.bmi || 0;
          let v = o.scenario || 'maintain';
          let k = MACRO_SPLITS.find((F) => F.id === (o.diet || 'moderate')) || MACRO_SPLITS[0];
          let P = calorieTarget?.target || 0;
          let A = calorieTarget?.prot ?? 0;
          let R = calorieTarget?.fat ?? 0;
          let q = calorieTarget?.carb ?? 0;
          return (
            <>
              <div className="grid grid-cols-2 gap-2 mb-3">
                {[
                  ['m', 'Homme'],
                  ['f', 'Femme'],
                ].map(([F, re]) => (
                  <button
                    key={F}
                    onClick={() => u('gender', F)}
                    className="rounded-xl py-3 text-center"
                    style={
                      c === F
                        ? {
                            background: 'var(--hl-b)',
                            border: '1.5px solid var(--ac)',
                          }
                        : {
                            background: 'var(--surface2)',
                            border: '1.5px solid transparent',
                          }
                    }
                  >
                    <span
                      className="text-[13.5px] font-semibold"
                      style={
                        c === F
                          ? {
                              color: 'var(--ac)',
                            }
                          : {}
                      }
                    >
                      {re}
                    </span>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div>
                  <div className="text-[10px] sub mb-1">Âge</div>
                  <NumberInput
                    value={o.age ?? ''}
                    onChange={(F) => u('age', F)}
                    placeholder="ans"
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="text-[10px] sub mb-1">Taille (cm)</div>
                  <NumberInput
                    value={o.height ?? ''}
                    onChange={(F) => u('height', F)}
                    placeholder="cm"
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="text-[10px] sub mb-1">Poids ({weightUnit})</div>
                  <NumberInput
                    value={o.weight ?? ''}
                    onChange={(F) => u('weight', F)}
                    placeholder={weightUnit}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="text-[10px] sub mb-1">Masse grasse % (optionnel)</div>
                  <NumberInput
                    value={o.bf ?? ''}
                    onChange={(F) => u('bf', F)}
                    placeholder="—"
                    className="w-full"
                  />
                </div>
              </div>
              <div className="text-[10px] sub mb-1.5">Activité quotidienne</div>
              <div className="space-y-1.5 mb-4">
                {m.map((F, re) => (
                  <button
                    key={re}
                    onClick={() => u('activity', re)}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left"
                    style={
                      p === re
                        ? {
                            background: 'var(--hl-b)',
                            border: '1px solid var(--ac)',
                          }
                        : {
                            background: 'var(--surface2)',
                            border: '1px solid transparent',
                          }
                    }
                  >
                    <span
                      className="text-[13.5px] font-medium"
                      style={
                        p === re
                          ? {
                              color: 'var(--ac)',
                            }
                          : {}
                      }
                    >
                      {F.l}
                    </span>
                  </button>
                ))}
              </div>
              {x ? (
                <>
                  <div className="card p-4 text-center mb-2.5">
                    <div className="lbl mb-1">
                      {calorieTarget && calorieTarget.adapt
                        ? 'Maintien (adaptatif)'
                        : 'Maintien (TDEE)'}
                    </div>
                    <div className="data text-[38px] leading-none">
                      {N.toLocaleString(locale())}{' '}
                      <span className="text-[14px] sub font-normal">kcal / j</span>
                    </div>
                    <div className="text-[11px] faint mt-2">
                      {'Métabolisme de base '}
                      {Math.round(w).toLocaleString(locale())}
                      {' kcal · IMC '}
                      {Math.round(_ * 10) / 10}
                      {calorieTarget && calorieTarget.adapt
                        ? ' · formule ' + calorieTarget.tdeeF.toLocaleString(locale()) + ' kcal'
                        : ''}
                    </div>
                  </div>
                  <div className="lbl mb-1.5">Ton objectif</div>
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {[
                      {
                        id: 'cut',
                        l: 'Sèche',
                        d: '−' + gapAmount(o, 'cut', N) + ' kcal',
                        v: N - gapAmount(o, 'cut', N),
                      },
                      {
                        id: 'maintain',
                        l: 'Maintien',
                        d: 'TDEE',
                        v: N,
                      },
                      {
                        id: 'bulk',
                        l: 'Prise',
                        d: '+' + gapAmount(o, 'bulk', N) + ' kcal',
                        v: N + gapAmount(o, 'bulk', N),
                      },
                    ].map((F) => (
                      <button
                        key={F.id}
                        onClick={() =>
                          setSettings((we) => ({
                            ...we,
                            tdee: {
                              ...(we.tdee || {}),
                              ...scenarioSettings(we.tdee, F.id),
                            },
                          }))
                        }
                        className="rounded-xl py-3 px-1 text-center"
                        style={
                          v === F.id
                            ? {
                                background: 'var(--hl-b)',
                                border: '1.5px solid var(--ac)',
                              }
                            : {
                                background: 'var(--surface2)',
                                border: '1.5px solid transparent',
                              }
                        }
                      >
                        <div
                          className="text-[13px] font-semibold"
                          style={
                            v === F.id
                              ? {
                                  color: 'var(--ac)',
                                }
                              : {}
                          }
                        >
                          {F.l}
                        </div>
                        <div className="data text-[16px] mt-1">{F.v.toLocaleString(locale())}</div>
                        <div className="text-[9.5px] sub mt-0.5">{F.d}</div>
                      </button>
                    ))}
                  </div>
                  {GapPicker(
                    o,
                    N,
                    (x) =>
                      setSettings((we) => ({
                        ...we,
                        tdee: {
                          ...(we.tdee || {}),
                          ...x,
                        },
                      })),
                    weightUnit,
                  )}
                  <div className="lbl mb-1.5">Répartition des macros</div>
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    {MACRO_SPLITS.slice(0, 3).map((F) => (
                      <button
                        key={F.id}
                        onClick={() => u('diet', F.id)}
                        className="rounded-xl py-3 px-1 text-center"
                        style={
                          k.id === F.id
                            ? {
                                background: 'var(--hl-b)',
                                border: '1.5px solid var(--ac)',
                              }
                            : {
                                background: 'var(--surface2)',
                                border: '1.5px solid transparent',
                              }
                        }
                      >
                        <div
                          className="text-[12.5px] font-semibold"
                          style={
                            k.id === F.id
                              ? {
                                  color: 'var(--ac)',
                                }
                              : {}
                          }
                        >
                          {F.l}
                        </div>
                        <div className="text-[9px] sub mt-1">
                          {'P '}
                          {F.p}
                          {' · G '}
                          {F.c}
                          {' · L '}
                          {F.f}
                          {' %'}
                        </div>
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    {MACRO_SPLITS.slice(3).map((F) => (
                      <button
                        key={F.id}
                        onClick={() => u('diet', F.id)}
                        className="rounded-xl py-3 px-1 text-center"
                        style={
                          k.id === F.id
                            ? {
                                background: 'var(--hl-b)',
                                border: '1.5px solid var(--ac)',
                              }
                            : {
                                background: 'var(--surface2)',
                                border: '1.5px solid transparent',
                              }
                        }
                      >
                        <div
                          className="text-[12.5px] font-semibold"
                          style={
                            k.id === F.id
                              ? {
                                  color: 'var(--ac)',
                                }
                              : {}
                          }
                        >
                          {F.l}
                        </div>
                        <div className="text-[9px] sub mt-1">{F.sub}</div>
                      </button>
                    ))}
                  </div>
                  {k.id === 'prot2' && calorieTarget?.lean && (
                    <button
                      onClick={() => u('protOnLean', !o.protOnLean)}
                      className="flex items-center gap-2 mb-3 text-[12px] sub"
                    >
                      <span
                        className={`chk ${o.protOnLean ? 'on' : ''}`}
                        style={{
                          width: 16,
                          height: 16,
                        }}
                      />
                      Calculer sur la masse maigre ({Math.round(calorieTarget.lean)}
                      {' kg) au lieu du poids total'}
                    </button>
                  )}
                  {k.id === 'prot2' && (calorieTarget?.issues || []).length > 0 && (
                    <div
                      className="rounded-xl p-3 mb-3"
                      style={{
                        background: 'var(--surface2)',
                      }}
                    >
                      {calorieTarget.issues.map((F, re) => (
                        <div
                          key={re}
                          className="flex items-start gap-1.5 text-[11px] mb-1"
                          style={{
                            color: F.type === 'over' ? '#E5484D' : '#E5A23D',
                          }}
                        >
                          <span className="shrink-0 mt-px">
                            {F.type === 'over' ? '!' : F.type === 'low' ? '↓' : '↑'}
                          </span>
                          <span>{F.txt}</span>
                        </div>
                      ))}
                      <button
                        onClick={applyCalorieTarget}
                        className="w-full mt-2 rounded-lg py-2 text-[11.5px] font-semibold"
                        style={{
                          background: 'var(--hl-b)',
                          color: 'var(--ac)',
                        }}
                      >
                        Corriger automatiquement
                      </button>
                      <p className="text-[9.5px] faint mt-1.5 leading-relaxed">
                        Bascule en diète perso avec des valeurs ajustées. Rien n'est modifié sans ce
                        bouton.
                      </p>
                    </div>
                  )}
                  {k.id === 'custom' &&
                    (() => {
                      let F = o.custom || {
                        prot: {
                          mode: 'gkg',
                          v: 2,
                        },
                        fat: {
                          mode: 'pct',
                          v: 22,
                        },
                        carb: {
                          mode: 'rest',
                        },
                      };
                      let re = (fe, Z) => {
                        let $ = {
                          ...F,
                          [fe]: {
                            ...(F[fe] || {}),
                            ...Z,
                          },
                        };
                        if (Z.mode === 'rest') {
                          ['prot', 'carb', 'fat'].forEach((ee) => {
                            if (ee !== fe && ($[ee] || {}).mode === 'rest') {
                              $[ee] = {
                                mode: 'pct',
                                v: calorieTarget?.pct?.[ee] || 20,
                              };
                            }
                          });
                        }
                        u('custom', $);
                      };
                      return (
                        <div
                          className="rounded-xl p-3 mb-3"
                          style={{
                            background: 'var(--surface2)',
                          }}
                        >
                          <div className="text-[11px] sub mb-2.5 leading-relaxed">
                            Choisis le mode de chaque macro. « Reste » complète automatiquement pour
                            tomber pile sur tes calories.
                          </div>
                          <div className="space-y-2">
                            {[
                              {
                                k: 'prot',
                                l: 'Protéines',
                              },
                              {
                                k: 'carb',
                                l: 'Glucides',
                              },
                              {
                                k: 'fat',
                                l: 'Lipides',
                              },
                            ].map(({ k: fe, l: Z }) => {
                              let $ = F[fe] || {};
                              return (
                                <div key={fe} className="flex items-center gap-2">
                                  <span className="text-[12.5px] w-[74px] shrink-0">{Z}</span>
                                  {$.mode !== 'rest' && (
                                    <NumberInput
                                      value={$.v ?? ''}
                                      onChange={(ee) =>
                                        re(fe, {
                                          v: ee,
                                        })
                                      }
                                      placeholder={$.mode === 'gkg' ? 'g/kg' : '%'}
                                      className="w-16 shrink-0"
                                    />
                                  )}
                                  <div
                                    className="seg flex-1"
                                    style={{
                                      fontSize: 11,
                                    }}
                                  >
                                    <button
                                      onClick={() =>
                                        re(fe, {
                                          mode: 'pct',
                                        })
                                      }
                                      className={$.mode === 'pct' ? 'on' : ''}
                                    >
                                      %
                                    </button>
                                    <button
                                      onClick={() =>
                                        re(fe, {
                                          mode: 'gkg',
                                        })
                                      }
                                      className={$.mode === 'gkg' ? 'on' : ''}
                                    >
                                      g/kg
                                    </button>
                                    <button
                                      onClick={() =>
                                        re(fe, {
                                          mode: 'rest',
                                        })
                                      }
                                      className={$.mode === 'rest' ? 'on' : ''}
                                    >
                                      Reste
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          {(() => {
                            let fe = calorieTarget?.issues || [];
                            if (fe.length) {
                              return (
                                <div
                                  className="mt-2.5 pt-2.5"
                                  style={{
                                    borderTop: '1px solid var(--hairline)',
                                  }}
                                >
                                  {fe.map((Z, $) => (
                                    <div
                                      key={$}
                                      className="flex items-start gap-1.5 text-[11px] mb-1"
                                      style={{
                                        color: Z.type === 'over' ? '#E5484D' : '#E5A23D',
                                      }}
                                    >
                                      <span className="shrink-0 mt-px">
                                        {Z.type === 'over' ? '!' : Z.type === 'low' ? '↓' : '↑'}
                                      </span>
                                      <span>{Z.txt}</span>
                                    </div>
                                  ))}
                                  <button
                                    onClick={applyCalorieTarget}
                                    className="w-full mt-2 rounded-lg py-2 text-[11.5px] font-semibold"
                                    style={{
                                      background: 'var(--hl-b)',
                                      color: 'var(--ac)',
                                    }}
                                  >
                                    Corriger automatiquement
                                  </button>
                                  <p className="text-[9.5px] faint mt-1.5 leading-relaxed">
                                    {'Ramène les protéines dans '}
                                    {MACRO_LIMITS.protMin}–{MACRO_LIMITS.protMax}
                                    {' g/kg, les lipides dans '}
                                    {MACRO_LIMITS.fatMinPct}–{MACRO_LIMITS.fatMaxPct}
                                    {
                                      ' %, et met les glucides en reste. Tes réglages ne sont jamais modifiés sans ce bouton.'
                                    }
                                  </p>
                                </div>
                              );
                            } else {
                              return null;
                            }
                          })()}
                        </div>
                      );
                    })()}
                  <div className="card p-4">
                    <div className="flex items-baseline justify-between mb-3">
                      <span className="text-[13px] sub">Tes macros</span>
                      <span className="data text-[22px]">
                        {P.toLocaleString(locale())}{' '}
                        <span className="text-[12px] sub font-normal">kcal / j</span>
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      {[
                        ['#9B8CFF', A, 'Protéines'],
                        ['#E0B455', q, 'Glucides'],
                        ['#5FC48E', R, 'Lipides'],
                      ].map(([F, re, we]) => (
                        <div
                          key={we}
                          className="rounded-xl py-2.5"
                          style={{
                            background: 'var(--surface2)',
                            boxShadow: 'inset 0 1px 0 var(--plaqueHi)',
                          }}
                        >
                          <div
                            className="data text-[18px]"
                            style={{
                              color: F,
                            }}
                          >
                            {re}
                            {' g'}
                          </div>
                          <div className="text-[10px] sub">{we}</div>
                        </div>
                      ))}
                    </div>
                    {calorieTarget?.over > 0 && (
                      <div
                        className="rounded-lg px-2.5 py-2 mt-3 text-[11px]"
                        style={{
                          background: 'color-mix(in srgb, #E5484D 14%, transparent)',
                          color: '#E5484D',
                        }}
                      >
                        {'Tes réglages dépassent tes calories de '}
                        {Math.round(calorieTarget.over)}
                        {' kcal — les glucides ont été ramenés à '}
                        {calorieTarget.carb}
                        {' g.'}
                      </div>
                    )}
                    <p className="text-[10px] faint mt-3 leading-relaxed">
                      {k.special
                        ? `Soit ${calorieTarget?.pct?.prot ?? 0} % prot\xE9ines \xB7 ${calorieTarget?.pct?.carb ?? 0} % glucides \xB7 ${calorieTarget?.pct?.fat ?? 0} % lipides (${calorieTarget?.kcalUsed ?? 0} kcal).`
                        : `R\xE9partition ${k.p} % prot\xE9ines \xB7 ${k.c} % glucides \xB7 ${k.f} % lipides.`}{' '}
                      Formule Mifflin-St Jeor
                      {o.bf ? ' (Katch-McArdle avec ta masse grasse)' : ''}.
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-[12px] faint text-center py-3">
                  Renseigne l'âge, la taille et le poids pour voir tes besoins.
                </p>
              )}
            </>
          );
        })()}
      </div>
    </div>
  );
}
