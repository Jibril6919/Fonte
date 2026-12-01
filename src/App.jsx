import { useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  ArrowUpDownIcon,
  CalendarDaysIcon,
  CameraIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipboardListIcon,
  CloudIcon,
  DownloadIcon,
  DumbbellIcon,
  EllipsisIcon,
  FlameIcon,
  HeartPulseIcon,
  HistoryIcon,
  ImagePlusIcon,
  Link2Icon,
  MenuIcon,
  MinusIcon,
  PencilIcon,
  PinIcon,
  PlayIcon,
  PlusIcon,
  RepeatIcon,
  RulerIcon,
  SearchIcon,
  Settings2Icon,
  Share2Icon,
  StickyNoteIcon,
  TargetIcon,
  TimerIcon,
  Trash2Icon,
  TrophyIcon,
  VideoIcon,
  XIcon,
} from 'lucide-react';
import { AddExerciseSheet } from './components/AddExerciseSheet';
import { AthleteLibrary } from './components/AthleteLibrary';
import { CreateExerciseForm } from './components/CreateExerciseForm';
import { EquipmentPicker } from './components/EquipmentPicker';
import { ExerciseCard } from './components/ExerciseCard';
import { FonteLogo } from './components/FonteLogo';
import { GapPicker } from './components/GapPicker';
import { HistoryExerciseRow } from './components/HistoryExerciseRow';
import { MonthCalendar } from './components/MonthCalendar';
import { MuscleBreakdown } from './components/MuscleBreakdown';
import { MusclePicker } from './components/MusclePicker';
import { ReorderList } from './components/ReorderList';
import { RotationEditor } from './components/RotationEditor';
import { ScreenHeader } from './components/ScreenHeader';
import { SwipeToDelete } from './components/SwipeToDelete';
import { ProgressChart, Sparkline } from './components/charts';
import {
  IconCarbs,
  IconClock,
  IconCoaching,
  IconFat,
  IconFood,
  IconFriends,
  IconNote,
  IconPlanning,
  IconProfile,
  IconProgram,
  IconProtein,
  IconScale,
  IconSettings,
  IconWorkout,
} from './components/icons';
import { Avatar, ConfirmButton, NumberInput, Segmented, Toggle } from './components/ui';
import { APP_URL, SUPABASE_ANON_KEY, SUPABASE_URL } from './config';
import {
  CARDIO_TYPES,
  DEFAULT_EQUIPMENT,
  DEFAULT_MUSCLES,
  buildStarterExercises,
  cardioTypeLabel,
  cleanName,
  equipDisplay,
  equipLabel,
  equipLabelFromId,
  isStarterExercise,
  lowerTrim,
  muscleLabelFromId,
  muscleRegistry,
  norm,
  remapExercise,
  setEquipRegistry,
  setMuscleRegistry,
  uid,
  uniqueSessionName,
} from './data/catalog';
import {
  ACTIVITY_LEVELS,
  BODY_MEASURES,
  KCAL_PER_GRAM,
  MACRO_INFO,
  MACRO_LIMITS,
  MACRO_SPLITS,
  MONTH_REVIEW_FIELDS,
  WEEKDAYS,
  WEEK_REVIEW_FIELDS,
  reviewCadenceLabel,
} from './data/constants';
import {
  COUNTRIES,
  countryFlag,
  countryName,
  guessCountry,
  languageName,
  phoneLanguage,
  sortedCountries,
} from './data/countries';
import { currentLang, i18n, locale } from './i18n/index';
import {
  parseISODate,
  startOfDay,
  startOfMonth,
  startOfWeek,
  toISODate,
  todayWeekday,
} from './lib/dates';
import {
  capitalize,
  dayLabel,
  formatDayMonth,
  formatDuration,
  formatLongDate,
  formatMinSec,
  formatMonthYear,
  formatSeconds,
  formatShortDate,
  formatShortDateRaw,
  formatTime,
  todayLabel,
  weekLabel,
} from './lib/format';
import { cropSquareImage, resizeImage } from './lib/images';
import { gapAmount, gapOf, scenarioSettings } from './lib/nutrition';
import { loadStored, usePersist } from './lib/persist';
import {
  hashString,
  liveSync,
  setLiveSync,
  setSyncAgain,
  setSyncBusy,
  syncAgain,
  syncBusy,
} from './lib/sync';
import {
  decodeShareCode,
  encodeShareCode,
  formatSet,
  isSamePasswordError,
  normalizeBodyData,
  sessionVolume,
} from './lib/utils';
import { ACCENTS, DEFAULT_SETTINGS, THEMES, accentColor, accentTextColor } from './theme';

export function App() {
  let [e, t] = useState(!1),
    [a, r] = useState('workout'),
    [n, l] = useState([]),
    [i, f] = useState([]),
    [zzBl, zzSetBl] = useState([]),
    [zzMod, zzSetMod] = useState(null),
    [zzRep, zzSetRep] = useState(null),
    zzBlR = useRef(new Set()),
    [d, g] = useState(null),
    [h, b] = useState(DEFAULT_SETTINGS),
    zzLS =
      (i18n.set(
        h && h.langPick && h.langPick !== 'auto' ? h.langPick : h && h.lang,
        h && h.country,
      ),
      0),
    [L, T] = useState({
      entries: [],
    }),
    [M, D] = useState({}),
    [zzAlim, zzSetAlim] = useState(!1),
    [zzTour, zzSetTour] = useState(null),
    [zzKcal, zzSetKcal] = useState({}),
    [zzKSel, zzSetKSel] = useState(null),
    [zzKHist, zzSetKHist] = useState(!1),
    [zzKOff, zzSetKOff] = useState(0),
    [j, S] = useState([]),
    [y, I] = useState([]),
    [E, z] = useState(null),
    [V, W] = useState('week'),
    [J, ne] = useState('week'),
    [ae, ue] = useState({}),
    [O, le] = useState([]),
    [he, $e] = useState([]),
    [zzEq, zzSetEq] = useState([]),
    [zzCL, zzSetCL] = useState({}),
    [zzEqAdd, zzSetEqAdd] = useState(!1),
    [zzEqTxt, zzSetEqTxt] = useState(''),
    [it, Y] = useState(!1),
    [je, tt] = useState(''),
    [Ls, at] = useState({}),
    [ow, lw] = useState(null),
    [Fa, iw] = useState(Date.now()),
    [Qh, va] = useState(!1),
    [cr, fu] = useState(null),
    [Ln, Qo] = useState(null),
    [Xc, Yo] = useState(null),
    [Jc, Qc] = useState(null),
    [uw, dw] = useState(''),
    [Yh, Zo] = useState(!1),
    [na, fr] = useState(null),
    [Gt, Zh] = useState(null),
    [Yc, pu] = useState(''),
    [cw, el] = useState(null),
    [Cn, Sn] = useState(null),
    [Nn, tl] = useState(null),
    [Zc, mu] = useState(null),
    [zzRtEd, zzSetRtEd] = useState(null),
    [ef, eg] = useState('week'),
    [In, al] = useState(null),
    [tg, pr] = useState(!1),
    [mr, hu] = useState(null),
    [sl, hr] = useState(!1),
    [tf, af] = useState(!0),
    [ag, sf] = useState(''),
    [sg, rf] = useState(!1),
    [rg, gu] = useState('1'),
    [ng, xu] = useState('30'),
    [og, _n] = useState(''),
    [lg, Pn] = useState(''),
    [ig, vu] = useState(null),
    [ug, gr] = useState(null),
    [fw, rl] = useState(null),
    [dg, nf] = useState(''),
    [ze, ya] = useState(null),
    [Tn, Cs] = useState(null),
    [pw, cg] = useState(null),
    [bI, wI] = useState('sessions'),
    [of, An] = useState(null),
    [fg, yu] = useState({}),
    [bu, pg] = useState(!1),
    [mw, hw] = useState(() => {
      let o = new Date();
      return new Date(o.getFullYear(), o.getMonth(), 1);
    }),
    [Oa, wu] = useState(null),
    [En, nl] = useState(null),
    [lf, gw] = useState(!1),
    [xw, uf] = useState(!1),
    [vw, ku] = useState(!1),
    [ol, He] = useState(null),
    te = useMemo(() => {
      let o = h.tdee || {},
        u = parseFloat(String(o.weight ?? '').replace(',', '.')),
        c = h.unit === 'lb' ? u * 0.45359 : u,
        p = parseFloat(o.age),
        m = parseFloat(o.height),
        x = parseFloat(String(o.bf ?? '').replace(',', '.'));
      if (!(c > 0 && p > 0 && m > 0)) return null;
      let w;
      x > 0 && x < 70
        ? (w = 370 + 21.6 * c * (1 - x / 100))
        : (w =
            (o.gender || 'm') === 'f'
              ? 10 * c + 6.25 * m - 5 * p - 161
              : 10 * c + 6.25 * m - 5 * p + 5);
      let zN0 = Math.round(w * (ACTIVITY_LEVELS[o.activity ?? 1] || ACTIVITY_LEVELS[1]).m),
        zAd =
          (h.adaptMod ?? !0) && h.kcalOn !== !1 && h.alimOn !== !1 && o.adaptOn && o.adaptKcal > 0,
        N = zAd ? Math.round(o.adaptKcal) : zN0,
        _ = o.scenario || 'maintain',
        v = N + gapOf(o, N),
        k = MACRO_SPLITS.find(($) => $.id === (o.diet || 'moderate')) || MACRO_SPLITS[0],
        P = x > 0 && x < 70 ? c * (1 - x / 100) : null,
        A,
        R,
        q,
        F = 0,
        re = null;
      if (k.id === 'prot2') {
        let $ = o.protOnLean && P ? P : c;
        ((A = Math.round($ * 2)), (q = Math.round((v * 0.22) / 9)));
        let ee = v - A * 4 - q * 9;
        ((R = Math.max(0, Math.round(ee / 4))), ee < 0 && (F = -ee));
      } else if (k.id === 'custom') {
        let $ = o.custom || {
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
          },
          ee = (Ne) => {
            let Xn = $[Ne] || {},
              Wf = parseFloat(String(Xn.v ?? '').replace(',', '.'));
            return Wf > 0
              ? Xn.mode === 'gkg'
                ? Math.round((Xn.onLean && P ? P : c) * Wf)
                : Math.round((v * (Wf / 100)) / KCAL_PER_GRAM[Ne])
              : 0;
          },
          H = ['prot', 'carb', 'fat'].find((Ne) => ($[Ne] || {}).mode === 'rest'),
          se = {
            prot: 0,
            carb: 0,
            fat: 0,
          };
        ['prot', 'carb', 'fat'].forEach((Ne) => {
          Ne !== H && (se[Ne] = ee(Ne));
        });
        let Ce = ['prot', 'carb', 'fat'].reduce((Ne, Xn) => Ne + se[Xn] * KCAL_PER_GRAM[Xn], 0);
        if (H) {
          let Ne = v - Ce;
          ((se[H] = Math.max(0, Math.round(Ne / KCAL_PER_GRAM[H]))), Ne < 0 && (F = -Ne));
        } else {
          let Ne = Ce - v;
          Math.abs(Ne) > 20 && (F = Ne);
        }
        ((A = se.prot), (R = se.carb), (q = se.fat), (re = H));
      } else
        ((A = Math.round((v * (k.p / 100)) / 4)),
          (R = Math.round((v * (k.c / 100)) / 4)),
          (q = Math.round((v * (k.f / 100)) / 9)));
      let we = A * 4 + R * 4 + q * 9,
        fe = ($, ee) => (v > 0 ? Math.round((($ * KCAL_PER_GRAM[ee]) / v) * 100) : 0),
        Z = [];
      if (k.id === 'custom' || k.id === 'prot2') {
        let $ = c > 0 ? A / c : 0,
          ee = v > 0 ? ((q * 9) / v) * 100 : 0;
        ($ > 0 &&
          $ < MACRO_LIMITS.protMin &&
          Z.push({
            k: 'prot',
            type: 'low',
            txt: `Prot\xE9ines \xE0 ${$.toFixed(1)} g/kg \u2014 sous le plancher de ${MACRO_LIMITS.protMin} g/kg`,
          }),
          $ > MACRO_LIMITS.protMax &&
            Z.push({
              k: 'prot',
              type: 'high',
              txt: `Prot\xE9ines \xE0 ${$.toFixed(1)} g/kg \u2014 au-del\xE0 de ${MACRO_LIMITS.protMax} g/kg, sans b\xE9n\xE9fice de plus`,
            }),
          ee > 0 &&
            ee < MACRO_LIMITS.fatMinPct &&
            Z.push({
              k: 'fat',
              type: 'low',
              txt: `Lipides \xE0 ${Math.round(ee)} % \u2014 sous le seuil hormonal de ${MACRO_LIMITS.fatMinPct} %`,
            }),
          ee > MACRO_LIMITS.fatMaxPct &&
            Z.push({
              k: 'fat',
              type: 'high',
              txt: `Lipides \xE0 ${Math.round(ee)} % \u2014 au-del\xE0 de ${MACRO_LIMITS.fatMaxPct} %, tes glucides s'effondrent`,
            }),
          F > 0 &&
            Z.push({
              k: 'kcal',
              type: 'over',
              txt: `D\xE9passe ta cible de ${Math.round(F)} kcal`,
            }));
      }
      return {
        bmr: w,
        tdee: N,
        tdeeF: zN0,
        adapt: !!zAd,
        target: v,
        gap: v - N,
        scenario: _,
        diet: k,
        bmi: c / (m / 100) ** 2,
        kg: c,
        lean: P,
        prot: A,
        carb: R,
        fat: q,
        kcalUsed: we,
        over: F,
        autoAdjusted: re,
        issues: Z,
        pct: {
          prot: fe(A, 'prot'),
          carb: fe(R, 'carb'),
          fat: fe(q, 'fat'),
        },
      };
    }, [h.tdee, h.unit, h.adaptMod, h.kcalOn, h.alimOn]),
    mg = () => {
      let o = te;
      if (!o) return;
      let { kg: u, target: c } = o,
        p = MACRO_LIMITS,
        m = h.tdee?.custom || {
          prot: {
            mode: 'gkg',
          },
          fat: {
            mode: 'pct',
          },
          carb: {
            mode: 'rest',
          },
        },
        x = (A) => (m[A] || {}).mode || (A === 'carb' ? 'rest' : 'pct'),
        w = Math.min(u * p.protMax, Math.max(u * p.protMin, o.prot)),
        N = Math.min(c * (p.fatMaxPct / 100), Math.max(c * (p.fatMinPct / 100), o.fat * 9)),
        _ = c - w * 4 - N;
      (_ < 0 && ((N = c * (p.fatMinPct / 100)), (_ = c - w * 4 - N)),
        _ < 0 && ((w = u * p.protMin), (_ = c - w * 4 - N)));
      let v = Math.max(0, _ / 4),
        k = (A, R) =>
          x(A) === 'gkg'
            ? u > 0
              ? Math.round((R / u) * 10) / 10
              : 0
            : c > 0
              ? Math.round(((R * KCAL_PER_GRAM[A]) / c) * 100)
              : 0,
        P = {
          prot:
            x('prot') === 'rest'
              ? {
                  mode: 'rest',
                }
              : {
                  mode: x('prot'),
                  v: k('prot', w),
                },
          fat:
            x('fat') === 'rest'
              ? {
                  mode: 'rest',
                }
              : {
                  mode: x('fat'),
                  v: k('fat', N / 9),
                },
          carb:
            x('carb') === 'rest'
              ? {
                  mode: 'rest',
                }
              : {
                  mode: x('carb'),
                  v: k('carb', v),
                },
        };
      (['prot', 'carb', 'fat'].some((A) => P[A].mode === 'rest') ||
        (P.carb = {
          mode: 'rest',
        }),
        b((A) => ({
          ...A,
          tdee: {
            ...(A.tdee || {}),
            diet: 'custom',
            custom: P,
          },
        })));
    },
    hg = () => {
      if (!h.tdee?.weight) {
        let o = (L.entries || [])
          .filter((u) => u.weight != null && u.weight !== '')
          .sort((u, c) => c.date - u.date)[0];
        o &&
          b((u) => ({
            ...u,
            tdee: {
              ...(u.tdee || {}),
              weight: String(o.weight),
            },
          }));
      }
      uf(!0);
    },
    [yw, bw] = useState(() => {
      let o = new Date();
      return new Date(o.getFullYear(), o.getMonth(), 1);
    }),
    [xr, gg] = useState(null),
    [df, Za] = useState('programs'),
    [xg, ww] = useState(''),
    [kI, vr] = useState(null),
    [es, Rn] = useState(null),
    [vg, yg] = useState(''),
    [cf, Mn] = useState(!1),
    [kw, ll] = useState(!1),
    [bg, il] = useState(null),
    [Ss, Lu] = useState('all'),
    [Cu, wg] = useState(10),
    [yr, Dn] = useState({}),
    ff = useRef(!1),
    br = useRef(0),
    pf = useRef(!1),
    [kg, ul] = useState(!1),
    [Lw, mf] = useState(!1),
    [Ba, dl] = useState({}),
    [Fn, Su] = useState(null),
    [Lg, Nu] = useState(!1),
    [be, Xe] = useState(null),
    [Cg, hf] = useState([]),
    [Cw, Sg] = useState([]),
    [Sw, Ng] = useState(!1),
    [On, ba] = useState(null),
    [G, wr] = useState(null),
    [Rt, ut] = useState(!1),
    [st, de] = useState(null),
    [gf, Bn] = useState(null),
    [Ig, Iu] = useState(!1),
    [xf, ja] = useState('idle'),
    cl = useRef(!1),
    fl = useRef(''),
    pl = useRef(null),
    [kr, vf] = useState(''),
    [ml, Ns] = useState(''),
    [yf, hl] = useState(!1),
    [_u, gl] = useState(''),
    [bf, Pu] = useState('signin'),
    Tu = useRef(null),
    [rt, Au] = useState(null),
    [Is, jn] = useState({
      username: '',
      avatar: '',
    }),
    [ts, _g] = useState([]),
    [Eu, Pg] = useState([]),
    [wf, Tg] = useState([]),
    [Ag, Nw] = useState(''),
    [Eg, Ru] = useState([]),
    [Lr, wa] = useState(!1),
    [as, gt] = useState(null),
    [Mu, Cr] = useState('list'),
    [Du, Rg] = useState(null),
    [za, xl] = useState(null),
    [Iw, Mg] = useState(!1),
    [_s, Fu] = useState('workouts'),
    [vl, Dg] = useState('all'),
    [kf, Fg] = useState(''),
    [_w, Og] = useState(null),
    [yl, Lf] = useState([]),
    Sr = useRef(null),
    [Je, Bg] = useState([]),
    [xe, jg] = useState(null),
    [zn, zg] = useState([]),
    [Cf, qg] = useState([]),
    [Ug, Pw] = useState(''),
    [$g, Ou] = useState([]),
    [Sf, Ve] = useState(null),
    [Nf, Ps] = useState(!1),
    [If, Hg] = useState('athletes'),
    [qn, bl] = useState(null),
    Nr = useRef(null),
    [Tw, wl] = useState(!1),
    [Aw, ka] = useState(!1),
    [Kt, _f] = useState('carnet'),
    [Pf, Tf] = useState({}),
    [Bu, Af] = useState([]),
    [kl, Ef] = useState(''),
    [Vg, Wg] = useState(!1),
    [Ew, Ll] = useState(0),
    [ss, ju] = useState({}),
    [Cl, Ts] = useState(!1),
    [Rw, Gg] = useState(null),
    [zzExoMus, zzSetExoMus] = useState(null),
    [zzNmDraft, zzSetNmDraft] = useState(null),
    [zzChat, zzSetChat] = useState(null),
    [zzCopy, zzSetCopy] = useState(null),
    [zzOlder, zzSetOlder] = useState(!1),
    [zzMore, zzSetMore] = useState(!1),
    [zzUp, zzSetUp] = useState(!1),
    [zzLb, zzSetLb] = useState(null),
    [zzMeal, zzSetMeal] = useState(null),
    [zzAllMeals, zzSetAllMeals] = useState(!1),
    zzScroll = useRef(null),
    zzStick = useRef(!0),
    zzPrevH = useRef(0),
    [zzToast, zzSetToast] = useState(null),
    zzToastT = useRef(null),
    zzChatR = useRef(null),
    zzMsgR = useRef(null),
    zzRt = useRef(null),
    [zzSel, zzSetSel] = useState(null),
    zzNotifR = useRef(null),
    zzPos = useRef({}),
    zzNavT = useRef(null),
    zzRet = useRef(null),
    Ir = useRef(null),
    _r = useRef(null),
    [Le, Pr] = useState(null),
    [We, Tr] = useState(null),
    [Kg, Mw] = useState(null),
    [Dw, Xg] = useState(!1),
    [La, Rf] = useState('workouts'),
    [Mf, Jg] = useState('all'),
    [Fw, Qg] = useState(null),
    As = useRef(null),
    Sl = useRef(!1),
    Yg = (o) => ({
      onTouchStart: () => {
        ((Sl.current = !1),
          clearTimeout(As.current),
          (As.current = setTimeout(() => {
            if (!Sl.current) {
              try {
                navigator.vibrate && navigator.vibrate(12);
              } catch {}
              o();
            }
          }, 450)));
      },
      onTouchMove: () => {
        ((Sl.current = !0), clearTimeout(As.current));
      },
      onTouchEnd: () => clearTimeout(As.current),
      onMouseDown: () => {
        ((Sl.current = !1),
          clearTimeout(As.current),
          (As.current = setTimeout(() => {
            Sl.current || o();
          }, 450)));
      },
      onMouseUp: () => clearTimeout(As.current),
      onMouseLeave: () => clearTimeout(As.current),
      onContextMenu: (u) => u.preventDefault(),
    }),
    Nl = (o) => ({
      open: pw === o,
      onOpenChange: (u) => cg(u ? o : null),
    });
  useEffect(() => {
    if (a === 'workout' && d) return;
    let zk = `${Kt}|${a}|${es?.id || ''}|${Ls?.programId || ''}|${Ls?.routineId || ''}`,
      zy = zzPos.current[zk] || 0;
    zzNavT.current && clearTimeout(zzNavT.current);
    zy > 0
      ? (requestAnimationFrame(() => window.scrollTo(0, zy)),
        (zzNavT.current = setTimeout(() => window.scrollTo(0, zy), 110)))
      : window.scrollTo(0, 0);
    return () => {
      (zzNavT.current && clearTimeout(zzNavT.current), (zzPos.current[zk] = window.scrollY));
    };
  }, [Kt, a, es?.id, Ls?.programId, Ls?.routineId]);
  useEffect(() => {
    a === 'workout' && Kt !== 'carnet' && _f('carnet');
  }, [a, Kt]);
  useEffect(() => {
    d || (zzRet.current = null);
  }, [!!d]);
  useEffect(() => {
    zzChatR.current = zzChat;
    zzMsgR.current = async (zo) => {
      if (!zo || !G || zo.sender === G.id) return;
      let zt = zzChatR.current;
      if (zt && zt.coach === zo.coach_id && zt.athlete === zo.athlete_id) {
        (await Hu(zo.coach_id, zo.athlete_id), Lx());
        return;
      }
      Lx();
      let zn =
        zo.athlete_id === G.id
          ? xe
            ? '@' + xe.username
            : 'Ton coach'
          : (() => {
              let zp = Je.find((zq) => zq.id === zo.athlete_id);
              return zp ? '@' + zp.username : 'Un athl\u00e8te';
            })();
      zzSetToast({
        name: zn,
        text: zo.text ? String(zo.text).slice(0, 70) : zo.image_url ? 'Photo' : 'Nouveau message',
        act: () => {
          (zzSetChat({
            coach: zo.coach_id,
            athlete: zo.athlete_id,
            name: String(zn).replace('@', ''),
            avatar: null,
          }),
            Hu(zo.coach_id, zo.athlete_id));
        },
      });
      zzToastT.current && clearTimeout(zzToastT.current);
      zzToastT.current = setTimeout(() => zzSetToast(null), 7e3);
    };
    zzNotifR.current = async (zk, zp) => {
      if (!G || !zp) return;
      let zr = zp.new || {},
        ze = zp.eventType,
        zw = async (zi) => {
          try {
            let zc = await oe(),
              { data: zd } = await zc
                .from('profiles')
                .select('username')
                .eq('id', zi)
                .maybeSingle();
            return zd?.username ? '@' + zd.username : null;
          } catch {
            return null;
          }
        },
        zn = null,
        zt = null,
        za = null;
      if (zk === 'friend') {
        if (ze === 'INSERT' && zr.addressee === G.id && zr.status === 'pending')
          ((zn = "Demande d'ami"),
            (zt = (await zw(zr.requester)) || "Quelqu'un veut t'ajouter"),
            (za = () => {
              (_f('carnet'), r('friends'));
            }));
        else if (ze === 'UPDATE' && zr.status === 'accepted' && zr.requester === G.id)
          ((zn = 'Demande accept\u00e9e'),
            (zt = ((await zw(zr.addressee)) || 'Ton ami') + ' a accept\u00e9'),
            (za = () => {
              (_f('carnet'), r('friends'));
            }));
        else return;
      } else if (zk === 'coaching') {
        if (ze === 'INSERT' && zr.athlete_id === G.id && zr.status === 'pending')
          ((zn = 'Proposition de coaching'),
            (zt = ((await zw(zr.coach_id)) || 'Un coach') + ' veut te suivre'),
            (za = () => {
              (_f('coaching'), r('mycoach'));
            }));
        else if (ze === 'UPDATE' && zr.status === 'accepted' && zr.coach_id === G.id)
          ((zn = 'Coaching accept\u00e9'),
            (zt = ((await zw(zr.athlete_id)) || 'Ton athl\u00e8te') + ' a accept\u00e9'),
            (za = () => {
              (_f('coaching'), r('athletes'));
            }));
        else return;
      } else if (zk === 'assign') {
        if (ze !== 'INSERT' || zr.athlete_id !== G.id) return;
        if (zr.action === 'remove') return;
        ((zn =
          zr.action === 'diet'
            ? 'Nouveau plan alimentaire'
            : zr.action === 'settings'
              ? 'R\u00e9glages mis \u00e0 jour'
              : 'Nouveau programme'),
          (zt = 'De la part de ton coach'),
          (za = () => {
            (_f('carnet'), r(zr.action === 'diet' ? 'nutrition' : 'programs'));
          }));
      } else return;
      zzSetToast({
        name: zn,
        text: zt,
        act: za,
      });
      zzToastT.current && clearTimeout(zzToastT.current);
      zzToastT.current = setTimeout(() => zzSetToast(null), 7e3);
    };
  });
  useEffect(() => {
    if (!G) return;
    let zo = null,
      zu = !0;
    (async () => {
      let zc = await oe();
      if (!zu) return;
      zo = zc
        .channel('msg-rt-' + G.id)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'coach_messages',
            filter: `athlete_id=eq.${G.id}`,
          },
          (zp) => zzMsgR.current && zzMsgR.current(zp.new),
        )
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'coach_messages',
            filter: `coach_id=eq.${G.id}`,
          },
          (zp) => zzMsgR.current && zzMsgR.current(zp.new),
        )
        .subscribe();
      zzRt.current = zo;
    })();
    return () => {
      zu = !1;
      let zc = zo || zzRt.current;
      zzRt.current = null;
      zc &&
        (async () => {
          try {
            (await oe()).removeChannel(zc);
          } catch {}
        })();
    };
  }, [G?.id]);
  useEffect(() => {
    let o = zzScroll.current;
    if (o) {
      if (zzStick.current) o.scrollTop = o.scrollHeight;
      else {
        let u = o.scrollHeight - zzPrevH.current;
        (u > 0 && (o.scrollTop = o.scrollTop + u), (zzStick.current = !1));
      }
    }
  }, [Bu, zzChat]);
  (useEffect(() => {
    (async () => {
      let o = await loadStored('gymlog-programs', []),
        u = await loadStored('gymlog-history', []);
      (l(o), f(u), g(await loadStored('gymlog-active', null)));
      let c = await loadStored('gymlog-settings', {}),
        p = {
          ...DEFAULT_SETTINGS,
          ...c,
        };
      (c.restTarget === null
        ? ((p.restOn = !1), (p.restTarget = 90))
        : typeof c.restOn > 'u' && typeof c.restTarget == 'number' && (p.restOn = !0),
        b(p));
      let m = p.restTarget || 90;
      (gu(String(Math.floor(m / 60))),
        xu(String(m % 60)),
        T(
          normalizeBodyData(
            await loadStored('gymlog-body', {
              entries: [],
            }),
          ),
        ),
        D(await loadStored('gymlog-exnotes', {})),
        zzSetKcal(
          ((zq) => (zq && typeof zq == 'object' && !Array.isArray(zq) ? zq : {}))(
            await loadStored('gymlog-kcal', {}),
          ),
        ),
        S(await loadStored('gymlog-reviews', [])),
        I(await loadStored('gymlog-month-reviews', [])),
        Tf(await loadStored('gymlog-seen', {})));
      let x = await loadStored('gymlog-exercises', []),
        w = new Set(x.map((v) => norm(v.name))),
        N = (v, zE, zI, zKd) => {
          if (!v || typeof v != 'string' || zKd === 'rotation') return;
          if (zI && x.some((y) => y.id === zI)) return;
          let zn = norm(v),
            zS = x.filter((y) => y && norm(String(y.name || '')) === zn);
          if (!zS.length) {
            (w.add(zn),
              x.push({
                id: zI || uid(),
                name: v,
                kind: 'strength',
                muscle: 'autre',
                equip: zE || 'autre',
                cardioType: null,
              }));
            return;
          }
          if (
            !zE ||
            !zS.every((y) => (y.kind || 'strength') === 'strength') ||
            zS.some((y) => (y.equip || 'autre') === zE) ||
            (!zI && zS.length < 2)
          )
            return;
          x.push({
            id: zI || uid(),
            name: zS[0].name,
            kind: 'strength',
            muscle: zS[0].muscle || 'autre',
            equip: zE,
            cardioType: null,
          });
        };
      if (!(await loadStored('gymlog-seeded', !1))) {
        buildStarterExercises().forEach((v) => {
          w.has(norm(v.name)) || (w.add(norm(v.name)), x.push(v));
        });
        try {
          await window.storage.set('gymlog-seeded', JSON.stringify(!0));
        } catch {}
      }
      (o.forEach((v) => {
        v.forAthlete ||
          v.routines.forEach((k) => k.exercises.forEach((P) => N(P.name, P.equip, P.exId, P.kind)));
      }),
        u.forEach((v) => v.exercises.forEach((k) => N(k.name, k.equip, k.exId))),
        le(x),
        $e(await loadStored('gymlog-muscles', [])),
        zzSetEq(await loadStored('gymlog-equips', [])),
        zzSetCL(await loadStored('gymlog-coachlib', {})),
        t(!0),
        Tk());
      try {
        (await loadStored('gymlog-onboarded', !1)) ||
          ((u || []).length === 0 && (o || []).length === 0
            ? fr(0)
            : window.storage.set('gymlog-onboarded', JSON.stringify(!0)).catch(() => {}));
      } catch {}
    })();
  }, []),
    usePersist('gymlog-programs', n, e),
    usePersist('gymlog-history', i, e),
    usePersist('gymlog-active', d, e),
    usePersist('gymlog-settings', h, e),
    usePersist('gymlog-body', L, e),
    usePersist('gymlog-exnotes', M, e),
    usePersist('gymlog-kcal', zzKcal, e),
    usePersist('gymlog-reviews', j, e),
    usePersist('gymlog-month-reviews', y, e),
    usePersist('gymlog-seen', Pf, e),
    usePersist('gymlog-exercises', O, e),
    usePersist('gymlog-muscles', he, e),
    usePersist('gymlog-equips', zzEq, e),
    usePersist('gymlog-coachlib', zzCL, e),
    useEffect(() => {
      e && na === 0 && !h.country && zzSetCountry(guessCountry(), !0);
    }, [e, na, h.country]),
    useEffect(() => {
      if (!e || !h.tdee) return;
      let sc = h.tdee.scenario || 'maintain';
      h.tdee.scPrev !== sc &&
        b((q) =>
          q.tdee
            ? {
                ...q,
                tdee: {
                  ...q.tdee,
                  scPrev: sc,
                  ...(q.tdee.scPrev != null && q.tdee.scPrev !== sc
                    ? {
                        scAt: Date.now(),
                      }
                    : {}),
                },
              }
            : q,
        );
    }, [e, h.tdee?.scenario]),
    useEffect(() => {
      try {
        if (!e) return;
        let o = h.tdee;
        if (!o || !o.adaptOn || !(h.adaptMod ?? !0) || os.kcal) return;
        let w0 = startOfWeek(Date.now());
        if (o.adaptAt && o.adaptAt >= w0) return;
        let a = zzAdapt();
        if (!a || !a.ok || a.weird) return;
        let c = o.adaptKcal > 0 ? o.adaptKcal : a.est,
          nv = Math.round(Math.max(c - 150, Math.min(c + 150, a.est)) / 10) * 10;
        b((q) => ({
          ...q,
          tdee: {
            ...(q.tdee || {}),
            adaptKcal: nv,
            adaptAt: w0,
          },
        }));
      } catch {}
    }, [e, h.tdee?.adaptOn, h.adaptMod, zzKcal, L]),
    useEffect(() => {
      if (!(!Ig || !cl.current || !G || Wu() === fl.current))
        return (
          pl.current && clearTimeout(pl.current),
          ja('syncing'),
          (pl.current = setTimeout(() => {
            ((pl.current = null), (fl.current = Wu()), Rx());
          }, 3e3)),
          () => {
            pl.current && clearTimeout(pl.current);
          }
        );
    }, [n, i, h, L, M, j, y, O, he, zzEq, zzCL, zzKcal, Ig, G]));
  let zzRtIds = useMemo(() => {
    let o = new Set();
    return (n.forEach((u) => (u.routines || []).forEach((c) => o.add(c.id))), o);
  }, [n]);
  let oa = useMemo(() => {
      let o = DEFAULT_MUSCLES.filter((p) => p.id !== 'autre'),
        u = he.map((p) => ({
          id: p.id,
          l: p.l,
        })),
        c = DEFAULT_MUSCLES.find((p) => p.id === 'autre');
      return [...o, ...u, c];
    }, [he]),
    zu = (o) => {
      if (!o || o === 'autre') return 'Autre';
      let u = oa.find((m) => m.id === o);
      if (u) return u.l;
      let c = he.find((m) => m.id === o || norm(m.l) === norm(String(o)));
      if (c) return c.l;
      let v = muscleRegistry.find((m) => m.id === o);
      if (v) return v.l;
      let p = DEFAULT_MUSCLES.find((m) => m.id === o);
      return p ? p.l : 'Autre';
    },
    rs = (o) => {
      let u = o.trim();
      if (!u) return null;
      let c = oa.find((m) => norm(m.l) === norm(u));
      if (c) return c.id;
      let p = 'm_' + uid();
      return (
        $e((m) => [
          ...m,
          {
            id: p,
            l: u,
          },
        ]),
        p
      );
    };
  let zzEqAll = useMemo(() => {
    let o = DEFAULT_EQUIPMENT.filter((v) => v.id !== 'autre'),
      u = zzEq.map((v) => ({
        id: v.id,
        l: v.l,
      })),
      c = DEFAULT_EQUIPMENT.find((v) => v.id === 'autre');
    return [...o, ...u, c];
  }, [zzEq]);
  let zzCLE = [],
    zzCLM = [];
  Object.keys(zzCL || {}).forEach((o) => {
    let u = (zzCL || {})[o] || {};
    ((u.eq || []).forEach((c) => zzCLE.push(c)), (u.mu || []).forEach((c) => zzCLM.push(c)));
  });
  (setEquipRegistry([...zzEq, ...zzCLE]), setMuscleRegistry([...he, ...zzCLM]));
  let zzBk = (o) =>
      (zzCL || {})[o] || {
        eq: [],
        mu: [],
        ex: [],
      },
    zzCA = (o) => (o && o.forAthlete) || null,
    zzPush = (o, u, c) =>
      zzSetCL((p) => {
        let m = p[o] || {
          eq: [],
          mu: [],
          ex: [],
        };
        return {
          ...p,
          [o]: {
            ...m,
            [u]: [...(m[u] || []), c],
          },
        };
      }),
    zzAddEq = (o) => {
      let u = String(o || '').trim();
      if (!u) return null;
      let c = zzEqAll.find((v) => norm(v.l) === norm(u));
      if (c) return c.id;
      let p = 'eq_' + uid();
      return (
        zzSetEq((v) => [
          ...v,
          {
            id: p,
            l: u,
          },
        ]),
        p
      );
    };
  let zzEqFor = (o) => {
      let u = zzCA(o);
      if (!u) return zzEqAll;
      let c = zzBk(u);
      return [
        ...zzEqAll.filter((p) => p.id !== 'autre'),
        ...c.eq,
        DEFAULT_EQUIPMENT[DEFAULT_EQUIPMENT.length - 1],
      ];
    },
    zzAddEqFor = (o, u) => {
      let c = zzCA(u);
      if (!c) return zzAddEq(o);
      let p = String(o || '').trim();
      if (!p) return null;
      let m = zzEqFor(u).find((x) => norm(x.l) === norm(p));
      if (m) return m.id;
      let v = 'eq_' + uid();
      return (
        zzPush(c, 'eq', {
          id: v,
          l: p,
        }),
        v
      );
    },
    zzMuFor = (o) => {
      let u = zzCA(o);
      if (!u) return oa;
      let c = zzBk(u);
      return [
        ...oa.filter((p) => p.id !== 'autre'),
        ...c.mu,
        DEFAULT_MUSCLES[DEFAULT_MUSCLES.length - 1],
      ];
    },
    zzAddMuFor = (o, u) => {
      let c = zzCA(u);
      if (!c) return rs(o);
      let p = String(o || '').trim();
      if (!p) return null;
      let m = zzMuFor(u).find((x) => norm(x.l) === norm(p));
      if (m) return m.id;
      let v = 'm_' + uid();
      return (
        zzPush(c, 'mu', {
          id: v,
          l: p,
        }),
        v
      );
    },
    zzExFor = (o) => {
      let u = zzCA(o);
      return u ? [...O, ...zzBk(u).ex] : O;
    },
    zzAddExFor = (o, u) => {
      let c = zzCA(u);
      c ? zzPush(c, 'ex', o) : le((p) => [...p, o]);
    },
    zzDelLib = (o, u, c) => {
      let p = u === 'eq' ? 'equip' : 'muscle';
      (zzSetCL((m) => {
        let x = m[o] || {
            eq: [],
            mu: [],
            ex: [],
          },
          w = {
            eq: [...(x.eq || [])],
            mu: [...(x.mu || [])],
            ex: [...(x.ex || [])],
          };
        return (
          (w[u] = w[u].filter((N) => N.id !== c)),
          u !== 'ex' &&
            (w.ex = w.ex.map((N) =>
              N[p] === c
                ? {
                    ...N,
                    [p]: 'autre',
                  }
                : N,
            )),
          {
            ...m,
            [o]: w,
          }
        );
      }),
        u !== 'ex' &&
          l((m) =>
            m.map((x) =>
              x.forAthlete === o
                ? {
                    ...x,
                    routines: (x.routines || []).map((w) => ({
                      ...w,
                      exercises: (w.exercises || []).map((N) =>
                        N[p] === c
                          ? {
                              ...N,
                              [p]: 'autre',
                            }
                          : N,
                      ),
                    })),
                  }
                : x,
            ),
          ));
    };
  (useEffect(() => {
    if (!d) return;
    let o = () => {
      let q = liveSync;
      q && q.d && q.d.id === d.id && Date.now() > zf(q.d) && q.dx();
    };
    o();
    let u = setInterval(o, 2e4);
    return () => clearInterval(u);
  }, [d?.id, d?.snoozeUntil]),
    useEffect(() => {
      if (!(a === 'workout' && d && !sl)) return;
      let u = setTimeout(() => {
        if (pf.current) {
          pf.current = !1;
          let c = document.getElementById('ex-0');
          c &&
            c.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            });
        } else br.current > 0 && window.scrollTo(0, br.current);
      }, 60);
      return () => {
        (clearTimeout(u), a === 'workout' && d && (br.current = window.scrollY));
      };
    }, [a, sl, d?.id]),
    useEffect(() => {
      if (!(a !== 'workout' || !d)) {
        if (ze) {
          br.current = window.scrollY;
          return;
        }
        if (br.current > 0) {
          let o = setTimeout(() => window.scrollTo(0, br.current), 40);
          return () => clearTimeout(o);
        }
      }
    }, [ze]),
    useEffect(() => {
      if (!d) return;
      let o = setInterval(() => iw(Date.now()), 1e3);
      return () => clearInterval(o);
    }, [!!d]),
    useEffect(() => {
      if (!ze) {
        (_n(''), Pn(''));
        return;
      }
      let o = null;
      (ze.type === 'workout'
        ? (o = d?.exercises[ze.index])
        : (o = n.find((p) => p.id === Ls.programId)?.routines.find((p) => p.id === Ls.routineId)
            ?.exercises[ze.index]),
        o && typeof o.rest == 'number' && o.rest > 0
          ? (_n(String(Math.floor(o.rest / 60))), Pn(String(o.rest % 60)))
          : (_n(''), Pn('')));
    }, [ze]));
  let Ow = (o, u, c, p) => {
      ((o.width = u), (o.height = u));
      let m = o.getContext('2d'),
        x = u / 1024;
      ((m.fillStyle = c), m.fillRect(0, 0, u, u), (m.fillStyle = p));
      let w = (N, _, v, k, P) => {
        (m.beginPath(),
          m.roundRect
            ? m.roundRect(N * x, _ * x, v * x, k * x, P * x)
            : m.rect(N * x, _ * x, v * x, k * x),
          m.fill());
      };
      (w(170, 486, 684, 52, 26),
        w(248, 322, 104, 380, 44),
        w(672, 322, 104, 380, 44),
        w(140, 380, 88, 264, 40),
        w(796, 380, 88, 264, 40));
    },
    Bw = () => {
      let o = h.logoBg || '#0B0B0C',
        u = h.logoFg || '#FF4F33';
      [
        [512, 'icon-512.png'],
        [192, 'icon-192.png'],
        [180, 'apple-touch-icon.png'],
        [32, 'favicon-32.png'],
      ].forEach(([c, p], m) => {
        setTimeout(() => {
          let x = document.createElement('canvas');
          Ow(x, c, o, u);
          let w = document.createElement('a');
          ((w.href = x.toDataURL('image/png')), (w.download = p), w.click());
        }, m * 400);
      });
    },
    xt = THEMES[h.theme] || THEMES.dark,
    jw = accentColor(h),
    zw = accentTextColor(h),
    Me = h.unit,
    Es = d?.rest ? d.rest.duration * 1e3 - (Fa - d.rest.startedAt) : null;
  useEffect(() => {
    if (d?.rest && Es != null && Es <= 0 && !d.rest.buzzed) {
      try {
        navigator.vibrate && navigator.vibrate([180, 80, 180]);
      } catch {}
      g((o) =>
        o?.rest
          ? {
              ...o,
              rest: {
                ...o.rest,
                buzzed: !0,
              },
            }
          : o,
      );
    }
  }, [Es != null && Es <= 0]);
  let zzIx = useMemo(() => {
      let a = new Map(),
        b = new Map();
      (O || []).forEach((x) => {
        if (!x || !x.id) return;
        a.set(x.id, x);
        if (x.kind === 'rotation') return;
        let k = norm(String(x.name || ''));
        (b.has(k) || b.set(k, []), b.get(k).push(x));
      });
      return {
        byId: a,
        byName: b,
      };
    }, [O]),
    zzHK = useMemo(() => new WeakMap(), [zzIx]),
    zzHk = (h) => {
      let c = zzHK.get(h);
      return (c === void 0 && ((c = zzK(h.name, h.equip, h.exId)), zzHK.set(h, c)), c);
    },
    zzIsS = (x) => !x || x.kind === 'strength' || x.kind == null,
    zzK = (nm, eq, id) => {
      if (id && zzIx.byId.has(id) && zzIx.byId.get(id).kind !== 'rotation') return '#' + id;
      let n = norm(nm),
        V0 = zzIx.byName.get(n);
      if (!V0 || !V0.length) return '~' + n + '|' + (eq || '');
      let o = lowerTrim(nm),
        VX = V0.length > 1 ? V0.filter((x) => lowerTrim(x.name) === o) : V0,
        V = VX.length ? VX : V0;
      if (eq) {
        let q = (x) => zzIsS(x) && (x.equip || 'autre') === eq,
          f = V.find(q) || V0.find(q);
        if (f) return '#' + f.id;
        let S = V0.filter(zzIsS);
        if (S.length === 1 && !id) return '#' + S[0].id;
        if (!S.length) return '#' + V[0].id;
        return '~' + n + '|' + eq;
      }
      return '#' + V[0].id;
    },
    zzKeyOf = (o) => {
      if (o == null) return '~|';
      if (typeof o == 'string') return o[0] === '#' || o[0] === '~' ? o : zzK(o, null, null);
      if (o.exId && zzIx.byId.has(o.exId)) return '#' + o.exId;
      if (o.id && zzIx.byId.has(o.id)) return '#' + o.id;
      return zzK(o.name, o.equip, o.exId);
    },
    zzM = (o) => {
      let k = zzKeyOf(o);
      return (h) => !!h && typeof h == 'object' && zzHk(h) === k;
    },
    zzLib = (o) => {
      let k = zzKeyOf(o);
      return (k[0] === '#' && zzIx.byId.get(k.slice(1))) || null;
    },
    zzLibR = (o) => {
      if (!o) return null;
      let L = zzLib(o);
      if (L) return L;
      let n = norm(String(o.name || ''));
      return O.find((x) => x && x.kind === 'rotation' && norm(String(x.name || '')) === n) || null;
    },
    zzClash = (c, L) => {
      if (!c) return null;
      let n = norm(String(c.name || ''));
      return (
        (L || O).find(
          (x) =>
            x &&
            x.id !== c.id &&
            norm(String(x.name || '')) === n &&
            (x.kind === 'rotation' ||
              c.kind === 'rotation' ||
              !(zzIsS(x) && zzIsS(c) && (x.equip || 'autre') !== (c.equip || 'autre'))),
        ) || null
      );
    },
    zzEqL = (e) => {
      if (!e || e === 'autre') return null;
      let l = equipLabel(e);
      return l === 'Autre' ? null : l;
    },
    zzDn = (nm, eq) => {
      let V = zzIx.byName.get(norm(String(nm || ''))) || [],
        l = V.length > 1 ? zzEqL(eq) : null;
      return l ? nm + ' \xB7 ' + l : nm;
    },
    zzLegOwn = (L) => {
      if (!L || L.kind === 'rotation') return !0;
      let V0 = zzIx.byName.get(norm(L.name)) || [],
        o = lowerTrim(L.name),
        VX = V0.filter((x) => lowerTrim(x.name) === o);
      return !VX.length || VX[0].id === L.id;
    },
    zzNoteGet = (o) => {
      let L = zzLibR(o),
        H = Object.prototype.hasOwnProperty;
      if (!L) {
        let nm = o && o.name,
          n = norm(nm);
        return (zzIx.byName.get(n) || []).length ? '' : M[lowerTrim(nm)] || M[n] || '';
      }
      let k = '#' + L.id;
      if (H.call(M, k)) return M[k] || '';
      return zzLegOwn(L) ? M[lowerTrim(L.name)] || '' : '';
    },
    zzNoteSet = (id, val) => {
      let L = zzIx.byId.get(id);
      D((c) => {
        let m = {
            ...c,
          },
          k = '#' + id,
          v = String(val ?? '');
        return (
          L && zzLegOwn(L) && delete m[lowerTrim(L.name)],
          v.trim() ? (m[k] = v) : delete m[k],
          m
        );
      });
    },
    zzNoteSetFor = (o, val) => {
      let L = zzLibR(o);
      L ? zzNoteSet(L.id, val) : fx(String((o && o.name) || ''), String(val ?? ''));
    },
    zzImgK = (L) => '#' + L.id + '@' + (L.imgKey || ''),
    zzImg = (o) => {
      let L = zzLibR(o);
      return (L && yr[zzImgK(L)]) || null;
    },
    zzRk = (e) => {
      if (!e) return '';
      let L = e.exId ? zzIx.byId.get(e.exId) : null;
      if (L && L.kind === 'rotation') return 'r:' + L.id;
      if (e.kind === 'rotation') {
        let n = norm(String(e.name || '')),
          R = O.find((x) => x && x.kind === 'rotation' && norm(String(x.name || '')) === n);
        return 'r:' + (R ? R.id : n);
      }
      return zzKeyOf(e);
    },
    zzWarn = (t) => {
      (ba({
        ok: !1,
        warn: !0,
        text: t,
      }),
        setTimeout(() => ba((c) => (c && c.warn && c.text === t ? null : c)), 4e3));
    },
    zzRelink = (id, patch) => {
      let L = zzIx.byId.get(id);
      if (!L) return !1;
      let N2 = {
        ...L,
        ...patch,
        id,
      };
      if (
        !String(N2.name || '').trim() ||
        ((norm(String(N2.name)) !== norm(String(L.name || '')) ||
          (N2.equip || null) !== (L.equip || null) ||
          (N2.kind || 'strength') !== (L.kind || 'strength')) &&
          zzClash(N2))
      )
        return !1;
      let K = '#' + id,
        isR = L.kind === 'rotation',
        ln = norm(String(L.name || '')),
        nn = norm(String(N2.name || '')),
        Tv =
          !isR && lowerTrim(N2.name) !== lowerTrim(L.name)
            ? (zzIx.byName.get(nn) || []).filter((x) => x.id !== id)
            : [],
        Tn = new Set(Tv.map((x) => x.id)),
        nmCh = N2.name !== L.name,
        chg =
          nmCh ||
          (N2.equip || null) !== (L.equip || null) ||
          (N2.kind || 'strength') !== (L.kind || 'strength'),
        fix = (e) => {
          if (!e || typeof e != 'object') return e;
          if (isR)
            return e.kind === 'rotation' &&
              (e.exId === id || (!e.exId && norm(String(e.name || '')) === ln))
              ? {
                  ...e,
                  name: N2.name,
                  exId: id,
                }
              : e;
          if (e.kind === 'rotation') return e;
          let k0 = zzK(e.name, e.equip, e.exId);
          if (k0 !== K) {
            let t = k0[0] === '#' && Tn.has(k0.slice(1)) ? zzIx.byId.get(k0.slice(1)) : null;
            if (!t || (e.exId === t.id && (!zzIsS(t) || e.equip === (t.equip || 'autre'))))
              return e;
            let r = {
              ...e,
              exId: t.id,
            };
            return (zzIsS(t) && (r.equip = t.equip || 'autre'), r);
          }
          let r = {
            ...e,
            name: N2.name,
            exId: id,
          };
          return (zzIsS(N2) && (r.equip = N2.equip || 'autre'), r);
        };
      if (chg) {
        (isR ||
          f((h) =>
            h.map((x) => {
              let ch = !1,
                ex = (x.exercises || []).map((e) => {
                  let r = fix(e);
                  return (r !== e && (ch = !0), r);
                });
              return ch
                ? {
                    ...x,
                    exercises: ex,
                  }
                : x;
            }),
          ),
          l((p) =>
            p.map((P) =>
              P.forAthlete
                ? P
                : {
                    ...P,
                    routines: (P.routines || []).map((R) => ({
                      ...R,
                      exercises: (R.exercises || []).map(fix),
                    })),
                  },
            ),
          ),
          g((w) =>
            w && Array.isArray(w.exercises)
              ? {
                  ...w,
                  exercises: w.exercises.map((e) =>
                    isR
                      ? e && e.rotId === id
                        ? {
                            ...e,
                            rotName: N2.name,
                          }
                        : e
                      : fix(e),
                  ),
                }
              : w,
          ),
          nmCh &&
            D((c) => {
              let H = Object.prototype.hasOwnProperty,
                k = '#' + id,
                lk = lowerTrim(L.name),
                m = null;
              !H.call(c, k) &&
                H.call(c, lk) &&
                zzLegOwn(L) &&
                ((m = {
                  ...c,
                }),
                (m[k] = c[lk]),
                delete m[lk]);
              let tk = lowerTrim(N2.name),
                t = Tv.find((x) => lowerTrim(x.name) === tk) || Tv[0];
              if (t && H.call(c, tk) && !H.call(c, '#' + t.id) && zzLegOwn(t)) {
                m = m || {
                  ...c,
                };
                m['#' + t.id] = c[tk];
                delete m[tk];
              }
              return m || c;
            }));
      }
      return (
        le((o) =>
          o.map((x) =>
            x.id === id
              ? N2
              : chg && !isR && x.kind === 'rotation' && Array.isArray(x.items)
                ? {
                    ...x,
                    items: x.items.map(fix),
                  }
                : x,
          ),
        ),
        !0
      );
    },
    zzFreeze = (ids) => {
      let S = new Set((ids || []).filter((q) => zzIx.byId.has(q)));
      if (!S.size) return;
      let fz = (e) => {
        if (!e || typeof e != 'object' || e.kind === 'rotation') return e;
        let k = zzK(e.name, e.equip, e.exId);
        if (k[0] !== '#' || !S.has(k.slice(1))) return e;
        let L = zzIx.byId.get(k.slice(1));
        if (e.exId === L.id && (!zzIsS(L) || e.equip === (L.equip || 'autre'))) return e;
        let r = {
          ...e,
          exId: L.id,
        };
        return (zzIsS(L) && (r.equip = L.equip || 'autre'), r);
      };
      (f((h) =>
        h.map((x) => {
          let ch = !1,
            ex = (x.exercises || []).map((e) => {
              let r = fz(e);
              return (r !== e && (ch = !0), r);
            });
          return ch
            ? {
                ...x,
                exercises: ex,
              }
            : x;
        }),
      ),
        l((p) =>
          p.map((P) =>
            P.forAthlete
              ? P
              : {
                  ...P,
                  routines: (P.routines || []).map((R) => ({
                    ...R,
                    exercises: (R.exercises || []).map(fz),
                  })),
                },
          ),
        ),
        g((w) =>
          w && Array.isArray(w.exercises)
            ? {
                ...w,
                exercises: w.exercises.map(fz),
              }
            : w,
        ),
        le((o) =>
          o.map((x) =>
            x.kind === 'rotation' && Array.isArray(x.items)
              ? {
                  ...x,
                  items: x.items.map(fz),
                }
              : x,
          ),
        ),
        D((c) => {
          let H = Object.prototype.hasOwnProperty,
            m = null;
          return (
            S.forEach((q) => {
              let L = zzIx.byId.get(q),
                n = lowerTrim(L.name);
              zzLegOwn(L) &&
                H.call(c, n) &&
                !H.call(c, '#' + q) &&
                ((m = m || {
                  ...c,
                }),
                (m['#' + q] = c[n]),
                delete m[n]);
            }),
            m || c
          );
        }));
    };
  let zzDk = (q) => {
      let d = new Date(q);
      return (
        d.getFullYear() +
        '-' +
        String(d.getMonth() + 1).padStart(2, '0') +
        '-' +
        String(d.getDate()).padStart(2, '0')
      );
    },
    zzKBody = useMemo(() => {
      let m = {};
      (L.entries || []).forEach((x) => {
        if (!x || (Array.isArray(x.weighins) && x.weighins.length) || !x.nutrition) return;
        let v = parseFloat(x.nutrition.kcal);
        v > 0 && (m[zzDk(x.date)] = Math.round(v));
      });
      return m;
    }, [L.entries]),
    zzKAct = (k) => {
      let v = zzKcal[k];
      return v && v.act > 0 ? v.act : 0;
    },
    zzKDay = (k) => {
      let v = zzKcal[k];
      if (v && v.kcal > 0)
        return {
          kcal: v.kcal,
          ref: v.ref || (te ? te.target : null),
          act: zzKAct(k),
          src: 'log',
        };
      let b2 = zzKBody[k];
      return b2 > 0
        ? {
            kcal: b2,
            ref: (v && v.ref) || (te ? te.target : null),
            act: zzKAct(k),
            src: 'body',
          }
        : null;
    },
    zzKWeek = (w0) => {
      let sd = new Date(w0),
        td = startOfDay(Date.now()),
        days = [],
        bal = 0,
        logged = 0,
        filled = 0,
        hasT = !1,
        sumL = 0,
        refS = 0,
        refN = 0,
        balB = 0,
        actT = 0,
        fAct = 0;
      for (let q = 0; q < 7; q++) {
        let dd = new Date(sd.getFullYear(), sd.getMonth(), sd.getDate() + q),
          ts = dd.getTime(),
          k = zzDk(ts),
          v = zzKDay(k),
          past = ts <= td;
        days.push({
          t: ts,
          k,
          e: v,
          past,
        });
        if (!past) continue;
        let aA = zzKAct(k);
        actT += aA;
        if (v) {
          (logged++, (sumL += v.kcal));
          if (v.ref > 0) {
            let dB = v.kcal - v.ref - aA;
            ((bal += dB), (hasT = !0), (refS += v.ref), refN++);
            ts < td && (balB += dB);
          }
        } else ts < td && (filled++, (fAct += aA));
      }
      let rW = refN ? refS / refN : te ? te.target : 0,
        avg = logged
          ? Math.round(rW ? (sumL + filled * rW + fAct) / (logged + filled) : sumL / logged)
          : null;
      return {
        days,
        bal: Math.round(bal),
        logged,
        filled,
        hasT,
        avg,
        balB: Math.round(balB),
        act: actT,
      };
    },
    zzKToday = () => {
      if (!te) return null;
      let now = Date.now(),
        td = startOfDay(now),
        w = zzKWeek(startOfWeek(now)),
        dow = (new Date(td).getDay() + 6) % 7,
        rem = 7 - dow,
        ref = te.target,
        raw = ref - w.balB / rem,
        lo = Math.min(ref, Math.max(Math.round(te.bmr || 0), ref - 500)),
        hi = ref + 500,
        t = Math.round(Math.min(hi, Math.max(lo, raw))),
        act = zzKAct(zzDk(td));
      return {
        ref,
        act,
        target: t + act,
        adj: t - ref,
        rem,
        clamped: Math.round(raw) !== t,
        balB: w.balB,
      };
    },
    zzKSet = (k, val, fld) => {
      fld = fld || 'kcal';
      let n = Math.round(
        parseFloat(
          String(val ?? '')
            .replace(/[\s\u202F\u00A0]/g, '')
            .replace(',', '.'),
        ),
      );
      zzSetKcal((c) => {
        if (n >= (fld === 'act' ? 1e4 : 2e4)) return c;
        let m = {
            ...c,
          },
          e = {
            ...(c[k] || {}),
          };
        return (
          n > 0 ? (e[fld] = n) : delete e[fld],
          !e.ref && te && ((e.refSc = te.scenario), (e.refGap = te.gap || 0)),
          (e.ref = e.ref || (te ? te.target : null)),
          e.kcal > 0 || e.act > 0 ? (m[k] = e) : delete m[k],
          m
        );
      });
    },
    zzKPhase = () =>
      te
        ? te.scenario === 'cut'
          ? 's\xE8che'
          : te.scenario === 'bulk'
            ? 'prise de masse'
            : 'maintien'
        : '',
    zzKFmt = (n) =>
      (n > 0 ? '+' : n < 0 ? '\u2212' : '') +
      Math.abs(Math.round(n)).toLocaleString(locale()) +
      ' kcal',
    zzAlimOn = h.alimOn ?? (!!te || h.kcalOn === !0),
    zzKOn = () => zzAlimOn && (h.kcalOn ?? !0),
    zzAlimShow = zzAlimOn,
    zzAlimSub = () => {
      if (!te) return 'Calcule ton besoin calorique';
      if (zzKOn()) {
        if (new Date().getDay() === 1) {
          let w = zzKWeek(startOfWeek(Date.now()) - 6048e5 + 36e5);
          if (w.logged && w.hasT)
            return (
              'Sem. derni\xE8re ' +
              zzKFmt(w.bal) +
              ' \xB7 moy. ' +
              w.avg.toLocaleString(locale()) +
              ' kcal / j'
            );
        }
        let t = zzKToday();
        if (t && t.target !== t.ref)
          return (
            "Aujourd'hui " +
            t.target.toLocaleString(locale()) +
            ' kcal \xB7 r\xE9f. ' +
            t.ref.toLocaleString(locale())
          );
      }
      return 'R\xE9f. ' + zzKPhase() + ' \xB7 ' + te.target.toLocaleString(locale()) + ' kcal / j';
    },
    zzKcalCard = () => {
      let now = Date.now(),
        td = startOfDay(now),
        cw = startOfWeek(now),
        wsOf = (off) => {
          let dd = new Date(cw);
          return new Date(dd.getFullYear(), dd.getMonth(), dd.getDate() + 7 * off).getTime();
        },
        vw = zzKWeek(wsOf(zzKOff)),
        cur = zzKWeek(cw),
        last = zzKWeek(wsOf(-1)),
        pastDays = vw.days.filter((x) => x.past),
        selK =
          zzKSel && pastDays.some((x) => x.k === zzKSel)
            ? zzKSel
            : (pastDays[pastDays.length - 1] || {}).k,
        selD = vw.days.find((x) => x.k === selK),
        raw = selK && zzKcal[selK] && zzKcal[selK].kcal > 0 ? String(zzKcal[selK].kcal) : '',
        rawA = selK && zzKAct(selK) ? String(zzKAct(selK)) : '',
        bodyV = selK && !raw && zzKBody[selK] > 0 ? zzKBody[selK] : null,
        T = te ? te.target : null,
        tdy = zzKToday(),
        fmt = zzKFmt,
        lab = (n) => (Math.abs(n) < 100 ? 'Dans la cible' : n > 0 ? 'Surplus' : 'D\xE9ficit'),
        col = (n) => {
          if (!te) return 'var(--text)';
          let g = te.scenario;
          return g === 'cut'
            ? n <= 100
              ? '#5FC48E'
              : '#E5A23D'
            : g === 'bulk'
              ? n >= -100
                ? '#5FC48E'
                : '#E5A23D'
              : Math.abs(n) < 700
                ? '#5FC48E'
                : '#E5A23D';
        },
        dLab = (q) =>
          q === td
            ? "Aujourd'hui"
            : q === startOfDay(td - 864e5 + 36e5)
              ? 'Hier'
              : capitalize(
                  new Date(q).toLocaleDateString(locale(), {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'short',
                  }),
                ),
        row = (title, w, isLast) => (
          <div className="flex items-center justify-between py-2.5 hl-b">
            <div className="min-w-0 pr-3">
              <div className="text-[12.5px] font-semibold">{title}</div>
              <div className="text-[10.5px] sub mt-0.5">
                {w.logged +
                  ' j not\xE9' +
                  (w.logged > 1 ? 's' : '') +
                  (w.filled ? ' \xB7 ' + w.filled + ' j au besoin' : '') +
                  (w.avg ? ' \xB7 moy. ' + w.avg.toLocaleString(locale()) + ' / j' : '') +
                  (w.act ? ' \xB7 activit\xE9 +' + w.act.toLocaleString(locale()) : '')}
              </div>
            </div>
            <div className="text-right shrink-0">
              <div
                className="data text-[17px]"
                style={{
                  color: w.hasT ? col(w.bal) : 'var(--text)',
                }}
              >
                {w.hasT ? fmt(w.bal) : w.logged ? '\u2014' : '0 kcal'}
              </div>
              <div className="text-[10.5px] sub">
                {w.hasT ? lab(w.bal) : w.logged ? 'Besoin non calcul\xE9' : 'Rien de not\xE9'}
              </div>
            </div>
          </div>
        ),
        isMon = new Date(now).getDay() === 1,
        rows = isMon
          ? [row('Semaine derni\xE8re', last, !0), row('Cette semaine', cur, !1)]
          : [row('Cette semaine', cur, !1), row('Semaine derni\xE8re', last, !0)];
      return (
        <div className="card p-4">
          <div className="lbl mb-3">Mes calories</div>
          {tdy && zzKOff === 0 && (
            <div
              className="rounded-xl p-3 mb-3"
              style={{
                background: 'var(--hl-b)',
              }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[12.5px] font-semibold acc">Aujourd'hui, vise</span>
                <span className="data text-[19px] acc shrink-0">
                  {tdy.target.toLocaleString(locale())}{' '}
                  <span className="text-[10px] sub font-normal">kcal</span>
                </span>
              </div>
              <div
                className="text-[11px] acc mt-0.5 leading-relaxed"
                style={{
                  opacity: 0.85,
                }}
              >
                {tdy.adj === 0 && !tdy.act
                  ? tdy.clamped
                    ? "Ta r\xE9f\xE9rence : tu es d\xE9j\xE0 au minimum conseill\xE9, l'\xE9cart restera sur la semaine."
                    : 'Ta r\xE9f\xE9rence : rien \xE0 rattraper cette semaine.'
                  : 'R\xE9f. ' +
                    tdy.ref.toLocaleString(locale()) +
                    (tdy.act ? ' + ' + tdy.act.toLocaleString(locale()) + " d'activit\xE9" : '') +
                    (tdy.adj !== 0
                      ? (tdy.adj > 0 ? ' + ' : ' \u2212 ') +
                        Math.abs(tdy.adj).toLocaleString(locale()) +
                        ' pour rattraper ton ' +
                        (tdy.balB > 0 ? 'surplus' : 'd\xE9ficit') +
                        ' de ' +
                        Math.abs(tdy.balB).toLocaleString(locale()) +
                        ' kcal, ' +
                        (tdy.rem > 1
                          ? 'r\xE9parti sur les ' + tdy.rem + ' jours restants'
                          : 'dernier jour de la semaine')
                      : '') +
                    (tdy.clamped ? ' (rattrapage limit\xE9 pour rester raisonnable)' : '') +
                    '.'}
              </div>
            </div>
          )}
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => {
                (zzSetKOff((o) => o - 1), zzSetKSel(null));
              }}
              className="px-2 py-1 sub active-dim text-[15px]"
              aria-label="Semaine précédente"
            >
              ‹
            </button>
            <span className="text-[11px] sub">
              {zzKOff === 0
                ? 'Cette semaine'
                : zzKOff === -1
                  ? 'Semaine derni\xE8re'
                  : weekLabel(vw.days[0].t)}
            </span>
            <button
              onClick={() => {
                (zzSetKOff((o) => Math.min(0, o + 1)), zzSetKSel(null));
              }}
              disabled={zzKOff >= 0}
              className="px-2 py-1 sub active-dim text-[15px] disabled:opacity-30"
              aria-label="Semaine suivante"
            >
              ›
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 mb-3">
            {vw.days.map((x, q) => (
              <button
                key={x.k}
                disabled={!x.past}
                onClick={() => zzSetKSel(x.k)}
                className="rounded-lg py-1.5 text-center active-dim disabled:opacity-30"
                style={
                  x.k === selK
                    ? {
                        background: 'var(--ac)',
                        color: 'var(--onac)',
                      }
                    : {
                        background: 'var(--surface2)',
                      }
                }
              >
                <div className="text-[10px] font-semibold">
                  {
                    ({
                      en: 'MTWTFSS',
                      es: 'LMXJVSD',
                    }[currentLang] || 'LMMJVSD')[q]
                  }
                </div>
                <div className="text-[10px] data">
                  {x.e ? (x.e.kcal / 1e3).toFixed(1).replace('.', ',') + 'k' : '\u2014'}
                </div>
              </button>
            ))}
          </div>
          {selD && (
            <div className="mb-1">
              <div className="flex items-center gap-2.5">
                <div className="flex-1 min-w-0">
                  <div className="text-[12.5px] font-semibold">{dLab(selD.t)}</div>
                  <div className="text-[10.5px] sub">
                    {(() => {
                      let ce = zzKcal[selK] || {},
                        e = selD.e,
                        rf = ce.ref > 0 ? ce.ref : 0;
                      if (e && rf) {
                        let a = e.act || 0,
                          d = e.kcal - rf - a,
                          sc = ce.refSc || (te ? te.scenario : null),
                          ph = ce.refSc
                            ? ce.refSc === 'cut'
                              ? 's\xE8che'
                              : ce.refSc === 'bulk'
                                ? 'prise de masse'
                                : 'maintien'
                            : null,
                          gp =
                            ce.refSc && ce.refSc !== 'maintain' && ce.refGap
                              ? ' ' +
                                (ce.refGap > 0 ? '+' : '\u2212') +
                                Math.abs(ce.refGap).toLocaleString(locale())
                              : '',
                          c =
                            sc === 'cut'
                              ? d <= 100
                                ? '#5FC48E'
                                : '#E5A23D'
                              : sc === 'bulk'
                                ? d >= -100
                                  ? '#5FC48E'
                                  : '#E5A23D'
                                : Math.abs(d) < 700
                                  ? '#5FC48E'
                                  : '#E5A23D';
                        return [
                          (bodyV ? 'Depuis ton relev\xE9 \xB7 ' : '') +
                            (selD.t === td ? 'R\xE9f. du jour : ' : 'Objectif ce jour-l\xE0 : ') +
                            rf.toLocaleString(locale()) +
                            ' kcal' +
                            (a ? ' + ' + a.toLocaleString(locale()) + " d'activit\xE9" : '') +
                            (ph ? ' (' + ph + gp + ')' : ''),
                          <div
                            key={'dj'}
                            className="text-[11px] font-semibold mt-0.5"
                            style={{
                              color: c,
                            }}
                          >
                            {'\xC9cart du jour : ' + fmt(d) + ' \xB7 ' + lab(d)}
                          </div>,
                        ];
                      }
                      return bodyV
                        ? 'Depuis ton relev\xE9 : ' + bodyV.toLocaleString(locale()) + ' kcal'
                        : T
                          ? 'Non not\xE9 = ton besoin du jour (' +
                            (T + zzKAct(selK)).toLocaleString(locale()) +
                            ' kcal)'
                          : 'Total de la journ\xE9e';
                    })()}
                  </div>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={raw}
                  placeholder={
                    bodyV
                      ? String(bodyV)
                      : selD.t === td && tdy
                        ? String(tdy.target)
                        : T
                          ? String(T)
                          : 'kcal'
                  }
                  onChange={(o) => zzKSet(selK, o.target.value)}
                  className="tinput text-right"
                  style={{
                    width: 104,
                  }}
                  aria-label="Calories du jour"
                />
                <span className="text-[11px] sub">kcal</span>
              </div>
              {(() => {
                if (raw) return null;
                let pd = new Date(selD.t),
                  pk = zzDk(new Date(pd.getFullYear(), pd.getMonth(), pd.getDate() - 1).getTime()),
                  pv = zzKDay(pk);
                if (!pv || !(pv.kcal > 0)) return null;
                return (
                  <div className="flex justify-end mt-2">
                    <button
                      onClick={() => zzKSet(selK, pv.kcal)}
                      className="text-[12px] font-semibold acc px-3 py-1.5 rounded-full active-dim"
                      style={{
                        background: 'var(--hl-b)',
                      }}
                    >
                      {(selD.t === td ? 'Comme hier' : 'Comme la veille') +
                        ' \xB7 ' +
                        Math.round(pv.kcal).toLocaleString(locale()) +
                        ' kcal'}
                    </button>
                  </div>
                );
              })()}
              <div className="flex items-center gap-2.5 mt-2">
                <div className="flex-1 min-w-0">
                  <div className="text-[12.5px] font-semibold">Activité en plus</div>
                  <div className="text-[10.5px] sub">
                    Cardio ou sport en plus de ton activité habituelle : augmente ton besoin du jour
                  </div>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={rawA}
                  placeholder="0"
                  onChange={(o) => zzKSet(selK, o.target.value, 'act')}
                  className="tinput text-right"
                  style={{
                    width: 104,
                  }}
                  aria-label="Activité du jour"
                />
                <span className="text-[11px] sub">kcal</span>
              </div>
            </div>
          )}
          <div className="mt-2">{rows}</div>
          <button
            onClick={() => zzSetKHist((o) => !o)}
            className="text-[11px] acc font-semibold mt-2.5 active-dim"
          >
            {zzKHist ? "Masquer l'historique" : 'Historique des semaines'}
          </button>
          {zzKHist && (
            <div className="mt-1.5">
              {Array.from(
                {
                  length: 8,
                },
                (x0, q) => {
                  let w = zzKWeek(wsOf(-1 - q));
                  return (
                    <div key={q} className="flex items-center justify-between py-1.5 text-[12px]">
                      <span className="sub">{weekLabel(w.days[0].t)}</span>
                      <span
                        className="data"
                        style={{
                          color: w.hasT ? col(w.bal) : 'var(--text)',
                        }}
                      >
                        {w.logged
                          ? w.hasT
                            ? fmt(w.bal) + ' \xB7 moy. ' + w.avg.toLocaleString(locale()) + '/j'
                            : w.logged + ' j not\xE9s'
                          : 'aucune saisie'}
                      </span>
                    </div>
                  );
                },
              )}
            </div>
          )}
        </div>
      );
    },
    zzAdapt = () => {
      let td = startOfDay(Date.now()),
        D = 28,
        bd = new Date(td),
        t0 = new Date(bd.getFullYear(), bd.getMonth(), bd.getDate() - D).getTime(),
        kc = [],
        act = 0,
        scA = (h.tdee || {}).scAt || 0,
        scE = scA ? startOfDay(scA) + 7 * 864e5 : 0,
        cut = scE > t0;
      cut && (t0 = Math.min(td, scE));
      for (let q = D; q >= 1; q--) {
        let dt = new Date(bd.getFullYear(), bd.getMonth(), bd.getDate() - q).getTime();
        if (dt < t0) continue;
        let k = zzDk(dt),
          v = zzKDay(k);
        v && v.kcal > 0 && (kc.push(v.kcal), (act += zzKAct(k)));
      }
      let lb = h.unit === 'lb',
        pw = (v) => {
          let x = parseFloat(String(v ?? '').replace(',', '.'));
          return x > 0 ? (lb ? x * 0.45359237 : x) : null;
        },
        pts = [];
      (L.entries || []).forEach((e) => {
        if (!e) return;
        if (Array.isArray(e.weighins) && e.weighins.length)
          e.weighins.forEach((w) => {
            let y = pw(w && w.weight),
              t =
                w && w.date != null && w.date !== ''
                  ? typeof w.date == 'number'
                    ? w.date
                    : parseISODate(w.date)
                  : null;
            y && t && pts.push([t, y]);
          });
        else {
          let y = pw(e.weight);
          y && e.date && pts.push([+e.date, y]);
        }
      });
      pts = pts.filter((p) => p[0] >= t0 && p[0] < td + 864e5);
      let nK = kc.length,
        nW = pts.length,
        sp =
          nW > 1
            ? (Math.max(...pts.map((p) => p[0])) - Math.min(...pts.map((p) => p[0]))) / 864e5
            : 0,
        r = {
          nK,
          nW,
          span: Math.round(sp),
          ok: !1,
          cut,
          wait: scE > td ? Math.ceil((scE - td) / 864e5) : 0,
        };
      if (nK < 14 || nW < 4 || sp < 14) return r;
      let mx = pts.reduce((a, p) => a + p[0], 0) / nW,
        my = pts.reduce((a, p) => a + p[1], 0) / nW,
        sxx = 0,
        sxy = 0;
      pts.forEach((p) => {
        ((sxx += (p[0] - mx) * (p[0] - mx)), (sxy += (p[0] - mx) * (p[1] - my)));
      });
      let sl = sxx > 0 ? (sxy / sxx) * 864e5 : 0,
        avg = kc.reduce((a, v) => a + v, 0) / nK,
        est = Math.round((avg - sl * 7700 - act / nK) / 10) * 10,
        f = te ? te.tdeeF : null;
      return (
        (r.ok = !0),
        (r.est = est),
        (r.avg = Math.round(avg)),
        (r.chg4 = sl * 28),
        (r.good = nK >= 21 && nW >= 8 && sp >= 21),
        (r.formula = f),
        (r.weird = est < 1200 || est > 6000 || !!(f && Math.abs(est - f) > 1e3)),
        r
      );
    },
    zzAdaptCard = () => {
      if (!te || !(h.adaptMod ?? !0) || !zzKOn()) return null;
      let a = zzAdapt(),
        o = h.tdee || {},
        on = !!o.adaptOn,
        Uu = h.unit === 'lb' ? 'lb' : 'kg',
        fk = (n) => Math.round(n).toLocaleString(locale()),
        row = (l, v) => (
          <div className="flex items-center justify-between gap-3 text-[12px] py-1">
            <span className="sub">{l}</span>
            <span className="font-medium text-right">{v}</span>
          </div>
        ),
        hd = <div className="lbl mb-2">Maintien adaptatif</div>,
        nw = a.cut ? (
          <p
            className="text-[11.5px] leading-relaxed mb-2 px-3 py-2 rounded-xl"
            style={{
              background: 'var(--hl-b)',
              color: 'var(--ac)',
            }}
          >
            {a.wait
              ? 'Objectif chang\xE9 r\xE9cemment : les 7 premiers jours sont ignor\xE9s (eau et glycog\xE8ne, pas du gras). Reprise du calcul dans ' +
                a.wait +
                ' j.'
              : 'Objectif chang\xE9 r\xE9cemment : seuls les jours apr\xE8s la premi\xE8re semaine comptent (eau et glycog\xE8ne ignor\xE9s).'}
          </p>
        ) : null,
        help = (
          <p className="text-[11px] faint leading-relaxed mt-3">
            Calculé sur tes 4 dernières semaines : la moyenne de tes calories notées, corrigée par
            l'évolution de ton poids (7 700 kcal ≈ 1 kg). Les jours non notés sont ignorés.
          </p>
        ),
        tg = (nt) =>
          os.kcal ? (
            <p className="text-[11.5px] acc mt-3">
              Tes calories sont gérées par @{xe && xe.username}.
            </p>
          ) : (
            <div className="flex items-center justify-between mt-3 pt-3 hl-t">
              <div className="pr-3">
                <div className="text-[13.5px] font-medium">Utiliser comme maintien</div>
                <div className="text-[11px] sub leading-relaxed mt-0.5">{nt}</div>
              </div>
              <Toggle
                value={on}
                onChange={(q) => {
                  (q && (!a.ok || a.weird)) ||
                    b((u) => ({
                      ...u,
                      tdee: {
                        ...(u.tdee || {}),
                        adaptOn: q,
                        ...(q
                          ? {
                              adaptKcal: a.est,
                              adaptAt: startOfWeek(Date.now()),
                            }
                          : {}),
                      },
                    }));
                }}
              />
            </div>
          );
      if (!a.ok)
        return (
          <div className="card p-4 mb-2.5 mt-4">
            {hd}
            {nw}
            <p className="text-[12.5px] sub leading-relaxed mb-2">
              Encore un peu de données pour mesurer ton vrai maintien.
            </p>
            {row('Calories not\xE9es (4 sem.)', Math.min(a.nK, 14) + ' / 14 jours')}
            {row('Pes\xE9es', Math.min(a.nW, 4) + ' / 4')}
            {row('P\xE9riode couverte par les pes\xE9es', Math.min(a.span, 14) + ' / 14 jours')}
            {!h.bodyTracking && (
              <p className="text-[11.5px] acc mt-2">
                Active le suivi du corps (Réglages → Modules) pour noter tes pesées.
              </p>
            )}
            {on &&
              o.adaptKcal > 0 &&
              tg(
                'R\xE9f\xE9rence actuelle ' +
                  fk(o.adaptKcal) +
                  " kcal \xB7 en pause tant qu'il manque des donn\xE9es r\xE9centes.",
              )}
            {help}
          </div>
        );
      let chg = a.chg4 * (Uu === 'lb' ? 2.2046226218 : 1),
        chS =
          (chg >= 0.05 ? '+' : chg <= -0.05 ? '\u2212' : '') +
          Math.abs(Math.round(chg * 10) / 10).toLocaleString(locale()) +
          ' ' +
          Uu,
        d = a.formula ? a.est - a.formula : null,
        kf = Uu === 'lb' ? 2.2046226218 : 1,
        rt = (x) => {
          let y = x * kf;
          return (
            (y >= 0.005 ? '+' : y <= -0.005 ? '\u2212' : '') +
            Math.abs(Math.round(y * 100) / 100).toLocaleString(locale()) +
            ' ' +
            Uu +
            ' / sem.'
          );
        },
        sc = te.scenario || 'maintain',
        gp = te.gap || 0,
        nt2 = Math.round(a.est + gp);
      return (
        <div className="card p-4 mb-2.5 mt-4">
          {hd}
          {nw}
          <div className="flex items-center justify-between gap-2">
            <div className="data text-[30px] leading-none">
              {fk(a.est)} <span className="text-[13px] sub font-normal">kcal / j</span>
            </div>
            <span
              className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full shrink-0"
              style={{
                background: 'var(--hl-b)',
                color: 'var(--ac)',
              }}
            >
              {a.good ? 'Fiabilit\xE9 bonne' : 'Fiabilit\xE9 correcte'}
            </span>
          </div>
          <div className="mt-3">
            {row(
              'Formule',
              a.formula
                ? fk(a.formula) +
                    ' kcal (' +
                    (d > 0 ? '+' : d < 0 ? '\u2212' : '') +
                    fk(Math.abs(d)) +
                    ')'
                : '\u2014',
            )}
            {row('Moyenne mang\xE9e', fk(a.avg) + ' kcal / j')}
            {row('\xC9volution du poids (4 sem.)', chS)}
            {row('Donn\xE9es', a.nK + ' j not\xE9s \xB7 ' + a.nW + ' pes\xE9es')}
          </div>
          <div className="mt-2 pt-2 hl-t">
            {row(
              'Rythme pr\xE9vu (' +
                (sc === 'cut' ? 's\xE8che' : sc === 'bulk' ? 'prise' : 'maintien') +
                ')',
              sc === 'maintain' ? 'stable' : rt((gp * 7) / 7700),
            )}
            {row('Rythme r\xE9el', rt(a.chg4 / 4))}
            {row(
              'Cible avec ce maintien',
              fk(nt2) +
                ' kcal / j' +
                (nt2 !== te.target ? ' (actuelle ' + fk(te.target) + ')' : ''),
            )}
          </div>
          {a.weird && (
            <p
              className="text-[11.5px] mt-3 leading-relaxed"
              style={{
                color: '#E5484D',
              }}
            >
              Écart très grand avec la formule : vérifie tes saisies (jour oublié, erreur de poids)
              avant de l'utiliser.
            </p>
          )}
          {tg(
            on && o.adaptKcal > 0
              ? 'R\xE9f\xE9rence actuelle ' +
                  fk(o.adaptKcal) +
                  ' kcal \xB7 ajust\xE9e chaque lundi (\xB1150 kcal max)'
              : 'Tes calories de r\xE9f\xE9rence partiront de ce maintien au lieu de la formule.',
          )}
          {help}
        </div>
      );
    },
    zzSetCountry = (c, fresh) => {
      let x = COUNTRIES.find((q) => q[0] === c);
      if (!x) return;
      let pl = phoneLanguage(),
        lg = fresh && (pl === 'fr' || i18n.has(pl)) ? pl : x[2];
      (!fresh && (h.unit || 'kg') !== x[3] && zzUnitTo(x[3]),
        b((u) => ({
          ...u,
          country: c,
          lang: lg,
          ...(fresh
            ? {
                unit: x[3],
              }
            : {}),
        })));
    },
    zzLangNote = (c) => {
      let x = COUNTRIES.find((q) => q[0] === c) || COUNTRIES[0],
        lp = h.langPick && h.langPick !== 'auto' ? h.langPick : h.lang || x[2],
        ok = lp === 'fr' || i18n.has(lp);
      return (
        (ok
          ? 'Langue : ' + languageName(lp)
          : 'Langue : ' +
            languageName(lp) +
            " (traduction \u00E0 venir : l'app s'affiche en anglais en attendant)") +
        ' \u00B7 poids en ' +
        (h.unit || x[3])
      );
    },
    zzCtySelect = (val, onCh, st) => (
      <select
        value={val}
        onChange={(o) => onCh(o.target.value)}
        className="tinput"
        style={st}
        aria-label="Pays"
      >
        {sortedCountries().map((x) => (
          <option key={x[0]} value={x[0]}>
            {countryFlag(x[0]) + ' ' + countryName(x[0])}
          </option>
        ))}
      </select>
    ),
    zzLangSelect = () => (
      <select
        value={h.langPick || 'auto'}
        onChange={(o) => {
          let v = o.target.value;
          b((u) => ({
            ...u,
            langPick: v,
          }));
        }}
        className="tinput"
        style={{
          maxWidth: 190,
        }}
        aria-label="Langue"
      >
        {[
          ['auto', 'Automatique (selon le pays)'],
          ...['fr', 'en']
            .concat(i18n.list().filter((l) => l !== 'en'))
            .map((l) => [l, languageName(l)]),
        ].map((o) => (
          <option key={o[0]} value={o[0]}>
            {o[1]}
          </option>
        ))}
      </select>
    ),
    zzTourPages = [
      {
        e: '\u{1F44B}',
        t: 'Bienvenue sur FONTE',
        i: "Ton carnet de muscu : tu notes tes s\u00E9ances, FONTE retient tout et te montre tes progr\u00E8s. Voici l'app, \u00E9cran par \u00E9cran.",
        l: [
          [
            '\u{1F3CB}\uFE0F S\u00E9ance',
            "Ton accueil : ta semaine, ton programme et le bouton pour t'entra\u00EEner.",
          ],
          [
            '\u{1F4C5} Programmes',
            "Tes s\u00E9ances types (Push, Pull, Jambes\u2026) et ta liste d'exercices.",
          ],
          ['\u{1F9D1} Profil', 'Ton historique, tes bilans, ton suivi du corps et tes calories.'],
          [
            '\u{1F465} Amis',
            'Tes amis et le coaching. Visible quand tu es connect\u00E9 \u00E0 ton compte.',
          ],
          [
            '\u2699\uFE0F R\u00E9glages',
            'Apparence, unit\u00E9 kg / lb, et les modules \u00E0 activer ou couper.',
          ],
        ],
        n: 'Tu peux revoir cette visite \u00E0 tout moment : R\u00E9glages \u2192 Visite guid\u00E9e.',
      },
      {
        e: '\u{1F3E0}',
        t: "L'accueil",
        i: "C'est l'onglet S\u00E9ance. Tout ce qui concerne ta semaine est ici.",
        l: [
          [
            'D\u00E9marrer une s\u00E9ance libre',
            'Une s\u00E9ance sans programme : tu ajoutes les exercices au fur et \u00E0 mesure.',
          ],
          ['Programme suivi', 'Ta semaine jour par jour. Le bouton \u25B6 lance la s\u00E9ance.'],
          [
            'Sugg\u00E9r\u00E9e',
            "La prochaine s\u00E9ance dans l'ordre de ton programme, d'apr\u00E8s la derni\u00E8re que tu as faite.",
          ],
          [
            'Objectif de la semaine \u{1F525}',
            'Ton nombre de s\u00E9ances vis\u00E9. Chaque semaine r\u00E9ussie allonge ta s\u00E9rie \u{1F525} ; une semaine rat\u00E9e la remet \u00E0 z\u00E9ro.',
          ],
          [
            'Cette semaine \u00B7 Derni\u00E8re s\u00E9ance',
            'Tes chiffres de la semaine. Touche-les pour ouvrir ton historique.',
          ],
        ],
      },
      {
        e: '\u23F1\uFE0F',
        t: 'Pendant une s\u00E9ance',
        i: 'Tu notes chaque s\u00E9rie au moment o\u00F9 tu la fais.',
        l: [
          [
            'S\u00E9rie et reps',
            "Une rep (r\u00E9p\u00E9tition) = un mouvement. Une s\u00E9rie = un groupe de reps d'affil\u00E9e. Exemple : 8 reps \u00E0 60 kg = 1 s\u00E9rie.",
          ],
          [
            '\u2713 Valider la s\u00E9rie',
            'Touche le rond quand la s\u00E9rie est faite. Seules les s\u00E9ries valid\u00E9es sont enregistr\u00E9es.',
          ],
          [
            'Pr\u00E9c.',
            'Ce que tu as fait la derni\u00E8re fois sur cet exercice : ton rep\u00E8re pour faire un peu mieux.',
          ],
          [
            'RPE',
            "L'effort ressenti, sur 10. RPE 8 = il te restait environ 2 reps. Facultatif (R\u00E9glages \u2192 Entra\u00EEnement).",
          ],
          [
            'Minuteur de repos',
            'Un compte \u00E0 rebours lanc\u00E9 \u00E0 chaque s\u00E9rie valid\u00E9e. \u00C0 activer dans R\u00E9glages \u2192 Entra\u00EEnement.',
          ],
          [
            'Terminer',
            'Enregistre la s\u00E9ance. Si tu oublies, FONTE la cl\u00F4ture seule apr\u00E8s 3 h 30 avec tes s\u00E9ries valid\u00E9es.',
          ],
        ],
        n: 'Astuce : appui long sur un exercice pour le d\u00E9placer.',
      },
      {
        e: '\u{1F4C5}',
        t: 'Les programmes',
        i: "Un programme, c'est ton plan d'entra\u00EEnement, fait de plusieurs s\u00E9ances.",
        l: [
          [
            'Programme et s\u00E9ances',
            'Exemple : le programme \u00AB PPL \u00BB contient 3 s\u00E9ances : Push (pousser), Pull (tirer), Jambes.',
          ],
          [
            'Jours',
            "Assigne chaque s\u00E9ance \u00E0 des jours : ta semaine s'affiche sur l'accueil.",
          ],
          [
            'Suivre',
            "Le programme suivi est celui affich\u00E9 sur l'accueil. Il est surlign\u00E9 dans la liste.",
          ],
          [
            'S\u00E9ance seule',
            "Une s\u00E9ance hors programme (ex. cardio + abdos), lanc\u00E9e d'un tap depuis l'accueil.",
          ],
          [
            'Roulement',
            'Un exercice qui change \u00E0 chaque s\u00E9ance, parmi plusieurs du m\u00EAme muscle. Exemple pour les triceps : barre au front, puis poulie, puis dips.',
          ],
          ['Exos', "Ta biblioth\u00E8que d'exercices. Tu peux cr\u00E9er les tiens."],
          [
            'Partager \u00B7 Importer',
            'Envoie un programme \u00E0 un pote avec un code, ou importe le sien.',
          ],
        ],
      },
      {
        e: '\u{1F9D1}',
        t: 'Ton profil',
        i: 'Tout ton suivi, au m\u00EAme endroit.',
        l: [
          ['Historique', 'Toutes tes s\u00E9ances, par semaine ou par mois.'],
          ["Progression d'un exercice", 'Touche un exercice pour voir sa courbe et tes records.'],
          [
            'Bilans',
            'Chaque semaine : tes am\u00E9liorations, tes points \u00E0 am\u00E9liorer, tes erreurs. Chaque mois : un point plus large (progr\u00E8s, blocages, sommeil, objectifs).',
          ],
          [
            'Suivi du corps',
            'Un relev\u00E9 = ton poids, tes mensurations et des photos. Par jour, ou par semaine avec une moyenne.',
          ],
          [
            'Besoins caloriques',
            'Ton maintien (les calories pour garder ton poids) et ta cible selon ton objectif.',
          ],
          [
            'Compte et cloud',
            "L'ic\u00F4ne en haut du profil : sauvegarde automatique, d\u00E9connexion.",
          ],
        ],
      },
      {
        e: '\u{1F357}',
        t: "L'alimentation",
        i: "Le raccourci est en bas de l'accueil, une fois tes besoins caloriques calcul\u00E9s.",
        l: [
          [
            'S\u00E8che \u00B7 Maintien \u00B7 Prise de masse',
            'Perdre du gras, rester stable, ou prendre du muscle. Ta cible de calories en d\u00E9pend.',
          ],
          ['Calories de r\u00E9f\u00E9rence', 'Ce que tu dois manger par jour selon ton objectif.'],
          [
            'Noter tes calories',
            'Un chiffre par jour. \u00AB Comme hier \u00BB recopie la veille. Un jour non not\u00E9 compte comme ta r\u00E9f\u00E9rence.',
          ],
          [
            'Activit\u00E9 en plus',
            "Un cardio ou un sport en plus de d'habitude augmente ta cible du jour.",
          ],
          [
            'Bilan de la semaine',
            'Surplus (trop mang\u00E9) ou d\u00E9ficit (pas assez). FONTE r\u00E9partit le rattrapage sur les jours restants.',
          ],
          [
            'Maintien adaptatif',
            'Apr\u00E8s 2 \u00E0 3 semaines de calories et de pes\u00E9es, FONTE mesure ton vrai maintien et ajuste ta cible chaque lundi.',
          ],
        ],
      },
      {
        e: '\u{1F465}',
        t: 'Amis et coaching',
        i: "Cr\u00E9e ton pseudo dans l'onglet Amis pour commencer.",
        l: [
          ['Amis', 'Ajoute-les par pseudo et suis leurs s\u00E9ances.'],
          [
            'Coaching',
            "Un coach peut t'envoyer des programmes et g\u00E9rer tes calories. Tu vois ce qu'il voit, et tu peux arr\u00EAter quand tu veux.",
          ],
          [
            'Nutrition',
            'Si ton coach te pr\u00E9pare un plan de repas, un onglet Nutrition appara\u00EEt.',
          ],
        ],
      },
      {
        e: '\u2699\uFE0F',
        t: 'Les r\u00E9glages',
        i: "Adapte FONTE \u00E0 ta fa\u00E7on de t'entra\u00EEner.",
        l: [
          [
            'Modules',
            "Active ou coupe ce dont tu n'as pas besoin : suivi du corps, alimentation, bilans\u2026",
          ],
          ['Unit\u00E9 kg / lb', 'Tes charges et ton poids sont convertis automatiquement.'],
          ['Entra\u00EEnement', 'Minuteur de repos, affichage du RPE.'],
          ['Objectif hebdo', 'Ton nombre de s\u00E9ances vis\u00E9 par semaine.'],
          ['Apparence', "Th\u00E8me sombre, noir ou clair, et couleur d'accent."],
        ],
        n: "C'est tout ! Prochaine \u00E9tape : cr\u00E9e ton programme ou lance une s\u00E9ance libre.",
      },
    ],
    zzTourView = () => {
      if (zzTour == null) return null;
      let P = zzTourPages,
        k = Math.max(0, Math.min(P.length - 1, zzTour)),
        p = P[k],
        last = k === P.length - 1,
        close = () => {
          (zzSetTour(null),
            b((u) => ({
              ...u,
              fsTour: !0,
            })));
        };
      return (
        <div
          className="fixed inset-0 z-[90] flex flex-col"
          style={{
            background: 'var(--bg)',
            color: 'var(--text)',
          }}
        >
          <div
            className="flex flex-col h-full max-w-lg w-full mx-auto"
            style={{
              paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
              paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
            }}
          >
            <div className="flex items-center justify-between px-5">
              <span className="text-[11px] sub">{k + 1 + ' / ' + P.length}</span>
              <button onClick={close} className="text-[13px] sub px-2 py-1 active-dim">
                Passer
              </button>
            </div>
            <div key={k} className="flex-1 overflow-y-auto px-5 pt-4 pb-4">
              <div className="text-[40px] leading-none">{p.e}</div>
              <h2 className="data text-[30px] font-bold mt-3 leading-tight">{p.t}</h2>
              {p.i && <p className="text-[13.5px] sub leading-relaxed mt-2">{p.i}</p>}
              <div className="mt-5 space-y-2">
                {p.l.map((x, j) => (
                  <div key={j} className="card px-4 py-3">
                    <div className="text-[14px] font-semibold">{x[0]}</div>
                    <div className="text-[12.5px] sub leading-relaxed mt-0.5">{x[1]}</div>
                  </div>
                ))}
              </div>
              {p.n && <p className="text-[12px] acc leading-relaxed mt-4">{p.n}</p>}
            </div>
            <div className="px-5">
              <div className="flex justify-center gap-1.5 mb-4">
                {P.map((x, j) => (
                  <button
                    key={j}
                    onClick={() => zzSetTour(j)}
                    aria-label={'Page ' + (j + 1)}
                    className="h-1.5 rounded-full"
                    style={{
                      width: j === k ? 18 : 6,
                      background: j === k ? 'var(--ac)' : 'var(--hairline2)',
                      transition: 'width .2s',
                    }}
                  />
                ))}
              </div>
              <div className="flex gap-2">
                {k > 0 && (
                  <button
                    onClick={() => zzSetTour(k - 1)}
                    className="card px-5 py-3.5 text-[14px] font-semibold active-dim"
                  >
                    Retour
                  </button>
                )}
                <button
                  onClick={() => (last ? close() : zzSetTour(k + 1))}
                  className="btn-ac flex-1 py-3.5 text-[15px]"
                >
                  {last ? "C'est parti" : 'Suivant'}
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    },
    zzFsSteps = () => {
      let st = [
        {
          id: 'tour',
          t: 'D\u00E9couvrir FONTE',
          d: 'Chaque \u00E9cran expliqu\u00E9, en 2 minutes',
          done: !!h.fsTour,
          go: () => zzSetTour(0),
        },
        {
          id: 'prog',
          t: 'Cr\u00E9er ton programme',
          d: 'Tes s\u00E9ances types (Push, Pull, Jambes\u2026)',
          done: n.length > 0,
          go: () => r('programs'),
        },
        {
          id: 'sess',
          t: 'Faire ta premi\u00E8re s\u00E9ance',
          d: "D\u00E9marre-la depuis l'accueil, valide tes s\u00E9ries, termine",
          done: i.length > 0,
          go: () => zzSetTour(2),
        },
        {
          id: 'kcal',
          t: 'Calculer tes besoins caloriques',
          d: 'Ton maintien et ta cible selon ton objectif',
          done: !!te,
          go: () => hg(),
        },
      ];
      return (
        h.bodyTracking &&
          st.push({
            id: 'body',
            t: 'Noter ton poids',
            d: 'Ton premier relev\u00E9 du suivi du corps',
            done: (L.entries || []).length > 0,
            go: () => {
              (r('profile'), He('body'), hx());
            },
          }),
        st
      );
    },
    zzFsCard = () => {
      if (h.fsHide || (h.fsHide === void 0 && i.length >= 5)) return null;
      let st = zzFsSteps(),
        dn = st.filter((x) => x.done).length,
        all = dn === st.length,
        hide = () =>
          b((u) => ({
            ...u,
            fsHide: !0,
          }));
      return (
        <div className="px-5 mt-5">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <span className="lbl">Tes premiers pas</span>
              <div className="flex items-center gap-2">
                <span className="text-[11px] sub">{dn + ' / ' + st.length}</span>
                <button
                  onClick={hide}
                  className="text-[18px] leading-none faint px-1 active-dim"
                  aria-label="Masquer les premiers pas"
                >
                  ×
                </button>
              </div>
            </div>
            <div
              className="h-1.5 rounded-full mt-2.5 mb-3 overflow-hidden"
              style={{
                background: 'var(--surface2)',
              }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: Math.round((dn / st.length) * 100) + '%',
                  background: 'var(--ac)',
                  transition: 'width .3s',
                }}
              />
            </div>
            {all ? (
              <div className="text-center py-2">
                <div className="text-[15px] font-semibold">Tout est prêt 🎉</div>
                <p className="text-[12px] sub mt-1">
                  Tu connais FONTE. La visite reste dispo dans Réglages.
                </p>
                <button onClick={hide} className="btn-ac px-5 py-2.5 mt-3">
                  Masquer
                </button>
              </div>
            ) : (
              <div className="space-y-1.5">
                {st.map((x) => (
                  <button
                    key={x.id}
                    onClick={x.go}
                    className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left active-dim"
                    style={{
                      background: x.done ? 'transparent' : 'var(--surface2)',
                    }}
                  >
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[12px] font-bold"
                      style={
                        x.done
                          ? {
                              background: 'var(--ac)',
                              color: 'var(--onac)',
                            }
                          : {
                              border: '1.5px solid var(--hairline2)',
                            }
                      }
                    >
                      {x.done ? '\u2713' : ''}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div
                        className="text-[13.5px] font-medium"
                        style={
                          x.done
                            ? {
                                textDecoration: 'line-through',
                                opacity: 0.5,
                              }
                            : void 0
                        }
                      >
                        {x.t}
                      </div>
                      {!x.done && <div className="text-[11px] sub mt-0.5">{x.d}</div>}
                    </div>
                    {!x.done && <ChevronRightIcon size={15} className="faint shrink-0" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    },
    zzAlimPage = () => (
      <div
        className="fixed inset-0 z-50 flex flex-col safe-top"
        style={{
          background: 'var(--bg)',
        }}
      >
        <div className="flex-1 overflow-y-auto app-scroll px-5 pb-10 max-w-md mx-auto w-full">
          <div
            className="sticky top-0 z-10 pt-4 pb-2"
            style={{
              background: 'color-mix(in srgb, var(--bg) 88%, transparent)',
            }}
          >
            <button
              onClick={() => zzSetAlim(!1)}
              className="flex items-center gap-1 text-[13px] sub"
            >
              <ChevronLeftIcon size={15} />
              {' Accueil'}
            </button>
          </div>
          <h1 className="data text-[34px] leading-none font-bold mt-2 mb-4">ALIMENTATION</h1>
          <button
            onClick={() => ku(!0)}
            className="card w-full p-4 mb-4 text-left active-dim flex items-center gap-3"
            aria-label="Besoin calorique"
          >
            <div className="flex-1 min-w-0">
              <div className="text-[11px] sub mb-0.5">
                {te
                  ? 'Calories de r\xE9f\xE9rence \xB7 ' +
                    capitalize(zzKPhase()) +
                    (te.adapt ? ' \xB7 adaptatif' : '')
                  : 'Besoin calorique'}
              </div>
              {te ? (
                <div className="data text-[34px] leading-none">
                  {te.target.toLocaleString(locale())}{' '}
                  <span className="text-[13px] sub font-normal">kcal / j</span>
                </div>
              ) : (
                <div className="text-[14px] font-medium acc">Calcule ton besoin calorique</div>
              )}
              {te && te.scenario !== 'maintain' && (
                <div className="text-[11px] faint mt-2">
                  {'Maintien ' +
                    te.tdee.toLocaleString(locale()) +
                    ' kcal' +
                    (te.adapt ? ' (adaptatif)' : '')}
                </div>
              )}
            </div>
            <ChevronRightIcon size={16} className="faint shrink-0" />
          </button>
          {zzKOn() ? (
            zzKcalCard()
          ) : (
            <p className="text-[12px] sub mb-2">
              La saisie des calories est désactivée dans Réglages → Modules. Tes saisies précédentes
              sont conservées.
            </p>
          )}
          {zzAdaptCard()}
        </div>
      </div>
    ),
    zzKPayload = () => {
      if (!zzKOn()) return null;
      let cw = startOfWeek(Date.now()),
        W = [];
      for (let q = 0; q < 12; q++) {
        let d0 = new Date(cw),
          w0 = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - 7 * q).getTime(),
          w = zzKWeek(w0);
        W.push({
          w: w0,
          bal: w.bal,
          logged: w.logged,
          filled: w.filled,
          hasT: w.hasT,
          avg: w.avg,
          act: w.act,
          ...(q < 2
            ? {
                days: w.days.map((x) => ({
                  k: x.k,
                  kcal: x.e ? x.e.kcal : null,
                  act: zzKAct(x.k),
                  past: x.past,
                })),
              }
            : {}),
        });
      }
      return {
        ref: te
          ? {
              target: te.target,
              tdee: te.tdee,
              tdeeF: te.tdeeF,
              adapt: !!te.adapt,
              scenario: te.scenario,
            }
          : null,
        weeks: W,
      };
    },
    zzCoachKcal = (P) => {
      let K = P && P.kcal,
        md = (P && P.modules) || {},
        hd = <div className="lbl mb-1.5">Suivi des calories</div>;
      if (!K || !Array.isArray(K.weeks))
        return (
          <div className="card p-4 mb-3">
            {hd}
            <p className="text-[11.5px] faint leading-relaxed">
              {md.alimOn === !1 || md.kcalOn === !1
                ? 'Il ne note pas ses calories : la saisie est d\xE9sactiv\xE9e dans ses r\xE9glages.'
                : 'Pas encore de donn\xE9es. Elles appara\xEEtront quand il aura ouvert la derni\xE8re version de FONTE et activ\xE9 le module Alimentation.'}
            </p>
          </div>
        );
      let R = K.ref,
        sc = R && R.scenario,
        ph = sc === 'cut' ? 's\xE8che' : sc === 'bulk' ? 'prise de masse' : 'maintien',
        lab = (n) => (Math.abs(n) < 100 ? 'Dans la cible' : n > 0 ? 'Surplus' : 'D\xE9ficit'),
        col = (n) =>
          !R
            ? 'var(--text)'
            : sc === 'cut'
              ? n <= 100
                ? '#5FC48E'
                : '#E5A23D'
              : sc === 'bulk'
                ? n >= -100
                  ? '#5FC48E'
                  : '#E5A23D'
                : Math.abs(n) < 700
                  ? '#5FC48E'
                  : '#E5A23D',
        sub = (w) =>
          w.logged +
          ' j not\xE9' +
          (w.logged > 1 ? 's' : '') +
          (w.filled ? ' \xB7 ' + w.filled + ' j au besoin' : '') +
          (w.avg ? ' \xB7 moy. ' + w.avg.toLocaleString(locale()) + ' / j' : '') +
          (w.act ? ' \xB7 activit\xE9 +' + w.act.toLocaleString(locale()) : ''),
        row = (t, w) =>
          w ? (
            <div className="flex items-center justify-between py-2.5 hl-b">
              <div className="min-w-0 pr-3">
                <div className="text-[12.5px] font-semibold">{t}</div>
                <div className="text-[10.5px] sub mt-0.5">{sub(w)}</div>
              </div>
              <div className="text-right shrink-0">
                <div
                  className="data text-[17px]"
                  style={{
                    color: w.hasT ? col(w.bal) : 'var(--text)',
                  }}
                >
                  {w.hasT ? zzKFmt(w.bal) : w.logged ? '\u2014' : '0 kcal'}
                </div>
                <div className="text-[10.5px] sub">
                  {w.hasT ? lab(w.bal) : w.logged ? 'Besoin non calcul\xE9' : 'Rien de not\xE9'}
                </div>
              </div>
            </div>
          ) : null,
        strip = (t, w) =>
          w && Array.isArray(w.days) ? (
            <div className="mb-2">
              <div className="text-[10.5px] sub mb-1">{t}</div>
              <div className="grid grid-cols-7 gap-1">
                {w.days.map((x, q) => (
                  <div
                    key={x.k || q}
                    className="rounded-lg py-1.5 text-center"
                    style={{
                      background: 'var(--surface2)',
                      opacity: x.past ? 1 : 0.35,
                    }}
                  >
                    <div className="text-[10px] font-semibold">
                      {
                        ({
                          en: 'MTWTFSS',
                          es: 'LMXJVSD',
                        }[currentLang] || 'LMMJVSD')[q]
                      }
                    </div>
                    <div className="text-[10px] data">
                      {x.kcal ? (x.kcal / 1e3).toFixed(1).replace('.', ',') + 'k' : '\u2014'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null,
        W0 = K.weeks[0],
        W1 = K.weeks[1];
      return (
        <div className="card p-4 mb-3">
          <div className="flex items-center justify-between mb-2">
            <span className="lbl">Suivi des calories</span>
            <span className="text-[11px] sub">
              {R
                ? 'R\xE9f. ' + ph + ' \xB7 ' + R.target.toLocaleString(locale()) + ' kcal / j'
                : 'Besoin non calcul\xE9'}
            </span>
          </div>
          {strip('Cette semaine', W0)}
          {strip('Semaine derni\xE8re', W1)}
          <div className="mt-1">
            {row('Cette semaine', W0)}
            {row('Semaine derni\xE8re', W1)}
          </div>
          <div className="text-[10.5px] sub mt-3 mb-1">12 dernières semaines</div>
          <div>
            {K.weeks.slice(1).map((w, q) => (
              <div key={q} className="flex items-center justify-between py-1.5 text-[12px]">
                <span className="sub">{weekLabel(w.w)}</span>
                <span
                  className="data"
                  style={{
                    color: w.hasT && w.logged ? col(w.bal) : 'var(--text)',
                  }}
                >
                  {w.logged
                    ? w.hasT
                      ? zzKFmt(w.bal) +
                        (w.avg ? ' \xB7 moy. ' + w.avg.toLocaleString(locale()) + '/j' : '')
                      : w.logged + ' j not\xE9s'
                    : 'aucune saisie'}
                </span>
              </div>
            ))}
          </div>
          <p className="text-[10.5px] faint mt-2 leading-relaxed">
            Un jour qu'il ne note pas compte comme son besoin du jour, selon son objectif.
          </p>
        </div>
      );
    };
  let qw = useMemo(() => {
      let o = new Map();
      return (
        i.forEach((u) => {
          let c = new Set();
          u.exercises.forEach((p) => {
            let m = zzK(p.name, p.equip, p.exId);
            c.has(m) || (c.add(m), o.set(m, (o.get(m) || 0) + 1));
          });
        }),
        o
      );
    }, [i, zzIx]),
    Df = () => {
      if (!d || !d.routineId) return null;
      let o = i.filter((c) => c.routineId === d.routineId);
      return o.length ? o : null;
    },
    Uw = (o) => {
      let u = zzM(o),
        c = [],
        p = Df();
      (p && c.push(p), c.push(i));
      for (let m of c)
        for (let x of m) {
          let w = x.exercises.find((N) => u(N));
          if (w && w.sets.length) return w.sets;
        }
      return null;
    },
    Zg = (o) => {
      let u = zzM(o),
        c = [],
        p = Df();
      (p && c.push(p), c.push(i));
      for (let m of c)
        for (let x of m) {
          let w = x.exercises.find((_) => u(_));
          if (!w) continue;
          let N = w.sessionNote ? String(w.sessionNote).trim() : '';
          return N
            ? {
                note: N,
                date: x.date,
              }
            : null;
        }
      return null;
    },
    qu = (o) => zzLibR(o),
    ex = (o, u) => {
      if (!o || o.kind !== 'rotation' || !o.items || o.items.length === 0) return null;
      let c = (u ?? (o.rotIndex || 0)) % o.items.length;
      return o.items[c];
    },
    $w = (o) => {
      if (o.kind === 'rotation') {
        let p = zzLibR(o);
        return (p && p.muscle) || o.muscle || 'autre';
      }
      let u = qu(o);
      return o.kind === 'cardio' || (u && u.kind === 'cardio')
        ? 'cardio'
        : (u && u.muscle) || o.muscle || 'autre';
    },
    tx = (o) => {
      let u = new Map(),
        c = 0,
        p = 0;
      return (
        o.forEach((x) => {
          let w = $w(x) || 'autre',
            N = Math.max(1, parseInt(x.sets) || 0);
          ((c += 1),
            (p += N),
            u.has(w) ||
              u.set(w, {
                exos: 0,
                sets: 0,
                items: [],
              }));
          let _ = u.get(w);
          ((_.exos += 1),
            (_.sets += N),
            _.items.push({
              name: x.kind === 'rotation' ? x.name : zzDn(x.name, (qu(x) || x).equip),
              sets: N,
            }));
        }),
        {
          rows: [...u.entries()]
            .map(([x, w]) => ({
              id: x,
              label: x === 'cardio' ? 'Cardio' : x === 'autre' ? 'Autre' : zu(x),
              exos: w.exos,
              sets: w.sets,
              items: w.items,
            }))
            .sort((x, w) => w.sets - x.sets),
          totalEx: c,
          totalSets: p,
        }
      );
    },
    qa = (o) => {
      let u = O.find((c) => norm(c.name) === norm(o || ''));
      return u && u.kind === 'cardio'
        ? {
            kind: 'cardio',
            cardioType: u.cardioType || 'tapis',
          }
        : u && u.kind === 'timed'
          ? {
              kind: 'timed',
              cardioType: null,
            }
          : {
              kind: 'strength',
              cardioType: null,
            };
    },
    Il = useMemo(() => {
      let o = startOfWeek(Date.now()),
        u = i.filter((m) => m.date >= o),
        c = u.reduce((m, x) => m + x.exercises.reduce((w, N) => w + N.sets.length, 0), 0),
        p = new Set(u.map((m) => startOfDay(m.date))).size;
      return {
        count: u.length,
        vol: u.reduce((m, x) => m + sessionVolume(x), 0),
        dur: u.reduce((m, x) => m + x.duration, 0),
        sets: c,
        days: p,
      };
    }, [i]),
    Rs = i[0] || null,
    zzWk = (() => {
      let o = startOfWeek(Date.now()),
        lv = d && d.startTime >= o ? d : null,
        ls = lv
          ? (lv.exercises || []).reduce(
              (m, x) => m + (x.sets || []).filter((q) => q && q.done).length,
              0,
            )
          : 0;
      return {
        count: Il.count + (lv ? 1 : 0),
        live: !!lv,
        sets: Il.sets + ls,
        dur: Il.dur + (lv ? Math.max(0, Date.now() - lv.startTime) : 0),
      };
    })(),
    Hw = (o) => {
      let u = o + 6048e5,
        c = i.filter((p) => p.date >= o && p.date < u);
      return {
        count: c.length,
        vol: c.reduce((p, m) => p + sessionVolume(m), 0),
        dur: c.reduce((p, m) => p + m.duration, 0),
      };
    },
    vt = h.goal || {
      type: 'none',
    },
    Un = vt.type === 'program' ? n.find((o) => o.id === vt.programId) : null;
  useEffect(() => {
    vt.type === 'program' &&
      h.followedProgramId &&
      vt.programId !== h.followedProgramId &&
      b((o) => ({
        ...o,
        goal: {
          ...o.goal,
          programId: h.followedProgramId,
        },
      }));
  }, [h.followedProgramId, vt.type]);
  let Ff = (o) => {
      let u = o + 6048e5,
        c = i.filter((p) => p.date >= o && p.date < u);
      if (vt.type === 'count') {
        let p = Math.max(1, vt.target || 4);
        return {
          done: c.length,
          target: p,
          met: c.length >= p,
        };
      }
      if (vt.type === 'program' && Un) {
        let p = new Set(Un.routines.map((N) => N.id)),
          m = new Map(Un.routines.map((N) => [norm(N.name), 'r:' + N.id])),
          x = new Set();
        c.forEach((N) => {
          if (N.routineId && p.has(N.routineId)) {
            x.add('r:' + N.routineId);
            return;
          }
          if (N.routineId && zzRtIds.has(N.routineId)) return;
          N.name && m.has(norm(N.name)) && x.add(m.get(norm(N.name)));
        });
        let w = Un.routines.length || 1;
        return {
          done: x.size,
          target: w,
          met: x.size >= w,
        };
      }
      return null;
    },
    dt = useMemo(() => (vt.type === 'none' ? null : Ff(startOfWeek(Date.now()))), [i, h.goal, n]),
    $n = useMemo(() => {
      if (vt.type === 'none') return 0;
      let o = startOfWeek(Date.now()),
        u = 0,
        c = o,
        p = Ff(o);
      (!p || !p.met) && (c = o - 7 * 864e5);
      for (let m = 0; m < 260; m++) {
        let x = Ff(c);
        if (x && x.met) (u++, (c -= 7 * 864e5));
        else break;
      }
      return u;
    }, [i, h.goal, n]),
    Hn = useMemo(() => {
      let o = Date.now(),
        u = o - 425 * 864e5,
        c = o - 305 * 864e5,
        p = o - 60 * 864e5,
        m = (v, k) => (v > 0 && k > 0 ? v * (1 + k / 30) : 0),
        x = {},
        w = {};
      for (let v of i) {
        let k = v.date >= u && v.date <= c,
          P = v.date >= p;
        if (!(!k && !P))
          for (let A of v.exercises || [])
            for (let R of A.sets || []) {
              let q = m(R.weight, R.reps);
              if (q <= 0) continue;
              let F = zzK(A.name, A.equip, A.exId),
                re = k ? x : w;
              (!re[F] || q > re[F].er) &&
                (re[F] = {
                  er: q,
                  name: zzDn(A.name, A.equip),
                  weight: R.weight,
                  reps: R.reps,
                });
            }
      }
      let N = Object.keys(x)
        .filter((v) => w[v] && w[v].er > x[v].er)
        .map((v) => ({
          old: x[v],
          now: w[v],
          gain: (w[v].er - x[v].er) / x[v].er,
        }))
        .sort((v, k) => k.gain - v.gain);
      if (!N.length) return null;
      let _ = Math.floor(o / (7 * 864e5));
      return N[_ % N.length];
    }, [i, zzIx]),
    Vn = (o) =>
      o === 'cardio'
        ? {
            min: '',
            sec: '',
            speed: '',
            incline: '',
            done: !1,
          }
        : o === 'timed'
          ? {
              min: '',
              sec: '',
              done: !1,
            }
          : {
              weight: '',
              reps: '',
              rpe: '',
              done: !1,
            },
    Of = (o, u) =>
      o
        ? u === 'cardio'
          ? [o.min, o.sec, o.speed].some((c) => c !== '' && c != null)
          : u === 'timed'
            ? [o.min, o.sec].some((c) => c !== '' && c != null)
            : o.weight !== '' && o.weight != null && o.reps !== '' && o.reps != null
        : !1,
    Vw = (o, u) => ({
      id: uid(),
      name: o ? o.name : 'S\xE9ance libre',
      program: u || null,
      routineId: o ? o.id : null,
      startTime: Date.now(),
      rest: null,
      exercises: o
        ? o.exercises.map((c) => {
            let p = zzLibR(c);
            if (p && p.kind === 'rotation' && p.items && p.items.length) {
              let _ = ex(p),
                v = _.kind === 'cardio' ? 'cardio' : _.kind === 'timed' ? 'timed' : 'strength',
                k = zzLib(_),
                P = v === 'cardio',
                A = v === 'timed',
                R = c.target || {};
              return {
                id: uid(),
                exId: k ? k.id : null,
                name: _.name,
                kind: v,
                cardioType: _.cardioType || (k && k.cardioType) || null,
                equip: (k && k.equip) || _.equip || null,
                muscle: p.muscle || null,
                rotId: p.id,
                rotName: p.name,
                rest: c.rest,
                tempo: c.tempo || '',
                linked: !!c.linked,
                sessionNote: '',
                target: c.target || null,
                sets: Array.from(
                  {
                    length: Math.max(1, parseInt(c.sets) || (P || A ? 1 : 3)),
                  },
                  () =>
                    P
                      ? {
                          min: R.min || '',
                          sec: R.sec || '',
                          speed: R.speed || '',
                          incline: R.incline || '',
                          done: !1,
                        }
                      : A
                        ? {
                            min: R.min || '',
                            sec: R.sec || '',
                            done: !1,
                          }
                        : Vn('strength'),
                ),
              };
            }
            let m = qa(c.name),
              x = m.kind === 'cardio',
              w = m.kind === 'timed',
              N = c.target || {};
            return {
              id: uid(),
              exId: (zzLib(c) || {}).id || c.exId || null,
              name: (zzLib(c) || c).name,
              kind: m.kind,
              cardioType: m.cardioType,
              equip: (zzLib(c) || {}).equip || c.equip || null,
              muscle: c.muscle || null,
              rest: c.rest,
              tempo: c.tempo || '',
              linked: !!c.linked,
              sessionNote: '',
              target: c.target || null,
              sets: Array.from(
                {
                  length: Math.max(1, parseInt(c.sets) || (x || w ? 1 : 3)),
                },
                () =>
                  x
                    ? {
                        min: N.min || '',
                        sec: N.sec || '',
                        speed: N.speed || '',
                        incline: N.incline || '',
                        done: !1,
                      }
                    : w
                      ? {
                          min: N.min || '',
                          sec: N.sec || '',
                          done: !1,
                        }
                      : Vn('strength'),
              ),
            };
          })
        : [],
    }),
    Wn = (o, u) => {
      let c = Vw(o, u);
      d ? vu(c) : ((pf.current = !0), (br.current = 0), g(c), hr(!1), _f('carnet'), r('workout'));
    },
    ax = () => {
      let o = (Xc || '').trim();
      if (!o) {
        Yo(null);
        return;
      }
      let u = uid(),
        c = uid();
      (l((p) => [
        ...p,
        {
          id: u,
          name: o,
          solo: !0,
          routines: [
            {
              id: c,
              name: o,
              exercises: [],
            },
          ],
        },
      ]),
        Yo(null),
        Za('programs'),
        at({
          programId: u,
          routineId: c,
        }),
        r('programs'));
    },
    sx = (o) => {
      let u = new Set();
      o.routines.forEach((w) =>
        w.exercises.forEach((N) => {
          let L = zzLibR(N);
          L &&
            (u.add(L.id),
            L.kind === 'rotation' &&
              (L.items || []).forEach((q) => {
                let I = zzLib(q);
                I && u.add(I.id);
              }));
        }),
      );
      let c = O.filter((w) => u.has(w.id)),
        p = new Set(c.map((w) => w.muscle).filter(Boolean)),
        m = he.filter((w) => p.has(w.id)),
        x = encodeShareCode({
          t: 'program',
          v: 1,
          program: o,
          exercises: c,
          muscles: m,
        });
      x && (dw(o.name), Qc(x));
    },
    Ww = () => {
      let o = decodeShareCode(Yc);
      if (!o || o.t !== 'program' || !o.program) {
        ba({
          ok: !1,
          text: 'Code invalide. V\xE9rifie que tu as bien coll\xE9 tout le code.',
        });
        return;
      }
      let u = {},
        c = [];
      (o.muscles || []).forEach((P) => {
        let A = oa.find((R) => norm(R.l) === norm(P.l));
        if (A) u[P.id] = A.id;
        else {
          let R = 'm_' + uid();
          ((u[P.id] = R),
            c.push({
              id: R,
              l: P.l,
            }));
        }
      });
      let p = {},
        m = [];
      (o.exercises || []).forEach((P) => {
        let A = zzClash(
          {
            ...P,
            id: '__imp__',
            kind: P.kind || 'strength',
            equip: P.equip || ((P.kind || 'strength') === 'strength' ? 'autre' : null),
          },
          [...O, ...m],
        );
        if (A) {
          ((p[norm(P.name) + '|' + (P.equip || '')] = A.id), P.id && (p['#' + P.id] = A.id));
          return;
        }
        let R = uid(),
          q = P.muscle && u[P.muscle] ? u[P.muscle] : P.muscle;
        (m.push({
          id: R,
          name: P.name,
          kind: P.kind || 'strength',
          muscle: q || (P.kind === 'cardio' ? null : 'autre'),
          equip: P.equip || (P.kind === 'strength' ? 'autre' : null),
          cardioType: P.cardioType || null,
          ...(P.kind === 'rotation'
            ? {
                items: (P.items || []).map((q) => ({
                  name: q.name,
                  kind: q.kind || 'strength',
                  equip: q.equip || null,
                })),
                rotIndex: 0,
              }
            : {}),
        }),
          (p[norm(P.name) + '|' + (P.equip || '')] = R),
          P.id && (p['#' + P.id] = R));
      });
      let x = o.program.name || 'Programme import\xE9',
        w = x;
      n.some((P) => norm(P.name) === norm(w)) && (w = x + ' (import\xE9)');
      let N = 2;
      for (; n.some((P) => norm(P.name) === norm(w));) w = `${x} (import\xE9 ${N++})`;
      let _ = {
        id: uid(),
        name: w,
        solo: !!o.program.solo,
        routines: (o.program.routines || []).map((P) => ({
          id: uid(),
          name: P.name,
          exercises: (P.exercises || []).map((A) => ({
            ...A,
            exId:
              (A.exId && p['#' + A.exId]) ||
              p[norm(A.name) + '|' + (A.equip || '')] ||
              Object.keys(p)
                .filter((k) => k.indexOf(norm(A.name) + '|') === 0)
                .map((k) => p[k])[0] ||
              null,
          })),
        })),
      };
      (c.length && $e((P) => [...P, ...c]),
        m.length && le((P) => [...P, ...m]),
        l((P) => [...P, _]));
      let v = _.routines.length,
        k = m.length;
      (pu(''),
        Zo(!1),
        ba({
          ok: !0,
          text: `\xAB ${w} \xBB import\xE9${v > 1 ? ` \xB7 ${v} s\xE9ances` : ''}${k > 0 ? ` \xB7 ${k} nouvel${k > 1 ? 's' : ''} exercice${k > 1 ? 's' : ''}` : ''}.`,
        }));
    },
    Gw = async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText)
          (await navigator.clipboard.writeText(Jc), el('Copi\xE9 !'));
        else throw new Error();
      } catch {
        el('S\xE9lectionne le code puis copie-le.');
      }
      setTimeout(() => el(null), 2e3);
    },
    Kw = () => {
      (zzFreeze(O.filter(isStarterExercise).map((u) => u.id)),
        le((o) => o.filter((u) => !isStarterExercise(u))));
    },
    rx = () => {
      le((o) => {
        let c = buildStarterExercises().filter((p) => !zzClash(p, o));
        return [...o, ...c];
      });
    },
    Bf = O.filter((o) => isStarterExercise(o)).length,
    Mt = (o) => g((u) => u && o(structuredClone(u))),
    zzRecOf = (L0) => {
      let sn = new Set(),
        out = [];
      for (let w of i || [])
        for (let x of w.exercises || []) {
          let k = x.exId || x.name;
          if (sn.has(k)) continue;
          sn.add(k);
          let m = (L0 || []).find((q) => (x.exId && q.id === x.exId) || q.name === x.name);
          if (m && m.kind !== 'rotation' && (out.push(m), out.length >= 8)) return out;
        }
      return out;
    },
    zzPrevBest = (o) => {
      let u = zzM(o),
        r = {
          w: 0,
          vol: 0,
          n: 0,
        };
      for (let q of i || []) {
        let m = (q.exercises || []).find((x) => u(x));
        if (!m) continue;
        let sv = 0,
          any = !1;
        ((m.sets || []).forEach((x) => {
          x.weight > 0 &&
            x.reps > 0 &&
            ((any = !0), (sv += x.weight * x.reps), x.weight > r.w && (r.w = x.weight));
        }),
          any && (r.n++, sv > r.vol && (r.vol = sv)));
      }
      return r;
    },
    zzPrF = (t) => {
      let U = h.unit || 'kg',
        r = (n) => (Math.round(n * 10) / 10).toLocaleString(locale()),
        R = (n) => Math.round(n).toLocaleString(locale());
      return t.k === 'v'
        ? R(t.v) + ' ' + U + ' (+' + R(t.d) + ')'
        : r(t.v) + ' ' + U + ' (+' + r(t.d) + ')';
    },
    Xw = (o, u, c) => Mt((p) => (Object.assign(p.exercises[o].sets[u], c), p)),
    Jw = (o, u) => Mt((c) => (Object.assign(c.exercises[o], u), c)),
    zzRg = (o, u) => {
      try {
        let ex = d && d.exercises[o];
        if (!ex || ex.kind !== 'strength') return;
        let st = ex.sets[u];
        if (!st || st.done) return;
        let tg = ex.target || {},
          lo = parseFloat(tg.repLo) || 0,
          hi = parseFloat(tg.repHi) || 0,
          top = hi || lo;
        if (!(top > 0)) return;
        let ss = ex.sets.map((q, i) =>
          i === u
            ? {
                ...q,
                done: !0,
              }
            : q,
        );
        if (!ss.every((q) => q.done && (parseFloat(q.reps) || 0) >= top)) return;
        let rg = lo && hi && lo !== hi;
        zzSetToast({
          name: ex.name + (rg ? ' \u2014 fourchette valid\u00e9e' : ' \u2014 objectif atteint'),
          text: `Toutes tes s\u00e9ries \u00e0 ${top} reps ou plus : monte la charge la prochaine fois.`,
          act: null,
        });
        try {
          navigator.vibrate && navigator.vibrate([40, 60, 40]);
        } catch (_) {}
        zzToastT.current && clearTimeout(zzToastT.current);
        zzToastT.current = setTimeout(() => zzSetToast(null), 6e3);
      } catch (_) {}
    },
    Qw = (o, u) => (
      zzRg(o, u),
      Mt((c) => {
        let p = c.exercises[o].sets[u];
        if (((p.done = !p.done), p.done && (c.lastSetAt = Date.now()), p.done && h.restOn)) {
          let m = c.exercises[o].rest,
            x = m === 0 ? null : typeof m == 'number' ? m : h.restTarget || 90;
          c.rest = x
            ? {
                startedAt: Date.now(),
                duration: x,
                buzzed: !1,
              }
            : null;
        }
        return c;
      })
    ),
    nx = (o) =>
      Mt(
        (u) => (
          u.rest && ((u.rest.duration = Math.max(5, u.rest.duration + o)), (u.rest.buzzed = !1)),
          u
        ),
      ),
    Yw = () => Mt((o) => ((o.rest = null), o)),
    Zw = (o) =>
      Mt((u) => {
        let c = u.exercises[o],
          p = qa(c.name).kind,
          m = c.sets[c.sets.length - 1],
          x = Vn(p);
        return (
          m &&
            (p === 'cardio'
              ? ((x.min = m.min ?? ''),
                (x.sec = m.sec ?? ''),
                (x.speed = m.speed ?? ''),
                (x.incline = m.incline ?? ''))
              : p === 'timed'
                ? ((x.min = m.min ?? ''), (x.sec = m.sec ?? ''))
                : (x.weight = m.weight ?? '')),
          c.sets.push(x),
          u
        );
      }),
    ek = (o) => Mt((u) => (u.exercises[o].sets.length > 1 && u.exercises[o].sets.pop(), u)),
    tk = (o) => {
      (Mt((u) => (u.exercises.splice(o, 1), u)), ya(null));
    },
    ox = (o, u, c, p) => {
      c && le((x) => [...x, o]);
      let m =
        o.kind === 'strength' && p && (p.repLo || p.repHi || p.rpe)
          ? {
              repLo: p.repLo || '',
              repHi: p.repHi || '',
              rpe: p.rpe || '',
            }
          : null;
      if (o.kind === 'rotation' && o.items && o.items.length) {
        let x = ex(o),
          w = x.kind === 'cardio' ? 'cardio' : x.kind === 'timed' ? 'timed' : 'strength',
          N = zzLib(x);
        (Mt(
          (_) => (
            _.exercises.push({
              id: uid(),
              exId: N ? N.id : null,
              name: x.name,
              kind: w,
              cardioType: x.cardioType || (N && N.cardioType) || null,
              equip: (N && N.equip) || x.equip || null,
              muscle: o.muscle || null,
              rotId: o.id,
              rotName: o.name,
              linked: !1,
              tempo: '',
              sessionNote: '',
              target: m,
              sets: Array.from(
                {
                  length: u || 3,
                },
                () => Vn(w),
              ),
            }),
            _
          ),
        ),
          va(!1));
        return;
      }
      (Mt(
        (x) => (
          x.exercises.push({
            id: uid(),
            exId: o.id,
            name: o.name,
            kind: o.kind,
            cardioType: o.cardioType,
            equip: o.equip || null,
            muscle: o.muscle || null,
            linked: !1,
            tempo: '',
            sessionNote: '',
            target: m,
            sets: Array.from(
              {
                length: u,
              },
              () => Vn(o.kind),
            ),
          }),
          x
        ),
      ),
        va(!1));
    },
    ak = (o, u, c, p) => {
      c && le((x) => [...x, o]);
      let m =
        o.kind === 'strength' && p && (p.repLo || p.repHi || p.rpe)
          ? {
              repLo: p.repLo || '',
              repHi: p.repHi || '',
              rpe: p.rpe || '',
            }
          : null;
      cr &&
        (cr.type === 'workout'
          ? Mt((x) => {
              let w = x.exercises[cr.index];
              return (
                w &&
                  (x.exercises[cr.index] = {
                    id: uid(),
                    exId: o.id,
                    name: o.name,
                    kind: o.kind,
                    cardioType: o.cardioType,
                    equip: o.equip || null,
                    muscle: o.muscle || null,
                    linked: w.linked || !1,
                    tempo: '',
                    sessionNote: '',
                    target: m,
                    sets: Array.from(
                      {
                        length: Math.max(1, u || (w.sets ? w.sets.length : 1)),
                      },
                      () => Vn(o.kind),
                    ),
                  }),
                x
              );
            })
          : cr.type === 'routine' &&
            Q &&
            ve &&
            Dt(Q.id, ve.id, (x) => ({
              ...x,
              exercises: x.exercises.map((w, N) =>
                N === cr.index
                  ? {
                      name: o.name,
                      exId: o.id,
                      sets: w.sets,
                      linked: w.linked || !1,
                      tempo: '',
                      kind: o.kind,
                      cardioType: o.cardioType,
                      equip: o.equip || null,
                      muscle: o.muscle || null,
                      ...(m
                        ? {
                            target: m,
                          }
                        : {}),
                    }
                  : w,
              ),
            })),
        fu(null));
    },
    jf = (o) => {
      Tn === 'workout'
        ? Mt((u) => ((u.exercises = o.map((c) => u.exercises[c])), u))
        : Tn === 'routine' && Q && ve
          ? Dt(Q.id, ve.id, (u) => ({
              ...u,
              exercises: o.map((c) => u.exercises[c]),
            }))
          : Tn === 'routines' &&
            Q &&
            Ar(Q.id, (u) => ({
              ...u,
              routines: o.map((c) => u.routines[c]),
            }));
    },
    Gn = useMemo(() => {
      if (!d) return null;
      let o = 0,
        u = 0,
        c = 0;
      return (
        d.exercises.forEach((p) => {
          let m = qa(p.name).kind;
          p.sets.forEach((x) => {
            x.done &&
              (o++,
              m === 'cardio' || m === 'timed'
                ? (c += (parseFloat(x.min) || 0) * 60 + (parseFloat(x.sec) || 0))
                : (u += (parseFloat(x.weight) || 0) * (parseFloat(x.reps) || 0)));
          });
        }),
        {
          sets: o,
          volume: u,
          timeSec: c,
        }
      );
    }, [d]),
    sk = () => {
      if (!d) return null;
      for (let o of n)
        for (let u of o.routines)
          if (d.routineId ? u.id === d.routineId : o.name === d.program && u.name === d.name)
            return {
              program: o,
              routine: u,
            };
      return null;
    },
    rk = () =>
      d.exercises.map((o) => {
        let u = qa(o.name),
          zR = o.rotId ? zzIx.byId.get(o.rotId) : null,
          zL = zR ? null : zzLib(o);
        return {
          ...(zR
            ? {
                name: zR.name,
                exId: zR.id,
                kind: 'rotation',
                cardioType: null,
                equip: null,
                muscle: zR.muscle || null,
              }
            : {
                name: o.name,
                exId: zL ? zL.id : o.exId || null,
                equip: (zL ? zL.equip : o.equip) || null,
                muscle: (zL ? zL.muscle : o.muscle) || null,
              }),
          sets: Math.max(1, o.sets.length),
          linked: !!o.linked,
          tempo: o.tempo || '',
          ...(zR
            ? {}
            : {
                kind: u.kind,
                cardioType: u.cardioType,
              }),
          ...(o.rest !== void 0
            ? {
                rest: o.rest,
              }
            : {}),
          ...(o.target
            ? {
                target: o.target,
              }
            : {}),
        };
      }),
    lx = (o) =>
      JSON.stringify(
        o.map((u) => [
          zzRk(u),
          Math.max(1, parseInt(u.sets) || 1),
          !!u.linked,
          u.tempo || '',
          u.rest === void 0 ? 'def' : u.rest,
        ]),
      ),
    Ms =
      tg && d
        ? (() => {
            let o = sk();
            if (!o) return null;
            let u = rk();
            return lx(u) !== lx(o.routine.exercises)
              ? {
                  src: o,
                  shape: u,
                }
              : null;
          })()
        : null,
    nk = () => {
      if (!Ms) return [];
      let o = Ms.src.routine.exercises || [],
        u = Ms.shape || [],
        c = (v) => new Map(v.map((k) => [zzRk(k), k])),
        p = c(o),
        m = c(u),
        x = (v) => (v == null ? 'par d\xE9faut' : v === 0 ? 'aucun' : formatSeconds(v)),
        w = [];
      (u.forEach((v) => {
        p.has(zzRk(v)) ||
          w.push({
            t: 'add',
            s: `${zzDn(v.name, v.equip)} ajout\xE9 \xB7 ${v.sets} s\xE9rie${v.sets > 1 ? 's' : ''}`,
          });
      }),
        o.forEach((v) => {
          m.has(zzRk(v)) ||
            w.push({
              t: 'del',
              s: `${zzDn(v.name, v.equip)} retir\xE9`,
            });
        }),
        u.forEach((v) => {
          let k = p.get(zzRk(v));
          if (!k) return;
          let P = Math.max(1, parseInt(k.sets) || 1);
          (P !== v.sets &&
            w.push({
              t: 'mod',
              s: `${zzDn(v.name, v.equip)} \xB7 ${P} \u2192 ${v.sets} s\xE9ries`,
            }),
            (k.tempo || '') !== (v.tempo || '') &&
              w.push({
                t: 'mod',
                s: `${zzDn(v.name, v.equip)} \xB7 tempo ${k.tempo || '\u2014'} \u2192 ${v.tempo || '\u2014'}`,
              }),
            (k.rest ?? null) !== (v.rest ?? null) &&
              w.push({
                t: 'mod',
                s: `${zzDn(v.name, v.equip)} \xB7 repos ${x(k.rest)} \u2192 ${x(v.rest)}`,
              }),
            !!k.linked != !!v.linked &&
              w.push({
                t: 'mod',
                s: `${zzDn(v.name, v.equip)} \xB7 ${v.linked ? 'mis en superset' : 'retir\xE9 du superset'}`,
              }));
        }));
      let N = o
          .map((v) => zzRk(v))
          .filter((v) => m.has(v))
          .join('|'),
        _ = u
          .map((v) => zzRk(v))
          .filter((v) => p.has(v))
          .join('|');
      return (
        N !== _ &&
          w.push({
            t: 'mod',
            s: 'Ordre des exercices modifi\xE9',
          }),
        w
      );
    },
    ok = () => {
      sg &&
        Ms &&
        Dt(Ms.src.program.id, Ms.src.routine.id, (x) => ({
          ...x,
          exercises: Ms.shape,
        }));
      let o = d.exercises
          .map((x) => {
            let w = qu(x),
              N = w
                ? {
                    kind:
                      w.kind === 'cardio' ? 'cardio' : w.kind === 'timed' ? 'timed' : 'strength',
                    cardioType: w.kind === 'cardio' ? w.cardioType || 'tapis' : null,
                  }
                : qa(x.name);
            return {
              name: x.name,
              exId: w ? (w.kind !== 'rotation' ? w.id : null) : x.exId || null,
              equip: (w && w.equip) || x.equip || null,
              sessionNote: x.sessionNote || null,
              sets: x.sets
                .filter((_) => _.done || (tf && Of(_, N.kind)))
                .map((_) =>
                  N.kind === 'cardio'
                    ? {
                        min: parseFloat(_.min) || 0,
                        sec: parseFloat(_.sec) || 0,
                        speed: parseFloat(_.speed) || 0,
                        ...(N.cardioType !== 'escalier'
                          ? {
                              incline: parseFloat(_.incline) || 0,
                            }
                          : {}),
                      }
                    : N.kind === 'timed'
                      ? {
                          durSec: (parseFloat(_.min) || 0) * 60 + (parseFloat(_.sec) || 0),
                        }
                      : {
                          weight: parseFloat(_.weight) || 0,
                          reps: parseFloat(_.reps) || 0,
                          rpe:
                            _.rpe === '' || _.rpe == null
                              ? null
                              : Math.max(
                                  0,
                                  Math.min(10, parseFloat(String(_.rpe).replace(',', '.')) || 0),
                                ),
                        },
                ),
            };
          })
          .filter((x) => x.sets.length),
        u = 0,
        c = 0,
        p = [];
      (o.forEach((x) => {
        if (((u += x.sets.length), !x.sets.some((v) => v.weight > 0 && v.reps > 0))) return;
        let w = xx(x),
          N = null,
          _ = 0,
          zW = 0,
          zV = 0;
        x.sets.forEach((v) => {
          if (v.weight > 0 && v.reps > 0) {
            ((c += v.weight * v.reps), (zV += v.weight * v.reps), v.weight > zW && (zW = v.weight));
            let k = $u(v.weight, v.reps);
            k > _ && ((_ = k), (N = v));
          }
        });
        let zP = zzPrevBest(x);
        if (N && zP.n > 0) {
          let zT = [];
          (zW > zP.w &&
            zT.push({
              k: 'w',
              v: zW,
              d: zW - zP.w,
            }),
            _ > w &&
              w > 0 &&
              zT.push({
                k: 'e',
                v: _,
                d: _ - w,
              }),
            zP.vol > 0 &&
              zV > zP.vol &&
              zT.push({
                k: 'v',
                v: zV,
                d: zV - zP.vol,
              }),
            zT.length &&
              p.push({
                name: zzDn(x.name, x.equip),
                weight: N.weight,
                reps: N.reps,
                types: zT,
              }));
        }
      }),
        Zh({
          name: d.name,
          duration: Date.now() - d.startTime,
          sets: u,
          volume: Math.round(c),
          prs: p,
        }),
        f((x) => [
          {
            id: d.id,
            name: d.name,
            program: d.program,
            routineId: d.routineId || null,
            date: d.startTime,
            duration: Date.now() - d.startTime,
            review: ag.trim() || null,
            exercises: o,
          },
          ...x,
        ]));
      let m = new Set(d.exercises.filter((x) => x.rotId).map((x) => x.rotId));
      (m.size &&
        le((x) =>
          x.map((w) =>
            m.has(w.id) && w.kind === 'rotation'
              ? {
                  ...w,
                  rotIndex: (w.rotIndex || 0) + 1,
                }
              : w,
          ),
        ),
        g(null),
        pr(!1),
        sf(''),
        hr(!1));
    },
    lk = 3 * 36e5,
    ik = 30 * 6e4,
    ix = 2 * 36e5,
    ux = (o) => (o?.snoozeUntil ? o.snoozeUntil : (o?.startTime || 0) + lk),
    zf = (o) => ux(o) + ik,
    dx = () => {
      if (!d) return;
      let o = d.exercises
        .map((c) => {
          let p = qu(c),
            m = p
              ? {
                  kind: p.kind === 'cardio' ? 'cardio' : p.kind === 'timed' ? 'timed' : 'strength',
                  cardioType: p.kind === 'cardio' ? p.cardioType || 'tapis' : null,
                }
              : qa(c.name);
          return {
            name: c.name,
            exId: p ? (p.kind !== 'rotation' ? p.id : null) : c.exId || null,
            equip: (p && p.equip) || c.equip || null,
            sessionNote: c.sessionNote || null,
            sets: c.sets
              .filter((x) => x.done)
              .map((x) =>
                m.kind === 'cardio'
                  ? {
                      min: parseFloat(x.min) || 0,
                      sec: parseFloat(x.sec) || 0,
                      speed: parseFloat(x.speed) || 0,
                      ...(m.cardioType !== 'escalier'
                        ? {
                            incline: parseFloat(x.incline) || 0,
                          }
                        : {}),
                    }
                  : m.kind === 'timed'
                    ? {
                        durSec: (parseFloat(x.min) || 0) * 60 + (parseFloat(x.sec) || 0),
                      }
                    : {
                        weight: parseFloat(x.weight) || 0,
                        reps: parseFloat(x.reps) || 0,
                        rpe:
                          x.rpe === '' || x.rpe == null
                            ? null
                            : Math.max(
                                0,
                                Math.min(10, parseFloat(String(x.rpe).replace(',', '.')) || 0),
                              ),
                      },
              ),
          };
        })
        .filter((c) => c.sets.length);
      if (!o.length) {
        (hu({
          name: d.name,
          saved: !1,
        }),
          g(null),
          hr(!1));
        return;
      }
      let u = d.lastSetAt ? d.lastSetAt + 5 * 6e4 : Date.now();
      (f((c) => [
        {
          id: d.id,
          name: d.name,
          program: d.program,
          routineId: d.routineId || null,
          date: d.startTime,
          duration: Math.max(6e4, u - d.startTime),
          review: null,
          autoClosed: !0,
          exercises: o,
        },
        ...c,
      ]),
        hu({
          name: d.name,
          saved: !0,
          sets: o.reduce((c, p) => c + p.sets.length, 0),
        }),
        g(null),
        hr(!1),
        pr(!1));
    },
    uk = () => {
      Mt((o) => ((o.snoozeUntil = Date.now() + ix), o));
    },
    cx = () => {
      (g(null), pr(!1), sf(''), hr(!1));
    },
    zzUnitTo = (o) => {
      let q0 = h.unit || 'kg';
      if (o === q0) return;
      let k = o === 'lb' ? 2.2046226218 : 0.45359237,
        st = o === 'lb' ? 10 : 20,
        cv = (v) => {
          if (v == null || v === '') return v;
          let x = parseFloat(String(v).replace(',', '.'));
          if (!(x > 0)) return v;
          let y = Math.round(x * k * st) / st;
          return typeof v == 'string' ? String(y) : y;
        },
        cs = (t) =>
          t && t.weight != null && t.weight !== ''
            ? {
                ...t,
                weight: cv(t.weight),
              }
            : t,
        ce = (e) =>
          e && Array.isArray(e.sets)
            ? {
                ...e,
                sets: e.sets.map(cs),
              }
            : e;
      (f((q) =>
        (q || []).map((z) =>
          z && Array.isArray(z.exercises)
            ? {
                ...z,
                exercises: z.exercises.map(ce),
              }
            : z,
        ),
      ),
        g((q) =>
          q && Array.isArray(q.exercises)
            ? {
                ...q,
                exercises: q.exercises.map(ce),
              }
            : q,
        ),
        T((q) => ({
          ...q,
          entries: (q.entries || []).map((e) =>
            e
              ? {
                  ...cs(e),
                  ...(Array.isArray(e.weighins)
                    ? {
                        weighins: e.weighins.map(cs),
                      }
                    : {}),
                }
              : e,
          ),
        })),
        b((q) => ({
          ...q,
          unit: o,
          ...(q.tdee && q.tdee.weight != null && q.tdee.weight !== ''
            ? {
                tdee: {
                  ...q.tdee,
                  weight: cv(q.tdee.weight),
                },
              }
            : {}),
        })));
    },
    zzLiveSet =
      (setLiveSync({
        d: d,
        dx: dx,
        sync: (q) => {
          if (!Ig || !cl.current || !G) return;
          if (q) (pl.current && clearTimeout(pl.current), (pl.current = null));
          else if (pl.current) return;
          Wu() !== fl.current && ((fl.current = Wu()), Rx());
        },
      }),
      0),
    Ar = (o, u) => l((c) => c.map((p) => (p.id === o ? u(structuredClone(p)) : p))),
    Dt = (o, u, c) =>
      Ar(o, (p) => ((p.routines = p.routines.map((m) => (m.id === u ? c(m) : m))), p)),
    zzCopyRt = (o, u, c) => {
      let p = n.find((w) => w.id === c);
      if (!p) return;
      let m = uniqueSessionName(p.routines, u.name);
      let w = {
        id: uid(),
        name: m,
        days: (u.days || []).slice(),
        exercises: structuredClone(u.exercises || []),
      };
      (Ar(c, (N) => (N.routines.push(w), N)),
        zzSetCopy(null),
        ba({
          ok: !0,
          text: `\xAB ${m} \xBB copi\xE9e dans \xAB ${p.name} \xBB.`,
        }),
        setTimeout(() => ba(null), 3500));
    },
    fx = (o, u) =>
      D((c) => {
        let p = norm(o),
          m = {
            ...c,
          };
        return (u.trim() ? (m[p] = u) : delete m[p], m);
      }),
    zzRenameExo = (zzOld, zzNew) => {
      let zk = norm(zzOld || ''),
        zn = (zzNew || '').trim();
      if (!zk || !zn || norm(zn) === zk) return;
      let zm = (zx0) =>
        norm(zx0.name) === zk
          ? {
              ...zx0,
              name: zn,
            }
          : zx0;
      le((zl) =>
        zl.map((ze0) => {
          let zr =
            norm(ze0.name) === zk
              ? {
                  ...ze0,
                  name: zn,
                }
              : ze0;
          return zr.kind === 'rotation' && Array.isArray(zr.items)
            ? {
                ...zr,
                items: zr.items.map(zm),
              }
            : zr;
        }),
      );
      l((zp) =>
        zp.map((zP) => ({
          ...zP,
          routines: (zP.routines || []).map((zR) => ({
            ...zR,
            exercises: (zR.exercises || []).map(zm),
          })),
        })),
      );
      g((zw) =>
        zw && Array.isArray(zw.exercises)
          ? {
              ...zw,
              exercises: zw.exercises.map(zm),
            }
          : zw,
      );
      f((zh) =>
        zh.map((zs) => ({
          ...zs,
          exercises: (zs.exercises || []).map(zm),
        })),
      );
      D((zv) => {
        if (!zv || zv[zk] === void 0) return zv;
        let zc = {
            ...zv,
          },
          zt = zc[zk];
        return (delete zc[zk], (zc[norm(zn)] = zt), zc);
      });
    },
    dk = (o) => {
      let u = [];
      return (
        o.forEach((c, p) => {
          c.linked && u.length
            ? u[u.length - 1].push({
                ex: c,
                i: p,
              })
            : u.push([
                {
                  ex: c,
                  i: p,
                },
              ]);
        }),
        u
      );
    },
    px = useMemo(() => {
      let o = new Set([startOfWeek(Date.now())]);
      return (j.forEach((u) => o.add(u.weekStart)), [...o].sort((u, c) => c - u));
    }, [j]),
    qf = (o) => {
      let u = j.find((c) => c.weekStart === o);
      (yu(
        u
          ? {
              ...u.fields,
            }
          : {},
      ),
        An(o));
    },
    ck = () => {
      let o = {};
      (WEEK_REVIEW_FIELDS.forEach((u) => {
        let c = (fg[u.id] || '').trim();
        c && (o[u.id] = c);
      }),
        S((u) => {
          let c = u.filter((p) => p.weekStart !== of);
          return Object.keys(o).length
            ? [
                ...c,
                {
                  id: uid(),
                  weekStart: of,
                  fields: o,
                },
              ]
            : c;
        }),
        An(null),
        yu({}));
    };
  (useEffect(() => {
    a !== 'body' ||
      !h.bodyTracking ||
      L.entries.forEach((o) => {
        (o.photoKeys || []).forEach((u) => {
          Ba[u] ||
            window.storage
              .get(u)
              .then((c) => {
                c?.value &&
                  dl((p) => ({
                    ...p,
                    [u]: c.value,
                  }));
              })
              .catch(() => {});
        });
      });
  }, [a, L.entries, h.bodyTracking]),
    useEffect(() => {
      ff.current = !1;
    }, [ze?.index, ze?.type, ze == null]));
  let mx = useRef({});
  (useEffect(() => {
    if (!G || !Ku.length) return;
    let o = setTimeout(() => {
      Ku.forEach((u) => {
        let c = JSON.stringify([u.name, u.routines]);
        mx.current[u.id] !== c && ((mx.current[u.id] = c), Sk(u));
      });
    }, 2500);
    return () => clearTimeout(o);
  }, [n, G?.id]),
    useEffect(() => {
      if (!G) return;
      let o = () => {
        document.visibilityState === 'visible' && (Vu(G.id), ns(G.id), Lx());
      };
      return (
        document.addEventListener('visibilitychange', o),
        window.addEventListener('focus', o),
        () => {
          (document.removeEventListener('visibilitychange', o),
            window.removeEventListener('focus', o));
        }
      );
    }, [G?.id, xe?.id]),
    useEffect(() => {
      G && (Lx(), Vu(G.id));
    }, [xe?.id, G?.id]),
    useEffect(() => {
      O.forEach((o) => {
        let u = zzImgK(o);
        if (yr[u] === void 0) {
          if (!o.imgKey) {
            Dn((c) => ({
              ...c,
              [u]: null,
            }));
            return;
          }
          window.storage
            .get(o.imgKey)
            .then((c) =>
              Dn((p) => ({
                ...p,
                [u]: c?.value || null,
              })),
            )
            .catch(() =>
              Dn((c) => ({
                ...c,
                [u]: null,
              })),
            );
        }
      });
    }, [O]),
    useEffect(() => {
      d &&
        d.exercises.forEach((o) => {
          let c = zzLibR(o);
          if (!c) return;
          let u = zzImgK(c);
          if (yr[u] !== void 0) return;
          if (!c?.imgKey) {
            Dn((p) => ({
              ...p,
              [u]: null,
            }));
            return;
          }
          window.storage
            .get(c.imgKey)
            .then((p) =>
              Dn((m) => ({
                ...m,
                [u]: p?.value || null,
              })),
            )
            .catch(() =>
              Dn((p) => ({
                ...p,
                [u]: null,
              })),
            );
        });
    }, [d?.id, d?.exercises?.length, O]),
    useEffect(() => {
      (a === 'friends' && G && Mu === 'list' && Er(G.id),
        a === 'profile' && G && ts.length > 0 && Ox(ts));
    }, [a]));
  let Uu = () => {
    (fr(null), window.storage.set('gymlog-onboarded', JSON.stringify(!0)).catch(() => {}));
  };
  (useEffect(() => {
    na === 1 && G && fr(2);
  }, [G]),
    useEffect(() => {
      na != null && na >= 2 && (i.length > 0 || n.length > 0) && Uu();
    }, [i, n]));
  let hx = () => {
      if (h.bodyMode === 'week') {
        let o = startOfWeek(Date.now()),
          u = L.entries.find(
            (c) => Array.isArray(c.weighins) && c.weighins.length > 0 && startOfWeek(c.date) === o,
          );
        if (u) {
          Uf(u);
          return;
        }
      }
      Uf(null);
    },
    Uf = (o) => {
      if (o) {
        let u = Array.isArray(o.weighins) && o.weighins.length > 0;
        Xe({
          editId: o.id,
          weekly: u,
          date: toISODate(o.date),
          weight: o.weight != null ? String(o.weight) : '',
          weighins: u
            ? o.weighins.map((c) => ({
                date: toISODate(c.date),
                weight: String(c.weight),
              }))
            : [
                {
                  date: toISODate(o.date),
                  weight: '',
                },
                {
                  date: toISODate(o.date),
                  weight: '',
                },
              ],
          note: o.note || '',
          vals: Object.fromEntries(Object.entries(o.vals || {}).map(([c, p]) => [c, String(p)])),
          nutrition: {
            kcal: o.nutrition?.kcal != null ? String(o.nutrition.kcal) : '',
            prot: o.nutrition?.prot != null ? String(o.nutrition.prot) : '',
            carb: o.nutrition?.carb != null ? String(o.nutrition.carb) : '',
            fat: o.nutrition?.fat != null ? String(o.nutrition.fat) : '',
          },
          photoKeys: [...(o.photoKeys || [])],
        });
      } else {
        let u = h.bodyMode === 'week',
          c = toISODate(Date.now());
        Xe({
          editId: null,
          weekly: u,
          date: c,
          weight: '',
          weighins: [
            {
              date: c,
              weight: '',
            },
            {
              date: c,
              weight: '',
            },
          ],
          note: '',
          vals: {},
          nutrition: {
            kcal: '',
            prot: '',
            carb: '',
            fat: '',
          },
          photoKeys: [],
        });
      }
      (hf([]), Sg([]), Nu(!0));
    },
    fk = async (o) => {
      if (o) {
        Ng(!0);
        try {
          let u = await resizeImage(o),
            c = `gymlog-photo-${uid()}`;
          (await window.storage.set(c, u),
            dl((p) => ({
              ...p,
              [c]: u,
            })),
            Xe((p) => ({
              ...p,
              photoKeys: [...p.photoKeys, c],
            })),
            hf((p) => [...p, c]));
        } catch {}
        Ng(!1);
      }
    },
    pk = (o) => {
      (Xe((u) => ({
        ...u,
        photoKeys: u.photoKeys.filter((c) => c !== o),
      })),
        Cg.includes(o)
          ? (window.storage.delete(o).catch(() => {}), hf((u) => u.filter((c) => c !== o)))
          : Sg((u) => [...u, o]));
    },
    gx = () => {
      (Cg.forEach((o) => window.storage.delete(o).catch(() => {})), Nu(!1), Xe(null));
    },
    mk = () => {
      let o = {};
      BODY_MEASURES.forEach((A) => {
        let R = parseFloat(be.vals[A.id]);
        R > 0 && (o[A.id] = R);
      });
      let u = null,
        c = null,
        p = parseISODate(be.date);
      if (be.weekly) {
        let A = (be.weighins || [])
          .map((R) => ({
            date: parseISODate(R.date),
            weight: parseFloat(String(R.weight).replace(',', '.')),
          }))
          .filter((R) => R.weight > 0)
          .sort((R, q) => R.date - q.date);
        A.length &&
          ((c = A),
          (u = Math.round((A.reduce((R, q) => R + q.weight, 0) / A.length) * 10) / 10),
          (p = A[A.length - 1].date));
      } else u = parseFloat(String(be.weight).replace(',', '.')) || null;
      let m = {},
        x = parseFloat(be.nutrition?.kcal);
      x > 0 && (m.kcal = x);
      let w = parseFloat(be.nutrition?.prot);
      w > 0 && (m.prot = w);
      let N = parseFloat(be.nutrition?.carb);
      N > 0 && (m.carb = N);
      let _ = parseFloat(be.nutrition?.fat);
      _ > 0 && (m.fat = _);
      let v = Object.keys(m).length > 0,
        k = (be.note || '').trim();
      if (u == null && !Object.keys(o).length && !be.photoKeys.length && !v && !k) {
        gx();
        return;
      }
      Cw.forEach((A) => window.storage.delete(A).catch(() => {}));
      let P = {
        id: be.editId || uid(),
        date: p,
        weight: u,
        vals: o,
        ...(c
          ? {
              weighins: c,
            }
          : {}),
        ...(v
          ? {
              nutrition: m,
            }
          : {}),
        ...(k
          ? {
              note: k,
            }
          : {}),
        photoKeys: be.photoKeys,
      };
      (T((A) => ({
        entries: [...A.entries.filter((R) => R.id !== P.id), P].sort((R, q) => q.date - R.date),
      })),
        Nu(!1),
        Xe(null));
    },
    hk = (o) => {
      o &&
        ((o.photoKeys || []).forEach((u) => window.storage.delete(u).catch(() => {})),
        T((u) => ({
          entries: u.entries.filter((c) => c.id !== o.id),
        })),
        Nu(!1),
        Xe(null));
    },
    _l = useMemo(() => {
      let o = {};
      return (
        BODY_MEASURES.forEach((u) => {
          for (let c of L.entries)
            if (c.vals && c.vals[u.id] != null) {
              o[u.id] = c.vals[u.id];
              break;
            }
        }),
        o
      );
    }, [L.entries]),
    $f = useMemo(() => L.entries.filter((o) => o.weight != null), [L.entries]),
    gk = (o) => L.entries.find((u) => (u.photoKeys || []).includes(o)),
    xk = (o) => {
      (window.storage.delete(o).catch(() => {}),
        T((u) => ({
          entries: u.entries.map((c) => ({
            ...c,
            photoKeys: (c.photoKeys || []).filter((p) => p !== o),
          })),
        })),
        Su(null));
    },
    $u = (o, u) => (o > 0 && u > 0 ? o * (1 + u / 30) : 0),
    xx = (o) => {
      let u = zzM(o),
        c = 0;
      for (let p of i) {
        let m = p.exercises.find((x) => u(x));
        m &&
          m.sets.forEach((x) => {
            if (x.reps > 0 && x.weight > 0) {
              let w = $u(x.weight, x.reps);
              w > c && (c = w);
            }
          });
      }
      return c;
    },
    vk = (o) => {
      let u = zzM(o),
        c = 0,
        p = 0;
      for (let v of i) {
        let k = v.exercises.find((P) => u(P));
        k &&
          k.sets.forEach((P) => {
            P.weight > 0 &&
              P.reps > 0 &&
              (P.weight > c || (P.weight === c && P.reps > p)) &&
              ((c = P.weight), (p = P.reps));
          });
      }
      let m = 0,
        x = 0,
        w = null,
        N = [],
        _ = Df();
      (_ && N.push(_), N.push(i));
      for (let v of N) {
        for (let k of v) {
          let P = k.exercises.find((q) => u(q));
          if (!P) continue;
          let A = 0,
            R = 0;
          if (
            (P.sets.forEach((q) => {
              q.weight > 0 &&
                q.reps > 0 &&
                (q.weight > A || (q.weight === A && q.reps > R)) &&
                ((A = q.weight), (R = q.reps));
            }),
            A > 0)
          ) {
            ((m = A), (x = R), (w = k.date));
            break;
          }
        }
        if (w != null) break;
      }
      return {
        maxWeight: c,
        maxReps: p,
        lastWeight: m,
        lastReps: x,
        lastDate: w,
      };
    },
    zzChart = (o, u, zx) => {
      let c = zzKeyOf(o),
        zzMc = zzM(c),
        p = [];
      for (let z of i) {
        let w = z.exercises.find((N) => zzMc(N));
        if (!w) continue;
        let g = null,
          r = null;
        if (z.routineId)
          for (let v of n) {
            let k = v.routines.find((P) => P.id === z.routineId);
            if (k) {
              ((g = v), (r = k));
              break;
            }
          }
        if (!g && z.program) g = n.find((v) => norm(v.name) === norm(z.program)) || null;
        if (!r && g) r = g.routines.find((v) => norm(v.name) === norm(z.name || '')) || null;
        let f = null;
        if (r) {
          let k = r.exercises.find((P) => zzMc(P) || (zx && P.exId === zx));
          if (k && k.target) {
            let P = parseFloat(k.target.repLo);
            Number.isFinite(P) && P > 0 && (f = P);
          }
        }
        p.push({
          date: z.date,
          pid: g ? g.id : '__none',
          pname: g ? g.name : z.program || 'S\u00e9ances libres',
          rid: r ? r.id : z.routineId || '__none',
          rname: r ? r.name : z.name || 'S\u00e9ance',
          floor: f,
          sets: w.sets,
        });
      }
      let m = [];
      p.forEach((z) => {
        let w = m.find((N) => N.id === z.pid);
        w
          ? w.n++
          : m.push({
              id: z.pid,
              name: z.pname,
              n: 1,
            });
      });
      let x = u && u.ex === c ? u : null,
        d = x ? x.progId : null;
      if (!d || (d !== '__all' && !m.some((z) => z.id === d)))
        d = yt && m.some((z) => z.id === yt.id) ? yt.id : p[0] ? p[0].pid : null;
      let _ = p.filter((z) => d === '__all' || z.pid === d);
      let v = [];
      _.forEach((z) => {
        let w = v.find((N) => N.id === z.rid);
        w
          ? w.n++
          : v.push({
              id: z.rid,
              name: z.rname,
              n: 1,
            });
      });
      let k = x && x.progId === d && x.routineId ? x.routineId : '__all';
      v.some((z) => z.id === k) || (k = '__all');
      let P = _.filter((z) => k === '__all' || z.rid === k),
        A = [],
        R = 0,
        q = 0;
      P.slice()
        .reverse()
        .forEach((z) => {
          let F = 0;
          z.sets.forEach((re) => {
            re.weight > 0 &&
              re.reps > 0 &&
              (z.floor == null || re.reps >= z.floor) &&
              re.weight > F &&
              (F = re.weight);
          });
          F > 0 &&
            (A.push({
              x: z.date,
              y: F,
            }),
            F > R && (R = F));
        });
      P.forEach((z) => {
        z.floor != null && q++;
      });
      return {
        ex: c,
        progs: m,
        routs: v,
        pid: d,
        rid: k,
        points: A,
        best: R,
        kept: A.length,
        total: P.length,
        noFloor: q === 0,
      };
    },
    yk = (o) => {
      let u = zzM(o),
        c = new Map(),
        p = 0,
        m = null,
        x = null,
        w = null,
        N = null,
        _ = null,
        v = 0,
        k = 0,
        P = [],
        A = [],
        R = [],
        q = [],
        F = [],
        re = [...i].reverse();
      for (let we of re) {
        let fe = we.exercises.find((se) => u(se));
        if (!fe) continue;
        let Z = 0,
          $ = null,
          ee = null,
          H = null;
        (fe.sets.forEach((se) => {
          if (se.durSec != null) (H == null || se.durSec > H) && (H = se.durSec);
          else if (se.min != null || se.sec != null) {
            let Ce = (parseFloat(se.min) || 0) * 60 + (parseFloat(se.sec) || 0),
              Ne = parseFloat(se.speed) || 0;
            (($ == null || Ne > $) && ($ = Ne), (ee == null || Ce > ee) && (ee = Ce));
          } else if (se.reps > 0) {
            let Ce = $u(se.weight, se.reps);
            Ce > Z && (Z = Ce);
          }
        }),
          Z > 0 &&
            A.push({
              x: we.date,
              y: Math.round(Z * 10) / 10,
            }),
          $ != null &&
            R.push({
              x: we.date,
              y: $,
            }),
          ee != null &&
            q.push({
              x: we.date,
              y: ee,
            }),
          H != null &&
            F.push({
              x: we.date,
              y: H,
            }));
      }
      for (let we of i) {
        let fe = we.exercises.find((Z) => u(Z));
        fe &&
          (p++,
          m || (m = we.date),
          P.length < 5 &&
            P.push({
              date: we.date,
              sets: fe.sets,
            }),
          fe.sets.forEach((Z) => {
            if (Z.durSec != null) ((_ == null || Z.durSec > _) && (_ = Z.durSec), (v += Z.durSec));
            else if (Z.min != null || Z.sec != null) {
              let $ = (parseFloat(Z.min) || 0) * 60 + (parseFloat(Z.sec) || 0);
              ((w == null || Z.speed > w) && (w = Z.speed), (N == null || $ > N) && (N = $));
            } else if (Z.reps > 0) {
              let $ = c.get(Z.reps);
              ((!$ || Z.weight > $.weight) &&
                c.set(Z.reps, {
                  weight: Z.weight,
                  date: we.date,
                }),
                (!x || Z.weight > x.weight || (Z.weight === x.weight && Z.reps > x.reps)) &&
                  (x = {
                    weight: Z.weight,
                    reps: Z.reps,
                    date: we.date,
                  }));
              let ee = $u(Z.weight, Z.reps);
              ee > k && (k = ee);
            }
          }));
      }
      return {
        table: [...c.entries()].sort((we, fe) => we[0] - fe[0]),
        sessions: p,
        lastDate: m,
        bestSet: x,
        maxSpeed: w,
        maxDurSec: N,
        maxTimedSec: _,
        totalTimedSec: v,
        bestE1RM: k,
        recent: P,
        e1rmSeries: A,
        speedSeries: R,
        cardioDurSeries: q,
        timedSeries: F,
      };
    },
    oe = async () => (
      Tu.current ||
        (Tu.current = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
          auth: {
            persistSession: !0,
            autoRefreshToken: !0,
            detectSessionInUrl: !0,
            storageKey: 'fonte-auth',
          },
        })),
      Tu.current
    ),
    vx = async () => {
      let o = {};
      for (let u of L.entries)
        for (let c of u.photoKeys || []) {
          let p = Ba[c];
          if (!p)
            try {
              p = (await window.storage.get(c))?.value;
            } catch {}
          p && (o[c] = p);
        }
      return {
        programs: n,
        history: i,
        body: L,
        exNotes: M,
        kcalLog: zzKcal,
        reviews: j,
        monthReviews: y,
        exercises: O,
        customMuscles: he,
        customEquips: zzEq,
        coachLib: zzCL,
        settings: h,
        photosData: o,
        savedAt: new Date().toISOString(),
      };
    },
    bk = async () => {
      let o = async (P) => {
          try {
            let A = await window.storage.get(P);
            return A?.value != null ? JSON.parse(A.value) : null;
          } catch {
            return null;
          }
        },
        u = await o('gymlog-history'),
        c = await o('gymlog-programs'),
        p = await o('gymlog-body'),
        m = Array.isArray(u) && u.length >= (i?.length || 0) ? u : i || [],
        x = Array.isArray(c) && c.length >= (n?.length || 0) ? c : n || [],
        w =
          p && (p.entries?.length || 0) >= (L?.entries?.length || 0)
            ? p
            : L || {
                entries: [],
              },
        N = Date.now() - 365 * 24 * 60 * 60 * 1e3,
        _ = (m || [])
          .filter((P) => (P.date || 0) >= N)
          .map((P) => ({
            id: P.id,
            name: P.name,
            date: P.date,
            duration: P.duration,
            ...(P.review
              ? {
                  review: P.review,
                }
              : {}),
            exercises: (P.exercises || []).map((A) => {
              let R = {
                name: A.name,
                kind: A.kind || 'strength',
              };
              return (
                A.equip &&
                  ((R.equip = A.equip),
                  equipLabelFromId(A.equip) && (R.equipL = equipLabelFromId(A.equip))),
                A.sessionNote && (R.sessionNote = A.sessionNote),
                (R.sets = (A.sets || []).map((q) => {
                  let F = {};
                  return (
                    q.weight != null && q.weight !== '' && (F.weight = q.weight),
                    q.reps != null && q.reps !== '' && (F.reps = q.reps),
                    q.rpe != null && q.rpe !== '' && (F.rpe = q.rpe),
                    q.min != null && q.min !== '' && (F.min = q.min),
                    q.sec != null && q.sec !== '' && (F.sec = q.sec),
                    q.speed != null && q.speed !== '' && (F.speed = q.speed),
                    q.incline != null && q.incline !== '' && (F.incline = q.incline),
                    q.durSec != null && (F.durSec = q.durSec),
                    F
                  );
                })),
                R
              );
            }),
          })),
        v = (w?.entries || [])
          .filter((P) => P.weight != null && P.weight !== '')
          .map((P) => ({
            date: P.date,
            weight: P.weight,
          }))
          .sort((P, A) => P.date - A.date),
        k = (x || []).map((P) => ({
          id: P.id,
          name: P.name,
          solo: !!P.solo,
          routines: (P.routines || []).map((A) => ({
            name: A.name,
            exercises: (A.exercises || []).map((R) => ({
              name: R.name,
              sets: R.sets,
              kind: R.kind || 'strength',
              equip: R.equip || null,
              muscle: R.muscle || null,
              equipL: equipLabelFromId(R.equip),
              muscleL: muscleLabelFromId(R.muscle),
              cardioType: R.cardioType || null,
              target: R.target || null,
              items: R.items || null,
            })),
          })),
        }));
      return {
        recentWorkouts: _,
        weights: v,
        programs: k,
        updatedAt: new Date().toISOString(),
      };
    },
    wk = 6,
    yx = 40,
    kk = async () => {
      let o = async ($) => {
          try {
            let ee = await window.storage.get($);
            return ee?.value != null ? JSON.parse(ee.value) : null;
          } catch {
            return null;
          }
        },
        u = await o('gymlog-history'),
        c = await o('gymlog-body'),
        p = await o('gymlog-programs'),
        m = await o('gymlog-reviews'),
        x = await o('gymlog-settings'),
        w = Array.isArray(u) && u.length >= (i?.length || 0) ? u : i || [],
        N =
          c && (c.entries?.length || 0) >= (L?.entries?.length || 0)
            ? c
            : L || {
                entries: [],
              },
        _ = Array.isArray(p) && p.length >= (n?.length || 0) ? p : n || [],
        v = Array.isArray(m) ? m : j || [],
        k = x || h || {},
        P = Date.now() - 365 * 864e5,
        A = (w || [])
          .filter(($) => ($.date || 0) >= P)
          .map(($) => ({
            id: $.id,
            name: $.name,
            date: $.date,
            duration: $.duration,
            program: $.program || null,
            routineId: $.routineId || null,
            ...($.review
              ? {
                  review: $.review,
                }
              : {}),
            exercises: ($.exercises || []).map((ee) => ({
              name: ee.name,
              kind: ee.kind || 'strength',
              equip: ee.equip || null,
              equipL: equipLabelFromId(ee.equip || null),
              ...(ee.sessionNote
                ? {
                    sessionNote: ee.sessionNote,
                  }
                : {}),
              sets: (ee.sets || []).map((H) => {
                let se = {};
                return (
                  ['weight', 'reps', 'rpe', 'min', 'sec', 'speed', 'incline', 'durSec'].forEach(
                    (Ce) => {
                      H[Ce] != null && H[Ce] !== '' && (se[Ce] = H[Ce]);
                    },
                  ),
                  se
                );
              }),
            })),
          })),
        R = (N.entries || []).slice().sort(($, ee) => ee.date - $.date),
        q = R.map(($) => ({
          id: $.id,
          date: $.date,
          weight: $.weight ?? null,
          ...($.weighins
            ? {
                weighins: $.weighins,
              }
            : {}),
          ...(Object.keys($.vals || {}).length
            ? {
                vals: $.vals,
              }
            : {}),
          ...($.nutrition
            ? {
                nutrition: $.nutrition,
              }
            : {}),
          ...($.note
            ? {
                note: $.note,
              }
            : {}),
          photoKeys: $.photoKeys || [],
        })),
        F = {},
        re = 0,
        we = Date.now() - wk * 30.5 * 864e5;
      for (let $ of R) {
        if (($.date || 0) < we) break;
        for (let ee of $.photoKeys || []) {
          if (re >= yx) break;
          let H = Ba[ee];
          if (!H)
            try {
              H = (await window.storage.get(ee))?.value || null;
            } catch {}
          H && ((F[ee] = H), re++);
        }
        if (re >= yx) break;
      }
      let fe = k.goal || {
          type: 'none',
        },
        Z = [];
      for (let $ = 0; $ < 12; $++) {
        let ee = startOfWeek(Date.now() - $ * 7 * 864e5),
          H = (w || []).filter((se) => startOfWeek(se.date) === ee).length;
        Z.push({
          weekStart: ee,
          done: H,
        });
      }
      return {
        workouts: A,
        body: q,
        photos: F,
        reviews: v,
        monthReviews: (await o('gymlog-month-reviews')) || y || [],
        programs: (_ || []).map(($) => ({
          id: $.id,
          name: $.name,
          solo: !!$.solo,
          routines: ($.routines || []).map((ee) => ({
            id: ee.id,
            name: ee.name,
            days: ee.days || [],
            exercises: (ee.exercises || []).map((H) => ({
              name: H.name,
              sets: H.sets,
              kind: H.kind || 'strength',
              equip: H.equip || null,
              muscle: H.muscle || null,
              target: H.target || null,
            })),
          })),
        })),
        adherence: {
          goal: fe,
          weeks: Z,
          followedProgramId: k.followedProgramId || null,
        },
        unit: k.unit || 'kg',
        tdee: k.tdee || null,
        dietPlan: k.dietPlan || null,
        kcal: zzKPayload(),
        modules: {
          reviewsOn: !!k.reviewsOn,
          bodyTracking: !!k.bodyTracking,
          bodyMode: k.bodyMode || 'day',
          showRpe: !!k.showRpe,
          dietOn: !!k.dietOn,
          alimOn: !!zzAlimOn,
          kcalOn: !!zzKOn(),
        },
        updatedAt: new Date().toISOString(),
      };
    },
    bx = async (o) => {
      if (!(!o || !xe))
        try {
          let u = await oe(),
            c = await kk();
          await u.from('coach_data').upsert(
            {
              athlete_id: o,
              payload: c,
              updated_at: new Date().toISOString(),
            },
            {
              onConflict: 'athlete_id',
            },
          );
        } catch {}
    },
    Hu = async (o, u) => {
      try {
        let c = await oe(),
          { data: p } = await c
            .from('coach_messages')
            .select('*')
            .eq('coach_id', o)
            .eq('athlete_id', u)
            .order('created_at', {
              ascending: !1,
            })
            .limit(30);
        ((zzStick.current = !0),
          Af((p || []).slice().reverse()),
          zzSetMore((p || []).length === 30));
        let m = G?.id,
          x = (p || []).filter((w) => w.sender !== m && !w.read_at).map((w) => w.id);
        x.length &&
          (await c
            .from('coach_messages')
            .update({
              read_at: new Date().toISOString(),
            })
            .in('id', x));
      } catch {
        Af([]);
      }
    },
    zzOld = async (o, u) => {
      if (zzOlder || !zzMore) return;
      zzSetOlder(!0);
      try {
        let c = await oe(),
          p = Bu[0]?.created_at,
          m = c
            .from('coach_messages')
            .select('*')
            .eq('coach_id', o)
            .eq('athlete_id', u)
            .order('created_at', {
              ascending: !1,
            })
            .limit(30);
        p && (m = m.lt('created_at', p));
        let { data: x } = await m,
          w = (x || []).slice().reverse();
        (w.length && ((zzStick.current = !1), Af((k) => [...w, ...k])),
          zzSetMore((x || []).length === 30));
      } catch {}
      zzSetOlder(!1);
    },
    zzPhoto = async (o, u, c) => {
      if (!(!c || !G)) {
        zzSetUp(!0);
        try {
          let p = await oe(),
            m =
              (c.name || 'jpg')
                .split('.')
                .pop()
                .toLowerCase()
                .replace(/[^a-z0-9]/g, '') || 'jpg',
            x = `${o}/${u}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${m}`,
            { error: w } = await p.storage.from('coach-photos').upload(x, c, {
              contentType: c.type || 'image/jpeg',
              upsert: !1,
            });
          if (w) throw w;
          let { data: k } = p.storage.from('coach-photos').getPublicUrl(x),
            { error: P } = await p.from('coach_messages').insert({
              coach_id: o,
              athlete_id: u,
              sender: G.id,
              text: '',
              image_url: k.publicUrl,
            });
          if (P) throw P;
          await Hu(o, u);
        } catch (p) {
          Ve({
            ok: !1,
            text: 'Photo non envoy\u00e9e : ' + (p?.message || 'r\u00e9essaie.'),
          });
        }
        zzSetUp(!1);
      }
    },
    wx = async (o, u) => {
      let c = kl.trim();
      if (!(!c || !G)) {
        Wg(!0);
        try {
          let p = await oe(),
            { error: m } = await p.from('coach_messages').insert({
              coach_id: o,
              athlete_id: u,
              sender: G.id,
              text: c,
            });
          if (m) throw m;
          (Ef(''), await Hu(o, u));
        } catch (p) {
          Ve({
            ok: !1,
            text: 'Message non envoy\xE9 : ' + (p?.message || 'r\xE9essaie.'),
          });
        }
        Wg(!1);
      }
    },
    kx = async (o, u) => {
      try {
        let c = await oe();
        if (Ir.current) {
          try {
            c.removeChannel(Ir.current);
          } catch {}
          Ir.current = null;
        }
        let p = c
          .channel(`msg-${o}-${u}`)
          .on(
            'postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table: 'coach_messages',
              filter: `athlete_id=eq.${u}`,
            },
            () => Hu(o, u),
          )
          .subscribe();
        Ir.current = p;
      } catch {}
    },
    Lk = async () => {
      if (Ir.current) {
        try {
          (await oe()).removeChannel(Ir.current);
        } catch {}
        Ir.current = null;
      }
    },
    Lx = async () => {
      if (!G) {
        (Ll(0), ju({}));
        return;
      }
      try {
        let o = await oe();
        if (xe) {
          let { data: u } = await o
            .from('coach_messages')
            .select('id')
            .eq('coach_id', xe.id)
            .eq('athlete_id', G.id)
            .neq('sender', G.id)
            .is('read_at', null);
          Ll((u || []).length);
        } else Ll(0);
        if (Je.length) {
          let { data: u } = await o
              .from('coach_messages')
              .select('athlete_id')
              .eq('coach_id', G.id)
              .neq('sender', G.id)
              .is('read_at', null),
            c = {};
          ((u || []).forEach((p) => {
            c[p.athlete_id] = (c[p.athlete_id] || 0) + 1;
          }),
            ju(c));
        } else ju({});
      } catch {}
    },
    Ck = async (o, u) => {
      if (G) {
        (Ts(!0), Ve(null));
        try {
          let c = await oe(),
            p = {
              name: u.name,
              routines: (u.routines || []).map((x) => ({
                name: x.name,
                days: x.days || [],
                exercises: (x.exercises || []).map((w) => ({
                  name: w.name,
                  sets: w.sets,
                  kind: w.kind || 'strength',
                  equip: w.equip || null,
                  muscle: w.muscle || null,
                  cardioType: w.cardioType || null,
                  target: w.target || null,
                  rest: w.rest ?? null,
                  tempo: w.tempo || null,
                  items: w.items || null,
                })),
              })),
            },
            { error: m } = await c.from('coach_assignments').insert({
              coach_id: G.id,
              athlete_id: o,
              action: 'add',
              program: p,
            });
          if (m) throw m;
          Ve({
            ok: !0,
            text: `\xAB ${u.name} \xBB envoy\xE9. Il l'aura \xE0 sa prochaine ouverture.`,
          });
        } catch (c) {
          Ve({
            ok: !1,
            text: 'Envoi impossible : ' + (c?.message || 'r\xE9essaie.'),
          });
        }
        Ts(!1);
      }
    },
    Cx = async (o, u, c) => {
      if (G) {
        (Ts(!0), Ve(null));
        try {
          let p = await oe(),
            { error: m } = await p.from('coach_assignments').insert({
              coach_id: G.id,
              athlete_id: o,
              action: 'remove',
              program_ref: u || c,
            });
          if (m) throw m;
          Ve({
            ok: !0,
            text: `Retrait de \xAB ${c} \xBB demand\xE9.`,
          });
        } catch (p) {
          Ve({
            ok: !1,
            text: 'Retrait impossible : ' + (p?.message || 'r\xE9essaie.'),
          });
        }
        Ts(!1);
      }
    },
    Sk = async (o) => {
      if (!(!G || !o?.forAthlete))
        try {
          let u = await oe(),
            c = {};
          (o.routines || []).forEach((m) =>
            (m.exercises || []).forEach((x) => {
              let zzAll = [...O, ...zzBk(o.forAthlete).ex],
                w =
                  (x.exId && zzAll.find((N) => N.id === x.exId)) ||
                  zzAll.find(
                    (N) =>
                      norm(N.name) === norm(x.name) &&
                      (!x.equip ||
                        (N.kind || 'strength') !== 'strength' ||
                        (N.equip || 'autre') === x.equip),
                  ) ||
                  zzAll.find((N) => norm(N.name) === norm(x.name));
              c[norm(x.name) + '|' + (x.equip ?? w?.equip ?? '')] = {
                name: x.name,
                kind: x.kind || w?.kind || 'strength',
                muscle: x.muscle ?? w?.muscle ?? null,
                equip: x.equip ?? w?.equip ?? null,
                muscleL: muscleLabelFromId(x.muscle ?? w?.muscle ?? null),
                equipL: equipLabelFromId(x.equip ?? w?.equip ?? null),
                cardioType: x.cardioType ?? w?.cardioType ?? null,
              };
            }),
          );
          let p = {
            name: o.name,
            routines: (o.routines || []).map((m) => ({
              name: m.name,
              days: m.days || [],
              exercises: (m.exercises || []).map((x) => ({
                name: x.name,
                sets: x.sets,
                kind: x.kind || 'strength',
                equip: x.equip || null,
                muscle: x.muscle || null,
                equipL: equipLabelFromId(x.equip || null),
                muscleL: muscleLabelFromId(x.muscle || null),
                cardioType: x.cardioType || null,
                target: x.target || null,
                rest: x.rest ?? null,
                tempo: x.tempo || null,
                items: x.items || null,
              })),
            })),
            exDefs: c,
          };
          await u.from('coach_assignments').insert({
            coach_id: G.id,
            athlete_id: o.forAthlete,
            action: 'upsert',
            program: p,
            program_ref: o.id,
          });
        } catch {}
    },
    Kn = async (o, u, c) => {
      if (G) {
        (Ts(!0), Ve(null));
        try {
          let p = await oe(),
            { error: m } = await p.from('coach_assignments').insert({
              coach_id: G.id,
              athlete_id: o,
              action: 'settings',
              program: u,
            });
          if (m) throw m;
          (Ve({
            ok: !0,
            text: `${c} \u2014 appliqu\xE9 \xE0 sa prochaine ouverture.`,
          }),
            Tr(
              (x) =>
                x && {
                  ...x,
                  modules: {
                    ...(x.modules || {}),
                    ...u,
                  },
                },
            ));
        } catch (p) {
          Ve({
            ok: !1,
            text: 'Impossible : ' + (p?.message || 'r\xE9essaie.'),
          });
        }
        Ts(!1);
      }
    },
    LI = (o, u) =>
      Kn(
        o,
        {
          [u]: !0,
        },
        u === 'reviewsOn' ? 'Bilans activ\xE9s' : 'Suivi du corps activ\xE9',
      ),
    Nk = async (o) => {
      try {
        let u = await oe();
        if (_r.current) {
          try {
            u.removeChannel(_r.current);
          } catch {}
          _r.current = null;
        }
        let c = u
          .channel('assign-rt')
          .on(
            'postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table: 'coach_assignments',
              filter: `athlete_id=eq.${o}`,
            },
            (zp) => {
              (Vu(o), zzNotifR.current && zzNotifR.current('assign', zp));
            },
          )
          .subscribe();
        _r.current = c;
      } catch {}
    },
    Ik = async () => {
      if (_r.current) {
        try {
          (await oe()).removeChannel(_r.current);
        } catch {}
        _r.current = null;
      }
    },
    _k = async (o, u) => {
      if (G) {
        (Ts(!0), Ve(null));
        try {
          let c = await oe(),
            { error: p } = await c.from('coach_assignments').insert({
              coach_id: G.id,
              athlete_id: o,
              action: 'diet',
              program: u,
            });
          if (p) throw p;
          (Ve({
            ok: !0,
            text: 'Plan alimentaire envoy\xE9.',
          }),
            Tr(
              (m) =>
                m && {
                  ...m,
                  tdee: u.tdee,
                  dietPlan: {
                    ...(u.plan || {}),
                    enabled: !0,
                  },
                },
            ));
        } catch (c) {
          Ve({
            ok: !1,
            text: 'Envoi impossible : ' + (c?.message || 'r\xE9essaie.'),
          });
        }
        Ts(!1);
      }
    },
    Vu = async (o) => {
      if (o && syncBusy) {
        setSyncAgain(o);
        return;
      }
      if (o) {
        setSyncBusy(!0);
        try {
          let u = await oe(),
            { data: c } = await u
              .from('coach_assignments')
              .select('id, action, program, program_ref, coach_id, created_at')
              .eq('athlete_id', o)
              .is('applied_at', null)
              .order('created_at', {
                ascending: !0,
              });
          if (!c || !c.length) return;
          let p = [];
          for (let m of c) {
            if (m.action === 'diet' && m.program) {
              let { tdee: x, plan: w } = m.program;
              b((N) => ({
                ...N,
                ...(x
                  ? {
                      tdee: {
                        ...(N.tdee || {}),
                        ...x,
                      },
                    }
                  : {}),
                dietPlan: {
                  ...(w || {}),
                  enabled: !0,
                  byCoach: m.coach_id,
                  updatedAt: Date.now(),
                },
              }));
            } else if (m.action === 'settings' && m.program) {
              let x = {};
              typeof m.program.dietOn === 'boolean' && (x.dietOn = m.program.dietOn);
              if (m.program.dietOn === false)
                b((N) => ({
                  ...N,
                  tdee: null,
                  dietPlan: null,
                }));
              (typeof m.program.reviewsOn == 'boolean' && (x.reviewsOn = m.program.reviewsOn),
                typeof m.program.bodyTracking == 'boolean' &&
                  (x.bodyTracking = m.program.bodyTracking),
                typeof m.program.showRpe == 'boolean' && (x.showRpe = m.program.showRpe),
                typeof m.program.alimOn == 'boolean' && (x.alimOn = m.program.alimOn),
                typeof m.program.kcalOn == 'boolean' && (x.kcalOn = m.program.kcalOn),
                (m.program.bodyMode === 'day' || m.program.bodyMode === 'week') &&
                  (x.bodyMode = m.program.bodyMode),
                Object.keys(x).length &&
                  b((w) => ({
                    ...w,
                    ...x,
                  })));
            } else if (m.action === 'upsert' && m.program) {
              let x = m.program.exDefs || {},
                zzNE = [],
                zzNM = [],
                zzCE = {},
                zzCM = {},
                zzR = (P) => remapExercise(P, zzEq, he, zzNE, zzNM, zzCE, zzCM),
                zzD = Object.values(x).map((P) => zzR(P));
              le((N) => {
                let zzSK = (k) =>
                    norm(k.name) +
                    '|' +
                    ((k.kind || 'strength') === 'strength' ? k.equip || 'autre' : '~'),
                  _ = new Set(N.map(zzSK)),
                  v = zzD
                    .filter(
                      (k) =>
                        k.name &&
                        !_.has(zzSK(k)) &&
                        !N.some(
                          (y) =>
                            norm(y.name) === norm(k.name) &&
                            !(
                              (y.kind || 'strength') === 'strength' &&
                              (k.kind || 'strength') === 'strength'
                            ),
                        ),
                    )
                    .map((k) => ({
                      id: uid(),
                      name: k.name,
                      kind: k.kind || 'strength',
                      muscle: k.muscle || null,
                      equip: k.equip || null,
                      cardioType: k.cardioType || null,
                      fromCoach: !0,
                    }));
                return v.length ? [...N, ...v] : N;
              });
              let w = {
                name: m.program.name || 'Programme du coach',
                fromCoach: m.coach_id,
                coachProgId: m.program_ref,
                coachUpdatedAt: Date.now(),
                routines: (m.program.routines || []).map((N) => ({
                  id: uid(),
                  name: N.name,
                  days: N.days || [],
                  exercises: (N.exercises || []).map((_) => zzR(_)),
                })),
              };
              (zzNE.length && zzSetEq((P) => [...P, ...zzNE]),
                zzNM.length && $e((P) => [...P, ...zzNM]),
                l((N) => {
                  let _ = N.findIndex((k) => k.coachProgId && k.coachProgId === m.program_ref);
                  if (_ === -1)
                    return [
                      ...N,
                      {
                        id: uid(),
                        ...w,
                      },
                    ];
                  let v = [...N];
                  return (
                    (v[_] = {
                      ...v[_],
                      ...w,
                    }),
                    v
                  );
                }));
            } else if (m.action === 'add' && m.program) {
              let zzNE = [],
                zzNM = [],
                zzCE = {},
                zzCM = {},
                x = {
                  id: uid(),
                  name: m.program.name || 'Programme re\xE7u',
                  receivedAt: Date.now(),
                  routines: (m.program.routines || []).map((w) => ({
                    id: uid(),
                    name: w.name,
                    days: w.days || [],
                    exercises: (w.exercises || []).map((N) =>
                      remapExercise(N, zzEq, he, zzNE, zzNM, zzCE, zzCM),
                    ),
                  })),
                };
              (zzNE.length && zzSetEq((w) => [...w, ...zzNE]),
                zzNM.length && $e((w) => [...w, ...zzNM]),
                l((w) => [...w, x]));
            } else
              m.action === 'remove' &&
                m.program_ref &&
                l((x) =>
                  x.filter(
                    (w) =>
                      !(
                        w.fromCoach &&
                        (w.coachProgId === m.program_ref ||
                          w.id === m.program_ref ||
                          w.name === m.program_ref)
                      ),
                  ),
                );
            p.push(m.id);
          }
          p.length &&
            (await u
              .from('coach_assignments')
              .update({
                applied_at: new Date().toISOString(),
              })
              .in('id', p));
        } catch {
        } finally {
          setSyncBusy(!1);
          if (syncAgain) {
            let a = syncAgain;
            setSyncAgain(null);
            Vu(a);
          }
        }
      }
    },
    Pk = async (o) => {
      (Gg(null), Pr(o), Tr(null), Xg(!0), Rf('workouts'), Jg('all'), Qg(null));
      try {
        let u = await oe(),
          { data: c } = await u
            .from('coach_data')
            .select('payload, updated_at')
            .eq('athlete_id', o.id)
            .maybeSingle();
        (Tr(c?.payload || {}), Mw(c?.updated_at || null));
      } catch {
        Tr({});
      }
      Xg(!1);
    },
    Sx = async (o, u) => {
      try {
        let c = await oe(),
          p = await bk(),
          { error: m } = await c.from('shared_data').upsert(
            {
              user_id: o,
              username: u?.username || null,
              avatar: u?.avatar || null,
              payload: p,
              updated_at: new Date().toISOString(),
            },
            {
              onConflict: 'user_id',
            },
          );
        return m
          ? {
              ok: !1,
              error: m.message,
              count: p.recentWorkouts.length,
            }
          : {
              ok: !0,
              count: p.recentWorkouts.length,
              progs: p.programs.length,
            };
      } catch (c) {
        return {
          ok: !1,
          error: c?.message || 'inconnu',
        };
      }
    },
    Nx = async (o) => Sx(o, rt),
    Ix = async (o) => {
      if (!o || typeof o != 'object') return !1;
      if (
        (Array.isArray(o.programs) && l(o.programs),
        Array.isArray(o.history) && f(o.history),
        o.exNotes && typeof o.exNotes == 'object' && D(o.exNotes),
        o.kcalLog &&
          typeof o.kcalLog == 'object' &&
          !Array.isArray(o.kcalLog) &&
          zzSetKcal(o.kcalLog),
        Array.isArray(o.reviews) && S(o.reviews),
        Array.isArray(o.monthReviews) && I(o.monthReviews),
        Array.isArray(o.exercises) && le(o.exercises),
        Array.isArray(o.customMuscles) && $e(o.customMuscles),
        Array.isArray(o.customEquips) && zzSetEq(o.customEquips),
        o.coachLib && typeof o.coachLib == 'object' && zzSetCL(o.coachLib),
        o.settings &&
          typeof o.settings == 'object' &&
          b((u) => ({
            ...DEFAULT_SETTINGS,
            ...o.settings,
          })),
        o.body && typeof o.body == 'object' && T(normalizeBodyData(o.body)),
        o.photosData && typeof o.photosData == 'object')
      ) {
        for (let [u, c] of Object.entries(o.photosData))
          if (typeof c == 'string' && u.startsWith('gymlog-photo-'))
            try {
              await window.storage.set(u, c);
            } catch {}
        dl((u) => ({
          ...u,
          ...o.photosData,
        }));
      }
      return !0;
    },
    Tk = async () => {
      try {
        let o = await oe(),
          u = typeof location < 'u' && location.hash ? location.hash : '',
          c = typeof location < 'u' && location.search ? location.search : '',
          p = u + c,
          m = p.includes('type=recovery');
        m && fr((v) => (v != null ? 1 : v));
        let x = p.includes('error=') || p.includes('error_code='),
          w = p.includes('access_token') || p.includes('code=');
        if (
          (o.auth.onAuthStateChange((v, k) => {
            v === 'PASSWORD_RECOVERY' &&
              (hl(!0),
              r('settings'),
              k?.user &&
                wr({
                  id: k.user.id,
                  email: k.user.email,
                }));
          }),
          x)
        ) {
          try {
            window.history.replaceState(null, '', location.pathname);
          } catch {}
          (r('settings'),
            de({
              ok: !1,
              text: 'Lien expir\xE9 ou invalide. Refais une demande de r\xE9initialisation.',
            }));
          return;
        }
        await new Promise((v) => setTimeout(v, 350));
        let { data: N } = await o.auth.getSession(),
          _ = N?.session?.user;
        if (m) {
          try {
            window.history.replaceState(null, '', location.pathname);
          } catch {}
          (hl(!0),
            r('settings'),
            _ &&
              wr({
                id: _.id,
                email: _.email,
              }));
          return;
        }
        if (_) {
          if (w)
            try {
              window.history.replaceState(null, '', location.pathname);
            } catch {}
          (wr({
            id: _.id,
            email: _.email,
          }),
            Hf(_.id));
        }
      } catch {}
    },
    _x = async () => {
      if (_u.length < 6) {
        de({
          ok: !1,
          text: 'Mot de passe : 6 caract\xE8res minimum.',
        });
        return;
      }
      (ut(!0), de(null));
      try {
        let o = await oe(),
          { error: u } = await o.auth.updateUser({
            password: _u,
          });
        if (u) throw u;
        (gl(''),
          hl(!1),
          de({
            ok: !0,
            text: 'Mot de passe modifi\xE9. Tu es connect\xE9.',
          }));
        let { data: c } = await o.auth.getSession();
        c?.session?.user &&
          (wr({
            id: c.session.user.id,
            email: c.session.user.email,
          }),
          Hf(c.session.user.id));
      } catch (o) {
        de({
          ok: !1,
          text: isSamePasswordError(o),
        });
      }
      ut(!1);
    },
    CI = async (o, u) => {
      try {
        let { data: c } = await o
          .from('backups')
          .select('updated_at')
          .eq('user_id', u)
          .maybeSingle();
        c &&
          Bn({
            updated_at: c.updated_at,
          });
      } catch {}
    },
    Px = async () => {
      let o = kr.trim(),
        u = ml;
      if (!o || !u) {
        de({
          ok: !1,
          text: 'Renseigne un email et un mot de passe.',
        });
        return;
      }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o)) {
        de({
          ok: !1,
          text: 'Adresse email invalide.',
        });
        return;
      }
      if (u.length < 6) {
        de({
          ok: !1,
          text: 'Mot de passe : 6 caract\xE8res minimum.',
        });
        return;
      }
      (ut(!0), de(null));
      try {
        let c = await oe(),
          { data: p, error: m } = await c.auth.signUp({
            email: o,
            password: u,
            options: {
              emailRedirectTo: APP_URL,
            },
          });
        if (m) throw m;
        if (p.user && Array.isArray(p.user.identities) && p.user.identities.length === 0) {
          (de({
            ok: !1,
            text: 'Cet email a d\xE9j\xE0 un compte. Connecte-toi, ou utilise \xAB Mot de passe oubli\xE9 \xBB.',
          }),
            ut(!1));
          return;
        }
        p.session && p.user
          ? (wr({
              id: p.user.id,
              email: p.user.email,
            }),
            Ns(''),
            (cl.current = !0),
            (fl.current = ''),
            Iu(!0),
            ja('syncing'),
            Rx(),
            de({
              ok: !0,
              text: 'Compte cr\xE9\xE9. Tes donn\xE9es se synchronisent automatiquement.',
            }))
          : (Ns(''),
            de({
              ok: !0,
              text: `Compte cr\xE9\xE9. Un email de confirmation a \xE9t\xE9 envoy\xE9 \xE0 ${o}. Clique le lien, puis connecte-toi ici.`,
            }));
      } catch (c) {
        de({
          ok: !1,
          text: isSamePasswordError(c),
        });
      }
      ut(!1);
    },
    Tx = async () => {
      let o = kr.trim(),
        u = ml;
      if (!o || !u) {
        de({
          ok: !1,
          text: 'Renseigne un email et un mot de passe.',
        });
        return;
      }
      (ut(!0), de(null));
      try {
        let c = await oe(),
          { data: p, error: m } = await c.auth.signInWithPassword({
            email: o,
            password: u,
          });
        if (m) throw m;
        (wr({
          id: p.user.id,
          email: p.user.email,
        }),
          Ns(''),
          Hf(p.user.id),
          de({
            ok: !0,
            text: 'Connect\xE9.',
          }));
      } catch (c) {
        de({
          ok: !1,
          text: isSamePasswordError(c),
        });
      }
      ut(!1);
    },
    Ax = async () => {
      let o = kr.trim();
      if (!o) {
        de({
          ok: !1,
          text: "Saisis ton email d'abord, puis retape \xAB Mot de passe oubli\xE9 \xBB.",
        });
        return;
      }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o)) {
        de({
          ok: !1,
          text: 'Adresse email invalide.',
        });
        return;
      }
      (ut(!0), de(null));
      try {
        let u = await oe(),
          { error: c } = await u.auth.resetPasswordForEmail(o, {
            redirectTo: APP_URL,
          });
        if (c) throw c;
        de({
          ok: !0,
          text: `Si un compte existe pour ${o}, un email de r\xE9initialisation vient d'\xEAtre envoy\xE9.`,
        });
      } catch (u) {
        de({
          ok: !1,
          text: isSamePasswordError(u),
        });
      }
      ut(!1);
    },
    SI = async () => {
      let o = kr.trim();
      if (!o) {
        de({
          ok: !1,
          text: "Saisis ton email d'abord.",
        });
        return;
      }
      (ut(!0), de(null));
      try {
        let u = await oe(),
          { error: c } = await u.auth.resend({
            type: 'signup',
            email: o,
            options: {
              emailRedirectTo: APP_URL,
            },
          });
        if (c) throw c;
        de({
          ok: !0,
          text: `Nouvel email de confirmation envoy\xE9 \xE0 ${o}.`,
        });
      } catch (u) {
        de({
          ok: !1,
          text: isSamePasswordError(u),
        });
      }
      ut(!1);
    },
    Ex = async () => {
      try {
        await (await oe()).auth.signOut();
      } catch {}
      (wr(null),
        Bn(null),
        de(null),
        Iu(!1),
        ja('idle'),
        (cl.current = !1),
        window.storage.delete('gymlog-synced-at').catch(() => {}),
        window.storage.delete('gymlog-sync-fp').catch(() => {}),
        Au(null),
        _g([]),
        Pg([]),
        Tg([]),
        Ru([]),
        Cr('list'),
        Bg([]),
        jg(null),
        zg([]),
        qg([]),
        Ou([]),
        Af([]),
        Ll(0),
        Pr(null),
        Tr(null),
        _f('carnet'),
        r('workout'),
        Lf([]),
        Mk(),
        jk(),
        Lk(),
        Ik());
    },
    Ak = async () => {
      await Ex();
      try {
        let { keys: o } = await window.storage.list('gymlog-'),
          u = new Set(['gymlog-onboarded']);
        for (let c of o || [])
          if (!u.has(c))
            try {
              await window.storage.delete(c);
            } catch {}
      } catch {}
      (l([]),
        f([]),
        g(null),
        T({
          entries: [],
        }),
        S([]),
        I([]),
        D({}),
        Tf({}),
        zzSetKcal({}),
        le(buildStarterExercises()),
        $e([]),
        zzSetEq([]),
        zzSetCL({}),
        b((o) => ({
          ...DEFAULT_SETTINGS,
          theme: o.theme,
          accent: o.accent,
          customColor: o.customColor,
          unit: o.unit,
          logoBg: o.logoBg,
          logoFg: o.logoFg,
        })),
        wl(!1));
    },
    NI = async () => {
      if (G) {
        (ut(!0), de(null));
        try {
          let o = await oe(),
            { data: u } = await o.auth.getSession(),
            c = u?.session?.user?.id;
          if (!c) {
            (de({
              ok: !1,
              text: 'Session expir\xE9e. Reconnecte-toi (D\xE9connexion puis Se connecter).',
            }),
              ut(!1));
            return;
          }
          let p = await vx(),
            { error: m } = await o.from('backups').upsert(
              {
                user_id: c,
                data: p,
                updated_at: new Date().toISOString(),
              },
              {
                onConflict: 'user_id',
              },
            );
          if (m) throw m;
          (Bn({
            updated_at: new Date().toISOString(),
          }),
            de({
              ok: !0,
              text: 'Sauvegarde envoy\xE9e dans le cloud.',
            }));
        } catch (o) {
          de({
            ok: !1,
            text: '\xC9chec de la sauvegarde : ' + (o?.message || 'r\xE9essaie.'),
          });
        }
        ut(!1);
      }
    },
    II = async () => {
      if (G) {
        (ut(!0), de(null));
        try {
          let o = await oe(),
            { data: u, error: c } = await o
              .from('backups')
              .select('data, updated_at')
              .eq('user_id', G.id)
              .maybeSingle();
          if (c) throw c;
          if (!u || !u.data) {
            (de({
              ok: !1,
              text: 'Aucune sauvegarde trouv\xE9e dans le cloud.',
            }),
              ut(!1));
            return;
          }
          (await Ix(u.data),
            Bn({
              updated_at: u.updated_at,
            }),
            de({
              ok: !0,
              text: 'Donn\xE9es restaur\xE9es depuis le cloud.',
            }));
        } catch (o) {
          de({
            ok: !1,
            text: '\xC9chec de la restauration : ' + (o?.message || 'r\xE9essaie.'),
          });
        }
        ut(!1);
      }
    },
    Wu = () => {
      try {
        return hashString(JSON.stringify([n, i, h, L, M, j, y, O, he, zzEq, zzCL, zzKcal]));
      } catch {
        return String(Date.now());
      }
    },
    Hf = async (o) => {
      let zzPulled = !1;
      try {
        ja('syncing');
        let u = await oe(),
          { data: c, error: p } = await u
            .from('backups')
            .select('data, updated_at')
            .eq('user_id', o)
            .maybeSingle();
        if (p) throw p;
        let m = await loadStored('gymlog-synced-at', null);
        if (c && c.data) {
          let x = c.updated_at;
          (!m || new Date(x) > new Date(m)) &&
            (await Ix(c.data),
            await window.storage.set('gymlog-synced-at', JSON.stringify(x)).catch(() => {}),
            Bn({
              updated_at: x,
            }),
            (zzPulled = !0));
        }
        let zzFp = zzPulled ? null : await loadStored('gymlog-sync-fp', null);
        ((cl.current = !0), (fl.current = zzFp), Iu(!0), ja('synced'), Ek(o));
      } catch {
        let zzFp = await loadStored('gymlog-sync-fp', null);
        ((cl.current = !0), (fl.current = zzFp ?? Wu()), Iu(!0), ja('offline'));
      }
    },
    Rx = async () => {
      if (G)
        try {
          ja('syncing');
          let zfp = Wu(),
            o = await oe(),
            { data: u } = await o.auth.getSession(),
            c = u?.session?.user?.id;
          if (!c) {
            ((fl.current = null), ja('offline'));
            return;
          }
          let p = await vx(),
            m = new Date().toISOString(),
            { error: x } = await o.from('backups').upsert(
              {
                user_id: c,
                data: p,
                updated_at: m,
              },
              {
                onConflict: 'user_id',
              },
            );
          if (x) throw x;
          (await window.storage.set('gymlog-synced-at', JSON.stringify(m)).catch(() => {}),
            await window.storage.set('gymlog-sync-fp', JSON.stringify(zfp)).catch(() => {}),
            Bn({
              updated_at: m,
            }),
            rt && Nx(c),
            xe && bx(c),
            ja('synced'));
        } catch {
          ((fl.current = null), ja('offline'));
        }
    },
    Ek = async (o) => {
      try {
        let u = await oe(),
          { data: c } = await u
            .from('profiles')
            .select('username, avatar')
            .eq('id', o)
            .maybeSingle();
        (c
          ? (Au(c),
            jn({
              username: c.username || '',
              avatar: c.avatar || '',
            }),
            setTimeout(() => Sx(o, c), 2500))
          : Au(null),
          await Er(o),
          Rk(o),
          ns(o),
          Bk(o),
          Nk(o),
          Vu(o));
      } catch {}
    },
    Er = async (o) => {
      try {
        let u = await oe(),
          { data: c } = await u.from('friendships').select('id, requester, addressee, status');
        if (!c) return;
        let zb = new Set(await zzLoadBl(o));
        c = c.filter((_) => !zb.has(_.requester === o ? _.addressee : _.requester));
        let p = new Set();
        c.forEach((_) => {
          p.add(_.requester === o ? _.addressee : _.requester);
        });
        let m = {};
        if (p.size) {
          let { data: _ } = await u
            .from('profiles')
            .select('id, username, avatar')
            .in('id', [...p]);
          (_ || []).forEach((v) => {
            m[v.id] = v;
          });
        }
        let x = [],
          w = [],
          N = [];
        (c.forEach((_) => {
          let v = _.requester === o ? _.addressee : _.requester,
            k = m[v] || {
              id: v,
              username: '(inconnu)',
              avatar: null,
            };
          _.status === 'accepted'
            ? x.push({
                ...k,
                friendshipId: _.id,
              })
            : _.status === 'pending' &&
              (_.addressee === o
                ? w.push({
                    ...k,
                    friendshipId: _.id,
                  })
                : N.push({
                    ...k,
                    friendshipId: _.id,
                  }));
        }),
          _g(x),
          Pg(w),
          Tg(N),
          Ox(x));
      } catch {}
    },
    Rk = async (o) => {
      try {
        let u = await oe();
        if (Sr.current) {
          try {
            u.removeChannel(Sr.current);
          } catch {}
          Sr.current = null;
        }
        let c = u
          .channel('friendships-rt')
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'friendships',
              filter: `addressee=eq.${o}`,
            },
            (zp) => {
              (Er(o), zzNotifR.current && zzNotifR.current('friend', zp));
            },
          )
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'friendships',
              filter: `requester=eq.${o}`,
            },
            (zp) => {
              (Er(o), zzNotifR.current && zzNotifR.current('friend', zp));
            },
          )
          .subscribe();
        Sr.current = c;
      } catch {}
    },
    Mk = async () => {
      if (Sr.current) {
        try {
          (await oe()).removeChannel(Sr.current);
        } catch {}
        Sr.current = null;
      }
    },
    Dk = async () => {
      if (!G) return;
      let o = (Is.username || '').trim().toLowerCase().replace(/^@/, '');
      if (!/^[a-z0-9_.]{3,20}$/.test(o)) {
        gt({
          ok: !1,
          text: 'Pseudo : 3 \xE0 20 caract\xE8res (lettres, chiffres, _ ou .).',
        });
        return;
      }
      (wa(!0), gt(null));
      try {
        let u = await oe(),
          { error: c } = await u.from('profiles').upsert(
            {
              id: G.id,
              username: o,
              avatar: Is.avatar || null,
              updated_at: new Date().toISOString(),
            },
            {
              onConflict: 'id',
            },
          );
        if (c) {
          if ((c.message || '').toLowerCase().includes('duplicate') || c.code === '23505')
            gt({
              ok: !1,
              text: 'Ce pseudo est d\xE9j\xE0 pris, choisis-en un autre.',
            });
          else throw c;
          wa(!1);
          return;
        }
        (Au({
          username: o,
          avatar: Is.avatar || null,
        }),
          gt({
            ok: !0,
            text: 'Profil enregistr\xE9.',
          }),
          Cr('list'),
          r('profile'),
          Nx(G.id));
      } catch (u) {
        gt({
          ok: !1,
          text: 'Erreur : ' + (u?.message || 'r\xE9essaie.'),
        });
      }
      wa(!1);
    },
    Mx = async () => {
      let o = Ag.trim().toLowerCase().replace(/^@/, '');
      if (o.length < 2) {
        Ru([]);
        return;
      }
      wa(!0);
      try {
        let u = await oe(),
          { data: c } = await u
            .from('profiles')
            .select('id, username, avatar')
            .ilike('username', `%${o}%`)
            .limit(15),
          p = G?.id,
          m = new Set([...ts, ...Eu, ...wf].map((x) => x.id));
        Ru(
          (c || [])
            .filter((x) => x.id !== p && !zzBlR.current.has(x.id))
            .map((x) => ({
              ...x,
              relation: m.has(x.id) ? 'known' : 'none',
            })),
        );
      } catch {}
      wa(!1);
    },
    Fk = async (o) => {
      if (G) {
        (wa(!0), gt(null));
        try {
          let u = await oe(),
            { error: c } = await u.from('friendships').insert({
              requester: G.id,
              addressee: o,
              status: 'pending',
            });
          if (c) {
            if (c.code === '42501') {
              (gt({
                ok: !1,
                text: "Impossible d'envoyer la demande \u00e0 cet utilisateur.",
              }),
                wa(!1));
              return;
            }
            throw c;
          }
          (gt({
            ok: !0,
            text: 'Demande envoy\xE9e.',
          }),
            await Er(G.id),
            Ru((p) =>
              p.map((m) =>
                m.id === o
                  ? {
                      ...m,
                      relation: 'known',
                    }
                  : m,
              ),
            ));
        } catch (u) {
          gt({
            ok: !1,
            text: 'Erreur : ' + (u?.message || 'r\xE9essaie.'),
          });
        }
        wa(!1);
      }
    },
    Ok = async (o) => {
      (wa(!0), gt(null));
      try {
        let u = await oe(),
          { error: c } = await u
            .from('friendships')
            .update({
              status: 'accepted',
            })
            .eq('id', o);
        if (c) throw c;
        await Er(G.id);
      } catch (u) {
        gt({
          ok: !1,
          text: 'Erreur : ' + (u?.message || 'r\xE9essaie.'),
        });
      }
      wa(!1);
    },
    Vf = async (o) => {
      (wa(!0), gt(null));
      try {
        let u = await oe(),
          { error: c } = await u.from('friendships').delete().eq('id', o);
        if (c) throw c;
        await Er(G.id);
      } catch (u) {
        gt({
          ok: !1,
          text: 'Erreur : ' + (u?.message || 'r\xE9essaie.'),
        });
      }
      wa(!1);
    },
    zzLoadBl = async (o) => {
      try {
        let u = await oe(),
          { data: c, error: e2 } = await u.from('blocks').select('blocked').eq('blocker', o);
        if (e2 || !c) return [...zzBlR.current];
        let ids = c.map((x) => x.blocked),
          m = {};
        if (ids.length) {
          let { data: pp } = await u.from('profiles').select('id, username, avatar').in('id', ids);
          (pp || []).forEach((v) => {
            m[v.id] = v;
          });
        }
        ((zzBlR.current = new Set(ids)),
          zzSetBl(
            ids.map(
              (id) =>
                m[id] || {
                  id,
                  username: '(inconnu)',
                  avatar: null,
                },
            ),
          ));
        return ids;
      } catch {
        return [...zzBlR.current];
      }
    },
    zzBlock = async (o) => {
      if (!G || !o || !o.id) return !1;
      (wa(!0), gt(null));
      try {
        let u = await oe(),
          { error: c } = await u.from('blocks').insert({
            blocker: G.id,
            blocked: o.id,
          });
        if (c && c.code !== '23505') throw c;
        zzBlR.current = new Set([...zzBlR.current, o.id]);
        await u
          .from('friendships')
          .delete()
          .or(
            `and(requester.eq.${G.id},addressee.eq.${o.id}),and(requester.eq.${o.id},addressee.eq.${G.id})`,
          );
        await u
          .from('coaching')
          .delete()
          .or(
            `and(coach_id.eq.${G.id},athlete_id.eq.${o.id}),and(coach_id.eq.${o.id},athlete_id.eq.${G.id})`,
          );
        (zzSetMod(null),
          zzSetRep(null),
          Du && Du.id === o.id && (Cr('list'), Rg(null), xl(null)),
          Ru((p) => p.filter((m) => m.id !== o.id)),
          Ou((p) => p.filter((m) => m.id !== o.id)),
          gt({
            ok: !0,
            text: 'Utilisateur bloqu\u00e9.',
          }),
          await Er(G.id),
          await ns(G.id),
          wa(!1));
        return !0;
      } catch (u) {
        (gt({
          ok: !1,
          text: 'Erreur : ' + (u?.message || 'r\u00e9essaie.'),
        }),
          wa(!1));
        return !1;
      }
    },
    zzUnblock = async (id) => {
      if (!G) return;
      (wa(!0), gt(null));
      try {
        let u = await oe(),
          { error: c } = await u.from('blocks').delete().eq('blocker', G.id).eq('blocked', id);
        if (c) throw c;
        let n2 = new Set(zzBlR.current);
        (n2.delete(id),
          (zzBlR.current = n2),
          await zzLoadBl(G.id),
          gt({
            ok: !0,
            text: 'Utilisateur d\u00e9bloqu\u00e9.',
          }));
      } catch (u) {
        gt({
          ok: !1,
          text: 'Erreur : ' + (u?.message || 'r\u00e9essaie.'),
        });
      }
      wa(!1);
    },
    zzReport = async () => {
      let o = zzMod,
        R = zzRep;
      if (!G || !o || !R || !R.reason) return;
      (wa(!0), gt(null));
      try {
        let u = await oe(),
          { error: c } = await u.from('reports').insert({
            reporter: G.id,
            reported: o.id,
            reason: R.reason,
            details: (R.details || '').trim().slice(0, 500) || null,
          });
        if (c) throw c;
        wa(!1);
        if (R.block) {
          (await zzBlock(o)) &&
            gt({
              ok: !0,
              text: 'Signalement envoy\u00e9, utilisateur bloqu\u00e9.',
            });
        } else
          (zzSetRep(null),
            zzSetMod(null),
            gt({
              ok: !0,
              text: 'Signalement envoy\u00e9. Merci.',
            }));
      } catch (u) {
        (gt({
          ok: !1,
          text: 'Erreur : ' + (u?.message || 'r\u00e9essaie.'),
        }),
          wa(!1));
      }
    },
    ns = async (o) => {
      try {
        let u = await oe(),
          { data: c } = await u
            .from('coaching')
            .select('id, coach_id, athlete_id, status, cadence, manages');
        if (!c) return;
        c = c.filter((v) => !zzBlR.current.has(v.coach_id === o ? v.athlete_id : v.coach_id));
        let p = new Set();
        c.forEach((v) => p.add(v.coach_id === o ? v.athlete_id : v.coach_id));
        let m = {};
        if (p.size) {
          let { data: v } = await u
            .from('profiles')
            .select('id, username, avatar')
            .in('id', [...p]);
          (v || []).forEach((k) => {
            m[k.id] = k;
          });
        }
        let x = [],
          w = [],
          N = [],
          _ = null;
        (c.forEach((v) => {
          let k = v.coach_id === o,
            P = k ? v.athlete_id : v.coach_id,
            R = {
              ...(m[P] || {
                id: P,
                username: '(inconnu)',
                avatar: null,
              }),
              linkId: v.id,
              cadence: v.cadence || 'week',
              manages: v.manages || {},
              iAmCoach: k,
            };
          v.status === 'accepted'
            ? k
              ? x.push(R)
              : (_ = R)
            : v.status === 'pending' && (k ? N.push(R) : w.push(R));
        }),
          Bg(x),
          jg(_),
          zg(w),
          qg(N));
      } catch {}
    },
    Bk = async (o) => {
      try {
        let u = await oe();
        if (Nr.current) {
          try {
            u.removeChannel(Nr.current);
          } catch {}
          Nr.current = null;
        }
        let c = u
          .channel('coaching-rt')
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'coaching',
              filter: `coach_id=eq.${o}`,
            },
            (zp) => {
              (ns(o), zzNotifR.current && zzNotifR.current('coaching', zp));
            },
          )
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'coaching',
              filter: `athlete_id=eq.${o}`,
            },
            (zp) => {
              (ns(o), zzNotifR.current && zzNotifR.current('coaching', zp));
            },
          )
          .subscribe();
        Nr.current = c;
      } catch {}
    },
    jk = async () => {
      if (Nr.current) {
        try {
          (await oe()).removeChannel(Nr.current);
        } catch {}
        Nr.current = null;
      }
    },
    Dx = async () => {
      let o = Ug.trim().toLowerCase().replace(/^@/, '');
      if (o.length < 2) {
        Ou([]);
        return;
      }
      Ps(!0);
      try {
        let u = await oe(),
          { data: c } = await u
            .from('profiles')
            .select('id, username, avatar')
            .ilike('username', `%${o}%`)
            .limit(15),
          p = G?.id,
          m = new Set([...Je, ...Cf].map((x) => x.id));
        Ou(
          (c || [])
            .filter((x) => x.id !== p && !zzBlR.current.has(x.id))
            .map((x) => ({
              ...x,
              known: m.has(x.id),
            })),
        );
      } catch {}
      Ps(!1);
    },
    zk = async (o) => {
      if (G) {
        (Ps(!0), Ve(null));
        try {
          let u = await oe(),
            { error: c } = await u.from('coaching').insert({
              coach_id: G.id,
              athlete_id: o,
              status: 'pending',
              cadence: 'week',
            });
          if (c) throw c;
          (Ve({
            ok: !0,
            text: 'Proposition envoy\xE9e. En attente de son accord.',
          }),
            await ns(G.id),
            Ou((p) =>
              p.map((m) =>
                m.id === o
                  ? {
                      ...m,
                      known: !0,
                    }
                  : m,
              ),
            ));
        } catch (u) {
          Ve({
            ok: !1,
            text: 'Erreur : ' + (u?.message || 'r\xE9essaie.'),
          });
        }
        Ps(!1);
      }
    },
    qk = async (o) => {
      (Ps(!0), Ve(null));
      try {
        let u = await oe(),
          { error: c } = await u
            .from('coaching')
            .update({
              status: 'accepted',
            })
            .eq('id', o);
        if (c) throw c;
        (bl(null), await ns(G.id), setTimeout(() => bx(G.id), 800));
      } catch (u) {
        Ve({
          ok: !1,
          text: 'Erreur : ' + (u?.message || 'r\xE9essaie.'),
        });
      }
      Ps(!1);
    },
    Gu = async (o) => {
      (Ps(!0), Ve(null));
      try {
        let u = await oe(),
          { error: c } = await u.from('coaching').delete().eq('id', o);
        if (c) throw c;
        (bl(null), await ns(G.id));
      } catch (u) {
        Ve({
          ok: !1,
          text: 'Erreur : ' + (u?.message || 'r\xE9essaie.'),
        });
      }
      Ps(!1);
    },
    Uk = async (o, u, c) => {
      try {
        let p = await oe(),
          x = {
            ...(Je.find((w) => w.linkId === o)?.manages || {}),
            [u]: c,
          };
        (c || delete x[u],
          await p
            .from('coaching')
            .update({
              manages: x,
            })
            .eq('id', o));
        if (u === 'diet') {
          let { error: m } = await p.from('coach_assignments').insert({
            coach_id: G.id,
            athlete_id: (Je.find((w) => w.linkId === o) || {}).id,
            action: 'settings',
            program: {
              dietOn: c,
            },
          });
          if (m) throw m;
        }
        await ns(G.id);
      } catch {}
    },
    $k = async (o, u) => {
      try {
        (await (
          await oe()
        )
          .from('coaching')
          .update({
            cadence: u,
          })
          .eq('id', o),
          await ns(G.id));
      } catch {}
    },
    Fx = async (o) => {
      (Rg(o), xl(null), Mg(!0), Fu('workouts'), Dg('all'), Fg(''), Og(null), Cr('friend'));
      try {
        let u = await oe(),
          { data: c } = await u
            .from('shared_data')
            .select('payload, username, avatar, updated_at')
            .eq('user_id', o.id)
            .maybeSingle();
        c && c.payload
          ? xl({
              ...c.payload,
              updated_at: c.updated_at,
            })
          : xl({
              empty: !0,
            });
      } catch {
        xl({
          error: !0,
        });
      }
      Mg(!1);
    },
    Ox = async (o) => {
      try {
        let u = o || ts;
        if (!u.length) {
          Lf([]);
          return;
        }
        let c = await oe(),
          p = u.map((w) => w.id),
          { data: m } = await c
            .from('shared_data')
            .select('user_id, username, avatar, payload, updated_at')
            .in('user_id', p),
          x = [];
        ((m || []).forEach((w) => {
          (w.payload?.recentWorkouts || []).forEach((N) => {
            x.push({
              userId: w.user_id,
              username: w.username,
              avatar: w.avatar,
              workout: N,
            });
          });
        }),
          x.sort((w, N) => (N.workout.date || 0) - (w.workout.date || 0)),
          Lf(x));
      } catch {}
    },
    Hk = (o) => {
      let u = o.name;
      n.some((p) => norm(p.name) === norm(u)) &&
        (u = u + ' ' + Math.floor(Math.random() * 90 + 10));
      let zzNE = [],
        zzNM = [],
        zzCE = {},
        zzCM = {},
        c = {
          id: uid(),
          name: u,
          solo: !!o.solo,
          routines: (o.routines || []).map((p) => ({
            id: uid(),
            name: p.name,
            exercises: (p.exercises || []).map((m) =>
              remapExercise(m, zzEq, he, zzNE, zzNM, zzCE, zzCM),
            ),
          })),
        };
      (zzNE.length && zzSetEq((p) => [...p, ...zzNE]),
        zzNM.length && $e((p) => [...p, ...zzNM]),
        l((p) => [...p, c]),
        gt({
          ok: !0,
          text: `Programme \xAB ${o.name} \xBB copi\xE9 dans tes programmes.${zzNE.length ? ` Mat\xE9riel ajout\xE9 : ${zzNE.map((p) => p.l).join(', ')}.` : ''}`,
        }));
    },
    _I = async () => {
      try {
        let o = {};
        for (let m of L.entries)
          for (let x of m.photoKeys || []) {
            let w = Ba[x];
            if (!w)
              try {
                w = (await window.storage.get(x))?.value;
              } catch {}
            w && (o[x] = w);
          }
        let u = new Blob(
            [
              JSON.stringify(
                {
                  programs: n,
                  history: i,
                  body: L,
                  exNotes: M,
                  kcalLog: zzKcal,
                  reviews: j,
                  monthReviews: y,
                  exercises: O,
                  customMuscles: he,
                  customEquips: zzEq,
                  coachLib: zzCL,
                  settings: h,
                  photosData: o,
                  exportedAt: new Date().toISOString(),
                },
                null,
                2,
              ),
            ],
            {
              type: 'application/json',
            },
          ),
          c = URL.createObjectURL(u),
          p = document.createElement('a');
        ((p.href = c),
          (p.download = 'fonte-export.json'),
          p.click(),
          setTimeout(() => URL.revokeObjectURL(c), 1500));
      } catch {}
    },
    PI = (o) => {
      if (!o) return;
      let u = new FileReader();
      ((u.onload = async () => {
        try {
          let c = JSON.parse(u.result);
          if (!c || typeof c != 'object') throw new Error('invalid');
          if (
            (Array.isArray(c.programs) && l(c.programs),
            Array.isArray(c.history) && f(c.history),
            c.exNotes && typeof c.exNotes == 'object' && D(c.exNotes),
            c.kcalLog &&
              typeof c.kcalLog == 'object' &&
              !Array.isArray(c.kcalLog) &&
              zzSetKcal(c.kcalLog),
            Array.isArray(c.reviews) && S(c.reviews),
            Array.isArray(c.monthReviews) && I(c.monthReviews),
            Array.isArray(c.exercises) && le(c.exercises),
            Array.isArray(c.customMuscles) && $e(c.customMuscles),
            c.settings &&
              typeof c.settings == 'object' &&
              b((p) => ({
                ...DEFAULT_SETTINGS,
                ...c.settings,
              })),
            c.body && typeof c.body == 'object' && T(normalizeBodyData(c.body)),
            c.photosData && typeof c.photosData == 'object')
          ) {
            for (let [p, m] of Object.entries(c.photosData))
              if (typeof m == 'string' && p.startsWith('gymlog-photo-'))
                try {
                  await window.storage.set(p, m);
                } catch {}
            dl((p) => ({
              ...p,
              ...c.photosData,
            }));
          }
          ba('ok');
        } catch {
          ba('err');
        }
        setTimeout(() => ba(null), 3500);
      }),
        (u.onerror = () => {
          (ba('err'), setTimeout(() => ba(null), 3500));
        }),
        u.readAsText(o));
    },
    TI = () => {
      (L.entries.forEach((o) =>
        (o.photoKeys || []).forEach((u) => window.storage.delete(u).catch(() => {})),
      ),
        l([]),
        f([]),
        g(null),
        T({
          entries: [],
        }),
        D({}),
        S([]),
        le([]),
        $e([]),
        window.storage.delete('gymlog-seeded').catch(() => {}),
        dl({}),
        at({}),
        gr(null),
        An(null),
        vr(null));
    };
  if (!e)
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background: '#0B0B0C',
        }}
      >
        <span
          style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            letterSpacing: '0.2em',
            color: '#5B5B63',
            fontSize: 22,
          }}
        >
          FONTE
        </span>
      </div>
    );
  let Q = n.find((o) => o.id === Ls.programId),
    ve = Q?.routines.find((o) => o.id === Ls.routineId),
    Vk = Kt === 'coaching' ? (a === 'mycoach' ? 'coach' : 'athletes') : If,
    os = xe?.manages || {},
    Wk = n.filter(
      (o) => o.fromCoach && o.coachUpdatedAt && o.coachUpdatedAt > ((Pf.progs || {})[o.id] || 0),
    ),
    Gk = Object.values(ss).reduce((o, u) => o + u, 0),
    Se = {
      msgs: Ew,
      athMsgs: Gk,
      progs: Wk.length,
      requests: zn.length,
      friends: Eu.length,
    };
  ((Se.coaching = Se.msgs + Se.athMsgs + Se.requests),
    (Se.profile = Se.friends),
    (Se.total = Se.coaching + Se.progs + Se.friends));
  let Kk = (o) =>
      Tf((u) => ({
        ...u,
        progs: {
          ...(u.progs || {}),
          [o]: Date.now(),
        },
      })),
    Ft = n.filter((o) => !o.solo && !o.forAthlete),
    Ku = n.filter((o) => !o.solo && o.forAthlete),
    yt = Ft.find((o) => o.id === h.followedProgramId) || null,
    Xk = yt ? [yt] : Ft,
    Xu = (() => {
      let o = yt;
      if (!o || o.routines.length === 0) return null;
      let u = null;
      for (let p of i) {
        let m = p.routineId ? o.routines.findIndex((x) => x.id === p.routineId) : -1;
        (m === -1 &&
          (!p.routineId || !zzRtIds.has(p.routineId)) &&
          (m = o.routines.findIndex((x) => norm(x.name) === norm(p.name || ''))),
          m !== -1 &&
            (!u || p.date > u.date) &&
            (u = {
              idx: m,
              date: p.date,
            }));
      }
      let c = u ? (u.idx + 1) % o.routines.length : 0;
      return {
        routine: o.routines[c],
        program: o,
        fresh: !u,
      };
    })(),
    Rr = n
      .filter((o) => o.solo && o.routines[0])
      .map((o) => ({
        prog: o,
        routine: o.routines[0],
      })),
    AI = !1,
    Jk = (o) => {
      if (!h.restOn || o.rest === 0) return null;
      let u = typeof o.rest == 'number' ? o.rest : h.restTarget || 90;
      return u ? formatSeconds(u) : null;
    },
    Bx = ({ ex: o, i: u }) => {
      let c = qu(o),
        p = c
          ? {
              kind: c.kind === 'cardio' ? 'cardio' : c.kind === 'timed' ? 'timed' : 'strength',
              cardioType: c.cardioType,
            }
          : qa(o.name),
        m = (c && c.equip) || o.equip || null;
      return (
        <ExerciseCard
          key={o.id}
          anchorId={`ex-${u}`}
          ex={{
            ...o,
            kind: p.kind,
            cardioType: p.cardioType,
            equip: m,
          }}
          prevSets={Uw(o)}
          unit={Me}
          showRpe={h.showRpe}
          restLabel={Jk(o)}
          permNote={zzNoteGet(o)}
          lastNote={Zg(o)}
          prBest={p.kind === 'strength' ? xx(o) : 0}
          prInfo={p.kind === 'strength' ? vk(o) : null}
          lpProps={d.exercises.length > 1 ? Yg(() => Cs('workout')) : {}}
          onOpenMenu={() =>
            ya({
              type: 'workout',
              index: u,
            })
          }
          onOpenNote={() =>
            ya({
              type: 'workout',
              index: u,
              focus: 'note',
            })
          }
          img={zzImg(o)}
          onUpdateSet={(x, w) => Xw(u, x, w)}
          onToggleSet={(x) => Qw(u, x)}
          onAddSet={() => Zw(u)}
          onRemoveLastSet={() => ek(u)}
        />
      );
    },
    Qk =
      d && !sl ? (
        <div className="pb-32">
          <header
            className="sticky top-0 z-20 px-5 pb-3 hl-b blur-head"
            style={{
              paddingTop: 'calc(env(safe-area-inset-top, 0px) + 14px)',
              marginTop: 'calc(-1 * env(safe-area-inset-top, 0px))',
            }}
          >
            <div className="flex items-end justify-between">
              <div className="flex items-end gap-2.5">
                <span
                  className="rec-dot w-2 h-2 rounded-full mb-2.5"
                  style={{
                    background: 'var(--ac)',
                  }}
                />
                <span className="data text-[40px] leading-none font-bold tabular-nums">
                  {formatDuration(Fa - d.startTime)}
                </span>
                {(() => {
                  let o = d.exercises.some((c) => (c.sets || []).some((p) => p.done)),
                    u =
                      d.exercises.length > 0 &&
                      d.exercises.every((c) => (c.sets || []).every((p) => p.done));
                  return !d.lastSetAt || !o || u ? null : (
                    <span
                      className="flex items-center gap-1 mb-1 sub"
                      title="Depuis la dernière série validée"
                    >
                      <TimerIcon size={13} />
                      <span className="data text-[15px] tabular-nums">
                        {formatDuration(Fa - d.lastSetAt)}
                      </span>
                    </span>
                  );
                })()}
              </div>
              <div className="flex items-center gap-1.5 mb-0.5">
                <button
                  onClick={() => {
                    hr(!0);
                    let z = zzRet.current;
                    zzRet.current = null;
                    z && (_f(z.k), r(z.t));
                  }}
                  className="p-2 sub active-dim"
                  aria-label="Réduire la séance"
                  title="Réduire — la séance continue"
                >
                  <ChevronDownIcon size={20} />
                </button>
                <button
                  onClick={() => {
                    (pr(!0), rf(!1), af(!0));
                  }}
                  className="btn-ac px-4 py-2"
                >
                  Terminer
                </button>
              </div>
            </div>
            <div className="text-xs sub mt-1.5 truncate">
              {d.name}
              {d.program ? (
                <span className="faint">
                  {' · '}
                  {d.program}
                </span>
              ) : (
                ''
              )}
            </div>
            {d.rest && (
              <div className="mt-2.5">
                <div className="flex items-center gap-2">
                  <button onClick={() => nx(-15)} className="rest-btn">
                    <MinusIcon size={14} />
                  </button>
                  <div
                    className={`data text-[26px] leading-none tabular-nums flex-1 text-center ${Es <= 0 ? 'acc rec-dot' : ''}`}
                  >
                    {Es > 0 ? formatDuration(Es) : 'Go !'}
                  </div>
                  <button onClick={() => nx(15)} className="rest-btn">
                    <PlusIcon size={14} />
                  </button>
                  <button onClick={Yw} className="rest-btn">
                    <XIcon size={14} />
                  </button>
                </div>
                <div
                  className="h-0.5 mt-2 rounded-full overflow-hidden"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      background: 'var(--ac)',
                      width: `${Math.max(0, Math.min(100, (Es / (d.rest.duration * 1e3)) * 100))}%`,
                      transition: 'width 1s linear',
                    }}
                  />
                </div>
              </div>
            )}
          </header>
          <div className="px-3 pt-3 space-y-3">
            {dk(d.exercises).map((o, u) =>
              o.length > 1 ? (
                <div key={'b' + u} className="ss-wrap">
                  <div className="lbl acc mb-1.5 flex items-center gap-1">
                    <Link2Icon size={10} />
                    {' Superset'}
                  </div>
                  <div className="space-y-2">{o.map(Bx)}</div>
                </div>
              ) : (
                Bx(o[0])
              ),
            )}
            {Qh ? (
              <AddExerciseSheet
                exercises={O}
                muscles={oa}
                onAddMuscle={rs}
                equips={zzEqAll}
                onAddEquip={zzAddEq}
                showRpe={h.showRpe}
                multi
                recent={zzRecOf(O)}
                onPick={ox}
                onCreateRotation={(o, u) => {
                  if (u === 'lib') {
                    le((c) => [...c, o]);
                    return;
                  }
                  (le((c) => [...c, o]), ox(o, 1, !1, null), va(!1));
                }}
                onCancel={() => va(!1)}
              />
            ) : (
              <button
                onClick={() => va(!0)}
                className="card w-full py-3.5 text-[14px] font-medium acc active-dim"
              >
                + Ajouter un exercice
              </button>
            )}
            <p className="text-center text-[10.5px] faint pt-1">
              Appui long sur un exercice pour réorganiser.
            </p>
            <div className="pt-1 text-center">
              <ConfirmButton
                onConfirm={cx}
                className="text-xs faint py-2 px-4"
                label="Abandonner sans enregistrer ?"
              >
                Annuler la séance
              </ConfirmButton>
            </div>
          </div>
        </div>
      ) : (
        <div className="pb-32">
          <div className="px-5 pt-5 pb-1">
            <div className="flex items-start justify-between">
              <h1
                className="data font-bold leading-[0.82] tracking-tight"
                style={{
                  fontSize: 'clamp(64px, 22vw, 92px)',
                  color: 'var(--ac)',
                }}
              >
                FONTE
              </h1>
              {G && (
                <button
                  onClick={() => ka(!0)}
                  className="relative p-2 -mr-2 mt-1 sub active-dim shrink-0"
                  aria-label="Coaching"
                >
                  <MenuIcon size={24} />
                  {Se.coaching > 0 && (
                    <span
                      className="absolute top-0 right-0 min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center text-[9px] font-bold"
                      style={{
                        background: 'var(--ac)',
                        color: 'var(--onac)',
                      }}
                    >
                      {Se.coaching}
                    </span>
                  )}
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 mt-2.5">
              <span
                className="h-px flex-1"
                style={{
                  background: 'var(--hairline2)',
                }}
              />
              <p className="text-[11px] sub capitalize tracking-wide">{todayLabel()}</p>
            </div>
          </div>
          {zzFsCard()}
          {zzWk.count > 0 ? (
            <div className="px-5 mt-5">
              <div className="flex items-center justify-between mb-2">
                <span className="lbl">Cette semaine</span>
                <span className="text-[11px] acc font-semibold flex items-center gap-0.5">
                  {'Historique '}
                  <ChevronRightIcon size={12} />
                </span>
              </div>
              <button
                onClick={() => {
                  (nl(startOfWeek(Date.now())), wu(null), pg(!1), r('profile'), He('history'));
                }}
                className="card w-full text-left active-dim overflow-hidden"
              >
                <div className="grid grid-cols-3">
                  <div className="px-4 pt-2 pb-3.5">
                    <div className="data text-[30px] leading-none">{zzWk.count}</div>
                    <div className="lbl mt-1.5">séance{zzWk.count > 1 ? 's' : ''}</div>
                    {zzWk.live && (
                      <div className="text-[10.5px] acc font-medium mt-1">dont 1 en cours</div>
                    )}
                  </div>
                  <div
                    className="px-3 pt-2 pb-3.5"
                    style={{
                      borderLeft: '1px solid var(--hairline)',
                    }}
                  >
                    <div className="data text-[30px] leading-none">{zzWk.sets}</div>
                    <div className="lbl mt-1.5">séries</div>
                  </div>
                  <div
                    className="px-3 pt-2 pb-3.5"
                    style={{
                      borderLeft: '1px solid var(--hairline)',
                    }}
                  >
                    <div className="data text-[30px] leading-none tabular-nums">
                      {formatDuration(zzWk.dur)}
                    </div>
                    <div className="lbl mt-1.5">temps</div>
                  </div>
                </div>
              </button>
            </div>
          ) : Rs ? (
            <div className="px-5 mt-5">
              <button
                onClick={() => {
                  (nl(startOfWeek(Rs.date)), wu(null), pg(!1), r('profile'), He('history'));
                }}
                className="card w-full text-left active-dim px-4 py-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="data text-[22px] leading-none">Nouvelle semaine</div>
                    <p className="text-[12px] sub mt-2">Aucune séance depuis lundi</p>
                    {((lw) =>
                      lw.count > 0 && (
                        <p className="text-[12px] faint mt-1 truncate">
                          <span>Semaine dernière</span>
                          {' · '}
                          {String(lw.count)} séance{lw.count > 1 ? 's' : ''}
                          {' · '}
                          {formatDuration(lw.dur)}
                        </p>
                      ))(Hw(startOfWeek(startOfWeek(Date.now()) - 864e5)))}
                  </div>
                  <ChevronRightIcon size={16} className="faint shrink-0" />
                </div>
              </button>
            </div>
          ) : (
            <div className="px-5 mt-5">
              <div className="card px-4 py-5 text-center">
                <div className="data text-[26px] leading-none">Première séance</div>
                <p className="text-[12px] sub mt-2">
                  Lance une séance libre ou choisis un programme ci-dessous.
                </p>
              </div>
            </div>
          )}
          {dt && (
            <div className="px-5 mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="lbl flex items-center gap-1.5">
                  <TargetIcon size={12} className="acc" />
                  {' Objectif de la semaine'}
                </span>
                {$n > 0 && (
                  <span
                    className="text-[11px] font-semibold flex items-center gap-1"
                    style={{
                      color: 'var(--ac)',
                    }}
                  >
                    <FlameIcon size={12} fill="currentColor" /> {$n}
                    {' sem.'}
                  </span>
                )}
              </div>
              <div className="card w-full px-4 py-3.5 text-left block">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="data text-[28px] leading-none">{dt.done}</span>
                  <span className="text-[14px] sub">
                    {'/ '}
                    {dt.target}
                    {' séance'}
                    {dt.target > 1 ? 's' : ''}
                  </span>
                  {dt.met && (
                    <span className="text-[11px] font-semibold acc ml-auto flex items-center gap-1">
                      <CheckIcon size={13} strokeWidth={3} />
                      {' Atteint'}
                    </span>
                  )}
                </div>
                <div
                  className="h-2 rounded-full overflow-hidden"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, (dt.done / dt.target) * 100)}%`,
                      background: 'var(--ac)',
                      transition: 'width .3s ease',
                    }}
                  />
                </div>
                {!dt.met &&
                  (() => {
                    let o = dt.target - dt.done,
                      u = i[0]?.date,
                      c = u ? Math.floor((Date.now() - u) / 864e5) : null,
                      p = $n > 0;
                    return (
                      <div
                        className="flex items-center gap-2.5 rounded-2xl px-3 py-2.5 mt-3"
                        style={{
                          background: p
                            ? 'color-mix(in srgb, #E5A23D 13%, transparent)'
                            : 'var(--surface2)',
                        }}
                      >
                        <FlameIcon
                          size={15}
                          className="shrink-0"
                          style={{
                            color: p ? '#E5A23D' : 'var(--faint)',
                          }}
                          fill={p ? '#E5A23D' : 'none'}
                        />
                        <div className="min-w-0">
                          <div
                            className="text-[12.5px] font-semibold leading-tight"
                            style={
                              p
                                ? {
                                    color: '#E5A23D',
                                  }
                                : {}
                            }
                          >
                            {'Plus que '}
                            {o}
                            {' séance'}
                            {o > 1 ? 's' : ''}
                            {' pour valider ta semaine'}
                          </div>
                          {(p || (c != null && c >= 2)) && (
                            <div
                              className="text-[10.5px] mt-0.5"
                              style={{
                                color: p
                                  ? 'color-mix(in srgb, #E5A23D 70%, var(--sub))'
                                  : 'var(--faint)',
                              }}
                            >
                              {p ? `S\xE9rie de ${$n} sem. en jeu` : ''}
                              {p && c != null && c >= 2 ? ' \xB7 ' : ''}
                              {c != null && c >= 2 ? `derni\xE8re s\xE9ance il y a ${c} j` : ''}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                {vt.type === 'program' && Un && (
                  <p className="text-[10.5px] faint mt-2">
                    {'Programme « '}
                    {Un.name}
                    {' »'}
                  </p>
                )}
              </div>
            </div>
          )}
          {(() => {
            let o = h.reviewsOn && !j.find((c) => c.weekStart === startOfWeek(Date.now())),
              u = h.bodyTracking;
            return !o && !u ? null : (
              <div className="px-5 mt-4">
                <div className={`grid ${o && u ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5`}>
                  {o && (
                    <button
                      onClick={() => {
                        (r('profile'), qf(startOfWeek(Date.now())), He('reviews'));
                      }}
                      className="card px-3.5 py-3 text-left active-dim flex items-center gap-2.5"
                    >
                      <PencilIcon size={17} className="acc shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-semibold leading-tight">
                          Bilan de la semaine
                        </div>
                        <div className="text-[10.5px] sub mt-0.5">À rédiger</div>
                      </div>
                    </button>
                  )}
                  {u && (
                    <button
                      onClick={() => {
                        (r('profile'), He('body'), hx());
                      }}
                      className="card px-3.5 py-3 text-left active-dim flex items-center gap-2.5"
                    >
                      <RulerIcon size={17} className="acc shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-semibold leading-tight">
                          Nouveau relevé
                        </div>
                        <div className="text-[10.5px] sub mt-0.5">Poids, mesures…</div>
                      </div>
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
          {Hn && (
            <div className="px-5 mt-4">
              <div className="card px-4 py-3.5 flex items-center gap-3">
                <HistoryIcon size={20} className="acc shrink-0" />
                <div className="min-w-0">
                  <div className="lbl mb-0.5">Il y a un an</div>
                  <div className="text-[13px]">
                    <span className="font-medium">{Hn.now.name}</span>
                    <span className="sub">
                      {' : '}
                      {Hn.old.weight} {h.unit || 'kg'}
                      {' × '}
                      {Hn.old.reps}
                      {' → '}
                    </span>
                    <span className="data acc">
                      {Hn.now.weight} {h.unit || 'kg'}
                      {' × '}
                      {Hn.now.reps}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="px-5 mt-4">
            <button
              onClick={() => Wn(null, null)}
              className="btn-ac w-full flex items-center justify-center gap-2 py-4 text-[15px]"
            >
              <PlayIcon size={16} fill="currentColor" />
              {' Démarrer une séance libre'}
            </button>
          </div>
          <div className="px-5 mt-8">
            {yt ? (
              <>
                <div className="flex items-center justify-between mb-2">
                  <span className="lbl">Programme suivi</span>
                  <button
                    onClick={() => {
                      (at({}), Za('programs'), r('programs'));
                    }}
                    className="text-[11px] acc font-semibold flex items-center gap-0.5"
                  >
                    {'Gérer '}
                    <ChevronRightIcon size={12} />
                  </button>
                </div>
                <div className="card overflow-hidden">
                  <div className="px-4 pt-3 pb-3">
                    <div className="text-[17px] font-bold tracking-tight truncate">{yt.name}</div>
                    <div className="text-[11.5px] sub mt-0.5">
                      {yt.routines.length}
                      {' séance'}
                      {yt.routines.length > 1 ? 's' : ''}
                      {(() => {
                        let o = yt.routines.reduce((u, c) => u + c.exercises.length, 0);
                        return o > 0 ? ` \xB7 ${o} exercice${o > 1 ? 's' : ''}` : '';
                      })()}
                    </div>
                  </div>
                  {(() => {
                    if (yt.routines.some((u) => (u.days || []).length)) {
                      let u = todayWeekday();
                      return (
                        <div>
                          {WEEKDAYS.map((c) => {
                            let p = yt.routines.filter((x) => (x.days || []).includes(c.i)),
                              m = c.i === u;
                            return (
                              <div key={c.i} className="flex items-stretch hl-t">
                                <div
                                  className="w-[74px] shrink-0 px-3 py-2.5 flex flex-col justify-center"
                                  style={{
                                    borderRight: '1px solid var(--hairline)',
                                  }}
                                >
                                  <div
                                    className="text-[12.5px] font-semibold"
                                    style={
                                      m
                                        ? {
                                            color: 'var(--ac)',
                                          }
                                        : {}
                                    }
                                  >
                                    {c.s}
                                  </div>
                                  {m && <div className="text-[9px] faint">Aujourd'hui</div>}
                                </div>
                                <div className="flex-1 min-w-0 p-1.5 space-y-1.5">
                                  {p.length === 0 ? (
                                    <div className="px-2.5 py-2.5 text-[12px] faint">Repos</div>
                                  ) : (
                                    p.map((x) => {
                                      let w = Xu && Xu.routine.id === x.id;
                                      return (
                                        <button
                                          key={x.id}
                                          onClick={() => Wn(x, yt.name)}
                                          className="w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left active-dim"
                                          style={
                                            w
                                              ? {
                                                  background:
                                                    'color-mix(in srgb, var(--ac) 12%, transparent)',
                                                  border:
                                                    '1px solid color-mix(in srgb, var(--ac) 45%, transparent)',
                                                }
                                              : {
                                                  background: 'var(--surface2)',
                                                  border: '1px solid transparent',
                                                }
                                          }
                                        >
                                          <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5">
                                              <span className="text-[13.5px] font-semibold tracking-tight truncate">
                                                {x.name}
                                              </span>
                                              {w && (
                                                <span
                                                  className="text-[8.5px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded shrink-0"
                                                  style={{
                                                    background: 'var(--ac)',
                                                    color: 'var(--onac)',
                                                  }}
                                                >
                                                  Suggérée
                                                </span>
                                              )}
                                            </div>
                                            {x.exercises.length > 0 && (
                                              <div className="text-[10.5px] faint truncate mt-0.5">
                                                {x.exercises.length}
                                                {' exercice'}
                                                {x.exercises.length > 1 ? 's' : ''}
                                              </div>
                                            )}
                                          </div>
                                          <span
                                            className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                                            style={{
                                              background: 'var(--ac)',
                                            }}
                                          >
                                            <PlayIcon
                                              size={12}
                                              fill="var(--onac)"
                                              style={{
                                                color: 'var(--onac)',
                                                marginLeft: 1,
                                              }}
                                            />
                                          </span>
                                        </button>
                                      );
                                    })
                                  )}
                                </div>
                              </div>
                            );
                          })}
                          {(() => {
                            let q = yt.routines.filter((x) => !(x.days || []).length);
                            return q.length ? (
                              <div className="hl-t">
                                <div className="px-3 pt-2.5 text-[11px] faint">Sans jour fixe</div>
                                <div className="p-1.5 space-y-1.5">
                                  {q.map((x) => {
                                    let w = Xu && Xu.routine.id === x.id;
                                    return (
                                      <button
                                        key={x.id}
                                        onClick={() => Wn(x, yt.name)}
                                        className="w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left active-dim"
                                        style={
                                          w
                                            ? {
                                                background:
                                                  'color-mix(in srgb, var(--ac) 12%, transparent)',
                                                border:
                                                  '1px solid color-mix(in srgb, var(--ac) 45%, transparent)',
                                              }
                                            : {
                                                background: 'var(--surface2)',
                                                border: '1px solid transparent',
                                              }
                                        }
                                      >
                                        <div className="min-w-0 flex-1">
                                          <div className="flex items-center gap-1.5">
                                            <span className="text-[13.5px] font-semibold tracking-tight truncate">
                                              {x.name}
                                            </span>
                                            {w && (
                                              <span
                                                className="text-[8.5px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded shrink-0"
                                                style={{
                                                  background: 'var(--ac)',
                                                  color: 'var(--onac)',
                                                }}
                                              >
                                                Suggérée
                                              </span>
                                            )}
                                          </div>
                                          {x.exercises.length > 0 && (
                                            <div className="text-[10.5px] faint truncate mt-0.5">
                                              {x.exercises.length}
                                              {' exercice'}
                                              {x.exercises.length > 1 ? 's' : ''}
                                            </div>
                                          )}
                                        </div>
                                        <span
                                          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                                          style={{
                                            background: 'var(--ac)',
                                          }}
                                        >
                                          <PlayIcon
                                            size={12}
                                            fill="var(--onac)"
                                            style={{
                                              color: 'var(--onac)',
                                              marginLeft: 1,
                                            }}
                                          />
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            ) : null;
                          })()}
                        </div>
                      );
                    }
                    return (
                      <div className="px-2.5 pb-2.5 space-y-1.5">
                        {yt.routines.length === 0 && (
                          <p className="text-[12.5px] faint py-2 px-1.5">
                            Aucune séance. Ajoute-en dans l'onglet Programmes.
                          </p>
                        )}
                        {yt.routines.map((u) => {
                          let c = Xu && Xu.routine.id === u.id;
                          return (
                            <button
                              key={u.id}
                              onClick={() => Wn(u, yt.name)}
                              className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-left active-dim"
                              style={
                                c
                                  ? {
                                      background: 'color-mix(in srgb, var(--ac) 12%, transparent)',
                                      border:
                                        '1px solid color-mix(in srgb, var(--ac) 45%, transparent)',
                                    }
                                  : {
                                      background: 'var(--surface2)',
                                      border: '1px solid transparent',
                                    }
                              }
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-[14.5px] font-semibold tracking-tight truncate">
                                    {u.name}
                                  </span>
                                  {c && (
                                    <span
                                      className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded shrink-0"
                                      style={{
                                        background: 'var(--ac)',
                                        color: 'var(--onac)',
                                      }}
                                    >
                                      Suggérée
                                    </span>
                                  )}
                                </div>
                                {u.exercises.length > 0 && (
                                  <div className="text-[11px] faint truncate mt-0.5">
                                    {u.exercises.map((p) => p.name).join(' \xB7 ')}
                                  </div>
                                )}
                              </div>
                              <span
                                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                                style={{
                                  background: 'var(--ac)',
                                }}
                              >
                                <PlayIcon
                                  size={14}
                                  fill="var(--onac)"
                                  style={{
                                    color: 'var(--onac)',
                                    marginLeft: 1,
                                  }}
                                />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between mb-2">
                  <span className="lbl">Mes programmes</span>
                  <button
                    onClick={() => {
                      (at({}), Za('programs'), r('programs'));
                    }}
                    className="text-[11px] acc font-semibold flex items-center gap-0.5"
                  >
                    {'Gérer '}
                    <ChevronRightIcon size={12} />
                  </button>
                </div>
                <div className="card overflow-hidden">
                  {Ft.length === 0 && Rr.length === 0 ? (
                    <button
                      onClick={() => r('programs')}
                      className="w-full px-4 py-5 text-center active-dim"
                    >
                      <PlusIcon size={22} className="acc mx-auto mb-1.5" />
                      <div className="text-[14px] font-medium">Créer un programme</div>
                      <div className="text-[12px] sub mt-0.5">
                        Organise tes séances (Push, Pull, Legs…)
                      </div>
                    </button>
                  ) : Ft.length === 0 ? (
                    <p className="text-[12.5px] faint px-4 pb-3.5 pt-1">
                      Aucun programme. Tu as des séances seules ci-dessous.
                    </p>
                  ) : (
                    <div>
                      {Xk.map((o) => {
                        let u = ow === o.id,
                          c = o.routines.reduce((p, m) => p + m.exercises.length, 0);
                        return (
                          <div key={o.id} className="card overflow-hidden">
                            <button
                              onClick={() => lw(u ? null : o.id)}
                              className="w-full flex items-center gap-3 px-4 py-3.5 text-left active-dim"
                            >
                              <div className="flex-1 min-w-0">
                                <div className="text-[16px] font-semibold tracking-tight">
                                  {o.name}
                                </div>
                                <div className="text-[11.5px] sub mt-0.5">
                                  {o.routines.length}
                                  {' séance'}
                                  {o.routines.length > 1 ? 's' : ''}
                                  {c > 0 && (
                                    <span className="faint">
                                      {' · '}
                                      {c}
                                      {' exercice'}
                                      {c > 1 ? 's' : ''}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <ChevronRightIcon
                                size={18}
                                className="faint shrink-0"
                                style={{
                                  transform: u ? 'rotate(90deg)' : 'none',
                                  transition: 'transform .18s ease',
                                }}
                              />
                            </button>
                            {u && (
                              <div className="px-2.5 pb-2.5 pt-0.5 space-y-1.5">
                                {o.routines.length === 0 && (
                                  <p className="text-[12.5px] faint py-2 px-1.5">
                                    Aucune séance. Ajoute-en dans l'onglet Programmes.
                                  </p>
                                )}
                                {o.routines.map((p) => (
                                  <button
                                    key={p.id}
                                    onClick={() => Wn(p, o.name)}
                                    className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-left active-dim"
                                    style={{
                                      background: 'var(--surface2)',
                                    }}
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="text-[14.5px] font-medium tracking-tight">
                                        {p.name}
                                      </div>
                                      {p.exercises.length > 0 && (
                                        <div className="text-[11px] faint truncate mt-0.5">
                                          {p.exercises.map((m) => m.name).join(' \xB7 ')}
                                        </div>
                                      )}
                                    </div>
                                    <span
                                      className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                                      style={{
                                        background: 'var(--ac)',
                                      }}
                                    >
                                      <PlayIcon
                                        size={14}
                                        fill="var(--onac)"
                                        style={{
                                          color: 'var(--onac)',
                                          marginLeft: 1,
                                        }}
                                      />
                                    </span>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
          {Rr.length > 0 && (
            <div className="px-5 mt-8">
              <div className="card overflow-hidden">
                <div className="px-4 pt-3.5 pb-1">
                  <span className="lbl">Séances seules</span>
                </div>
                <div className="px-2.5 pb-2.5 space-y-1.5">
                  {Rr.map(({ prog: o, routine: u }) => (
                    <button
                      key={o.id}
                      onClick={() => Wn(u, null)}
                      disabled={u.exercises.length === 0}
                      className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-left active-dim disabled:opacity-50"
                      style={{
                        background: 'var(--surface2)',
                      }}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-[14.5px] font-semibold tracking-tight truncate">
                          {o.name}
                        </div>
                        <div className="text-[11px] faint mt-0.5 truncate">
                          {u.exercises.length === 0
                            ? 'Vide \u2014 ajoute des exercices'
                            : u.exercises.map((c) => c.name).join(' \xB7 ')}
                        </div>
                      </div>
                      <span
                        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                        style={{
                          background: 'var(--ac)',
                        }}
                      >
                        <PlayIcon
                          size={14}
                          fill="var(--onac)"
                          style={{
                            color: 'var(--onac)',
                            marginLeft: 1,
                          }}
                        />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          {Rs && (
            <div className="px-5 mt-8">
              <div className="lbl mb-2">Dernière séance</div>
              <button
                onClick={() => {
                  (gr(Rs.id), nl(null), wu(null), r('profile'), He('history'));
                }}
                className="card w-full text-left active-dim overflow-hidden"
              >
                <div className="px-4 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-semibold tracking-tight truncate">
                      {Rs.name}
                    </span>
                    <span className="text-[11px] faint shrink-0">{formatShortDate(Rs.date)}</span>
                  </div>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-[12px] sub">
                      <span className="data text-[17px] text-[var(--text)]">
                        {formatDuration(Rs.duration)}
                      </span>
                    </span>
                    <span className="text-[12px] sub">
                      <span className="data text-[17px] text-[var(--text)]">
                        {Rs.exercises.reduce((o, u) => o + u.sets.length, 0)}
                      </span>
                      {' séries'}
                    </span>
                    {sessionVolume(Rs) > 0 && (
                      <span className="text-[12px] sub">
                        <span className="data text-[17px] text-[var(--text)]">
                          {Math.round(sessionVolume(Rs)).toLocaleString(locale())}
                        </span>{' '}
                        {Me}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            </div>
          )}
          {zzAlimShow && (
            <div className="px-5 mt-8">
              <button
                onClick={() => zzSetAlim(!0)}
                className="card w-full flex items-center gap-3 px-4 py-3.5 text-left active-dim"
              >
                <span
                  className="tile"
                  style={{
                    background: 'color-mix(in srgb, #E09A55 16%, transparent)',
                    color: '#E09A55',
                  }}
                >
                  <IconFood />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-[14.5px] font-semibold tracking-tight">Alimentation</div>
                  <div className="text-[11.5px] sub">{zzAlimSub()}</div>
                </div>
                <ChevronRightIcon size={16} className="faint shrink-0" />
              </button>
            </div>
          )}
          {!zzAlimShow && h.modules?.dietOn === true && !h.dietPlan?.meals?.length && (
            <div className="px-5 mt-8">
              <button
                onClick={() => ku(!0)}
                className="card w-full flex items-center gap-3 px-4 py-3.5 text-left active-dim"
              >
                <span
                  className="tile"
                  style={{
                    background: 'color-mix(in srgb, #E09A55 16%, transparent)',
                    color: '#E09A55',
                  }}
                >
                  <IconFood />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-[14.5px] font-semibold tracking-tight">Nutrition</div>
                  <div className="text-[11.5px] sub">
                    {te
                      ? `${te.target.toLocaleString(locale())} kcal / j \xB7 ${te.scenario === 'cut' ? 'S\xE8che' : te.scenario === 'bulk' ? 'Prise de masse' : 'Maintien'}`
                      : 'Calcule tes besoins et d\xE9couvre tes macros'}
                  </div>
                </div>
                <ChevronRightIcon size={16} className="faint shrink-0" />
              </button>
            </div>
          )}
        </div>
      ),
    Pl,
    nt = es,
    jx = (o) => {
      let u = O.find((c) => c.id === o);
      u &&
        (Rn({
          ...u,
        }),
        yg(zzNoteGet(u)),
        Mn(!1),
        il(null),
        Lu('all'),
        wg(10),
        u.imgKey &&
          window.storage
            .get(u.imgKey)
            .then((c) => il(c?.value || null))
            .catch(() => {}),
        vr(o));
    },
    ls = (o) => {
      (Rn((u) => ({
        ...u,
        ...(typeof o == 'function' ? o(u) : o),
      })),
        Mn(!0));
    },
    zx = () => {
      es &&
        (zzRelink(es.id, {
          ...es,
          name: cleanName(es.name),
        })
          ? (zzNoteSet(es.id, vg), Mn(!1), vr(null), Rn(null))
          : zzWarn(
              zzIsS(es)
                ? 'Un autre exercice porte d\xE9j\xE0 ce nom avec ce mat\xE9riel.'
                : 'Un autre exercice porte d\xE9j\xE0 ce nom.',
            ));
    },
    Yk = () => {
      if (cf) {
        ll(!0);
        return;
      }
      (vr(null), Rn(null));
    };
  if (nt) {
    let o = yk(O.some((zq) => zq.id === nt.id) ? '#' + nt.id : nt),
      u = nt.kind === 'cardio',
      c = nt.kind === 'timed',
      zzDup =
        !String(nt.name || '').trim() ||
        (() => {
          let zo = O.find((zq) => zq.id === nt.id);
          return (
            (!zo ||
              norm(String(zo.name || '')) !== norm(String(nt.name || '')) ||
              (zo.equip || null) !== (nt.equip || null) ||
              (zo.kind || 'strength') !== (nt.kind || 'strength')) &&
            !!zzClash(nt)
          );
        })();
    Pl = (
      <div className="px-5 pt-5 pb-32">
        <button onClick={Yk} className="flex items-center gap-1 text-[13px] sub mb-4">
          <ChevronLeftIcon size={15} />
          {' Exercices'}
        </button>
        <h1
          className="data font-bold uppercase tracking-tight leading-[0.9] mb-1 flex items-center gap-2"
          style={{
            fontSize: 'clamp(28px, 7.5vw, 38px)',
          }}
        >
          {u && <HeartPulseIcon size={20} className="acc" />}
          {c && <TimerIcon size={20} className="acc" />}
          {nt.name}
        </h1>
        <p className="text-xs sub mb-5">
          {o.sessions}
          {' séance'}
          {o.sessions > 1 ? 's' : ''}
          {o.lastDate ? (
            <span className="faint">
              {' · dernière fois '}
              {formatShortDate(o.lastDate)}
            </span>
          ) : null}
        </p>
        <div className="lbl mb-2">Nom</div>
        <div className="card p-4 mb-5">
          <input
            value={nt.name || ''}
            onChange={(zq) =>
              ls({
                name: zq.target.value,
              })
            }
            placeholder="Nom de l'exercice"
            className="tinput w-full"
          />
          {zzDup && (
            <p
              className="text-[11px] mt-2"
              style={{
                color: '#E5484D',
              }}
            >
              {!String(nt.name || '').trim()
                ? 'Le nom ne peut pas \xEAtre vide.'
                : zzIsS(nt) && zzIsS(zzClash(nt))
                  ? 'Un autre exercice porte d\xE9j\xE0 ce nom avec ce mat\xE9riel.'
                  : 'Un autre exercice porte d\xE9j\xE0 ce nom.'}
            </p>
          )}
          <p className="text-[10.5px] faint mt-2 leading-relaxed">
            Renommer met à jour tes programmes, ta séance en cours et ton historique.
          </p>
        </div>
        <div className="lbl mb-2">Image</div>
        <div className="card p-3 mb-5">
          {bg ? (
            <div>
              <img
                src={bg}
                alt=""
                className="w-full rounded-xl mb-2"
                style={{
                  maxHeight: 220,
                  objectFit: 'cover',
                }}
              />
              <div className="flex gap-2">
                <label
                  className="flex-1 text-center py-2 rounded-xl text-[12.5px] font-medium active-dim cursor-pointer"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  Remplacer
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (p) => {
                      let m = p.target.files?.[0];
                      if (((p.target.value = ''), !!m))
                        try {
                          let x = await resizeImage(m),
                            w = es.imgKey || `gymlog-photo-exo-${uid()}`;
                          (await window.storage.set(w, x),
                            il(x),
                            ls({
                              imgKey: w,
                            }));
                        } catch {}
                    }}
                  />
                </label>
                <button
                  onClick={() => {
                    (es.imgKey && window.storage.delete(es.imgKey).catch(() => {}),
                      il(null),
                      ls({
                        imgKey: null,
                      }));
                  }}
                  className="px-4 py-2 rounded-xl text-[12.5px] font-medium active-dim"
                  style={{
                    background: 'var(--surface2)',
                    color: '#E5484D',
                  }}
                >
                  Retirer
                </button>
              </div>
            </div>
          ) : (
            <label
              className="flex flex-col items-center justify-center py-6 rounded-xl cursor-pointer active-dim"
              style={{
                border: '1px dashed var(--hairline2)',
              }}
            >
              <ImagePlusIcon size={22} className="acc mb-1.5" />
              <span className="text-[13px] font-medium">Ajouter une image</span>
              <span className="text-[11px] faint mt-0.5">
                Photo de la machine, position de départ…
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (p) => {
                  let m = p.target.files?.[0];
                  if (((p.target.value = ''), !!m))
                    try {
                      let x = await resizeImage(m),
                        w = `gymlog-photo-exo-${uid()}`;
                      (await window.storage.set(w, x),
                        il(x),
                        ls({
                          imgKey: w,
                        }));
                    } catch {}
                }}
              />
            </label>
          )}
        </div>
        <div className="lbl mb-2">Type</div>
        <div className="card p-4 mb-5">
          <div className="mb-3">
            <Segmented
              options={[
                {
                  v: 'strength',
                  l: 'Muscu',
                },
                {
                  v: 'cardio',
                  l: 'Cardio',
                },
                {
                  v: 'timed',
                  l: 'Dur\xE9e',
                },
              ]}
              value={nt.kind === 'cardio' ? 'cardio' : nt.kind === 'timed' ? 'timed' : 'strength'}
              onChange={(p) =>
                ls((m) => ({
                  kind: p,
                  cardioType: p === 'cardio' ? m.cardioType || 'tapis' : null,
                  muscle: p === 'cardio' ? m.muscle : m.muscle || 'autre',
                  equip: p === 'strength' ? m.equip || 'autre' : m.equip,
                }))
              }
            />
          </div>
          {u ? (
            <div
              className="pt-3"
              style={{
                borderTop: '1px solid var(--hairline)',
              }}
            >
              <div className="lbl mb-1.5">Type de cardio</div>
              <div className="flex flex-wrap gap-1.5">
                {CARDIO_TYPES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() =>
                      ls({
                        cardioType: p.id,
                      })
                    }
                    className="pill"
                    style={
                      nt.cardioType === p.id
                        ? {
                            background: 'var(--ac)',
                            color: 'var(--onac)',
                          }
                        : void 0
                    }
                  >
                    {p.l}
                  </button>
                ))}
              </div>
            </div>
          ) : c ? (
            <div>
              <div className="lbl mb-1.5">Muscle (optionnel)</div>
              <MusclePicker
                muscles={oa}
                value={nt.muscle}
                onChange={(p) =>
                  ls({
                    muscle: p,
                  })
                }
                onAddMuscle={rs}
              />
              <p className="text-[11px] faint mt-2">
                Exercice chronométré, saisi en minutes et secondes.
              </p>
            </div>
          ) : (
            <>
              <div
                className="pt-3 mb-3"
                style={{
                  borderTop: '1px solid var(--hairline)',
                }}
              >
                <div className="lbl mb-1.5">Groupe musculaire</div>
                <MusclePicker
                  muscles={oa}
                  value={nt.muscle}
                  onChange={(p) =>
                    ls({
                      muscle: p,
                    })
                  }
                  onAddMuscle={rs}
                />
              </div>
              <div
                className="pt-3"
                style={{
                  borderTop: '1px solid var(--hairline)',
                }}
              >
                <div className="lbl mb-1.5">Équipement</div>
                <EquipmentPicker
                  equips={zzEqAll}
                  value={nt.equip}
                  onChange={(p) =>
                    ls({
                      equip: p,
                    })
                  }
                  onAdd={zzAddEq}
                />
              </div>
            </>
          )}
        </div>
        <div className="lbl mb-2">Progression</div>
        <div className="card p-4 mb-5">
          {u ? (
            o.speedSeries.length < 2 && o.cardioDurSeries.length < 2 ? (
              <p className="text-[12px] faint">
                Au moins 2 séances sont nécessaires pour tracer la courbe.
              </p>
            ) : (
              <>
                {o.speedSeries.length >= 2 && (
                  <>
                    <div className="text-[11px] sub mb-1.5">Vitesse max (km/h)</div>
                    <ProgressChart points={o.speedSeries} unit="km/h" />
                  </>
                )}
                {o.cardioDurSeries.length >= 2 && (
                  <div className={o.speedSeries.length >= 2 ? 'mt-4' : ''}>
                    <div className="text-[11px] sub mb-1.5">Durée max</div>
                    <ProgressChart points={o.cardioDurSeries} fmt={(p) => formatMinSec(p)} />
                  </div>
                )}
              </>
            )
          ) : c ? (
            <>
              <div className="text-[11px] sub mb-1.5">Meilleur temps par séance</div>
              <ProgressChart points={o.timedSeries} fmt={(p) => formatMinSec(p)} />
            </>
          ) : (
            (() => {
              let zc = zzChart(O.some((zq) => zq.id === nt.id) ? '#' + nt.id : nt, zzSel, nt.id),
                zp = (zq) =>
                  zzSetSel({
                    ex: zc.ex,
                    progId: zq,
                    routineId: '__all',
                  }),
                zr = (zq) =>
                  zzSetSel({
                    ex: zc.ex,
                    progId: zc.pid,
                    routineId: zq,
                  });
              return zc.progs.length === 0 ? (
                <p className="text-[12px] faint">Aucune séance enregistrée pour cet exercice.</p>
              ) : (
                <>
                  {zc.progs.length > 1 ? (
                    <div
                      className="flex gap-1.5 overflow-x-auto pb-1 mb-1.5"
                      style={{
                        scrollbarWidth: 'none',
                      }}
                    >
                      {[
                        ...zc.progs.map((zq) => (
                          <button
                            key={zq.id}
                            onClick={() => zp(zq.id)}
                            className="pill shrink-0"
                            style={
                              zc.pid === zq.id
                                ? {
                                    background: 'var(--ac)',
                                    color: 'var(--onac)',
                                  }
                                : void 0
                            }
                          >
                            {zq.name}
                          </button>
                        )),
                        <button
                          key={'__all'}
                          onClick={() => zp('__all')}
                          className="pill shrink-0"
                          style={
                            zc.pid === '__all'
                              ? {
                                  background: 'var(--ac)',
                                  color: 'var(--onac)',
                                }
                              : void 0
                          }
                        >
                          Tout
                        </button>,
                      ]}
                    </div>
                  ) : null}
                  {zc.routs.length > 1 ? (
                    <div
                      className="flex gap-1.5 overflow-x-auto pb-1 mb-2.5"
                      style={{
                        scrollbarWidth: 'none',
                      }}
                    >
                      {[
                        <button
                          key={'__all'}
                          onClick={() => zr('__all')}
                          className="pill shrink-0"
                          style={
                            zc.rid === '__all'
                              ? {
                                  background: 'var(--ac)',
                                  color: 'var(--onac)',
                                }
                              : void 0
                          }
                        >
                          Toutes les séances
                        </button>,
                        ...zc.routs.map((zq) => (
                          <button
                            key={zq.id}
                            onClick={() => zr(zq.id)}
                            className="pill shrink-0"
                            style={
                              zc.rid === zq.id
                                ? {
                                    background: 'var(--ac)',
                                    color: 'var(--onac)',
                                  }
                                : void 0
                            }
                          >
                            {zq.name}
                          </button>
                        )),
                      ]}
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] sub">Charge ({Me})</span>
                    {zc.best > 0 ? (
                      <span className="text-[11px] faint">
                        {'max '}
                        {zc.best} {Me}
                      </span>
                    ) : null}
                  </div>
                  <ProgressChart points={zc.points} unit={Me} />
                  <p className="text-[10px] faint mt-2 leading-relaxed">
                    {zc.noFloor
                      ? 'Aucune fourchette de reps d\u00e9finie ici : toutes les s\u00e9ries comptent.'
                      : `${zc.kept} s\u00e9ance${zc.kept > 1 ? 's' : ''} retenue${zc.kept > 1 ? 's' : ''} sur ${zc.total} \u00b7 une s\u00e9rie ne compte que si ses reps atteignent la fourchette de la s\u00e9ance.`}
                  </p>
                </>
              );
            })()
          )}
        </div>
        <div className="lbl mb-2">Records</div>
        <div className="card p-4 mb-5">
          {u ? (
            o.maxSpeed == null && o.maxDurSec == null ? (
              <p className="text-[13px] faint">Aucune session enregistrée pour l'instant.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div
                  className="rounded-xl p-3 text-center"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  <div className="data text-xl">{o.maxSpeed ?? '\u2014'}</div>
                  <div className="lbl mt-1">Vitesse max km/h</div>
                </div>
                <div
                  className="rounded-xl p-3 text-center"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  <div className="data text-xl">
                    {o.maxDurSec != null ? formatMinSec(o.maxDurSec) : '\u2014'}
                  </div>
                  <div className="lbl mt-1">Durée max</div>
                </div>
              </div>
            )
          ) : c ? (
            o.maxTimedSec == null ? (
              <p className="text-[13px] faint">
                Aucune session enregistrée pour l'instant. Tes records de durée apparaîtront ici.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div
                  className="rounded-xl p-3 text-center"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  <div className="data text-xl acc">{formatMinSec(o.maxTimedSec)}</div>
                  <div className="lbl mt-1">Meilleur temps</div>
                </div>
                <div
                  className="rounded-xl p-3 text-center"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  <div className="data text-xl">{formatMinSec(o.totalTimedSec)}</div>
                  <div className="lbl mt-1">Temps cumulé</div>
                </div>
              </div>
            )
          ) : o.table.length === 0 ? (
            <p className="text-[13px] faint">
              Aucune série enregistrée pour l'instant. Tes records par nombre de reps apparaîtront
              ici.
            </p>
          ) : (
            <div>
              {o.bestSet && (
                <div className="mb-3 pb-3 hl-b">
                  <span className="data text-2xl acc">
                    {o.bestSet.weight} {Me}
                  </span>
                  <span className="text-xs sub ml-2">
                    {'× '}
                    {o.bestSet.reps}
                    {' · meilleure charge · '}
                    {formatDayMonth(o.bestSet.date)}
                  </span>
                </div>
              )}
              {o.table.map(([p, m]) => (
                <div key={p} className="flex items-center justify-between py-1.5">
                  <span className="text-[13px] sub">
                    {p}
                    {' rep'}
                    {p > 1 ? 's' : ''}
                  </span>
                  <span className="data text-[15px]">
                    {m.weight} {Me}{' '}
                    <span className="text-[10.5px] faint font-normal ml-1">
                      {formatDayMonth(m.date)}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
        {(() => {
          let p = zzM(O.some((zq) => zq.id === nt.id) ? '#' + nt.id : nt),
            m = i
              .map((_) => {
                let v = _.exercises.find((k) => p(k));
                return !v || !v.sets?.length
                  ? null
                  : {
                      date: _.date,
                      sets: v.sets,
                      wName: _.name || 'S\xE9ance libre',
                      program: _.program || null,
                      routineId: _.routineId || null,
                      note: v.sessionNote || null,
                    };
              })
              .filter(Boolean);
          if (!m.length) return null;
          let x = [...new Set(m.map((_) => _.wName))],
            w = [...new Set(m.map((_) => _.program).filter(Boolean))],
            N = m.filter((_) =>
              Ss === 'all'
                ? !0
                : Ss.startsWith('s:')
                  ? _.wName === Ss.slice(2)
                  : Ss.startsWith('p:')
                    ? _.program === Ss.slice(2)
                    : !0,
            );
          return (
            <>
              <div className="flex items-baseline justify-between mb-2">
                <span className="lbl">Historique</span>
                <span className="text-[10.5px] faint">
                  {N.length}
                  {' séance'}
                  {N.length > 1 ? 's' : ''}
                </span>
              </div>
              {(x.length > 1 || w.length > 0) && (
                <div
                  className="flex gap-1.5 overflow-x-auto pb-1.5 mb-1 -mx-5 px-5"
                  style={{
                    scrollbarWidth: 'none',
                    WebkitOverflowScrolling: 'touch',
                  }}
                >
                  <button
                    onClick={() => Lu('all')}
                    className="pill shrink-0"
                    style={
                      Ss === 'all'
                        ? {
                            background: 'var(--ac)',
                            color: 'var(--onac)',
                            borderColor: 'var(--ac)',
                          }
                        : {}
                    }
                  >
                    Tout
                  </button>
                  {w.map((_) => (
                    <button
                      key={'p' + _}
                      onClick={() => Lu('p:' + _)}
                      className="pill shrink-0"
                      style={
                        Ss === 'p:' + _
                          ? {
                              background: 'var(--ac)',
                              color: 'var(--onac)',
                              borderColor: 'var(--ac)',
                            }
                          : {}
                      }
                    >
                      {_}
                    </button>
                  ))}
                  {x.map((_) => (
                    <button
                      key={'s' + _}
                      onClick={() => Lu('s:' + _)}
                      className="pill shrink-0"
                      style={
                        Ss === 's:' + _
                          ? {
                              background: 'var(--ac)',
                              color: 'var(--onac)',
                              borderColor: 'var(--ac)',
                            }
                          : {}
                      }
                    >
                      {_}
                    </button>
                  ))}
                </div>
              )}
              <div className="card p-4 mb-5">
                {N.length === 0 ? (
                  <p className="text-[12.5px] faint py-1">Aucune séance pour ce filtre.</p>
                ) : (
                  N.slice(0, Cu).map((_, v) => (
                    <div
                      key={v}
                      className={`py-2.5 ${v < Math.min(N.length, Cu) - 1 ? 'hl-b' : ''}`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[12px] font-medium truncate">
                          {_.wName}
                          {_.program ? (
                            <span className="faint font-normal">
                              {' · '}
                              {_.program}
                            </span>
                          ) : (
                            ''
                          )}
                        </span>
                        <span className="text-[10.5px] faint shrink-0">
                          {formatShortDate(_.date)}
                        </span>
                      </div>
                      <div className="data text-[14px] sub tracking-wide mt-1">
                        {_.sets.map((k) => formatSet(k)).join('   ')}
                      </div>
                      {_.note && <div className="text-[10.5px] faint italic mt-1">{_.note}</div>}
                    </div>
                  ))
                )}
                {N.length > Cu && (
                  <button
                    onClick={() => wg((_) => _ + 20)}
                    className="w-full pt-3 text-[12.5px] acc font-medium"
                  >
                    Voir plus ({N.length - Cu}
                    {' restantes)'}
                  </button>
                )}
              </div>
            </>
          );
        })()}
        <div className="lbl mb-2">Lien vidéo</div>
        <div className="card p-4 mb-5">
          <div className="flex items-center gap-2">
            <VideoIcon size={16} className="faint shrink-0" />
            <input
              type="url"
              inputMode="url"
              value={nt.video || ''}
              onChange={(p) =>
                ls({
                  video: p.target.value,
                })
              }
              placeholder="Colle un lien YouTube, Insta…"
              className="tinput flex-1"
              style={{
                minWidth: 0,
              }}
            />
          </div>
          {nt.video && nt.video.trim() && (
            <a
              href={
                nt.video.trim().match(/^https?:\/\//)
                  ? nt.video.trim()
                  : 'https://' + nt.video.trim()
              }
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ac w-full py-2.5 mt-2.5 flex items-center justify-center gap-2 text-[14px]"
            >
              <PlayIcon size={14} fill="currentColor" />
              {' Ouvrir la vidéo'}
            </a>
          )}
          <p className="text-[10.5px] faint mt-2 leading-relaxed">
            Pour revoir l'exécution ou des conseils. Le lien s'ouvre aussi pendant la séance via le
            menu ⋯.
          </p>
        </div>
        <div className="lbl mb-2">Note définitive</div>
        <div className="card p-4 mb-5">
          <textarea
            value={vg}
            onChange={(p) => {
              (yg(p.target.value), Mn(!0));
            }}
            rows={2}
            className="tinput w-full resize-none"
            placeholder="ex. Coudes serrés, banc incliné 30°…"
          />
        </div>
        <div className="text-center">
          <ConfirmButton
            onConfirm={() => {
              (zzFreeze([es.id]),
                le((p) => p.filter((m) => m.id !== es.id)),
                vr(null),
                Rn(null),
                Mn(!1));
            }}
            className="text-[13px] py-2 px-4"
            label="Retirer de la bibliothèque ?"
          >
            <span
              style={{
                color: '#E5484D',
              }}
            >
              Supprimer l'exercice
            </span>
          </ConfirmButton>
          <p className="text-[10.5px] faint mt-1">L'historique de tes séances n'est pas affecté.</p>
        </div>
        <div
          className="fixed bottom-0 left-0 right-0 z-40 px-5 pb-[max(env(safe-area-inset-bottom),16px)] pt-3"
          style={{
            background: 'linear-gradient(to top, var(--bg) 62%, transparent)',
          }}
        >
          <div className="max-w-md mx-auto">
            <button
              onClick={zx}
              disabled={!cf || zzDup}
              className="btn-ac w-full py-3.5 disabled:opacity-45"
            >
              {cf ? 'Enregistrer les modifications' : 'Aucune modification'}
            </button>
          </div>
        </div>
        {kw && (
          <div
            className="fixed inset-0 z-[60] flex items-end justify-center"
            style={{
              background: 'var(--overlay)',
            }}
            onClick={() => ll(!1)}
          >
            <div
              className="w-full max-w-md rounded-t-3xl p-5 pb-8"
              style={{
                background: 'var(--surface)',
              }}
              onClick={(p) => p.stopPropagation()}
            >
              <div className="text-[16px] font-semibold tracking-tight mb-1">
                Modifications non enregistrées
              </div>
              <p className="text-[13px] sub mb-4 leading-relaxed">
                Tu as changé cet exercice sans enregistrer. Que veux-tu faire ?
              </p>
              <button
                onClick={() => {
                  (ll(!1), zx());
                }}
                className="btn-ac w-full py-3 mb-2"
              >
                Enregistrer
              </button>
              <button
                onClick={() => {
                  (ll(!1), vr(null), Rn(null), Mn(!1));
                }}
                className="w-full py-3 rounded-xl text-[14px] font-medium"
                style={{
                  background: 'var(--surface2)',
                  color: '#E5484D',
                }}
              >
                Abandonner les modifications
              </button>
              <button onClick={() => ll(!1)} className="w-full py-2.5 text-[13px] sub mt-1">
                Continuer l'édition
              </button>
            </div>
          </div>
        )}
      </div>
    );
  } else if (ve && Q)
    Pl = (
      <div className="px-5 pt-5 pb-32">
        <button
          onClick={() => {
            (at(
              Q.solo
                ? {}
                : {
                    programId: Q.id,
                  },
            ),
              va(!1));
          }}
          className="flex items-center gap-1 text-[13px] sub mb-4"
        >
          <ChevronLeftIcon size={15} /> {Q.solo ? 'Programmes' : Q.name}
        </button>
        <div className="flex items-center justify-between mb-1">
          {zzRtEd !== null && !Q.fromCoach ? (
            <input
              autoFocus
              value={zzRtEd}
              onChange={(o) => zzSetRtEd(o.target.value)}
              onBlur={() => {
                let o = zzRtEd.trim();
                if (o && o !== ve.name) {
                  let u = uniqueSessionName(
                    Q.routines.filter((c) => c.id !== ve.id),
                    o,
                  );
                  (Dt(Q.id, ve.id, (c) => ({
                    ...c,
                    name: u,
                  })),
                    Q.solo &&
                      Ar(Q.id, (c) => ({
                        ...c,
                        name: u,
                      })));
                }
                zzSetRtEd(null);
              }}
              onKeyDown={(o) => {
                (o.key === 'Enter' && o.currentTarget.blur(),
                  o.key === 'Escape' && zzSetRtEd(null));
              }}
              className="tinput flex-1 mr-2 data font-bold"
              style={{
                fontSize: 26,
                textTransform: 'none',
              }}
            />
          ) : (
            <button
              onClick={() => {
                Q.fromCoach || zzSetRtEd(ve.name);
              }}
              className="text-left flex-1 min-w-0 active-dim"
            >
              <h1
                className="data font-bold uppercase tracking-tight leading-[0.9] truncate"
                style={{
                  fontSize: 'clamp(30px, 8vw, 40px)',
                }}
              >
                {ve.name}
              </h1>
              {!Q.fromCoach && (
                <span className="text-[10px] faint flex items-center gap-1 mt-1">
                  <PencilIcon size={9} />
                  {' toucher pour renommer'}
                </span>
              )}
            </button>
          )}
          <div className="flex items-center">
            {ve.exercises.length > 1 && (
              <button
                onClick={() => Cs('routine')}
                className="sub p-2 active-dim"
                aria-label="Réorganiser"
              >
                <ArrowUpDownIcon size={17} />
              </button>
            )}
            {Q.solo && (
              <button onClick={() => sx(Q)} className="sub p-2 active-dim" aria-label="Partager">
                <Share2Icon size={16} />
              </button>
            )}
            <button
              onClick={() =>
                zzSetCopy({
                  programId: Q.id,
                  routineId: ve.id,
                })
              }
              className="sub p-2 active-dim"
              aria-label="Copier la séance dans un autre programme"
            >
              <ClipboardListIcon size={16} />
            </button>
            <ConfirmButton
              onConfirm={() => {
                let o = Q.id;
                (Ar(o, (u) => ((u.routines = u.routines.filter((c) => c.id !== ve.id)), u)),
                  at({
                    programId: o,
                  }));
              }}
              className="text-xs faint px-2 py-1.5"
              label="Supprimer ?"
            >
              <Trash2Icon size={16} />
            </ConfirmButton>
          </div>
        </div>
        <p className="text-[11px] faint mb-3">
          {'Menu '}
          <EllipsisIcon size={11} className="inline mb-0.5" />
          {
            ' : superset, repos, tempo, notes · appui long : réorganiser · glisser à gauche : retirer. Icône '
          }
          <ClipboardListIcon size={11} className="inline mb-0.5" />
          {' en haut : copier cette séance dans un autre programme.'}
        </p>
        {Q.fromCoach && (
          <div
            className="rounded-2xl p-3.5 mb-4 flex items-start gap-2.5"
            style={{
              background: 'var(--hl-b)',
            }}
          >
            <PinIcon size={15} className="acc shrink-0 mt-0.5" />
            <div>
              <div className="text-[12.5px] font-semibold acc">Programme de ton coach</div>
              <div
                className="text-[11px] leading-relaxed acc"
                style={{
                  opacity: 0.85,
                }}
              >
                Il le met à jour à distance : tu ne peux pas le modifier. Tu peux évidemment lancer
                ses séances.
              </div>
            </div>
          </div>
        )}
        {!Q.solo && !Q.fromCoach && (
          <div className="mb-4">
            <div className="lbl mb-1.5">Jours de la semaine</div>
            <div className="flex gap-1">
              {WEEKDAYS.map((o) => {
                let u = (ve.days || []).includes(o.i);
                return (
                  <button
                    key={o.i}
                    onClick={() =>
                      Dt(Q.id, ve.id, (c) => {
                        let p = new Set(c.days || []);
                        return (
                          p.has(o.i) ? p.delete(o.i) : p.add(o.i),
                          {
                            ...c,
                            days: [...p].sort((m, x) => m - x),
                          }
                        );
                      })
                    }
                    className="flex-1 py-2 rounded-lg text-[11px] font-semibold"
                    style={
                      u
                        ? {
                            background: 'var(--ac)',
                            color: 'var(--onac)',
                          }
                        : {
                            background: 'var(--surface2)',
                            color: 'var(--sub)',
                          }
                    }
                  >
                    {o.s}
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] faint mt-1.5">
              Touche les jours où tu fais cette séance. Sans jour, elle reste disponible mais hors
              planning.
            </p>
          </div>
        )}
        {ve.exercises.length > 0 && <MuscleBreakdown breakdown={tx(ve.exercises)} />}
        <div className={ve.exercises.length > 0 ? 'card overflow-hidden mb-4' : 'mb-4'}>
          {ve.exercises.map((o, u) => {
            let c = zzLibR(o),
              p = c && c.kind === 'rotation',
              m = p
                ? {
                    kind: 'rotation',
                    cardioType: null,
                  }
                : qa(o.name),
              x = m.kind === 'cardio',
              w = m.kind === 'timed',
              N = c,
              _ = (N && N.equip) || o.equip || null,
              v = o.linked || (ve.exercises[u + 1] && ve.exercises[u + 1].linked),
              k = [];
            return (
              p && k.push(`Roulement \xB7 ${(N.items || []).length} exos`),
              x && k.push(cardioTypeLabel(m.cardioType)),
              w && k.push('Dur\xE9e'),
              m.kind === 'strength' && _ && _ !== 'autre' && k.push(equipLabel(_)),
              h.restOn && o.rest === 0
                ? k.push('Repos off')
                : h.restOn &&
                  typeof o.rest == 'number' &&
                  o.rest > 0 &&
                  k.push('Repos ' + formatSeconds(o.rest)),
              m.kind === 'strength' && o.tempo && k.push('Tempo ' + o.tempo),
              zzNoteGet(o) && k.push('\u{1F4CC}'),
              (
                <SwipeToDelete
                  key={u}
                  {...Nl('rex-' + u)}
                  onDelete={() =>
                    Dt(Q.id, ve.id, (P) => ({
                      ...P,
                      exercises: P.exercises.filter((A, R) => R !== u),
                    }))
                  }
                >
                  <div
                    style={
                      v
                        ? {
                            borderLeft: '2.5px solid var(--ac)',
                            paddingLeft: 10,
                          }
                        : {
                            paddingLeft: 12.5,
                          }
                    }
                  >
                    <div className="flex items-center gap-2 px-3.5 py-3 hl-b">
                      {zzImg(o) && (
                        <img
                          src={zzImg(o)}
                          alt=""
                          className="w-9 h-9 rounded-lg object-cover shrink-0"
                          style={{
                            background: 'var(--surface2)',
                          }}
                        />
                      )}
                      <div
                        className="flex-1 min-w-0 select-none"
                        {...Yg(() => {
                          ve.exercises.length > 1 && Cs('routine');
                        })}
                        style={{
                          WebkitUserSelect: 'none',
                        }}
                      >
                        <div className="text-[15px] flex items-center gap-1.5">
                          {x && <HeartPulseIcon size={12} className="acc shrink-0" />}
                          {w && <TimerIcon size={12} className="acc shrink-0" />}
                          {p && <RepeatIcon size={12} className="acc shrink-0" />}
                          <span
                            className="min-w-0"
                            style={{
                              display: '-webkit-box',
                              WebkitBoxOrient: 'vertical',
                              WebkitLineClamp: 2,
                              overflow: 'hidden',
                              overflowWrap: 'anywhere',
                              lineHeight: 1.25,
                            }}
                          >
                            {o.name}
                          </span>
                        </div>
                        {k.length > 0 && (
                          <div className="text-[10px] faint truncate mt-0.5">
                            {k.join(' \xB7 ')}
                          </div>
                        )}
                      </div>
                      {x
                        ? (() => {
                            let P = (R) =>
                                Dt(Q.id, ve.id, (q) => ({
                                  ...q,
                                  exercises: q.exercises.map((F, re) =>
                                    re === u
                                      ? {
                                          ...F,
                                          target: {
                                            ...(F.target || {}),
                                            ...R,
                                          },
                                        }
                                      : F,
                                  ),
                                })),
                              A = o.target || {};
                            return (
                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  inputMode="numeric"
                                  value={A.min ?? ''}
                                  placeholder="min"
                                  onChange={(R) =>
                                    P({
                                      min: R.target.value,
                                    })
                                  }
                                  className="ninput data w-10"
                                  style={{
                                    fontSize: 14,
                                    height: 36,
                                  }}
                                />
                                <input
                                  type="number"
                                  inputMode="numeric"
                                  value={A.sec ?? ''}
                                  placeholder="sec"
                                  onChange={(R) =>
                                    P({
                                      sec: R.target.value,
                                    })
                                  }
                                  className="ninput data w-10"
                                  style={{
                                    fontSize: 14,
                                    height: 36,
                                  }}
                                />
                                <input
                                  type="number"
                                  inputMode="decimal"
                                  value={A.speed ?? ''}
                                  placeholder="km/h"
                                  onChange={(R) =>
                                    P({
                                      speed: R.target.value,
                                    })
                                  }
                                  className="ninput data w-11"
                                  style={{
                                    fontSize: 14,
                                    height: 36,
                                  }}
                                />
                                {m.cardioType !== 'escalier' && (
                                  <input
                                    type="number"
                                    inputMode="decimal"
                                    value={A.incline ?? ''}
                                    placeholder="%"
                                    onChange={(R) =>
                                      P({
                                        incline: R.target.value,
                                      })
                                    }
                                    className="ninput data w-10"
                                    style={{
                                      fontSize: 14,
                                      height: 36,
                                    }}
                                  />
                                )}
                              </div>
                            );
                          })()
                        : w
                          ? (() => {
                              let P = (R) =>
                                  Dt(Q.id, ve.id, (q) => ({
                                    ...q,
                                    exercises: q.exercises.map((F, re) =>
                                      re === u
                                        ? {
                                            ...F,
                                            target: {
                                              ...(F.target || {}),
                                              ...R,
                                            },
                                          }
                                        : F,
                                    ),
                                  })),
                                A = o.target || {};
                              return (
                                <div className="flex items-center gap-1">
                                  <input
                                    type="number"
                                    inputMode="numeric"
                                    value={A.min ?? ''}
                                    placeholder="min"
                                    onChange={(R) =>
                                      P({
                                        min: R.target.value,
                                      })
                                    }
                                    className="ninput data w-12"
                                    style={{
                                      fontSize: 14,
                                      height: 36,
                                    }}
                                  />
                                  <span className="text-[11px] faint">:</span>
                                  <input
                                    type="number"
                                    inputMode="numeric"
                                    value={A.sec ?? ''}
                                    placeholder="sec"
                                    onChange={(R) =>
                                      P({
                                        sec: R.target.value,
                                      })
                                    }
                                    className="ninput data w-12"
                                    style={{
                                      fontSize: 14,
                                      height: 36,
                                    }}
                                  />
                                </div>
                              );
                            })()
                          : (() => {
                              let P = (R) =>
                                  Dt(Q.id, ve.id, (q) => ({
                                    ...q,
                                    exercises: q.exercises.map((F, re) =>
                                      re === u
                                        ? {
                                            ...F,
                                            target: {
                                              ...(F.target || {}),
                                              ...R,
                                            },
                                          }
                                        : F,
                                    ),
                                  })),
                                A = o.target || {};
                              return (
                                <div className="flex items-center gap-1">
                                  <input
                                    type="number"
                                    inputMode="numeric"
                                    value={o.sets}
                                    onChange={(R) =>
                                      Dt(Q.id, ve.id, (q) => ({
                                        ...q,
                                        exercises: q.exercises.map((F, re) =>
                                          re === u
                                            ? {
                                                ...F,
                                                sets: R.target.value,
                                              }
                                            : F,
                                        ),
                                      }))
                                    }
                                    onBlur={() =>
                                      Dt(Q.id, ve.id, (R) => ({
                                        ...R,
                                        exercises: R.exercises.map((q, F) =>
                                          F === u
                                            ? {
                                                ...q,
                                                sets: Math.max(1, parseInt(q.sets) || 1),
                                              }
                                            : q,
                                        ),
                                      }))
                                    }
                                    className="ninput data w-10"
                                    style={{
                                      fontSize: 14,
                                      height: 36,
                                    }}
                                  />
                                  <span className="text-[11px] faint">×</span>
                                  <input
                                    type="number"
                                    inputMode="numeric"
                                    value={A.repLo ?? ''}
                                    placeholder="8"
                                    onChange={(R) =>
                                      P({
                                        repLo: R.target.value,
                                      })
                                    }
                                    className="ninput data w-10"
                                    style={{
                                      fontSize: 14,
                                      height: 36,
                                    }}
                                  />
                                  <span className="text-[11px] faint">–</span>
                                  <input
                                    type="number"
                                    inputMode="numeric"
                                    value={A.repHi ?? ''}
                                    placeholder="12"
                                    onChange={(R) =>
                                      P({
                                        repHi: R.target.value,
                                      })
                                    }
                                    className="ninput data w-10"
                                    style={{
                                      fontSize: 14,
                                      height: 36,
                                    }}
                                  />
                                </div>
                              );
                            })()}
                      <button
                        onClick={() =>
                          ya({
                            type: 'routine',
                            index: u,
                          })
                        }
                        className="sub p-1.5 active-dim"
                        aria-label="Options"
                      >
                        <EllipsisIcon size={17} />
                      </button>
                    </div>
                  </div>
                </SwipeToDelete>
              )
            );
          })}
        </div>
        {Qh ? (
          <AddExerciseSheet
            exercises={zzExFor(Q)}
            multi
            recent={zzRecOf(zzExFor(Q))}
            muscles={zzMuFor(Q)}
            onAddMuscle={(o) => zzAddMuFor(o, Q)}
            equips={zzEqFor(Q)}
            onAddEquip={(o) => zzAddEqFor(o, Q)}
            showRpe={h.showRpe}
            onPick={(o, u, c, p) => {
              c && zzAddExFor(o, Q);
              let m =
                o.kind === 'strength' && p && (p.repLo || p.repHi || p.rpe)
                  ? {
                      repLo: p.repLo || '',
                      repHi: p.repHi || '',
                      rpe: p.rpe || '',
                    }
                  : null;
              (Dt(Q.id, ve.id, (x) => ({
                ...x,
                exercises: [
                  ...x.exercises,
                  {
                    name: o.name,
                    exId: o.id,
                    sets: u,
                    linked: !1,
                    tempo: '',
                    kind: o.kind,
                    cardioType: o.cardioType,
                    equip: o.equip || null,
                    muscle: o.muscle || null,
                    ...(m
                      ? {
                          target: m,
                        }
                      : {}),
                  },
                ],
              })),
                va(!1));
            }}
            onCreateRotation={(o, u) => {
              if (u === 'lib') {
                le((c) => [...c, o]);
                return;
              }
              (le((c) => [...c, o]),
                Dt(Q.id, ve.id, (c) => ({
                  ...c,
                  exercises: [
                    ...c.exercises,
                    {
                      name: o.name,
                      exId: o.id,
                      sets: 3,
                      linked: !1,
                      tempo: '',
                      kind: 'rotation',
                      cardioType: null,
                      equip: null,
                      muscle: o.muscle || null,
                      items: o.items,
                      rotIndex: 0,
                    },
                  ],
                })),
                va(!1));
            }}
            onCancel={() => va(!1)}
          />
        ) : (
          <button onClick={() => va(!0)} className="text-[14px] font-medium acc py-2">
            + Ajouter un exercice
          </button>
        )}
        <button
          onClick={() => Wn(ve, Q.solo ? null : Q.name)}
          disabled={ve.exercises.length === 0}
          className="btn-ac w-full flex items-center justify-center gap-2 py-3.5 mt-7 text-[15px] disabled:opacity-40"
        >
          <PlayIcon size={16} fill="currentColor" />
          {' Démarrer cette séance'}
        </button>
      </div>
    );
  else if (Q)
    Pl = (
      <div className="px-5 pt-5 pb-32">
        <button
          onClick={() => {
            if (Q.forAthlete) {
              let o = Je.find((u) => u.id === Q.forAthlete);
              (at({}), Za('programs'), _f('coaching'), Hg('athletes'), r('athletes'), o && Pk(o));
              return;
            }
            at({});
          }}
          className="flex items-center gap-1 text-[13px] sub mb-4"
        >
          <ChevronLeftIcon size={15} />{' '}
          {Q.forAthlete
            ? '@' + ((Je.find((o) => o.id === Q.forAthlete) || {}).username || 'Mes coach\xE9s')
            : 'Programmes'}
        </button>
        <div className="flex items-center justify-between mb-5">
          {Zc !== null ? (
            <input
              autoFocus
              value={Zc}
              onChange={(o) => mu(o.target.value)}
              onBlur={() => {
                let o = Zc.trim();
                (o &&
                  o !== Q.name &&
                  Ar(Q.id, (u) => ({
                    ...u,
                    name: o,
                  })),
                  mu(null));
              }}
              onKeyDown={(o) => {
                (o.key === 'Enter' && o.currentTarget.blur(), o.key === 'Escape' && mu(null));
              }}
              className="tinput flex-1 mr-2 data font-bold"
              style={{
                fontSize: 26,
                textTransform: 'none',
              }}
            />
          ) : (
            <button onClick={() => mu(Q.name)} className="text-left flex-1 min-w-0 active-dim">
              <h1
                className="data font-bold uppercase tracking-tight leading-[0.9] truncate"
                style={{
                  fontSize: 'clamp(30px, 8vw, 40px)',
                }}
              >
                {Q.name}
              </h1>
              {Q.fromCoach ? (
                <span className="text-[10px] flex items-center gap-1 mt-1 acc font-semibold">
                  Programme de ton coach
                </span>
              ) : (
                <span className="text-[10px] faint flex items-center gap-1 mt-1">
                  <PencilIcon size={9} />
                  {' toucher pour renommer'}
                </span>
              )}
            </button>
          )}
          <div className="flex items-center gap-1">
            {Q.routines.length > 1 && !Q.fromCoach && (
              <button
                onClick={() => Cs('routines')}
                className="text-xs sub px-2 py-1.5 active-dim flex items-center gap-1"
                aria-label="Réorganiser les séances"
              >
                <ArrowUpDownIcon size={16} />
              </button>
            )}
            <button
              onClick={() => sx(Q)}
              className="text-xs sub px-2 py-1.5 active-dim flex items-center gap-1"
              aria-label="Partager"
            >
              <Share2Icon size={16} />
            </button>
            <ConfirmButton
              onConfirm={() => {
                (l((o) => o.filter((u) => u.id !== Q.id)), at({}));
              }}
              className="text-xs faint px-2 py-1.5"
              label="Supprimer ?"
            >
              <Trash2Icon size={16} />
            </ConfirmButton>
          </div>
        </div>
        {!Q.solo && (
          <button
            onClick={() =>
              b((o) => ({
                ...o,
                followedProgramId: o.followedProgramId === Q.id ? null : Q.id,
              }))
            }
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-medium mb-5 active-dim"
            style={
              h.followedProgramId === Q.id
                ? {
                    background: 'var(--hl-b)',
                    color: 'var(--ac)',
                    border: '1px solid var(--ac)',
                  }
                : {
                    background: 'var(--surface2)',
                    border: '1px solid transparent',
                  }
            }
          >
            {h.followedProgramId === Q.id ? (
              <>
                <CheckIcon size={15} />
                {" Programme suivi — seul affiché à l'accueil"}
              </>
            ) : (
              <>
                <PinIcon size={15} />
                {' Suivre ce programme'}
              </>
            )}
          </button>
        )}
        {Q.routines.some((o) => o.exercises.length > 0) && (
          <MuscleBreakdown
            breakdown={tx(Q.routines.flatMap((o) => o.exercises))}
            extra={{
              value: Q.routines.length,
              label: Q.routines.length > 1 ? 's\xE9ances' : 's\xE9ance',
            }}
          />
        )}
        {Q.forAthlete && (
          <div className="card p-3 mb-3">
            <p className="text-[11.5px] leading-relaxed">
              <span className="acc font-semibold">
                Programme pour @
                {(Je.find((o) => o.id === Q.forAthlete) || {}).username || 'ton athl\xE8te'}
              </span>
              <br />
              <span className="faint">Chaque modification lui est envoyée automatiquement.</span>
            </p>
          </div>
        )}
        <div className="seg mb-3">
          <button onClick={() => eg('week')} className={ef === 'week' ? 'on' : ''}>
            Semaine
          </button>
          <button onClick={() => eg('list')} className={ef === 'list' ? 'on' : ''}>
            Liste
          </button>
        </div>
        {ef === 'week' ? (
          <div className="card overflow-hidden mb-4">
            {WEEKDAYS.map((o) => {
              let u = Q.routines.filter((p) => (p.days || []).includes(o.i)),
                c = o.i === todayWeekday();
              return (
                <div key={o.i} className="flex items-stretch hl-b">
                  <div
                    className="w-[86px] shrink-0 px-3 py-3 flex flex-col justify-center"
                    style={{
                      borderRight: '1px solid var(--hairline)',
                    }}
                  >
                    <div
                      className="text-[13px] font-semibold"
                      style={
                        c
                          ? {
                              color: 'var(--ac)',
                            }
                          : {}
                      }
                    >
                      {o.l}
                    </div>
                    {c && <div className="text-[9.5px] faint">Aujourd'hui</div>}
                  </div>
                  <div className="flex-1 min-w-0 p-2 space-y-1.5">
                    {u.map((p) => (
                      <button
                        key={p.id}
                        onClick={() =>
                          at({
                            programId: Q.id,
                            routineId: p.id,
                          })
                        }
                        className="w-full flex items-center gap-2 rounded-xl px-3 py-2.5 text-left active-dim"
                        style={{
                          background: 'var(--surface2)',
                        }}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-[13.5px] font-semibold tracking-tight truncate">
                            {p.name}
                          </div>
                          <div className="text-[10.5px] faint">
                            {p.exercises.length}
                            {' exercice'}
                            {p.exercises.length > 1 ? 's' : ''}
                          </div>
                        </div>
                        <ChevronRightIcon size={14} className="faint shrink-0" />
                      </button>
                    ))}
                    <button
                      onClick={() => {
                        (al(o.i), Sn(''));
                      }}
                      className="w-full rounded-xl py-2.5 text-[12.5px] font-medium active-dim flex items-center justify-center gap-1.5"
                      style={
                        u.length
                          ? {
                              color: 'var(--faint)',
                            }
                          : {
                              border: '1px dashed var(--hairline2)',
                              color: 'var(--sub)',
                            }
                      }
                    >
                      <PlusIcon size={13} />
                      {' Ajouter'}
                    </button>
                  </div>
                </div>
              );
            })}
            {(() => {
              let o = Q.routines.filter((u) => !(u.days || []).length);
              return o.length ? (
                <div
                  className="p-3"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  <div className="lbl mb-2">Sans jour attribué</div>
                  <div className="space-y-1.5">
                    {o.map((u) => (
                      <button
                        key={u.id}
                        onClick={() =>
                          at({
                            programId: Q.id,
                            routineId: u.id,
                          })
                        }
                        className="w-full flex items-center gap-2 rounded-xl px-3 py-2.5 text-left active-dim"
                        style={{
                          background: 'var(--surface)',
                        }}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-[13.5px] font-semibold tracking-tight truncate">
                            {u.name}
                          </div>
                          <div className="text-[10.5px] faint">
                            {u.exercises.length}
                            {' exercice'}
                            {u.exercises.length > 1 ? 's' : ''}
                            {' · touche pour attribuer un jour'}
                          </div>
                        </div>
                        <ChevronRightIcon size={14} className="faint shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : null;
            })()}
          </div>
        ) : (
          <>
            <div className={Q.routines.length > 0 ? 'card overflow-hidden mb-4' : 'mb-4'}>
              {Q.routines.map((o) => (
                <SwipeToDelete
                  key={o.id}
                  {...Nl('rout-' + o.id)}
                  onDelete={() =>
                    Ar(Q.id, (u) => ((u.routines = u.routines.filter((c) => c.id !== o.id)), u))
                  }
                >
                  <button
                    {...(Q.routines.length > 1 && !Q.fromCoach
                      ? Yg(() => {
                          ((globalThis.zzRtLP = Date.now()), Cs('routines'));
                        })
                      : {})}
                    onClick={() => {
                      if (Date.now() - (globalThis.zzRtLP || 0) < 800) return;
                      at({
                        programId: Q.id,
                        routineId: o.id,
                      });
                    }}
                    className="w-full flex items-center justify-between px-3.5 py-3.5 hl-b text-left active-dim select-none"
                    style={{
                      WebkitUserSelect: 'none',
                    }}
                  >
                    <div>
                      <div className="text-[15px] font-medium tracking-tight">{o.name}</div>
                      <div className="text-xs sub mt-0.5">
                        {o.exercises.length}
                        {' exercice'}
                        {o.exercises.length > 1 ? 's' : ''}
                        {(o.days || []).length
                          ? ` \xB7 ${o.days
                              .slice()
                              .sort((u, c) => u - c)
                              .map((u) => WEEKDAYS[u].s)
                              .join(', ')}`
                          : ''}
                      </div>
                    </div>
                    <ChevronRightIcon size={17} className="faint" />
                  </button>
                </SwipeToDelete>
              ))}
            </div>
            {Q.routines.length > 1 && !Q.fromCoach && (
              <p className="text-[10.5px] faint -mt-2 mb-4">
                Appui long sur une séance pour réorganiser · glisser à gauche : supprimer.
              </p>
            )}
          </>
        )}
        {Cn !== null ? (
          <div className="flex gap-2">
            <input
              autoFocus
              value={Cn}
              onChange={(o) => Sn(o.target.value)}
              onKeyDown={(o) => {
                o.key === 'Enter' &&
                  Cn.trim() &&
                  (Ar(
                    Q.id,
                    (u) => (
                      u.routines.push({
                        id: uid(),
                        name: uniqueSessionName(u.routines, Cn),
                        exercises: [],
                        days: In != null ? [In] : [],
                      }),
                      u
                    ),
                  ),
                  Sn(null),
                  al(null));
              }}
              placeholder={
                In != null
                  ? `S\xE9ance du ${WEEKDAYS[In].l.toLowerCase()}\u2026`
                  : 'Ex. Push, Pull, Legs\u2026'
              }
              className="tinput flex-1"
            />
            <button
              onClick={() => {
                if (!Cn.trim()) {
                  (Sn(null), al(null));
                  return;
                }
                (Ar(
                  Q.id,
                  (o) => (
                    o.routines.push({
                      id: uid(),
                      name: uniqueSessionName(o.routines, Cn),
                      exercises: [],
                      days: In != null ? [In] : [],
                    }),
                    o
                  ),
                ),
                  Sn(null),
                  al(null));
              }}
              className="btn-ac px-4"
            >
              OK
            </button>
          </div>
        ) : Q.fromCoach ? null : (
          <button
            onClick={() => {
              (al(null), Sn(''));
            }}
            className="text-[14px] font-medium acc py-2"
          >
            + Nouvelle séance
          </button>
        )}
      </div>
    );
  else {
    let o = norm(xg),
      zzMu = zzExoMus,
      zzFlt = !!(o || zzMu),
      u = zzFlt
        ? O.filter(
            (m) =>
              (!o ||
                norm(m.name).includes(o) ||
                (currentLang !== 'fr' && norm(i18n.t(m.name)).includes(o))) &&
              (!zzMu ||
                (zzMu === 'cardio'
                  ? m.kind === 'cardio'
                  : m.kind !== 'cardio' && (m.muscle || 'autre') === zzMu)),
          ).sort((m, x) => m.name.localeCompare(x.name, 'fr'))
        : null,
      c = [];
    if (!zzFlt) {
      let m = O.filter((x) => x.kind === 'cardio').sort((x, w) =>
        x.name.localeCompare(w.name, 'fr'),
      );
      (oa.forEach((x) => {
        let w = O.filter((N) => N.kind !== 'cardio' && (N.muscle || 'autre') === x.id).sort(
          (N, _) => N.name.localeCompare(_.name, 'fr'),
        );
        w.length &&
          c.push({
            label: x.l,
            list: w,
          });
      }),
        m.length &&
          c.push({
            label: 'Cardio',
            list: m,
          }));
    }
    let p = (m) => {
      let x = qw.get(zzKeyOf(m)) || 0;
      return (
        <SwipeToDelete
          key={m.id}
          {...Nl('exo-' + m.id)}
          onDelete={() => {
            (zzFreeze([m.id]), le((w) => w.filter((N) => N.id !== m.id)));
          }}
        >
          <button
            onClick={() => jx(m.id)}
            className="w-full flex items-center justify-between py-3 hl-b text-left active-dim"
          >
            {zzImg(m) && (
              <img
                src={zzImg(m)}
                alt=""
                className="w-10 h-10 rounded-lg object-cover shrink-0 mr-3"
                style={{
                  background: 'var(--surface2)',
                }}
              />
            )}
            <div className="min-w-0 pr-2 flex-1">
              <div className="text-[14.5px] truncate flex items-center gap-1.5">
                {m.kind === 'cardio' && <HeartPulseIcon size={12} className="acc shrink-0" />}
                {m.kind === 'timed' && <TimerIcon size={12} className="acc shrink-0" />}
                {m.kind === 'rotation' && <RepeatIcon size={12} className="acc shrink-0" />}
                {m.name}
              </div>
              <div className="text-[10.5px] faint">
                {m.kind === 'cardio'
                  ? cardioTypeLabel(m.cardioType)
                  : m.kind === 'timed'
                    ? `Dur\xE9e${m.muscle && m.muscle !== 'autre' ? ` \xB7 ${zu(m.muscle)}` : ''}`
                    : m.kind === 'rotation'
                      ? `Roulement \xB7 ${zu(m.muscle)} \xB7 ${(m.items || []).length} exos`
                      : `${zu(m.muscle)} \xB7 ${equipLabel(m.equip)}`}
                {x > 0 ? ` \xB7 ${x} s\xE9ance${x > 1 ? 's' : ''}` : ''}
              </div>
            </div>
            <ChevronRightIcon size={16} className="faint shrink-0" />
          </button>
        </SwipeToDelete>
      );
    };
    Pl = (
      <div className="pb-32">
        <ScreenHeader
          title={df === 'programs' ? 'Programmes' : 'Exercices'}
          right={
            <Segmented
              options={[
                {
                  v: 'programs',
                  l: 'Prog.',
                },
                {
                  v: 'exos',
                  l: 'Exos',
                },
              ]}
              value={df}
              onChange={(m) => {
                (Za(m), ul(!1));
              }}
            />
          }
          onMenu={G ? () => ka(!0) : null}
          badge={Se.coaching}
        />
        <div className="px-5">
          {df === 'programs' ? (
            <>
              {Ft.length === 0 && Rr.length === 0 && (
                <p className="text-[13px] faint py-2 mb-2">
                  Crée ton premier programme, puis ajoute tes séances (Push, Pull, Legs…).
                </p>
              )}
              {Ft.length > 0 && <div className="lbl mb-2">Mes programmes</div>}
              <div className={Ft.length > 0 ? 'card overflow-hidden mb-4' : 'mb-2'}>
                {Ft.map((m) => (
                  <SwipeToDelete
                    key={m.id}
                    {...Nl('prog-' + m.id)}
                    onDelete={() => l((x) => x.filter((w) => w.id !== m.id))}
                  >
                    <button
                      onClick={() => {
                        (at({
                          programId: m.id,
                        }),
                          m.fromCoach && Kk(m.id));
                      }}
                      className={
                        'w-full flex items-center justify-between px-3.5 py-3.5 hl-b text-left active-dim' +
                        (h.followedProgramId === m.id ? ' hot' : '')
                      }
                      style={
                        h.followedProgramId === m.id
                          ? {
                              background: 'color-mix(in srgb, var(--ac) 12%, transparent)',
                            }
                          : void 0
                      }
                    >
                      <div className="min-w-0">
                        <div className="text-[15px] font-medium tracking-tight flex items-center gap-2">
                          <span
                            className="truncate"
                            style={
                              h.followedProgramId === m.id
                                ? {
                                    color: 'var(--ac)',
                                    fontWeight: 600,
                                  }
                                : void 0
                            }
                          >
                            {m.name}
                          </span>
                          {h.followedProgramId === m.id && (
                            <span
                              className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded shrink-0 flex items-center gap-1"
                              style={{
                                background: 'var(--ac)',
                                color: 'var(--onac)',
                              }}
                            >
                              <CheckIcon size={9} />
                              Suivi
                            </span>
                          )}
                          {m.fromCoach && (
                            <span
                              className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded shrink-0"
                              style={{
                                background: 'var(--hl-b)',
                                color: 'var(--ac)',
                              }}
                            >
                              Coach
                            </span>
                          )}
                          {m.fromCoach && m.coachUpdatedAt > ((Pf.progs || {})[m.id] || 0) && (
                            <span
                              className="w-[15px] h-[15px] rounded-full flex items-center justify-center text-[9px] font-bold shrink-0"
                              style={{
                                background: 'var(--ac)',
                                color: 'var(--onac)',
                              }}
                            >
                              1
                            </span>
                          )}
                        </div>
                        <div className="text-xs sub mt-0.5">
                          {m.routines.length}
                          {' séance'}
                          {m.routines.length > 1 ? 's' : ''}
                        </div>
                      </div>
                      <ChevronRightIcon size={17} className="faint shrink-0" />
                    </button>
                  </SwipeToDelete>
                ))}
              </div>
              {Ln !== null ? (
                <div className="mb-2">
                  <div className="flex gap-2">
                    <input
                      autoFocus
                      value={Ln}
                      onChange={(m) => Qo(m.target.value)}
                      onKeyDown={(m) => {
                        m.key === 'Enter' &&
                          Ln.trim() &&
                          (l((x) => [
                            ...x,
                            {
                              id: uid(),
                              name: Ln.trim(),
                              routines: [],
                            },
                          ]),
                          Qo(null));
                      }}
                      placeholder="Ex. PPL ×2, Full body…"
                      className="tinput flex-1"
                    />
                    <button
                      onClick={() => {
                        if (!Ln.trim()) return Qo(null);
                        (l((m) => [
                          ...m,
                          {
                            id: uid(),
                            name: Ln.trim(),
                            routines: [],
                          },
                        ]),
                          Qo(null));
                      }}
                      className="btn-ac px-4"
                    >
                      OK
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <button onClick={() => Qo('')} className="text-[14px] font-medium acc py-2">
                    + Nouveau programme
                  </button>
                  <button
                    onClick={() => {
                      (Zo(!0), pu(''), ba(null));
                    }}
                    className="text-[14px] font-medium sub py-2 flex items-center gap-1.5"
                  >
                    <DownloadIcon size={14} />
                    {' Importer'}
                  </button>
                </div>
              )}
              <div className="mt-7">
                <div className="lbl mb-1">Séances seules</div>
                <p className="text-[11px] faint mb-2 leading-relaxed">
                  Une séance autonome (ex. cardio + abdo) qui s'affiche directement sur l'accueil et
                  se lance d'un tap.
                </p>
                <div className={Rr.length > 0 ? 'card overflow-hidden mb-2' : 'mb-2'}>
                  {Rr.map(({ prog: m, routine: x }) => (
                    <SwipeToDelete
                      key={m.id}
                      {...Nl('solo-' + m.id)}
                      onDelete={() => l((w) => w.filter((N) => N.id !== m.id))}
                    >
                      <button
                        onClick={() =>
                          at({
                            programId: m.id,
                            routineId: x.id,
                          })
                        }
                        className="w-full flex items-center justify-between px-3.5 py-3.5 hl-b text-left active-dim"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="text-[15px] font-medium tracking-tight truncate">
                            {m.name}
                          </div>
                          <div className="text-xs sub mt-0.5">
                            {x.exercises.length}
                            {' exercice'}
                            {x.exercises.length > 1 ? 's' : ''}
                          </div>
                        </div>
                        <ChevronRightIcon size={17} className="faint shrink-0" />
                      </button>
                    </SwipeToDelete>
                  ))}
                </div>
                {Xc !== null ? (
                  <div className="flex gap-2">
                    <input
                      autoFocus
                      value={Xc}
                      onChange={(m) => Yo(m.target.value)}
                      onKeyDown={(m) => {
                        (m.key === 'Enter' && ax(), m.key === 'Escape' && Yo(null));
                      }}
                      placeholder="Ex. Cardio + abdo, Mobilité…"
                      className="tinput flex-1"
                    />
                    <button onClick={ax} className="btn-ac px-4">
                      OK
                    </button>
                  </div>
                ) : (
                  <button onClick={() => Yo('')} className="text-[14px] font-medium acc py-2">
                    + Nouvelle séance seule
                  </button>
                )}
              </div>
              {(Ft.length > 0 || Rr.length > 0) && (
                <p className="text-[10.5px] faint mt-3">
                  Glisse une ligne vers la gauche pour supprimer.
                </p>
              )}
            </>
          ) : (
            <>
              <div className="relative mb-3">
                <SearchIcon
                  size={15}
                  className="faint absolute left-3.5 top-1/2 -translate-y-1/2"
                />
                <input
                  value={xg}
                  onChange={(m) => ww(m.target.value)}
                  placeholder="Rechercher…"
                  className="tinput w-full"
                  style={{
                    paddingLeft: 38,
                  }}
                />
              </div>
              <div
                className="flex gap-1.5 overflow-x-auto pb-0.5 -mx-5 px-5 mb-3"
                style={{
                  scrollbarWidth: 'none',
                  WebkitOverflowScrolling: 'touch',
                }}
              >
                <button
                  onClick={() => zzSetExoMus(null)}
                  className="pill shrink-0"
                  style={
                    zzExoMus
                      ? void 0
                      : {
                          background: 'var(--ac)',
                          color: 'var(--onac)',
                        }
                  }
                >
                  Tous
                </button>
                {oa.map((zq) => (
                  <button
                    key={zq.id}
                    onClick={() => zzSetExoMus(zzExoMus === zq.id ? null : zq.id)}
                    className="pill shrink-0"
                    style={
                      zzExoMus === zq.id
                        ? {
                            background: 'var(--ac)',
                            color: 'var(--onac)',
                          }
                        : void 0
                    }
                  >
                    {zq.l}
                  </button>
                ))}
                <button
                  onClick={() => zzSetExoMus(zzExoMus === 'cardio' ? null : 'cardio')}
                  className="pill shrink-0"
                  style={
                    zzExoMus === 'cardio'
                      ? {
                          background: 'var(--ac)',
                          color: 'var(--onac)',
                        }
                      : void 0
                  }
                >
                  Cardio
                </button>
              </div>
              {kg ? (
                <div className="mb-4">
                  <CreateExerciseForm
                    exercises={O}
                    muscles={oa}
                    onAddMuscle={rs}
                    equips={zzEqAll}
                    onAddEquip={zzAddEq}
                    onCreate={(m) => {
                      (le((x) => [...x, m]), ul(!1));
                    }}
                    onUseExisting={(m) => {
                      (ul(!1), jx(m.id));
                    }}
                    onCancel={() => ul(!1)}
                  />
                </div>
              ) : Lw ? (
                <div className="mb-4">
                  <RotationEditor
                    equips={zzEqAll}
                    onAddEquip={zzAddEq}
                    exercises={O}
                    muscles={oa}
                    onCreateExo={(m) => le((x) => [...x, m])}
                    onCreate={(m) => {
                      (le((x) => [...x, m]), mf(!1));
                    }}
                    onCancel={() => mf(!1)}
                  />
                </div>
              ) : (
                <div className="flex items-center gap-4 mb-2">
                  <button onClick={() => ul(!0)} className="text-[14px] font-medium acc py-1.5">
                    + Nouvel exercice
                  </button>
                  <button
                    onClick={() => mf(!0)}
                    className="text-[14px] font-medium sub py-1.5 flex items-center gap-1.5"
                  >
                    <RepeatIcon size={14} />
                    {' Roulement'}
                  </button>
                </div>
              )}
              {O.length === 0 && !kg && (
                <p className="text-[13px] faint py-3">
                  Ta bibliothèque est vide. Crée un exercice ou ajoute-en un pendant une séance.
                </p>
              )}
              {zzFlt ? (
                <div>
                  {u.map(p)}
                  {u.length === 0 && <p className="text-[13px] faint py-3">Aucun résultat.</p>}
                </div>
              ) : (
                c.map((m) => (
                  <div key={m.label} className="mb-5">
                    <div className="lbl mb-1">{m.label}</div>
                    <div>{m.list.map(p)}</div>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </div>
    );
  }
  let Tl = $f[0],
    qx = $f[1],
    Al = Tl && qx ? Tl.weight - qx.weight : null,
    Zk = new Set(L.entries.map((o) => startOfDay(o.date))),
    Ux = xr ? L.entries.filter((o) => startOfDay(o.date) === xr) : L.entries,
    eL = (
      <div className="pb-32">
        <ScreenHeader
          title="Mesures"
          right={
            <button
              onClick={() => gw(!lf)}
              className={`p-2 active-dim ${lf || xr ? 'acc' : 'sub'}`}
              aria-label="Calendrier"
            >
              <CalendarDaysIcon size={19} />
            </button>
          }
        />
        <div className="px-5">
          {lf && <MonthCalendar month={yw} onMonth={bw} selected={xr} onSelect={gg} marks={Zk} />}
          <div className="card p-4 mb-5">
            {Tl ? (
              <div className="flex items-end justify-between mb-1">
                <div>
                  <span className="data text-4xl leading-none">{Tl.weight}</span>
                  <span className="data text-lg sub ml-1">{Me}</span>
                  {Al != null && Al !== 0 && (
                    <span className={`text-xs ml-2 ${Al > 0 ? 'sub' : 'acc'}`}>
                      {Al > 0 ? '+' : ''}
                      {Math.round(Al * 10) / 10}
                    </span>
                  )}
                </div>
                <span className="text-[11px] faint">{formatShortDate(Tl.date)}</span>
              </div>
            ) : (
              <p className="text-[13px] sub">Aucun relevé pour l'instant.</p>
            )}
            <Sparkline
              values={[...$f]
                .slice(0, 24)
                .reverse()
                .map((o) => o.weight)}
            />
            {Object.keys(_l).length > 0 && (
              <div className="grid grid-cols-3 gap-x-3 gap-y-2 mt-3 hl-t pt-3">
                {BODY_MEASURES.filter((o) => _l[o.id] != null).map((o) => (
                  <div key={o.id}>
                    <div className="text-[10px] sub">{o.l}</div>
                    <div className="data text-base">
                      {_l[o.id]}
                      <span className="text-[10px] sub ml-0.5">cm</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {!Lg && (
            <button
              onClick={() => hx()}
              className="card w-full py-3.5 text-[14px] font-medium acc active-dim mb-5"
            >
              + Nouveau relevé
            </button>
          )}
          {Lg && be && (
            <div className="card p-4 mb-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-semibold tracking-tight">
                  {be.editId
                    ? 'Modifier le relev\xE9'
                    : be.weekly
                      ? 'Relev\xE9 de la semaine'
                      : 'Nouveau relev\xE9'}
                </h2>
                {!be.weekly && (
                  <input
                    type="date"
                    value={be.date}
                    onChange={(o) =>
                      Xe((u) => ({
                        ...u,
                        date: o.target.value,
                      }))
                    }
                    className="tinput"
                    style={{
                      padding: '7px 10px',
                      fontSize: 13,
                    }}
                  />
                )}
              </div>
              {be.weekly ? (
                <div>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <span className="lbl">Pesées de la semaine</span>
                    {(() => {
                      let o = (be.weighins || [])
                        .map((c) => parseFloat(String(c.weight).replace(',', '.')))
                        .filter((c) => c > 0);
                      if (o.length < 1)
                        return <span className="text-[10px] faint">min. 2 pesées</span>;
                      let u = Math.round((o.reduce((c, p) => c + p, 0) / o.length) * 10) / 10;
                      return (
                        <span className="text-[11px] sub">
                          {'Moyenne '}
                          <span className="data text-[15px] acc">{u}</span> {Me}
                        </span>
                      );
                    })()}
                  </div>
                  <div className="space-y-1.5">
                    {(be.weighins || []).map((o, u) => (
                      <div key={u} className="flex items-center gap-2">
                        <input
                          type="date"
                          value={o.date}
                          onChange={(c) =>
                            Xe((p) => ({
                              ...p,
                              weighins: p.weighins.map((m, x) =>
                                x === u
                                  ? {
                                      ...m,
                                      date: c.target.value,
                                    }
                                  : m,
                              ),
                            }))
                          }
                          className="tinput flex-1 min-w-0"
                          style={{
                            padding: '8px 10px',
                            fontSize: 13,
                          }}
                        />
                        <NumberInput
                          value={o.weight}
                          onChange={(c) =>
                            Xe((p) => ({
                              ...p,
                              weighins: p.weighins.map((m, x) =>
                                x === u
                                  ? {
                                      ...m,
                                      weight: c,
                                    }
                                  : m,
                              ),
                            }))
                          }
                          placeholder={Me}
                          className="w-20 shrink-0"
                        />
                        {be.weighins.length > 2 && (
                          <button
                            onClick={() =>
                              Xe((c) => ({
                                ...c,
                                weighins: c.weighins.filter((p, m) => m !== u),
                              }))
                            }
                            className="p-1.5 faint shrink-0"
                            aria-label="Retirer"
                          >
                            <XIcon size={15} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() =>
                      Xe((o) => ({
                        ...o,
                        weighins: [
                          ...o.weighins,
                          {
                            date: toISODate(Date.now()),
                            weight: '',
                          },
                        ],
                      }))
                    }
                    className="text-[12px] acc font-medium mt-2 flex items-center gap-1"
                  >
                    <PlusIcon size={13} />
                    {' Ajouter une pesée'}
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="text-xs sub w-12">Poids</span>
                  <NumberInput
                    value={be.weight}
                    onChange={(o) =>
                      Xe((u) => ({
                        ...u,
                        weight: o,
                      }))
                    }
                    placeholder={Me}
                    className="w-24"
                  />
                  <span className="text-xs sub">{Me}</span>
                </div>
              )}
              <div>
                <div className="lbl mb-1.5">Nutrition (optionnel)</div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="text-[10px] sub mb-1">Calories (kcal)</div>
                    <NumberInput
                      value={be.nutrition?.kcal ?? ''}
                      onChange={(o) =>
                        Xe((u) => ({
                          ...u,
                          nutrition: {
                            ...u.nutrition,
                            kcal: o,
                          },
                        }))
                      }
                      placeholder="—"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <div className="text-[10px] sub mb-1">Protéines (g)</div>
                    <NumberInput
                      value={be.nutrition?.prot ?? ''}
                      onChange={(o) =>
                        Xe((u) => ({
                          ...u,
                          nutrition: {
                            ...u.nutrition,
                            prot: o,
                          },
                        }))
                      }
                      placeholder="—"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <div className="text-[10px] sub mb-1">Glucides (g)</div>
                    <NumberInput
                      value={be.nutrition?.carb ?? ''}
                      onChange={(o) =>
                        Xe((u) => ({
                          ...u,
                          nutrition: {
                            ...u.nutrition,
                            carb: o,
                          },
                        }))
                      }
                      placeholder="—"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <div className="text-[10px] sub mb-1">Lipides (g)</div>
                    <NumberInput
                      value={be.nutrition?.fat ?? ''}
                      onChange={(o) =>
                        Xe((u) => ({
                          ...u,
                          nutrition: {
                            ...u.nutrition,
                            fat: o,
                          },
                        }))
                      }
                      placeholder="—"
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
              <div>
                <div className="lbl mb-1.5">Mensurations (cm)</div>
                <div className="grid grid-cols-3 gap-2">
                  {BODY_MEASURES.map((o) => (
                    <div key={o.id}>
                      <div className="text-[10px] sub mb-1">{o.l}</div>
                      <NumberInput
                        value={be.vals[o.id] ?? ''}
                        onChange={(u) =>
                          Xe((c) => ({
                            ...c,
                            vals: {
                              ...c.vals,
                              [o.id]: u,
                            },
                          }))
                        }
                        placeholder={_l[o.id] != null ? String(_l[o.id]) : '\u2014'}
                        className="w-full"
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="lbl mb-1.5">Note (optionnel)</div>
                <textarea
                  value={be.note ?? ''}
                  onChange={(o) =>
                    Xe((u) => ({
                      ...u,
                      note: o.target.value,
                    }))
                  }
                  rows={2}
                  className="tinput w-full resize-none"
                  placeholder="Ressenti, contexte (sèche, vacances…), rétention d'eau…"
                />
              </div>
              <div>
                <div className="lbl mb-1.5">Photos</div>
                <div className="flex flex-wrap gap-2">
                  <label
                    className="w-16 h-16 rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                    style={{
                      background: 'var(--surface2)',
                    }}
                  >
                    <CameraIcon size={17} className="sub" />
                    <span className="text-[9px] sub">{Sw ? '\u2026' : 'Ajouter'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(o) => {
                        (fk(o.target.files?.[0]), (o.target.value = ''));
                      }}
                    />
                  </label>
                  {be.photoKeys.map((o) => (
                    <div
                      key={o}
                      className="relative w-16 h-16 rounded-xl overflow-hidden"
                      style={{
                        background: 'var(--surface2)',
                      }}
                    >
                      {Ba[o] && <img src={Ba[o]} alt="" className="w-full h-full object-cover" />}
                      <button
                        onClick={() => pk(o)}
                        className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full flex items-center justify-center"
                        style={{
                          background: 'rgba(0,0,0,0.6)',
                          color: '#fff',
                        }}
                      >
                        <XIcon size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                {be.editId && (
                  <ConfirmButton
                    onConfirm={() => hk(L.entries.find((o) => o.id === be.editId))}
                    className="text-[12px] faint px-2 py-2 mr-auto"
                    label="Supprimer ce relevé ?"
                  >
                    Supprimer
                  </ConfirmButton>
                )}
                <button onClick={gx} className="text-[13px] sub px-3 py-2">
                  Annuler
                </button>
                <button onClick={mk} className="btn-ac px-5 py-2.5">
                  Enregistrer
                </button>
              </div>
            </div>
          )}
          {xr && (
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-[12px] sub">{formatLongDate(xr)}</span>
              <button onClick={() => gg(null)} className="text-[12px] acc font-medium">
                Tout afficher
              </button>
            </div>
          )}
          <div className="space-y-3">
            {Ux.length === 0 && (
              <p className="text-[13px] faint text-center py-6">
                {xr
                  ? 'Aucun relev\xE9 ce jour-l\xE0.'
                  : 'Tes relev\xE9s (poids, photos, mensurations) appara\xEEtront ici, group\xE9s par date.'}
              </p>
            )}
            {Ux.map((o) => (
              <div key={o.id} className="card p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-[13.5px] font-semibold tracking-tight">
                      {o.weighins
                        ? capitalize(weekLabel(startOfWeek(o.date)))
                        : formatLongDate(o.date)}
                    </div>
                    {o.weight != null && (
                      <div className="data text-2xl mt-1">
                        {o.weight}{' '}
                        <span className="text-sm sub">
                          {Me}
                          {o.weighins ? ' \xB7 moy.' : ''}
                        </span>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => Uf(o)}
                    className="text-[12px] acc font-medium py-1 px-1 shrink-0"
                  >
                    Modifier
                  </button>
                </div>
                {o.weighins && o.weighins.length > 0 && (
                  <div className="text-[11.5px] mt-1.5 leading-relaxed">
                    {o.weighins.map((u, c) => (
                      <span key={c}>
                        {c > 0 && <span className="faint">{' · '}</span>}
                        <span className="faint">{formatShortDateRaw(u.date)} </span>
                        <span className="data sub">{u.weight}</span>
                      </span>
                    ))}
                  </div>
                )}
                {o.nutrition && Object.keys(o.nutrition).length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {o.nutrition.kcal != null && (
                      <span
                        className="px-2.5 py-1 rounded-full text-[11.5px] font-medium"
                        style={{
                          background: 'var(--hl-b)',
                          color: 'var(--ac)',
                        }}
                      >
                        {o.nutrition.kcal}
                        {' kcal'}
                      </span>
                    )}
                    {o.nutrition.prot != null && (
                      <span
                        className="px-2.5 py-1 rounded-full text-[11.5px] sub"
                        style={{
                          border: '0.5px solid var(--hairline)',
                        }}
                      >
                        {'P '}
                        {o.nutrition.prot}
                        {' g'}
                      </span>
                    )}
                    {o.nutrition.carb != null && (
                      <span
                        className="px-2.5 py-1 rounded-full text-[11.5px] sub"
                        style={{
                          border: '0.5px solid var(--hairline)',
                        }}
                      >
                        {'G '}
                        {o.nutrition.carb}
                        {' g'}
                      </span>
                    )}
                    {o.nutrition.fat != null && (
                      <span
                        className="px-2.5 py-1 rounded-full text-[11.5px] sub"
                        style={{
                          border: '0.5px solid var(--hairline)',
                        }}
                      >
                        {'L '}
                        {o.nutrition.fat}
                        {' g'}
                      </span>
                    )}
                  </div>
                )}
                {Object.keys(o.vals || {}).length > 0 && (
                  <div className="text-[12px] sub mt-1.5">
                    {BODY_MEASURES.filter((u) => o.vals[u.id] != null)
                      .map((u) => `${u.l} ${o.vals[u.id]}`)
                      .join(' \xB7 ')}
                  </div>
                )}
                {o.note && (
                  <div className="text-[12px] sub mt-2 italic whitespace-pre-wrap">
                    {'« '}
                    {o.note}
                    {' »'}
                  </div>
                )}
                {(o.photoKeys || []).length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2.5">
                    {o.photoKeys.map((u) => (
                      <button
                        key={u}
                        onClick={() => Su(u)}
                        className="w-16 h-16 rounded-xl overflow-hidden"
                        style={{
                          background: 'var(--surface2)',
                        }}
                      >
                        {Ba[u] ? (
                          <img src={Ba[u]} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="w-full h-full flex items-center justify-center text-[10px] faint">
                            …
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    tL = new Set(i.map((o) => startOfDay(o.date))),
    EI = new Set(j.map((o) => o.weekStart)),
    $x = Oa
      ? i.filter((o) => startOfDay(o.date) === Oa)
      : En != null
        ? i.filter((o) => startOfWeek(o.date) === En)
        : i,
    Hx = Oa ? px.filter((o) => o === startOfWeek(Oa)) : px,
    aL = (
      <div>
        {$x.length === 0 && (
          <p className="text-[13px] faint text-center mt-10 leading-relaxed">
            {Oa
              ? 'Aucune s\xE9ance ce jour-l\xE0.'
              : "Aucune s\xE9ance enregistr\xE9e pour l'instant."}
          </p>
        )}
        {$x.map((o) => {
          let u = o.exercises.reduce((p, m) => p + m.sets.length, 0),
            c = sessionVolume(o);
          return (
            <div key={o.id} className="hl-b">
              <button
                onClick={() => gr(o.id)}
                className="w-full flex items-center gap-2 py-3.5 text-left active-dim"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-medium tracking-tight truncate">
                      {o.name}
                    </span>
                    <span className="data text-[15px] sub tabular-nums shrink-0">
                      {formatDuration(o.duration)}
                    </span>
                  </div>
                  <div className="text-xs sub mt-0.5">
                    {formatShortDate(o.date)}
                    {o.program ? (
                      <span className="faint">
                        {' · '}
                        {o.program}
                      </span>
                    ) : (
                      ''
                    )}
                    <span className="faint">{' · '}</span>
                    {u}
                    {' série'}
                    {u > 1 ? 's' : ''}
                    {c > 0 && (
                      <>
                        <span className="faint">{' · '}</span>
                        {Math.round(c).toLocaleString(locale())} {Me}
                      </>
                    )}
                  </div>
                </div>
                <ChevronRightIcon size={17} className="faint shrink-0" />
              </button>
            </div>
          );
        })}
      </div>
    ),
    Vx = ug ? i.find((o) => o.id === ug) : null,
    Wx =
      Vx &&
      (() => {
        let o = Vx,
          u = o.exercises.reduce((m, x) => m + x.sets.length, 0),
          c = sessionVolume(o),
          p = fw === o.id;
        return (
          <div className="px-5 pt-5 pb-32">
            <button
              onClick={() => {
                (gr(null), rl(null));
              }}
              className="flex items-center gap-1 text-[13px] sub mb-4"
            >
              <ChevronLeftIcon size={15} />
              {' Historique'}
            </button>
            <h1
              className="data font-bold uppercase tracking-tight leading-[0.9]"
              style={{
                fontSize: 'clamp(30px, 8vw, 40px)',
              }}
            >
              {o.name}
            </h1>
            <p className="text-xs sub mt-1 mb-1">
              {formatLongDate(o.date)}
              {o.program ? (
                <span className="faint">
                  {' · '}
                  {o.program}
                </span>
              ) : (
                ''
              )}
            </p>
            <div className="grid grid-cols-3 gap-2 mt-4 mb-5">
              {[
                {
                  v: formatDuration(o.duration),
                  l: 'Dur\xE9e',
                },
                {
                  v: String(u),
                  l: u > 1 ? 'S\xE9ries' : 'S\xE9rie',
                },
                {
                  v: c > 0 ? Math.round(c).toLocaleString(locale()) : '\u2014',
                  l: c > 0 ? `Volume ${Me}` : 'Volume',
                },
              ].map((m) => (
                <div
                  key={m.l}
                  className="rounded-2xl p-3 text-center"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  <div className="data text-xl tabular-nums">{m.v}</div>
                  <div className="lbl mt-1">{m.l}</div>
                </div>
              ))}
            </div>
            <div className="card p-4 mb-5">
              {o.exercises.map((m, x) => (
                <HistoryExerciseRow key={x} ex={m} unit={Me} />
              ))}
            </div>
            {h.reviewsOn && (
              <div className="mb-5">
                {p ? (
                  <div className="card p-4">
                    <div className="lbl mb-1.5">Bilan de séance</div>
                    <textarea
                      value={dg}
                      onChange={(m) => nf(m.target.value)}
                      rows={4}
                      className="tinput w-full resize-none"
                      placeholder="Ressenti, points à retravailler…"
                    />
                    <div className="flex justify-end gap-2 mt-2">
                      <button onClick={() => rl(null)} className="text-[13px] sub px-3 py-2">
                        Annuler
                      </button>
                      <button
                        onClick={() => {
                          (f((m) =>
                            m.map((x) =>
                              x.id === o.id
                                ? {
                                    ...x,
                                    review: dg.trim() || null,
                                  }
                                : x,
                            ),
                          ),
                            rl(null));
                        }}
                        className="btn-ac px-4 py-2"
                      >
                        Enregistrer
                      </button>
                    </div>
                  </div>
                ) : o.review ? (
                  <div className="card p-4">
                    <div className="flex items-center justify-between">
                      <div className="lbl">Bilan de séance</div>
                      <button
                        onClick={() => {
                          (rl(o.id), nf(o.review));
                        }}
                        className="text-[12px] acc font-medium"
                      >
                        Modifier
                      </button>
                    </div>
                    <p className="text-[13px] whitespace-pre-wrap leading-relaxed mt-1.5">
                      {o.review}
                    </p>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      (rl(o.id), nf(''));
                    }}
                    className="card w-full py-3.5 text-[14px] font-medium acc active-dim"
                  >
                    + Ajouter un bilan de séance
                  </button>
                )}
              </div>
            )}
            <div className="text-center">
              <ConfirmButton
                onConfirm={() => {
                  (f((m) => m.filter((x) => x.id !== o.id)), gr(null));
                }}
                className="text-[13px] py-2 px-4"
                label="Supprimer cette séance ?"
              >
                <span
                  style={{
                    color: '#E5484D',
                  }}
                >
                  Supprimer la séance
                </span>
              </ConfirmButton>
            </div>
          </div>
        );
      })(),
    sL = () => {
      let o = {};
      (MONTH_REVIEW_FIELDS.forEach((u) => {
        let c = (ae[u.id] || '').trim();
        c && (o[u.id] = c);
      }),
        I((u) => {
          let c = u.filter((p) => p.monthStart !== E);
          return Object.keys(o).length
            ? [
                ...c,
                {
                  id: uid(),
                  monthStart: E,
                  fields: o,
                },
              ]
            : c;
        }),
        z(null),
        ue({}));
    },
    rL = (o) => {
      let u = y.find((c) => c.monthStart === o);
      (ue(
        u
          ? {
              ...u.fields,
            }
          : {},
      ),
        z(o));
    },
    nL = (() => {
      let o = new Set([startOfMonth(Date.now())]);
      return (y.forEach((u) => o.add(u.monthStart)), [...o].sort((u, c) => c - u));
    })(),
    oL = (
      <div className="space-y-3">
        {nL.map((o) => {
          let u = y.find((v) => v.monthStart === o),
            c = E === o,
            p = o === startOfMonth(Date.now()),
            m = new Date(new Date(o).getFullYear(), new Date(o).getMonth() + 1, 1).getTime(),
            x = i.filter((v) => v.date >= o && v.date < m).length,
            w = (L.entries || []).filter((v) => v.date >= o && v.date < m && v.weight != null),
            N = w.length ? w[w.length - 1].weight : null,
            _ = w.length ? w[0].weight : null;
          return (
            <div key={o} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[15px] font-semibold tracking-tight">
                    {formatMonthYear(o)}
                  </div>
                  <div className="text-[11px] sub mt-0.5">
                    {x}
                    {' séance'}
                    {x > 1 ? 's' : ''}
                    {N != null && _ != null && N !== _ ? ` \xB7 ${N} \u2192 ${_} ${Me}` : ''}
                  </div>
                </div>
                {!c && (u || p) && (
                  <button
                    onClick={() => rL(o)}
                    className="text-[13px] font-medium acc shrink-0 py-1"
                  >
                    {u ? 'Modifier' : 'R\xE9diger'}
                  </button>
                )}
              </div>
              {c ? (
                <div className="mt-3 space-y-2.5">
                  {MONTH_REVIEW_FIELDS.map((v) => (
                    <div key={v.id}>
                      <div className="lbl mb-1">{v.l}</div>
                      <textarea
                        value={ae[v.id] || ''}
                        onChange={(k) =>
                          ue((P) => ({
                            ...P,
                            [v.id]: k.target.value,
                          }))
                        }
                        rows={2}
                        className="tinput w-full resize-none"
                        placeholder={v.ph}
                      />
                    </div>
                  ))}
                  <div className="flex gap-2 pt-1">
                    <button onClick={sL} className="btn-ac flex-1 py-2.5">
                      Enregistrer
                    </button>
                    <button
                      onClick={() => {
                        (z(null), ue({}));
                      }}
                      className="flex-1 py-2.5 rounded-xl text-[14px] font-medium"
                      style={{
                        background: 'var(--surface2)',
                      }}
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              ) : u ? (
                <div className="mt-3 space-y-2">
                  {MONTH_REVIEW_FIELDS.filter((v) => u.fields[v.id]).map((v) => (
                    <div key={v.id}>
                      <div className="lbl mb-0.5">{v.l}</div>
                      <p className="text-[13px] sub whitespace-pre-wrap leading-relaxed">
                        {u.fields[v.id]}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[12.5px] faint mt-2">Pas encore de point mensuel.</p>
              )}
            </div>
          );
        })}
      </div>
    ),
    Gx = (
      <div className="space-y-3">
        {Hx.length === 0 && (
          <p className="text-[13px] faint text-center py-6">Aucun bilan pour cette période.</p>
        )}
        {Hx.map((o) => {
          let u = j.find((x) => x.weekStart === o),
            c = Hw(o),
            p = of === o,
            m = o === startOfWeek(Date.now());
          return (
            <div key={o} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[15px] font-semibold tracking-tight">
                    {weekLabel(o)}
                    {m && (
                      <span className="acc text-[10px] font-medium ml-2 uppercase tracking-wider">
                        En cours
                      </span>
                    )}
                  </div>
                  <div className="text-xs sub mt-0.5">
                    {c.count}
                    {' séance'}
                    {c.count > 1 ? 's' : ''}
                    {c.count > 0 && (
                      <>
                        <span className="faint">{' · '}</span>
                        {Math.round(c.vol).toLocaleString(locale())} {Me}
                        <span className="faint">{' · '}</span>
                        {formatDuration(c.dur)}
                      </>
                    )}
                  </div>
                </div>
                {!p && (u || m) && (
                  <button
                    onClick={() => qf(o)}
                    className="text-[13px] font-medium acc shrink-0 py-1"
                  >
                    {u ? 'Modifier' : 'R\xE9diger'}
                  </button>
                )}
              </div>
              {p ? (
                <div className="mt-3 space-y-3">
                  {WEEK_REVIEW_FIELDS.map((x) => (
                    <div key={x.id}>
                      <div className="lbl mb-1.5">{x.l}</div>
                      <textarea
                        value={fg[x.id] || ''}
                        onChange={(w) =>
                          yu((N) => ({
                            ...N,
                            [x.id]: w.target.value,
                          }))
                        }
                        rows={2}
                        className="tinput w-full resize-none"
                        placeholder="…"
                      />
                    </div>
                  ))}
                  <div className="flex items-center justify-end gap-2 pt-1">
                    {u && (
                      <ConfirmButton
                        onConfirm={() => {
                          (S((x) => x.filter((w) => w.weekStart !== o)), An(null));
                        }}
                        className="text-[12px] faint px-2 py-2 mr-auto"
                        label="Supprimer ce bilan ?"
                      >
                        Supprimer
                      </ConfirmButton>
                    )}
                    <button
                      onClick={() => {
                        (An(null), yu({}));
                      }}
                      className="text-[13px] sub px-3 py-2"
                    >
                      Annuler
                    </button>
                    <button onClick={ck} className="btn-ac px-5 py-2.5">
                      Enregistrer
                    </button>
                  </div>
                </div>
              ) : (
                u && (
                  <div className="mt-3 space-y-2.5">
                    {WEEK_REVIEW_FIELDS.filter((x) => u.fields[x.id]).map((x) => (
                      <div key={x.id}>
                        <div className="lbl mb-0.5">{x.l}</div>
                        <p className="text-[13px] whitespace-pre-wrap leading-relaxed">
                          {u.fields[x.id]}
                        </p>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>
          );
        })}
      </div>
    ),
    lL = Wx || (
      <div className="pb-32">
        <ScreenHeader
          title="Historique"
          right={
            <>
              <button
                onClick={() => {
                  (bu || nl(null), pg(!bu));
                }}
                className={`p-2 active-dim ${bu || Oa || En != null ? 'acc' : 'sub'}`}
                aria-label="Calendrier"
              >
                <CalendarDaysIcon size={19} />
              </button>
            </>
          }
        />
        <div className="px-5">
          {bu && (
            <MonthCalendar
              month={mw}
              onMonth={hw}
              selected={Oa}
              onSelect={(o) => {
                (wu(o), o != null && nl(null));
              }}
              marks={tL}
            />
          )}
          {Oa && (
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-[12px] sub">{formatLongDate(Oa)}</span>
              <button onClick={() => wu(null)} className="text-[12px] acc font-medium">
                Tout afficher
              </button>
            </div>
          )}
          {!Oa && En != null && (
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-[12px] sub">
                {weekLabel(En)}
                {En === startOfWeek(Date.now()) ? ' \xB7 en cours' : ''}
              </span>
              <button onClick={() => nl(null)} className="text-[12px] acc font-medium">
                Tout afficher
              </button>
            </div>
          )}
          {aL}
        </div>
      </div>
    ),
    iL = async (o) => {
      if (o)
        try {
          let u = await cropSquareImage(o);
          jn((c) => ({
            ...c,
            avatar: u,
          }));
        } catch {}
    },
    uL = (
      <div className="pb-32">
        <ScreenHeader title="Amis" onMenu={G ? () => ka(!0) : null} badge={Se.coaching} />
        <div className="px-5">
          {Mu === 'friend' && Du ? (
            <>
              <button
                onClick={() => {
                  (Cr('list'), Rg(null), xl(null));
                }}
                className="flex items-center gap-1 text-[13px] sub mb-4"
              >
                <ChevronLeftIcon size={15} />
                {' Mes amis'}
              </button>
              <div className="flex items-center gap-3 mb-5">
                <Avatar src={Du.avatar} name={Du.username} size={56} />
                <div className="min-w-0">
                  <div className="text-[19px] font-bold tracking-tight truncate">
                    @{Du.username}
                  </div>
                  {za && za.updated_at && (
                    <div className="text-[11px] faint">
                      {'Actif '}
                      {formatDayMonth(za.updated_at)}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => zzSetMod(Du)}
                  className="sub p-2 shrink-0"
                  style={{
                    marginLeft: 'auto',
                  }}
                  aria-label="Bloquer ou signaler"
                >
                  <EllipsisIcon size={18} />
                </button>
              </div>
              {Iw ? (
                <p className="text-[13px] faint py-4 text-center">Chargement…</p>
              ) : za?.empty ? (
                <p className="text-[13px] faint py-4">
                  Cet ami n'a pas encore partagé de données. Il doit ouvrir l'app pour synchroniser.
                </p>
              ) : za?.error ? (
                <p
                  className="text-[13px] py-4"
                  style={{
                    color: '#E5484D',
                  }}
                >
                  Impossible de charger ses données.
                </p>
              ) : za ? (
                (() => {
                  let o = Date.now(),
                    u = {
                      '1m': 30,
                      '3m': 90,
                      '6m': 182,
                    },
                    c = (v) => {
                      if (vl === 'all') return !0;
                      if (vl === 'day') {
                        if (!kf) return !0;
                        let k = new Date(v),
                          P = new Date(kf + 'T00:00:00');
                        return (
                          k.getFullYear() === P.getFullYear() &&
                          k.getMonth() === P.getMonth() &&
                          k.getDate() === P.getDate()
                        );
                      }
                      return o - v <= u[vl] * 24 * 60 * 60 * 1e3;
                    },
                    p = za.recentWorkouts || [],
                    m = za.weights || [],
                    x = p.filter((v) => c(v.date)),
                    w = m.filter((v) => c(v.date)),
                    N = m.length > 0,
                    _ = (za.programs || []).length > 0;
                  return (
                    <>
                      <div className="flex gap-1.5 mb-4">
                        <button
                          onClick={() => Fu('workouts')}
                          className="flex-1 py-2 rounded-xl text-[13px] font-medium"
                          style={
                            _s === 'workouts'
                              ? {
                                  background: 'var(--ac)',
                                  color: 'var(--onac)',
                                }
                              : {
                                  background: 'var(--surface2)',
                                  color: 'var(--sub)',
                                }
                          }
                        >
                          Séances
                        </button>
                        {N && (
                          <button
                            onClick={() => Fu('weight')}
                            className="flex-1 py-2 rounded-xl text-[13px] font-medium"
                            style={
                              _s === 'weight'
                                ? {
                                    background: 'var(--ac)',
                                    color: 'var(--onac)',
                                  }
                                : {
                                    background: 'var(--surface2)',
                                    color: 'var(--sub)',
                                  }
                            }
                          >
                            Poids
                          </button>
                        )}
                        {_ && (
                          <button
                            onClick={() => Fu('programs')}
                            className="flex-1 py-2 rounded-xl text-[13px] font-medium"
                            style={
                              _s === 'programs'
                                ? {
                                    background: 'var(--ac)',
                                    color: 'var(--onac)',
                                  }
                                : {
                                    background: 'var(--surface2)',
                                    color: 'var(--sub)',
                                  }
                            }
                          >
                            Programmes
                          </button>
                        )}
                      </div>
                      {(_s === 'workouts' || _s === 'weight') && (
                        <>
                          <div className="flex gap-1.5 mb-2 flex-wrap">
                            {[
                              ['all', 'Tout'],
                              ['1m', '1 mois'],
                              ['3m', '3 mois'],
                              ['6m', '6 mois'],
                              ['day', 'Un jour'],
                            ].map(([v, k]) => (
                              <button
                                key={v}
                                onClick={() => Dg(v)}
                                className="px-3 py-1 rounded-full text-[12px]"
                                style={
                                  vl === v
                                    ? {
                                        background: 'var(--hl-b)',
                                        color: 'var(--ac)',
                                      }
                                    : {
                                        border: '0.5px solid var(--hairline)',
                                        color: 'var(--sub)',
                                      }
                                }
                              >
                                {k}
                              </button>
                            ))}
                          </div>
                          {vl === 'day' && (
                            <input
                              type="date"
                              value={kf}
                              onChange={(v) => Fg(v.target.value)}
                              className="tinput w-full mb-3"
                            />
                          )}
                        </>
                      )}
                      {_s === 'workouts' &&
                        (x.length === 0 ? (
                          <p className="text-[13px] faint py-4">Aucune séance sur cette période.</p>
                        ) : (
                          <div className="space-y-2">
                            <div className="text-[11px] faint mb-1">
                              {x.length}
                              {' séance'}
                              {x.length > 1 ? 's' : ''}
                            </div>
                            {x.map((v) => {
                              let k = _w === v.id;
                              return (
                                <div key={v.id} className="card overflow-hidden">
                                  <button
                                    onClick={() => Og(k ? null : v.id)}
                                    className="w-full p-3.5 text-left"
                                  >
                                    <div className="flex items-baseline justify-between mb-0.5">
                                      <span className="text-[14.5px] font-semibold tracking-tight">
                                        {v.name || 'S\xE9ance'}
                                      </span>
                                      <span className="text-[11px] faint">
                                        {new Date(v.date).toLocaleDateString(locale(), {
                                          day: '2-digit',
                                          month: 'short',
                                          year: '2-digit',
                                        })}
                                      </span>
                                    </div>
                                    <div className="text-[11px] sub">
                                      {v.exercises?.length || 0}
                                      {' exo'}
                                      {(v.exercises?.length || 0) > 1 ? 's' : ''}
                                      {v.duration ? ` \xB7 ${Math.round(v.duration / 60)} min` : ''}
                                      <ChevronRightIcon
                                        size={12}
                                        className="inline ml-1"
                                        style={{
                                          transform: k ? 'rotate(90deg)' : 'none',
                                          transition: 'transform .15s',
                                        }}
                                      />
                                    </div>
                                  </button>
                                  {k && (
                                    <div className="px-3.5 pb-3.5 -mt-1">
                                      {v.review && (
                                        <p className="text-[12px] sub italic mb-2 whitespace-pre-wrap">
                                          {'« '}
                                          {v.review}
                                          {' »'}
                                        </p>
                                      )}
                                      <div className="space-y-2.5">
                                        {(v.exercises || []).map((P, A) => (
                                          <div key={A}>
                                            <div className="flex items-baseline justify-between mb-0.5">
                                              <span className="text-[13px] font-medium">
                                                {P.name}
                                              </span>
                                              {equipDisplay(P) && (
                                                <span className="text-[10px] faint">
                                                  {equipDisplay(P)}
                                                </span>
                                              )}
                                            </div>
                                            <div className="space-y-0.5">
                                              {(P.sets || []).map((R, q) => (
                                                <div
                                                  key={q}
                                                  className="flex items-baseline gap-2 text-[12px]"
                                                >
                                                  <span className="faint w-4">{q + 1}</span>
                                                  <span className="data">
                                                    {R.durSec != null
                                                      ? formatMinSec(R.durSec)
                                                      : R.min != null || R.sec != null
                                                        ? `${R.min || 0}:${String(R.sec || 0).padStart(2, '0')}${R.speed ? ` \xB7 ${R.speed}km/h` : ''}`
                                                        : `${R.weight ?? '\u2013'} ${h.unit || 'kg'} \xD7 ${R.reps ?? '\u2013'}`}
                                                  </span>
                                                  {R.rpe != null && R.rpe !== '' && (
                                                    <span className="text-[10px] faint">
                                                      {'RPE '}
                                                      {R.rpe}
                                                    </span>
                                                  )}
                                                </div>
                                              ))}
                                            </div>
                                            {P.sessionNote && (
                                              <div className="text-[10.5px] faint mt-0.5 italic">
                                                {P.sessionNote}
                                              </div>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      {_s === 'weight' &&
                        N &&
                        (w.length === 0 ? (
                          <p className="text-[13px] faint py-4">
                            Aucune donnée de poids sur cette période.
                          </p>
                        ) : (
                          <div className="card p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="lbl">Poids</span>
                              <div className="text-right">
                                <span className="data text-[22px]">
                                  {w[w.length - 1].weight}{' '}
                                  <span className="text-[12px] sub">{h.unit || 'kg'}</span>
                                </span>
                                <div className="text-[10px] faint">
                                  {formatDayMonth(w[w.length - 1].date)}
                                </div>
                              </div>
                            </div>
                            {w.length > 1 && (
                              <Sparkline values={w.map((v) => parseFloat(v.weight) || 0)} />
                            )}
                            <div className="mt-3 space-y-1">
                              {[...w].reverse().map((v, k) => (
                                <div
                                  key={k}
                                  className="flex items-center justify-between text-[12px] py-0.5"
                                  style={{
                                    borderBottom: '0.5px solid var(--hairline)',
                                  }}
                                >
                                  <span className="faint">
                                    {new Date(v.date).toLocaleDateString(locale(), {
                                      weekday: 'short',
                                      day: '2-digit',
                                      month: 'short',
                                      year: '2-digit',
                                    })}
                                  </span>
                                  <span className="data sub">
                                    {v.weight} {h.unit || 'kg'}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      {_s === 'programs' && _ && (
                        <>
                          {as && (
                            <p
                              className="text-[12px] mb-2"
                              style={{
                                color: as.ok ? 'var(--ac)' : '#E5484D',
                              }}
                            >
                              {as.text}
                            </p>
                          )}
                          <div className="space-y-2">
                            {za.programs.map((v, k) => (
                              <div key={k} className="card p-3">
                                <div className="flex items-center gap-3 mb-1">
                                  <div className="min-w-0 flex-1">
                                    <div className="text-[14px] font-medium truncate">{v.name}</div>
                                    <div className="text-[11px] sub">
                                      {v.routines?.length || 0}
                                      {' séance'}
                                      {(v.routines?.length || 0) > 1 ? 's' : ''}
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => Hk(v)}
                                    className="btn-ac px-3 py-1.5 text-[13px] shrink-0"
                                  >
                                    Copier
                                  </button>
                                </div>
                                <div className="text-[11px] faint">
                                  {(v.routines || []).map((P) => P.name).join(' \xB7 ')}
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </>
                  );
                })()
              ) : null}
            </>
          ) : !rt && Mu !== 'profile' ? (
            <div className="card p-4 mb-5">
              <p className="text-[12.5px] sub mb-3 leading-relaxed">
                Choisis un pseudo pour que tes amis puissent te trouver et voir tes séances. Tu peux
                ajouter une photo si tu veux.
              </p>
              <button
                onClick={() => {
                  (Cr('profile'), gt(null));
                }}
                className="btn-ac w-full py-3"
              >
                Créer mon profil
              </button>
            </div>
          ) : Mu === 'profile' ? (
            <div className="card p-4 mb-5">
              <div className="flex items-center gap-3 mb-4">
                <Avatar src={Is.avatar} name={Is.username} size={60} />
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] acc font-medium active-dim cursor-pointer">
                    {Is.avatar ? 'Changer la photo' : 'Ajouter une photo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(o) => iL(o.target.files?.[0])}
                    />
                  </label>
                  {Is.avatar && (
                    <button
                      onClick={() =>
                        jn((o) => ({
                          ...o,
                          avatar: '',
                        }))
                      }
                      className="text-[11px] sub text-left"
                    >
                      Retirer
                    </button>
                  )}
                </div>
              </div>
              <div className="lbl mb-1.5">Pseudo</div>
              <div className="flex items-center gap-1 mb-1">
                <span className="text-[15px] sub">@</span>
                <input
                  value={Is.username}
                  onChange={(o) =>
                    jn((u) => ({
                      ...u,
                      username: o.target.value,
                    }))
                  }
                  placeholder="ton_pseudo"
                  autoCapitalize="none"
                  autoCorrect="off"
                  className="tinput flex-1"
                />
              </div>
              <p className="text-[10.5px] faint mb-3">
                3 à 20 caractères : lettres, chiffres, _ ou .
              </p>
              {as && (
                <p
                  className="text-[12px] mb-2"
                  style={{
                    color: as.ok ? 'var(--ac)' : '#E5484D',
                  }}
                >
                  {as.text}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  onClick={Dk}
                  disabled={Lr}
                  className="btn-ac flex-1 py-2.5 disabled:opacity-50"
                >
                  {Lr ? '\u2026' : 'Enregistrer'}
                </button>
                {rt && (
                  <button
                    onClick={() => {
                      (Cr('list'),
                        gt(null),
                        jn({
                          username: rt.username || '',
                          avatar: rt.avatar || '',
                        }));
                    }}
                    className="px-3 py-2.5 rounded-xl text-[13px] sub"
                    style={{
                      background: 'var(--surface2)',
                    }}
                  >
                    Annuler
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="mb-5">
                <div className="lbl mb-1.5">Ajouter un ami</div>
                <div className="flex gap-2">
                  <input
                    value={Ag}
                    onChange={(o) => Nw(o.target.value)}
                    onKeyDown={(o) => {
                      o.key === 'Enter' && Mx();
                    }}
                    placeholder="Pseudo de ton ami"
                    autoCapitalize="none"
                    autoCorrect="off"
                    className="tinput flex-1 min-w-0"
                  />
                  <button onClick={Mx} disabled={Lr} className="btn-ac px-4 disabled:opacity-50">
                    Chercher
                  </button>
                </div>
                {Eg.length > 0 && (
                  <div
                    className="card mt-2 divide-y"
                    style={{
                      borderColor: 'var(--hairline)',
                    }}
                  >
                    {Eg.map((o) => (
                      <div key={o.id} className="flex items-center gap-2.5 p-2.5">
                        <Avatar src={o.avatar} name={o.username} size={36} />
                        <span className="text-[14px] flex-1 truncate">@{o.username}</span>
                        {o.relation === 'known' ? (
                          <span className="text-[11px] faint px-2">Déjà en lien</span>
                        ) : (
                          <button
                            onClick={() => Fk(o.id)}
                            disabled={Lr}
                            className="text-[12px] font-medium acc px-2 py-1 active-dim disabled:opacity-50"
                          >
                            + Ajouter
                          </button>
                        )}
                        <button
                          onClick={() => zzSetMod(o)}
                          className="faint p-1.5 shrink-0"
                          aria-label="Bloquer ou signaler"
                        >
                          <EllipsisIcon size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {as && (
                <p
                  className="text-[12px] mb-3"
                  style={{
                    color: as.ok ? 'var(--ac)' : '#E5484D',
                  }}
                >
                  {as.text}
                </p>
              )}
              {Eu.length > 0 && (
                <div className="mb-5">
                  <div className="lbl mb-2">Demandes reçues</div>
                  <div className="space-y-2">
                    {Eu.map((o) => (
                      <div key={o.friendshipId} className="card flex items-center gap-2.5 p-2.5">
                        <Avatar src={o.avatar} name={o.username} size={40} />
                        <span className="text-[14px] flex-1 truncate">@{o.username}</span>
                        <button
                          onClick={() => Ok(o.friendshipId)}
                          disabled={Lr}
                          className="btn-ac px-3 py-1.5 text-[13px] disabled:opacity-50"
                        >
                          Accepter
                        </button>
                        <button
                          onClick={() => Vf(o.friendshipId)}
                          disabled={Lr}
                          className="text-[12px] sub px-1.5 disabled:opacity-50"
                        >
                          Refuser
                        </button>
                        <button
                          onClick={() => zzSetMod(o)}
                          className="faint p-1.5 shrink-0"
                          aria-label="Bloquer ou signaler"
                        >
                          <EllipsisIcon size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="lbl mb-2">Mes amis</div>
              {ts.length === 0 ? (
                <p className="text-[13px] faint py-2">
                  Tu n'as pas encore d'amis. Cherche un pseudo ci-dessus pour en ajouter.
                </p>
              ) : (
                <div className="space-y-2">
                  {ts.map((o) => (
                    <div key={o.friendshipId} className="card flex items-center gap-3 p-3">
                      <button
                        onClick={() => Fx(o)}
                        className="flex items-center gap-3 flex-1 min-w-0 text-left active-dim"
                      >
                        <Avatar src={o.avatar} name={o.username} size={44} />
                        <div className="min-w-0 flex-1">
                          <div className="text-[14.5px] font-medium truncate">@{o.username}</div>
                          <div className="text-[11px] sub">Voir son profil</div>
                        </div>
                        <ChevronRightIcon size={15} className="faint shrink-0" />
                      </button>
                      <ConfirmButton
                        onConfirm={() => Vf(o.friendshipId)}
                        className="text-[11px] faint px-2 py-1 shrink-0"
                        label="Retirer ?"
                      >
                        Retirer
                      </ConfirmButton>
                    </div>
                  ))}
                </div>
              )}
              {wf.length > 0 && (
                <div className="mt-5">
                  <div className="lbl mb-2">Demandes envoyées</div>
                  <div className="space-y-2">
                    {wf.map((o) => (
                      <div
                        key={o.friendshipId}
                        className="card flex items-center gap-2.5 p-2.5 opacity-70"
                      >
                        <Avatar src={o.avatar} name={o.username} size={36} />
                        <span className="text-[14px] flex-1 truncate">@{o.username}</span>
                        <span className="text-[11px] faint">En attente</span>
                        <button
                          onClick={() => Vf(o.friendshipId)}
                          disabled={Lr}
                          className="text-[12px] sub px-1.5 disabled:opacity-50"
                        >
                          Annuler
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {zzBl.length > 0 && (
                <div className="mt-5">
                  <div className="lbl mb-2">Utilisateurs bloqués</div>
                  <div className="space-y-2">
                    {zzBl.map((o) => (
                      <div key={o.id} className="card flex items-center gap-2.5 p-2.5">
                        <Avatar src={o.avatar} name={o.username} size={32} />
                        <span className="text-[14px] flex-1 truncate sub">@{o.username}</span>
                        <ConfirmButton
                          onConfirm={() => zzUnblock(o.id)}
                          className="text-[12px] sub px-1.5"
                          label="Débloquer ?"
                        >
                          Débloquer
                        </ConfirmButton>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    ),
    dL = (
      <>
        <div className="lbl mb-2 flex items-center gap-1.5">
          <CloudIcon size={13} className="acc" />
          {' Cloud'}
        </div>
        <div className="card p-4 mb-7">
          {yf ? (
            <>
              <p className="text-[11.5px] sub mb-3 leading-relaxed">
                Choisis ton nouveau mot de passe.
              </p>
              <input
                type="password"
                value={_u}
                onChange={(o) => gl(o.target.value)}
                placeholder="Nouveau mot de passe (6+ caractères)"
                className="tinput w-full mb-3"
              />
              {st && (
                <p
                  className="text-[12px] mb-2"
                  style={{
                    color: st.ok ? 'var(--ac)' : '#E5484D',
                  }}
                >
                  {st.text}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  onClick={_x}
                  disabled={Rt}
                  className="btn-ac flex-1 py-2.5 disabled:opacity-50"
                >
                  {Rt ? '\u2026' : 'Valider le nouveau mot de passe'}
                </button>
                <button
                  onClick={() => {
                    (hl(!1), gl(''), de(null));
                  }}
                  className="px-3 py-2.5 rounded-xl text-[13px] sub"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  Annuler
                </button>
              </div>
            </>
          ) : G ? (
            <>
              <div className="flex items-center justify-between mb-3">
                <div className="min-w-0">
                  <div className="text-[10px] lbl">Connecté</div>
                  <div className="text-[13.5px] truncate">{G.email}</div>
                </div>
                <button
                  onClick={() => wl(!0)}
                  className="text-[12px] acc font-medium px-2 py-1 shrink-0"
                >
                  Déconnexion
                </button>
              </div>
              <div
                className="flex items-center gap-2 mb-3 px-3 py-2 rounded-xl"
                style={{
                  background: 'var(--surface2)',
                }}
              >
                {xf === 'syncing' ? (
                  <>
                    <CloudIcon size={14} className="acc" />
                    <span className="text-[12px] sub">Synchronisation…</span>
                  </>
                ) : xf === 'offline' || xf === 'error' ? (
                  <>
                    <CloudIcon
                      size={14}
                      style={{
                        color: '#E5A23D',
                      }}
                    />
                    <span className="text-[12px] sub">Hors-ligne — synchro en attente</span>
                  </>
                ) : (
                  <>
                    <span
                      className="flex items-center justify-center w-3.5 h-3.5 rounded-full"
                      style={{
                        background: 'var(--ac)',
                      }}
                    >
                      <CheckIcon
                        size={10}
                        strokeWidth={3}
                        style={{
                          color: 'var(--onac)',
                        }}
                      />
                    </span>
                    <span className="text-[12px] sub">Synchro auto activée</span>
                  </>
                )}
              </div>
              {gf && gf.updated_at && (
                <p className="text-[11px] faint mb-1">
                  {'Dernière synchro : '}
                  {new Date(gf.updated_at).toLocaleString(locale(), {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              )}
              {st && (
                <p
                  className="text-[12px]"
                  style={{
                    color: st.ok ? 'var(--ac)' : '#E5484D',
                  }}
                >
                  {st.text}
                </p>
              )}
            </>
          ) : bf === 'signin' ? (
            <>
              <div className="mb-3">
                <div className="text-[15px] font-semibold tracking-tight">Se connecter</div>
                <p className="text-[11.5px] sub mt-0.5 leading-relaxed">
                  Retrouve tes données sur tous tes appareils.
                </p>
              </div>
              <input
                type="email"
                inputMode="email"
                autoCapitalize="none"
                autoCorrect="off"
                value={kr}
                onChange={(o) => vf(o.target.value)}
                placeholder="Email"
                className="tinput w-full mb-2"
              />
              <input
                type="password"
                value={ml}
                onChange={(o) => Ns(o.target.value)}
                placeholder="Mot de passe"
                className="tinput w-full mb-1"
              />
              <button onClick={Ax} disabled={Rt} className="text-[12px] sub active-dim py-1 mb-2">
                Mot de passe oublié ?
              </button>
              {st && (
                <p
                  className="text-[12px] mb-2 leading-snug"
                  style={{
                    color: st.ok ? 'var(--ac)' : '#E5484D',
                  }}
                >
                  {st.text}
                </p>
              )}
              <button
                onClick={Tx}
                disabled={Rt}
                className="btn-ac w-full py-3 disabled:opacity-50 mb-3"
              >
                {Rt ? '\u2026' : 'Se connecter'}
              </button>
              <div className="text-center text-[12.5px] sub">
                Pas encore de compte ?{' '}
                <button
                  onClick={() => {
                    (Pu('signup'), de(null), Ns(''));
                  }}
                  className="acc font-medium active-dim"
                >
                  Créer un compte
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="mb-3">
                <div className="text-[15px] font-semibold tracking-tight">Créer un compte</div>
                <p className="text-[11.5px] sub mt-0.5 leading-relaxed">
                  Sauvegarde tes données dans le cloud. Elles restent privées (toi seul y as accès).
                </p>
              </div>
              <input
                type="email"
                inputMode="email"
                autoCapitalize="none"
                autoCorrect="off"
                value={kr}
                onChange={(o) => vf(o.target.value)}
                placeholder="Email"
                className="tinput w-full mb-2"
              />
              <input
                type="password"
                value={ml}
                onChange={(o) => Ns(o.target.value)}
                placeholder="Mot de passe (6+ caractères)"
                className="tinput w-full mb-2"
              />
              {st && (
                <p
                  className="text-[12px] mb-2 leading-snug"
                  style={{
                    color: st.ok ? 'var(--ac)' : '#E5484D',
                  }}
                >
                  {st.text}
                </p>
              )}
              <button
                onClick={Px}
                disabled={Rt}
                className="btn-ac w-full py-3 disabled:opacity-50 mb-3"
              >
                {Rt ? '\u2026' : 'Cr\xE9er mon compte'}
              </button>
              <div className="text-center text-[12.5px] sub">
                Déjà un compte ?{' '}
                <button
                  onClick={() => {
                    (Pu('signin'), de(null), Ns(''));
                  }}
                  className="acc font-medium active-dim"
                >
                  Se connecter
                </button>
              </div>
            </>
          )}
        </div>
      </>
    ),
    Kx = startOfWeek(Date.now()),
    Ju = j.find((o) => o.weekStart === Kx),
    Qu = i[0],
    cL = (
      <div className="pb-32 safe-top">
        <div className="px-5 pt-4">
          <div className="flex items-center justify-between mb-5">
            <h1 className="data text-[34px] leading-none font-bold">PROFIL</h1>
            <div className="flex items-center">
              <button
                onClick={() => He('account')}
                className="p-2 sub active-dim"
                aria-label="Compte et cloud"
              >
                <Settings2Icon size={20} />
              </button>
              {G && (
                <button
                  onClick={() => ka(!0)}
                  className="relative p-2 -mr-2 sub active-dim"
                  aria-label="Changer d'espace"
                >
                  <MenuIcon size={20} />
                  {Se.coaching > 0 && (
                    <span
                      className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full flex items-center justify-center text-[9px] font-bold"
                      style={{
                        background: 'var(--ac)',
                        color: 'var(--onac)',
                      }}
                    >
                      {Se.coaching}
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4 mb-5">
            <Avatar src={rt?.avatar} name={rt?.username || '?'} size={64} />
            <div className="flex-1 min-w-0">
              <div className="text-[20px] font-bold tracking-tight truncate">
                {rt ? `@${rt.username}` : 'Sans profil'}
              </div>
              {G ? (
                <div className="text-[11px] sub truncate">{G.email}</div>
              ) : (
                <button onClick={() => He('account')} className="text-[12px] acc font-medium">
                  Se connecter
                </button>
              )}
            </div>
            {G && (
              <button
                onClick={() => {
                  (r('friends'),
                    Cr('profile'),
                    gt(null),
                    rt &&
                      jn({
                        username: rt.username || '',
                        avatar: rt.avatar || '',
                      }));
                }}
                className="p-2.5 rounded-full active-dim shrink-0"
                style={{
                  background: 'var(--surface2)',
                }}
                aria-label="Modifier le profil"
              >
                <PencilIcon size={15} className="sub" />
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2.5 mb-7">
            <button onClick={() => r('friends')} className="card py-3.5 text-center active-dim">
              <div className="data text-[26px]">{G ? ts.length : '\u2014'}</div>
              <div className="text-[11px] sub">ami{ts.length > 1 ? 's' : ''}</div>
            </button>
            <div className="card py-3.5 text-center">
              <div className="data text-[26px]">{i.length}</div>
              <div className="text-[11px] sub">entraînement{i.length > 1 ? 's' : ''}</div>
            </div>
          </div>
          <div className="lbl mb-2 mt-1">Mon suivi</div>
          <div className="card overflow-hidden mb-6">
            <button
              onClick={() => He('history')}
              className="w-full flex items-center gap-3 px-3.5 py-3 text-left active-dim hl-b"
            >
              <span
                className="tile"
                style={{
                  background: 'color-mix(in srgb, #9B8CFF 16%, transparent)',
                  color: '#9B8CFF',
                }}
              >
                <IconClock />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14.5px] font-semibold tracking-tight">Historique</span>
                <span className="block text-[11.5px] sub truncate mt-0.5">
                  {Qu
                    ? `${Qu.name} \xB7 ${formatDayMonth(Qu.date)} \xB7 ${formatDuration(Qu.duration)}`
                    : 'Aucune s\xE9ance enregistr\xE9e'}
                </span>
              </span>
              <ChevronRightIcon size={16} className="faint shrink-0" />
            </button>
            {h.bodyTracking && (
              <button
                onClick={() => He('body')}
                className="w-full flex items-center gap-3 px-3.5 py-3 text-left active-dim hl-b"
              >
                <span
                  className="tile"
                  style={{
                    background: 'color-mix(in srgb, #5FC48E 16%, transparent)',
                    color: '#5FC48E',
                  }}
                >
                  <IconScale />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14.5px] font-semibold tracking-tight">
                    Suivi du corps
                  </span>
                  <span className="block text-[11.5px] sub truncate mt-0.5">
                    {L.entries.length > 0
                      ? `${L.entries[0].weight != null && L.entries[0].weight !== '' ? L.entries[0].weight + ' ' + Me : 'Relev\xE9'} \xB7 ${formatDayMonth(L.entries[0].date)}${L.entries[0].weighins ? ' \xB7 moyenne' : ''}`
                      : 'Poids, mensurations, photos'}
                  </span>
                </span>
                <ChevronRightIcon size={16} className="faint shrink-0" />
              </button>
            )}
            {h.reviewsOn && (
              <button
                onClick={() => {
                  (Ju || qf(Kx), He('reviews'));
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-3 text-left active-dim ${Ju ? '' : 'hot'}`}
              >
                <span
                  className="tile"
                  style={{
                    background: 'color-mix(in srgb, var(--ac) 16%, transparent)',
                    color: 'var(--ac)',
                  }}
                >
                  <IconNote />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14.5px] font-semibold tracking-tight">Bilans</span>
                  <span className="block text-[11.5px] sub truncate mt-0.5">
                    {Ju
                      ? 'Bilan de la semaine r\xE9dig\xE9'
                      : 'Bilan de la semaine \xE0 r\xE9diger'}
                  </span>
                </span>
                {!Ju && (
                  <span
                    className="w-[19px] h-[19px] rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                    style={{
                      background: 'var(--ac)',
                      color: 'var(--onac)',
                    }}
                  >
                    1
                  </span>
                )}
                <ChevronRightIcon size={16} className="faint shrink-0" />
              </button>
            )}
          </div>
          <div className="lbl mb-2">Nutrition</div>
          <div className="card overflow-hidden mb-6">
            <button
              onClick={() => ku(!0)}
              className="w-full flex items-center gap-3 px-3.5 py-3 text-left active-dim"
            >
              <span
                className="tile"
                style={{
                  background: 'color-mix(in srgb, #E09A55 16%, transparent)',
                  color: '#E09A55',
                }}
              >
                <IconFood />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14.5px] font-semibold tracking-tight">
                  Besoins caloriques
                </span>
                <span className="block text-[11.5px] sub truncate mt-0.5">
                  {te
                    ? `${te.target.toLocaleString(locale())} kcal / j \xB7 ${te.scenario === 'cut' ? 'S\xE8che' : te.scenario === 'bulk' ? 'Prise' : 'Maintien'} \xB7 ${te.diet.l}`
                    : 'Calcule tes besoins et tes macros'}
                </span>
              </span>
              <ChevronRightIcon size={16} className="faint shrink-0" />
            </button>
          </div>
          {G && yl.length > 0 && (
            <>
              <div className="lbl mb-2">Amis</div>
              <div className="card overflow-hidden mb-4">
                <button
                  onClick={() => He('feed')}
                  className="w-full flex items-center gap-3 px-3.5 py-3 text-left active-dim"
                >
                  <span
                    className="tile"
                    style={{
                      background: 'color-mix(in srgb, #E0B455 16%, transparent)',
                      color: '#E0B455',
                    }}
                  >
                    <IconFriends />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-semibold tracking-tight">
                      Activité des amis
                    </span>
                    <span className="block text-[11.5px] sub truncate mt-0.5">
                      @{yl[0].username}
                      {' · '}
                      {yl[0].workout.name || 's\xE9ance'}
                      {' · '}
                      {formatDayMonth(yl[0].workout.date)}
                    </span>
                  </span>
                  <ChevronRightIcon size={16} className="faint shrink-0" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    ),
    fL = (
      <div className="pb-32">
        <ScreenHeader title="Réglages" onMenu={G ? () => ka(!0) : null} badge={Se.coaching} />
        <div className="px-5">
          <div className="mb-7">
            <button
              onClick={() => zzSetTour(0)}
              className="card w-full flex items-center gap-3 px-4 py-3.5 text-left active-dim"
            >
              <span className="tile">🧭</span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14.5px] font-medium">Visite guidée</span>
                <span className="block text-[11.5px] sub mt-0.5">
                  Chaque écran de FONTE expliqué simplement
                </span>
              </span>
              <ChevronRightIcon size={16} className="faint shrink-0" />
            </button>
            {h.fsHide && (
              <button
                onClick={() =>
                  b((u) => ({
                    ...u,
                    fsHide: !1,
                  }))
                }
                className="text-[12px] acc font-semibold mt-2.5 px-1 active-dim"
              >
                Réafficher « Tes premiers pas » sur l'accueil
              </button>
            )}
          </div>
          <div className="lbl mb-2">Pays et langue</div>
          <div className="card mb-7">
            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="text-[14px] shrink-0">Pays</div>
              {zzCtySelect(h.country || 'FR', (v) => zzSetCountry(v, !1), {
                maxWidth: 190,
              })}
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 hl-t">
              <div className="text-[14px] shrink-0">Langue</div>
              {zzLangSelect()}
            </div>
            <p className="text-[11px] faint leading-relaxed px-4 pb-3.5">
              {zzLangNote(h.country || 'FR')}
            </p>
          </div>
          <div className="lbl mb-2">Apparence</div>
          <div className="card mb-7">
            <div className="flex items-center justify-between px-4 py-3.5 hl-b">
              <span className="text-[14px]">Thème</span>
              <Segmented
                options={[
                  {
                    v: 'dark',
                    l: 'Sombre',
                  },
                  {
                    v: 'black',
                    l: 'Noir',
                  },
                  {
                    v: 'light',
                    l: 'Clair',
                  },
                ]}
                value={h.theme}
                onChange={(o) =>
                  b((u) => ({
                    ...u,
                    theme: o,
                  }))
                }
              />
            </div>
            <div className="px-4 py-3.5">
              <div className="text-[14px] mb-3">Couleur d'accent</div>
              <div className="flex items-center gap-2.5 flex-wrap">
                {ACCENTS.map((o) => {
                  let u = o[h.theme === 'light' ? 'light' : 'dark'],
                    c = h.accent === o.id;
                  return (
                    <button
                      key={o.id}
                      onClick={() =>
                        b((p) => ({
                          ...p,
                          accent: o.id,
                        }))
                      }
                      aria-label={o.name}
                      className="w-8 h-8 rounded-full shrink-0"
                      style={{
                        background: u,
                        border: '1px solid var(--hairline2)',
                        boxShadow: c ? `0 0 0 2px var(--surface), 0 0 0 4px ${u}` : 'none',
                      }}
                    />
                  );
                })}
                <label
                  className="relative w-8 h-8 rounded-full shrink-0 cursor-pointer"
                  style={{
                    background:
                      h.accent === 'custom'
                        ? h.customColor
                        : 'conic-gradient(#ff5959,#ffd159,#7bf07b,#59c9ff,#b07bff,#ff5959)',
                    border: '1px solid var(--hairline2)',
                    boxShadow:
                      h.accent === 'custom'
                        ? `0 0 0 2px var(--surface), 0 0 0 4px ${h.customColor}`
                        : 'none',
                  }}
                  aria-label="Couleur personnalisée"
                >
                  <input
                    type="color"
                    value={h.customColor}
                    onChange={(o) =>
                      b((u) => ({
                        ...u,
                        accent: 'custom',
                        customColor: o.target.value,
                      }))
                    }
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </label>
              </div>
              <p className="text-[11px] faint mt-2.5">
                La dernière pastille ouvre un sélecteur de couleur libre.
              </p>
            </div>
          </div>
          <div className="lbl mb-2">Muscles</div>
          <div className="card p-4 mb-7">
            <p className="text-[11.5px] sub mb-3 leading-relaxed">
              Muscles disponibles à la création d'un exercice. Tu peux en ajouter d'autres (ils
              apparaissent aussi via le bouton « + Muscle » dans le formulaire d'exercice).
            </p>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {DEFAULT_MUSCLES.filter((o) => o.id !== 'autre').map((o) => (
                <span
                  key={o.id}
                  className="pill"
                  style={{
                    opacity: 0.7,
                  }}
                >
                  {o.l}
                </span>
              ))}
            </div>
            {he.length > 0 && (
              <>
                <div className="lbl mb-1.5">Mes muscles</div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {he.map((o) => (
                    <span
                      key={o.id}
                      className="pill flex items-center gap-1.5"
                      style={{
                        background: 'var(--surface2)',
                      }}
                    >
                      {o.l}
                      <button
                        onClick={() => {
                          ($e((u) => u.filter((c) => c.id !== o.id)),
                            le((u) =>
                              u.map((c) =>
                                c.muscle === o.id
                                  ? {
                                      ...c,
                                      muscle: 'autre',
                                    }
                                  : c,
                              ),
                            ));
                        }}
                        className="faint"
                        aria-label={'Supprimer ' + o.l}
                      >
                        <XIcon size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              </>
            )}
            {it ? (
              <div className="flex gap-2">
                <input
                  autoFocus
                  value={je}
                  onChange={(o) => tt(o.target.value)}
                  onKeyDown={(o) => {
                    (o.key === 'Enter' && je.trim() && (rs(je), tt(''), Y(!1)),
                      o.key === 'Escape' && (Y(!1), tt('')));
                  }}
                  placeholder="Nom du muscle"
                  className="tinput flex-1"
                />
                <button
                  onClick={() => {
                    (je.trim() && rs(je), tt(''), Y(!1));
                  }}
                  className="btn-ac px-4"
                >
                  OK
                </button>
              </div>
            ) : (
              <button
                onClick={() => Y(!0)}
                className="text-[14px] font-medium acc py-1 flex items-center gap-1.5"
              >
                <PlusIcon size={15} />
                {' Ajouter un muscle'}
              </button>
            )}
          </div>
          <div className="lbl mb-2">Matériel</div>
          <div className="card p-4 mb-7">
            <p className="text-[11.5px] sub mb-3 leading-relaxed">
              Matériel disponible à la création d'un exercice. Tu peux en ajouter d'autres (ils
              apparaissent aussi via le bouton « + Matériel » dans le formulaire d'exercice).
            </p>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {DEFAULT_EQUIPMENT.filter((o) => o.id !== 'autre').map((o) => (
                <span
                  key={o.id}
                  className="pill"
                  style={{
                    opacity: 0.7,
                  }}
                >
                  {o.l}
                </span>
              ))}
            </div>
            {zzEq.length > 0 && (
              <>
                <div className="lbl mb-1.5">Mon matériel</div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {zzEq.map((o) => (
                    <span
                      key={o.id}
                      className="pill flex items-center gap-1.5"
                      style={{
                        background: 'var(--surface2)',
                      }}
                    >
                      {o.l}
                      <button
                        onClick={() => {
                          (zzSetEq((u) => u.filter((c) => c.id !== o.id)),
                            le((u) =>
                              u.map((c) =>
                                c.equip === o.id
                                  ? {
                                      ...c,
                                      equip: 'autre',
                                    }
                                  : c,
                              ),
                            ));
                        }}
                        className="faint"
                        aria-label={'Supprimer ' + o.l}
                      >
                        <XIcon size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              </>
            )}
            {zzEqAdd ? (
              <div className="flex gap-2">
                <input
                  autoFocus
                  value={zzEqTxt}
                  onChange={(o) => zzSetEqTxt(o.target.value)}
                  onKeyDown={(o) => {
                    (o.key === 'Enter' &&
                      zzEqTxt.trim() &&
                      (zzAddEq(zzEqTxt), zzSetEqTxt(''), zzSetEqAdd(!1)),
                      o.key === 'Escape' && (zzSetEqAdd(!1), zzSetEqTxt('')));
                  }}
                  placeholder="Nom du matériel"
                  className="tinput flex-1"
                />
                <button
                  onClick={() => {
                    (zzEqTxt.trim() && zzAddEq(zzEqTxt), zzSetEqTxt(''), zzSetEqAdd(!1));
                  }}
                  className="btn-ac px-4"
                >
                  OK
                </button>
              </div>
            ) : (
              <button
                onClick={() => zzSetEqAdd(!0)}
                className="text-[14px] font-medium acc py-1 flex items-center gap-1.5"
              >
                <PlusIcon size={15} />
                {' Ajouter un matériel'}
              </button>
            )}
          </div>
          <div className="lbl mb-2">Objectif hebdomadaire</div>
          <div className="card p-4 mb-7">
            <p className="text-[11.5px] sub mb-3 leading-relaxed">
              Fixe-toi un objectif pour la semaine. Il s'affiche sur l'accueil avec ta progression
              et ta série de semaines tenues.
            </p>
            <Segmented
              options={[
                {
                  v: 'none',
                  l: 'Aucun',
                },
                {
                  v: 'count',
                  l: 'Nb s\xE9ances',
                },
                {
                  v: 'program',
                  l: 'Programme',
                },
              ]}
              value={vt.type}
              onChange={(o) =>
                b((u) => ({
                  ...u,
                  goal: {
                    ...(u.goal || {}),
                    type: o,
                    target: u.goal?.target || 4,
                    programId:
                      o === 'program'
                        ? h.followedProgramId || u.goal?.programId || (Ft[0]?.id ?? null)
                        : u.goal?.programId || null,
                  },
                }))
              }
            />
            {vt.type === 'count' && (
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                <span className="text-xs sub">Cible</span>
                <div className="flex items-center gap-1">
                  {[2, 3, 4, 5, 6].map((o) => (
                    <button
                      key={o}
                      onClick={() =>
                        b((u) => ({
                          ...u,
                          goal: {
                            ...u.goal,
                            type: 'count',
                            target: o,
                          },
                        }))
                      }
                      className="w-9 h-9 rounded-xl data text-[16px] flex items-center justify-center"
                      style={
                        (vt.target || 4) === o
                          ? {
                              background: 'var(--ac)',
                              color: 'var(--onac)',
                            }
                          : {
                              background: 'var(--surface2)',
                              color: 'var(--sub)',
                            }
                      }
                    >
                      {o}
                    </button>
                  ))}
                </div>
                <span className="text-xs sub">séances / semaine</span>
              </div>
            )}
            {vt.type === 'program' && (
              <div className="mt-3">
                {Ft.length === 0 ? (
                  <p className="text-[12px] faint">Crée d'abord un programme pour le suivre.</p>
                ) : yt ? (
                  <>
                    <div className="lbl mb-1.5">Programme à tenir</div>
                    <div
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5"
                      style={{
                        background: 'color-mix(in srgb, var(--ac) 12%, transparent)',
                        border: '1px solid color-mix(in srgb, var(--ac) 40%, transparent)',
                      }}
                    >
                      <PinIcon size={14} className="acc shrink-0" />
                      <span className="text-[13.5px] font-semibold truncate">{yt.name}</span>
                      <span className="text-[10px] faint ml-auto shrink-0">Programme suivi</span>
                    </div>
                    <p className="text-[10.5px] faint mt-2">
                      Ton objectif suit automatiquement ton programme suivi. Change-le depuis
                      l'onglet Programmes.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="lbl mb-1.5">Programme à tenir</div>
                    <div className="flex flex-wrap gap-1.5">
                      {Ft.map((o) => (
                        <button
                          key={o.id}
                          onClick={() =>
                            b((u) => ({
                              ...u,
                              goal: {
                                ...u.goal,
                                type: 'program',
                                programId: o.id,
                              },
                            }))
                          }
                          className="pill"
                          style={
                            vt.programId === o.id
                              ? {
                                  background: 'var(--ac)',
                                  color: 'var(--onac)',
                                }
                              : void 0
                          }
                        >
                          {o.name}
                        </button>
                      ))}
                    </div>
                    <p className="text-[10.5px] faint mt-2">
                      L'objectif est atteint quand toutes les séances du programme sont faites dans
                      la semaine.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
          <div className="lbl mb-2">Bibliothèque d'exercices</div>
          <div className="card p-4 mb-7">
            <p className="text-[11.5px] sub mb-3 leading-relaxed">
              FONTE fournit une liste d'exercices courants prêts à l'emploi. Tu peux tous les
              retirer d'un coup, ou les remettre quand tu veux. Tes propres exercices ne sont jamais
              touchés.
            </p>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[13px] sub">Exercices pré-remplis présents</span>
              <span className="data text-[20px]">{Bf}</span>
            </div>
            {Bf > 0 ? (
              <ConfirmButton
                onConfirm={Kw}
                className="w-full py-2.5 text-[14px] font-medium"
                label="Retirer tous les exercices pré-remplis ?"
              >
                <span
                  style={{
                    color: '#E5484D',
                  }}
                >
                  Tout retirer
                </span>
              </ConfirmButton>
            ) : (
              <button
                onClick={rx}
                className="btn-ac w-full py-2.5 text-[14px] flex items-center justify-center gap-1.5"
              >
                <PlusIcon size={15} />
                {' Ajouter les exercices pré-remplis'}
              </button>
            )}
            {Bf > 0 && (
              <button onClick={rx} className="w-full py-2.5 mt-1.5 text-[13px] font-medium acc">
                Compléter ceux qui manquent
              </button>
            )}
          </div>
          <div className="lbl mb-2">Entraînement</div>
          <div className="card mb-7">
            <div className="flex items-center justify-between px-4 py-3.5 hl-b">
              <div className="min-w-0 pr-3">
                <div className="text-[14px]">Unité</div>
                <div className="text-[11px] faint leading-snug mt-0.5">
                  Tes charges et ton poids sont convertis automatiquement.
                </div>
              </div>
              <Segmented
                options={[
                  {
                    v: 'kg',
                    l: 'kg',
                  },
                  {
                    v: 'lb',
                    l: 'lb',
                  },
                ]}
                value={h.unit}
                onChange={(o) => zzUnitTo(o)}
              />
            </div>
            <div className="flex items-center justify-between px-4 py-3.5 hl-b">
              <span className="text-[14px]">Afficher le RPE</span>
              {os.rpe ? (
                <span className="text-[10px] acc font-semibold shrink-0 text-right leading-tight">
                  Géré par
                  <br />@{xe.username}
                </span>
              ) : (
                <Toggle
                  value={h.showRpe}
                  onChange={(o) =>
                    b((u) => ({
                      ...u,
                      showRpe: o,
                    }))
                  }
                />
              )}
            </div>
            <div className="px-4 py-3.5">
              <div className="flex items-center justify-between">
                <div className="pr-3">
                  <div className="text-[14px]">Minuteur de repos</div>
                  <div className="text-xs sub mt-0.5">
                    Compte à rebours lancé à chaque série validée. Réglable par exercice via le menu
                    ⋯.
                  </div>
                </div>
                <Toggle
                  value={h.restOn}
                  onChange={(o) =>
                    b((u) => ({
                      ...u,
                      restOn: o,
                    }))
                  }
                />
              </div>
              {h.restOn && (
                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  <span className="text-xs sub">Durée par défaut</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={rg}
                    onChange={(o) => {
                      gu(o.target.value);
                      let u = (parseInt(o.target.value) || 0) * 60 + (parseInt(ng) || 0);
                      u > 0 &&
                        b((c) => ({
                          ...c,
                          restTarget: u,
                        }));
                    }}
                    onBlur={() => {
                      let o = h.restTarget || 90;
                      (gu(String(Math.floor(o / 60))), xu(String(o % 60)));
                    }}
                    className="ninput data w-12"
                    style={{
                      fontSize: 15,
                      height: 38,
                    }}
                  />
                  <span className="text-xs sub">min</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={ng}
                    onChange={(o) => {
                      xu(o.target.value);
                      let u = (parseInt(rg) || 0) * 60 + (parseInt(o.target.value) || 0);
                      u > 0 &&
                        b((c) => ({
                          ...c,
                          restTarget: u,
                        }));
                    }}
                    onBlur={() => {
                      let o = h.restTarget || 90;
                      (gu(String(Math.floor(o / 60))), xu(String(o % 60)));
                    }}
                    className="ninput data w-12"
                    style={{
                      fontSize: 15,
                      height: 38,
                    }}
                  />
                  <span className="text-xs sub">
                    {'s '}
                    <span className="faint">
                      {'= '}
                      {formatSeconds(h.restTarget || 90)}
                    </span>
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="lbl mb-2">Modules</div>
          <div className="card mb-7">
            <div className="flex items-center justify-between px-4 py-3.5 hl-b">
              <div className="pr-3">
                <div className="text-[14px]">Suivi du corps</div>
                <div className="text-xs sub mt-0.5">
                  Poids, photos et mensurations groupés par date dans un onglet Mesures.
                </div>
              </div>
              {os.body ? (
                <span className="text-[10px] acc font-semibold shrink-0 text-right leading-tight">
                  Géré par
                  <br />@{xe.username}
                </span>
              ) : (
                <Toggle
                  value={h.bodyTracking}
                  onChange={(o) =>
                    b((u) => ({
                      ...u,
                      bodyTracking: o,
                    }))
                  }
                />
              )}
            </div>
            {h.bodyTracking && (
              <div className="px-4 py-3.5 hl-b">
                <div className="text-[13px] mb-0.5">Fréquence des relevés</div>
                <div className="text-[11px] sub mb-2.5 leading-relaxed">
                  En hebdomadaire, un relevé regroupe plusieurs pesées de la semaine et affiche leur
                  moyenne (plus fiable que le poids d'un seul jour).
                </div>
                {os.body ? (
                  <p className="text-[12px] acc font-medium">
                    {(h.bodyMode || 'day') === 'week' ? 'Moyenne hebdomadaire' : 'Par jour'}
                    {' — choisi par @'}
                    {xe.username}
                  </p>
                ) : (
                  <div className="seg">
                    <button
                      onClick={() =>
                        b((o) => ({
                          ...o,
                          bodyMode: 'day',
                        }))
                      }
                      className={(h.bodyMode || 'day') === 'day' ? 'on' : ''}
                    >
                      Par jour
                    </button>
                    <button
                      onClick={() =>
                        b((o) => ({
                          ...o,
                          bodyMode: 'week',
                        }))
                      }
                      className={h.bodyMode === 'week' ? 'on' : ''}
                    >
                      Par semaine
                    </button>
                  </div>
                )}
              </div>
            )}
            <div className="flex items-center justify-between px-4 py-3.5 hl-b">
              <div className="pr-3">
                <div className="text-[14px]">Alimentation</div>
                <div className="text-xs sub mt-0.5">
                  Raccourci en bas de l'accueil vers tes calories de référence et ton suivi de la
                  semaine. Désactiver le masque sans supprimer tes saisies.
                </div>
              </div>
              {os.kcal ? (
                <span className="text-[10px] acc font-semibold shrink-0 text-right leading-tight">
                  Géré par
                  <br />@{xe && xe.username}
                </span>
              ) : (
                <Toggle
                  value={zzAlimOn}
                  onChange={(o) =>
                    b((u) => ({
                      ...u,
                      alimOn: o,
                    }))
                  }
                />
              )}
            </div>
            {zzAlimOn && (
              <div className="flex items-center justify-between px-4 py-3.5 hl-b">
                <div className="pr-3">
                  <div className="text-[13px] mb-0.5">Noter mes calories</div>
                  <div className="text-[11px] sub leading-relaxed">
                    Saisie des calories du jour et bilan surplus / déficit de la semaine par rapport
                    à ton besoin selon ton objectif. Un jour non noté compte comme ce besoin.
                  </div>
                </div>
                {os.kcal ? (
                  <span className="text-[10px] acc font-semibold shrink-0 text-right leading-tight">
                    Géré par
                    <br />@{xe && xe.username}
                  </span>
                ) : (
                  <Toggle
                    value={zzKOn()}
                    onChange={(o) =>
                      b((u) => ({
                        ...u,
                        kcalOn: o,
                      }))
                    }
                  />
                )}
              </div>
            )}
            {zzAlimOn && zzKOn() && (
              <div className="flex items-center justify-between px-4 py-3.5 hl-b">
                <div className="pr-3">
                  <div className="text-[13px] mb-0.5">Maintien adaptatif</div>
                  <div className="text-[11px] sub leading-relaxed">
                    Mesure ton vrai maintien avec tes calories notées et l'évolution de ton poids.
                    Désactiver revient au calcul par formule.
                  </div>
                </div>
                <Toggle
                  value={h.adaptMod ?? !0}
                  onChange={(o) =>
                    b((u) => ({
                      ...u,
                      adaptMod: o,
                    }))
                  }
                />
              </div>
            )}
            <div className="flex items-center justify-between px-4 py-3.5">
              <div className="pr-3">
                <div className="text-[14px]">Bilans</div>
                <div className="text-xs sub mt-0.5">
                  Bilans hebdomadaires et de séance dans l'Historique. Désactiver les masque sans
                  supprimer tes bilans existants.
                </div>
              </div>
              {os.reviews ? (
                <span className="text-[10px] acc font-semibold shrink-0 text-right leading-tight">
                  Géré par
                  <br />@{xe.username}
                </span>
              ) : (
                <Toggle
                  value={h.reviewsOn}
                  onChange={(o) =>
                    b((u) => ({
                      ...u,
                      reviewsOn: o,
                    }))
                  }
                />
              )}
            </div>
          </div>
          <p className="text-center text-[11px] faint">
            FONTE · tes données sont synchronisées dans le cloud
          </p>
        </div>
      </div>
    ),
    Xx = null;
  if (ze) {
    let o = ze.type === 'workout',
      u = o ? d?.exercises[ze.index] : ve?.exercises[ze.index];
    if (u) {
      let c = qa(u.name).kind === 'cardio',
        p = qa(u.name).kind === 'timed',
        m = (N) => {
          o
            ? Jw(ze.index, N)
            : Dt(Q.id, ve.id, (_) => ({
                ..._,
                exercises: _.exercises.map((v, k) =>
                  k === ze.index
                    ? {
                        ...v,
                        ...N,
                      }
                    : v,
                ),
              }));
        },
        x = () => {
          o
            ? tk(ze.index)
            : (Dt(Q.id, ve.id, (N) => ({
                ...N,
                exercises: N.exercises.filter((_, v) => v !== ze.index),
              })),
              ya(null));
        },
        w = o ? d.exercises.length : ve.exercises.length;
      Xx = (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => ya(null)}
        >
          <div
            className="w-full max-w-md p-5 pb-8 overflow-y-auto"
            style={{
              background: 'var(--surface)',
              borderRadius: '22px 22px 0 0',
              maxHeight: '85vh',
            }}
            onClick={(N) => N.stopPropagation()}
          >
            <div
              className="flex items-center justify-between mb-4 sticky -top-5 z-10 py-3 -mt-3"
              style={{
                background: 'var(--surface)',
              }}
            >
              <h2 className="text-lg font-semibold tracking-tight truncate pr-3">{u.name}</h2>
              <button
                onClick={() => ya(null)}
                className="sub p-2 shrink-0 active-dim"
                aria-label="Fermer"
              >
                <XIcon size={20} />
              </button>
            </div>
            {(() => {
              let N = zzLibR(u),
                _ = N && N.video && N.video.trim();
              if (!_) return null;
              let v = _.match(/^https?:\/\//) ? _ : 'https://' + _;
              return (
                <a
                  href={v}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 py-3 hl-b text-[14px] active-dim"
                >
                  <VideoIcon size={15} className="acc" />
                  {" Voir la vidéo de l'exercice"}
                </a>
              );
            })()}
            {(() => {
              let N = zzLibR(u);
              if (!N) return null;
              let _ = (k) => {
                  zzRelink(N.id, k) ||
                    zzWarn(
                      k.equip !== void 0 && k.kind === void 0
                        ? 'Un exercice \xAB ' +
                            N.name +
                            ' \xBB avec ce mat\xE9riel existe d\xE9j\xE0.'
                        : 'Un autre exercice porte d\xE9j\xE0 ce nom.',
                    );
                },
                v = N.kind || 'strength';
              return (
                <div className="py-3 hl-b">
                  <div className="text-[14px] mb-2 flex items-center gap-2">
                    <DumbbellIcon size={15} className="faint" />
                    {" Modifier l'exercice"}
                  </div>
                  <div className="mb-2.5">
                    <div className="lbl mb-1.5">Nom</div>
                    <input
                      value={zzNmDraft && zzNmDraft.id === N.id ? zzNmDraft.v : N.name}
                      onChange={(zq) =>
                        zzSetNmDraft({
                          id: N.id,
                          v: zq.target.value,
                        })
                      }
                      onKeyDown={(zq) => {
                        zq.key === 'Enter' && zq.target.blur();
                      }}
                      onBlur={() => {
                        let zv = zzNmDraft && zzNmDraft.id === N.id ? cleanName(zzNmDraft.v) : '';
                        (zv &&
                          zv !== N.name &&
                          (zzRelink(N.id, {
                            name: zv,
                          }) ||
                            zzWarn(
                              zzIsS(N)
                                ? 'Un autre exercice porte d\xE9j\xE0 ce nom avec ce mat\xE9riel.'
                                : 'Un autre exercice porte d\xE9j\xE0 ce nom.',
                            )),
                          zzSetNmDraft(null));
                      }}
                      placeholder="Nom de l'exercice"
                      className="tinput w-full"
                    />
                  </div>
                  <div className="mb-2.5">
                    <Segmented
                      options={[
                        {
                          v: 'strength',
                          l: 'Muscu',
                        },
                        {
                          v: 'cardio',
                          l: 'Cardio',
                        },
                        {
                          v: 'timed',
                          l: 'Dur\xE9e',
                        },
                      ]}
                      value={v}
                      onChange={(k) =>
                        _({
                          kind: k,
                          cardioType: k === 'cardio' ? N.cardioType || 'tapis' : null,
                          muscle: k === 'cardio' ? N.muscle : N.muscle || 'autre',
                          equip: k === 'strength' ? N.equip || 'autre' : N.equip,
                        })
                      }
                    />
                  </div>
                  {v === 'cardio' ? (
                    <div className="flex flex-wrap gap-1.5">
                      {CARDIO_TYPES.map((k) => (
                        <button
                          key={k.id}
                          onClick={() =>
                            _({
                              cardioType: k.id,
                            })
                          }
                          className="pill"
                          style={
                            N.cardioType === k.id
                              ? {
                                  background: 'var(--ac)',
                                  color: 'var(--onac)',
                                }
                              : void 0
                          }
                        >
                          {k.l}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div>
                        <div className="lbl mb-1.5">
                          Muscle{v === 'timed' ? ' (optionnel)' : ''}
                        </div>
                        <MusclePicker
                          muscles={oa}
                          value={N.muscle}
                          onChange={(k) =>
                            _({
                              muscle: k,
                            })
                          }
                          onAddMuscle={rs}
                        />
                      </div>
                      {v === 'strength' && (
                        <div>
                          <div className="lbl mb-1.5">Matériel</div>
                          <EquipmentPicker
                            equips={zzEqAll}
                            value={N.equip}
                            onChange={(k) =>
                              _({
                                equip: k,
                              })
                            }
                            onAdd={zzAddEq}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
            {w > 1 && (
              <button
                onClick={() => {
                  (ya(null), Cs(o ? 'workout' : 'routine'));
                }}
                className="w-full flex items-center gap-2 py-3 hl-b text-[14px] text-left active-dim"
              >
                <ArrowUpDownIcon size={15} className="faint" />
                {' Réorganiser les exercices'}
              </button>
            )}
            {ze.index > 0 && (
              <div className="flex items-center justify-between py-3 hl-b">
                <div className="flex items-center gap-2 text-[14px]">
                  <Link2Icon size={15} className={u.linked ? 'acc' : 'faint'} />
                  Superset avec l'exercice précédent
                </div>
                <Toggle
                  value={!!u.linked}
                  onChange={(N) =>
                    m({
                      linked: N,
                    })
                  }
                />
              </div>
            )}
            <div className="py-3 hl-b">
              <div className="text-[14px] mb-2 flex items-center gap-2">
                <TimerIcon size={15} className="faint" />
                {' Temps de repos'}
              </div>
              {h.restOn ? (
                (() => {
                  let N = (v, k) => {
                      let P = (parseInt(v) || 0) * 60 + (parseInt(k) || 0);
                      P > 0 &&
                        m({
                          rest: P,
                        });
                    },
                    _ = typeof u.rest == 'number' && u.rest > 0;
                  return (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        onClick={() => {
                          (m({
                            rest: void 0,
                          }),
                            _n(''),
                            Pn(''));
                        }}
                        className="pill"
                        style={
                          u.rest == null
                            ? {
                                background: 'var(--ac)',
                                color: 'var(--onac)',
                              }
                            : void 0
                        }
                      >
                        Défaut ({formatSeconds(h.restTarget || 90)})
                      </button>
                      <button
                        onClick={() => {
                          (m({
                            rest: 0,
                          }),
                            _n(''),
                            Pn(''));
                        }}
                        className="pill"
                        style={
                          u.rest === 0
                            ? {
                                background: 'var(--ac)',
                                color: 'var(--onac)',
                              }
                            : void 0
                        }
                      >
                        Off
                      </button>
                      <input
                        type="number"
                        inputMode="numeric"
                        value={og}
                        placeholder="0"
                        onChange={(v) => {
                          (_n(v.target.value), N(v.target.value, lg));
                        }}
                        className="ninput data w-12"
                        style={{
                          fontSize: 15,
                          height: 36,
                          boxShadow: _ ? 'inset 0 0 0 1.5px var(--ac)' : void 0,
                        }}
                      />
                      <span className="text-[11px] sub">min</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        value={lg}
                        placeholder="0"
                        onChange={(v) => {
                          (Pn(v.target.value), N(og, v.target.value));
                        }}
                        className="ninput data w-12"
                        style={{
                          fontSize: 15,
                          height: 36,
                          boxShadow: _ ? 'inset 0 0 0 1.5px var(--ac)' : void 0,
                        }}
                      />
                      <span className="text-[11px] sub">
                        s{_ ? ` = ${formatSeconds(u.rest)}` : ''}
                      </span>
                    </div>
                  );
                })()
              ) : (
                <p className="text-[11px] faint">
                  Le minuteur de repos est désactivé. Tu peux l'activer dans Réglages →
                  Entraînement.
                </p>
              )}
            </div>
            {!c && !p && (
              <div className="py-3 hl-b">
                <div className="text-[14px] mb-2 flex items-center gap-2">
                  <TargetIcon size={15} className="faint" />
                  {' Objectifs (optionnel)'}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] sub">Reps</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={(u.target || {}).repLo ?? ''}
                    placeholder="8"
                    onChange={(N) =>
                      m({
                        target: {
                          ...(u.target || {}),
                          repLo: N.target.value,
                        },
                      })
                    }
                    className="ninput data w-11"
                    style={{
                      fontSize: 14,
                      height: 36,
                    }}
                  />
                  <span className="text-[11px] faint">–</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={(u.target || {}).repHi ?? ''}
                    placeholder="12"
                    onChange={(N) =>
                      m({
                        target: {
                          ...(u.target || {}),
                          repHi: N.target.value,
                        },
                      })
                    }
                    className="ninput data w-11"
                    style={{
                      fontSize: 14,
                      height: 36,
                    }}
                  />
                  {h.showRpe && (
                    <>
                      <span className="text-[11px] sub ml-1">RPE</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={(u.target || {}).rpe ?? ''}
                        placeholder="—"
                        onChange={(N) => {
                          let _ = N.target.value.replace(',', '.').replace(/[^0-9.]/g, ''),
                            v = parseFloat(_);
                          (!isNaN(v) && v > 10 && (_ = '10'),
                            m({
                              target: {
                                ...(u.target || {}),
                                rpe: _,
                              },
                            }));
                        }}
                        className="ninput data w-11"
                        style={{
                          fontSize: 14,
                          height: 36,
                        }}
                      />
                    </>
                  )}
                </div>
                <p className="text-[10.5px] faint mt-2">
                  Repères affichés pendant la séance. Laisse vide si tu n'en veux pas.
                </p>
              </div>
            )}
            {!c && !p && (
              <div className="py-3 hl-b">
                <div className="text-[14px] mb-2">Tempo</div>
                <input
                  value={u.tempo || ''}
                  onChange={(N) =>
                    m({
                      tempo: N.target.value,
                    })
                  }
                  placeholder="ex. 3-1-1-0"
                  className="tinput w-full"
                />
              </div>
            )}
            <div className="py-3 hl-b">
              <div className="text-[14px] mb-1 flex items-center gap-2">
                <PinIcon size={14} className="faint" />
                {' Note définitive'}
              </div>
              <p className="text-[11px] faint mb-2">Suit cet exercice partout, à chaque séance.</p>
              <textarea
                value={zzNoteGet(u)}
                onChange={(N) => zzNoteSetFor(u, N.target.value)}
                rows={2}
                className="tinput w-full resize-none"
                placeholder="ex. Coudes serrés, banc incliné 30°…"
              />
            </div>
            {o && (
              <div className="py-3 hl-b">
                <div
                  ref={(N) => {
                    !N ||
                      ze?.focus !== 'note' ||
                      ff.current ||
                      ((ff.current = !0),
                      setTimeout(
                        () =>
                          N.scrollIntoView({
                            behavior: 'smooth',
                            block: 'center',
                          }),
                        120,
                      ));
                  }}
                  className="text-[14px] mb-1 flex items-center gap-2"
                >
                  <StickyNoteIcon size={14} className="acc" />
                  {' Note de séance'}
                </div>
                <p className="text-[11px] faint mb-2">
                  Visible pour cette séance uniquement, conservée dans l'historique.
                </p>
                {(() => {
                  let N = Zg(u);
                  return N ? (
                    <div
                      className="rounded-xl p-2.5 mb-2"
                      style={{
                        background: 'var(--surface2)',
                      }}
                    >
                      <div className="flex items-center justify-between mb-0.5 gap-2">
                        <span className="text-[10px] faint">
                          {'Dernière note · '}
                          {formatDayMonth(N.date)}
                        </span>
                        {!u.sessionNote && (
                          <button
                            onClick={() =>
                              m({
                                sessionNote: N.note,
                              })
                            }
                            className="text-[10.5px] acc font-medium shrink-0"
                          >
                            Réutiliser
                          </button>
                        )}
                      </div>
                      <div className="text-[12px] sub italic whitespace-pre-wrap">
                        {'« '}
                        {N.note}
                        {' »'}
                      </div>
                    </div>
                  ) : null;
                })()}
                <textarea
                  value={u.sessionNote || ''}
                  onChange={(N) =>
                    m({
                      sessionNote: N.target.value,
                    })
                  }
                  rows={2}
                  className="tinput w-full resize-none"
                  placeholder="ex. Épaule droite sensible aujourd'hui…"
                />
              </div>
            )}
            <button onClick={() => ya(null)} className="btn-ac w-full py-3.5 mt-5">
              Confirmer
            </button>
            <div className="pt-3 flex items-center justify-center gap-2">
              <button
                onClick={() => {
                  let N = {
                    type: o ? 'workout' : 'routine',
                    index: ze.index,
                  };
                  (ya(null), fu(N));
                }}
                className="text-[13px] py-2 px-4 font-medium acc active-dim flex items-center gap-1.5"
              >
                <ArrowUpDownIcon size={14} />
                {' Remplacer'}
              </button>
              <span
                className="w-px h-4"
                style={{
                  background: 'var(--hairline)',
                }}
              />
              <ConfirmButton
                onConfirm={x}
                className="text-[13px] py-2 px-4"
                label="Retirer cet exercice ?"
              >
                <span
                  style={{
                    color: '#E5484D',
                  }}
                >
                  Retirer l'exercice
                </span>
              </ConfirmButton>
            </div>
          </div>
        </div>
      );
    }
  }
  let pL =
      Kt === 'coaching'
        ? [
            {
              id: 'athletes',
              label: 'Mes coach\xE9s',
              icon: IconCoaching,
            },
            {
              id: 'mycoach',
              label: 'Mon coach',
              icon: IconProgram,
            },
          ]
        : [
            {
              id: 'workout',
              label: 'S\xE9ance',
              icon: IconWorkout,
            },
            {
              id: 'programs',
              label: 'Programmes',
              icon: IconPlanning,
            },
            ...(h.modules?.dietOn === true || h.dietPlan?.meals?.length
              ? [
                  {
                    id: 'nutrition',
                    label: 'Nutrition',
                    icon: IconFood,
                  },
                ]
              : []),
            ...(G
              ? [
                  {
                    id: 'friends',
                    label: 'Amis',
                    icon: IconFriends,
                  },
                ]
              : []),
            {
              id: 'profile',
              label: 'Profil',
              icon: IconProfile,
            },
            {
              id: 'settings',
              label: 'R\xE9glages',
              icon: IconSettings,
            },
          ],
    Ds = Fn ? gk(Fn) : null;
  return (
    <div
      className="app min-h-screen"
      style={{
        '--bg': xt.bg,
        '--bgT': xt.bgT,
        '--surface': xt.surface,
        '--surface2': xt.surface2,
        '--raise': xt.raise,
        '--text': xt.text,
        '--sub': xt.sub,
        '--faint': xt.faint,
        '--hairline': xt.hairline,
        '--hairline2': xt.hairline2,
        '--overlay': xt.overlay,
        '--cardline': xt.cardline,
        '--plaqueHi': xt.plaqueHi,
        '--shadow': xt.shadow,
        '--shadowLg': xt.shadowLg,
        '--scheme': xt.scheme,
        '--ac': jw,
        '--onac': zw,
        '--hl-b': 'color-mix(in srgb, var(--ac) 14%, transparent)',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');

        .app { background: var(--bg); color: var(--text); font-family: 'Manrope', system-ui, -apple-system, sans-serif; letter-spacing: -0.005em; transition: background .25s ease, color .25s ease; min-height: 100vh; min-height: 100dvh; overscroll-behavior-y: none; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; text-rendering: optimizeLegibility; }
        .app ::selection { background: color-mix(in srgb, var(--ac) 30%, transparent); }
        .app-scroll { padding-top: env(safe-area-inset-top, 0px); min-height: 100dvh; overscroll-behavior-y: contain; scrollbar-width: none; }
        .app-scroll::-webkit-scrollbar { width: 0; height: 0; }
        .safe-top { padding-top: calc(env(safe-area-inset-top, 0px)); }
        .data { font-family: 'Barlow Condensed', 'Arial Narrow', system-ui, sans-serif; font-weight: 600; }
        .lbl { font-size: 10px; letter-spacing: .16em; text-transform: uppercase; color: var(--faint); font-weight: 600; }
        .sub { color: var(--sub); }
        .faint { color: var(--faint); }
        .acc { color: var(--ac); }
        .card { background: var(--surface); border-radius: 15px; border: 1px solid var(--cardline); box-shadow: var(--shadow), inset 0 1px 0 var(--plaqueHi); }
        .lbl { font-weight: 700; }
        /* pastille d'ic\xF4ne : fond teint\xE9 + trait color\xE9 */
        .tile { width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 19px; line-height: 1; }
        .tile svg { width: 17px; height: 17px; }
        .hot { position: relative; }
        .hot::before { content: ""; position: absolute; left: 0; top: 9px; bottom: 9px; width: 2.5px; border-radius: 0 3px 3px 0; background: var(--ac); }
        /* filet vertical signalant une ligne qui demande une action */
        .hotbar { position: relative; }
        .hotbar::before { content: ""; position: absolute; left: 0; top: 9px; bottom: 9px; width: 2.5px; border-radius: 0 3px 3px 0; background: var(--ac); }
        .hl-b { border-bottom: 1px solid var(--hairline); }
        .hl-t { border-top: 1px solid var(--hairline); }
        .blur-head { background: var(--bgT); backdrop-filter: blur(20px) saturate(1.8); -webkit-backdrop-filter: blur(20px) saturate(1.8); }
        .navbar { background: var(--bgT); backdrop-filter: blur(24px) saturate(1.9); -webkit-backdrop-filter: blur(24px) saturate(1.9); border: 1px solid var(--cardline); border-radius: 27px; box-shadow: var(--shadowLg); }
        .nav-ico { width: 46px; height: 28px; border-radius: 999px; display: flex; align-items: center; justify-content: center; transition: background .18s ease; }

        .btn-ac { background: var(--ac); color: var(--onac); border-radius: 999px; font-size: 13px; font-weight: 700; letter-spacing: .01em; box-shadow: 0 8px 20px -8px color-mix(in srgb, var(--ac) 55%, transparent), 0 1px 2px rgba(0,0,0,.1); transition: transform .13s ease, box-shadow .2s ease; }
        .btn-ac:active { transform: scale(.965); }

        .ninput { background: var(--surface2); color: var(--text); border-radius: 10px; text-align: center; font-size: 17px; height: 40px; padding: 0 4px; outline: none; border: 1px solid var(--cardline); box-shadow: inset 0 1px 2px rgba(0,0,0,.22); transition: box-shadow .15s ease, border-color .15s ease; }
        .ninput::placeholder { color: var(--faint); font-weight: 500; }
        .ninput:focus { border-color: var(--ac); box-shadow: 0 0 0 3.5px color-mix(in srgb, var(--ac) 18%, transparent); }

        .tinput { background: var(--surface2); color: var(--text); border-radius: 12px; font-size: 15px; padding: 11px 14px; outline: none; border: 1px solid var(--cardline); box-shadow: inset 0 1px 2px rgba(0,0,0,.22); transition: box-shadow .15s ease, border-color .15s ease; }
        .tinput::placeholder { color: var(--faint); }
        .tinput:focus { border-color: var(--ac); box-shadow: 0 0 0 3.5px color-mix(in srgb, var(--ac) 18%, transparent); }

        .chk { width: 32px; height: 32px; border-radius: 999px; display: flex; align-items: center; justify-content: center; border: 1.5px solid var(--hairline2); color: transparent; transition: all .16s cubic-bezier(.2,.8,.3,1.1); }
        .chk:active { transform: scale(.9); }
        .chk.on { background: var(--ac); border-color: var(--ac); color: var(--onac); box-shadow: 0 3px 12px -3px color-mix(in srgb, var(--ac) 60%, transparent); }

        .pill { background: var(--surface2); color: var(--sub); font-size: 12px; font-weight: 500; padding: 7px 13px; border-radius: 999px; border: 1px solid var(--cardline); transition: background .15s ease, color .15s ease; }

        .seg { display: flex; background: var(--surface2); border-radius: 999px; padding: 3px; gap: 2px; }
        .seg > button { flex: 1; font-size: 12.5px; font-weight: 600; padding: 6px 12px; border-radius: 999px; color: var(--sub); white-space: nowrap; transition: all .18s ease; }
        .seg > button.on { background: var(--raise); color: var(--text); box-shadow: 0 1px 4px rgba(0,0,0,.16), 0 0 0 1px var(--cardline); }
        .seg-opt { font-size: 12.5px; font-weight: 600; padding: 6px 12px; border-radius: 999px; transition: all .18s ease; white-space: nowrap; }

        .tgl { width: 46px; height: 27px; border-radius: 999px; padding: 2px; transition: background .2s ease; flex-shrink: 0; }
        .tgl-dot { display: block; width: 23px; height: 23px; border-radius: 999px; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.28), 0 0 0 .5px rgba(0,0,0,.04); transition: transform .2s cubic-bezier(.2,.8,.3,1.1); }

        .rest-btn { width: 34px; height: 34px; border-radius: 999px; background: var(--surface2); color: var(--sub); display: flex; align-items: center; justify-content: center; flex-shrink: 0; border: 1px solid var(--cardline); }

        .ss-wrap { border-left: 2.5px solid var(--ac); padding-left: 9px; margin-left: 2px; }

        .active-dim { transition: transform .13s ease, opacity .13s ease; }
        .active-dim:active { transform: scale(.977); opacity: .8; }

        input[type=number]::-webkit-outer-spin-button,
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
        input[type=date] { color-scheme: var(--scheme); }

        @keyframes recpulse { 0%,100% { opacity: 1; } 50% { opacity: .25; } }
        .rec-dot { animation: recpulse 1.6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rec-dot { animation: none; } .app, .chk, .tgl, .tgl-dot, .seg-opt, .seg > button, .active-dim, .btn-ac, .nav-ico { transition: none; } .active-dim:active, .btn-ac:active { transform: none; } }
      `}</style>
      <div
        className="max-w-md mx-auto app-scroll"
        style={
          d && (sl || a !== 'workout')
            ? {
                paddingBottom: 56,
              }
            : void 0
        }
      >
        {zzTourView()}
        {a === 'workout' && Qk}
        {a === 'programs' && Pl}
        {a === 'profile' && cL}
        {a === 'friends' && uL}
        {a === 'settings' && fL}
        {a === 'nutrition' &&
          (() => {
            let o = h.dietPlan || {},
              u = o.meals || [],
              c = u.reduce((m, x) => m + (parseFloat(x.kcal) || 0), 0),
              p = o.byCoach && xe ? xe.username : null;
            return (
              <div className="pb-32">
                <ScreenHeader
                  title="Nutrition"
                  sub={p ? `Plan de @${p}` : 'Ton plan alimentaire'}
                  onMenu={G ? () => ka(!0) : null}
                  badge={Se.coaching}
                />
                <div className="px-5">
                  {te && (
                    <>
                      <div className="lbl mb-2">Besoins</div>
                      <div className="card p-4 mb-6 text-center">
                        <div className="text-[10.5px] sub">
                          {te.scenario === 'cut'
                            ? 'S\xE8che'
                            : te.scenario === 'bulk'
                              ? 'Prise de masse'
                              : 'Maintien'}
                          {' · '}
                          {te.diet.l}
                        </div>
                        <div className="data text-[38px] leading-none mt-1">
                          {te.target.toLocaleString(locale())}{' '}
                          <span className="text-[13px] sub font-normal">kcal / j</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 mt-3.5">
                          {[
                            ['#9B8CFF', te.prot, 'Prot\xE9ines'],
                            ['#E0B455', te.carb, 'Glucides'],
                            ['#5FC48E', te.fat, 'Lipides'],
                          ].map(([m, x, w]) => (
                            <div
                              key={w}
                              className="rounded-xl py-2.5"
                              style={{
                                background: 'var(--surface2)',
                                boxShadow: 'inset 0 1px 0 var(--plaqueHi)',
                              }}
                            >
                              <div
                                className="data text-[18px]"
                                style={{
                                  color: m,
                                }}
                              >
                                {x}
                                {' g'}
                              </div>
                              <div className="text-[10px] sub">{w}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                  <div className="flex items-center justify-between mb-2">
                    <span className="lbl">Mes repas</span>
                    {c > 0 && (
                      <span className="text-[11px] sub">
                        <span
                          className="data text-[13px]"
                          style={{
                            color: te && Math.abs(c - te.target) > 150 ? '#E5A23D' : 'var(--text)',
                          }}
                        >
                          {c.toLocaleString(locale())}
                        </span>
                        {te ? ` / ${te.target.toLocaleString(locale())} kcal` : ' kcal'}
                      </span>
                    )}
                  </div>
                  {u.length === 0 ? (
                    <p className="text-[13px] faint py-3">
                      Aucun plan de repas. Ton coach peut t'en préparer un.
                    </p>
                  ) : (
                    <div className="space-y-2.5 mb-6">
                      {(zzAllMeals ? u : u.slice(0, 4)).map((zm, zi) => (
                        <button
                          key={zm.id || zi}
                          onClick={() => zzSetMeal(zm)}
                          className="card p-4 w-full text-left active-dim block"
                        >
                          <div className="flex items-baseline justify-between gap-2 mb-1">
                            <span className="text-[14.5px] font-semibold tracking-tight">
                              {zm.name || `Repas ${zi + 1}`}
                            </span>
                            {zm.kcal ? (
                              <span className="data text-[16px] acc shrink-0">
                                {zm.kcal} <span className="text-[10px] sub font-normal">kcal</span>
                              </span>
                            ) : null}
                          </div>
                          {zm.note ? (
                            <p
                              className="text-[12.5px] sub leading-relaxed"
                              style={{
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                overflowWrap: 'anywhere',
                              }}
                            >
                              {zm.note}
                            </p>
                          ) : (
                            <p className="text-[12px] faint">Aucun détail.</p>
                          )}
                          {zm.note && zm.note.length > 80 ? (
                            <span className="text-[11px] acc font-medium inline-block mt-1.5">
                              Voir le détail
                            </span>
                          ) : null}
                        </button>
                      ))}
                      {u.length > 4 ? (
                        <button
                          onClick={() => zzSetAllMeals((zo) => !zo)}
                          className="w-full text-[12.5px] acc font-medium py-2.5"
                        >
                          {zzAllMeals
                            ? 'R\u00e9duire la liste'
                            : `Voir les ${u.length - 4} autres repas`}
                        </button>
                      ) : null}
                    </div>
                  )}
                  {p && (
                    <p className="text-[10.5px] faint leading-relaxed">
                      Plan préparé par @{p}
                      {o.updatedAt ? ` \xB7 mis \xE0 jour le ${formatDayMonth(o.updatedAt)}` : ''}.
                      Lui seul peut le modifier.
                    </p>
                  )}
                  <button
                    onClick={() => ku(!0)}
                    className="w-full text-[12.5px] acc font-medium py-3 mt-2"
                  >
                    Voir le détail des macros
                  </button>
                </div>
              </div>
            );
          })()}
        {Kt === 'coaching' && (
          <div className="pb-32">
            <ScreenHeader
              onMenu={() => ka(!0)}
              badge={Se.coaching}
              title={a === 'mycoach' ? 'Mon coach' : 'Mes coach\xE9s'}
              sub={
                a === 'mycoach'
                  ? xe
                    ? '@' + xe.username
                    : zn.length
                      ? 'Proposition en attente'
                      : 'Aucun coach'
                  : Je.length
                    ? `${Je.length} athl\xE8te${Je.length > 1 ? 's' : ''} suivi${Je.length > 1 ? 's' : ''}`
                    : "Aucun athl\xE8te pour l'instant"
              }
            />
            <div className="px-5">
              {rt ? (
                <>
                  {Kt !== 'coaching' && (
                    <div className="seg mb-4">
                      <button
                        onClick={() => Hg('athletes')}
                        className={If === 'athletes' ? 'on' : ''}
                      >
                        Mes coachés
                      </button>
                      <button onClick={() => Hg('coach')} className={If === 'coach' ? 'on' : ''}>
                        Mon coach
                      </button>
                    </div>
                  )}
                  {Sf && (
                    <p
                      className="text-[12px] mb-3"
                      style={{
                        color: Sf.ok ? 'var(--ac)' : '#E5484D',
                      }}
                    >
                      {Sf.text}
                    </p>
                  )}
                  {Vk === 'athletes' ? (
                    <>
                      <div className="lbl mb-1.5">Proposer un coaching</div>
                      <div className="flex gap-2 mb-4">
                        <input
                          value={Ug}
                          onChange={(o) => Pw(o.target.value)}
                          onKeyDown={(o) => {
                            o.key === 'Enter' && Dx();
                          }}
                          placeholder="Pseudo de l'athlète"
                          autoCapitalize="none"
                          autoCorrect="off"
                          className="tinput flex-1 min-w-0"
                        />
                        <button
                          onClick={Dx}
                          disabled={Nf}
                          className="btn-ac px-4 disabled:opacity-50"
                        >
                          Chercher
                        </button>
                      </div>
                      {$g.length > 0 && (
                        <div className="card mb-4">
                          {$g.map((o) => (
                            <div key={o.id} className="flex items-center gap-3 px-4 py-3 hl-b">
                              <Avatar src={o.avatar} name={o.username} size={34} />
                              <span className="text-[14px] flex-1 truncate">@{o.username}</span>
                              {o.known ? (
                                <span className="text-[11px] faint shrink-0">Déjà lié</span>
                              ) : (
                                <button
                                  onClick={() => zk(o.id)}
                                  disabled={Nf}
                                  className="btn-ac px-3 py-1.5 text-[12.5px] shrink-0 disabled:opacity-50"
                                >
                                  Proposer
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                      {Cf.length > 0 && (
                        <>
                          <div className="lbl mb-1.5">En attente de réponse</div>
                          <div className="card mb-4">
                            {Cf.map((o) => (
                              <div
                                key={o.linkId}
                                className="flex items-center gap-3 px-4 py-3 hl-b"
                              >
                                <Avatar src={o.avatar} name={o.username} size={34} />
                                <span className="text-[14px] flex-1 truncate">@{o.username}</span>
                                <button
                                  onClick={() => Gu(o.linkId)}
                                  className="text-[12px] shrink-0"
                                  style={{
                                    color: '#E5484D',
                                  }}
                                >
                                  Annuler
                                </button>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                      <div className="lbl mb-1.5">Mes coachés</div>
                      {Je.length === 0 ? (
                        <p className="text-[13px] faint py-3">
                          Aucun athlète pour l'instant. Cherche un pseudo ci-dessus pour proposer un
                          coaching.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {Je.map((o) => {
                            let u = o.manages || {},
                              c = [u.reviews && 'bilans', u.body && 'suivi', u.rpe && 'RPE'].filter(
                                Boolean,
                              );
                            return (
                              <button
                                key={o.linkId}
                                onClick={() => Pk(o)}
                                className="card w-full flex items-center gap-3 p-3.5 text-left active-dim"
                              >
                                <Avatar src={o.avatar} name={o.username} size={44} />
                                <div className="min-w-0 flex-1">
                                  <div className="text-[15px] font-semibold truncate">
                                    @{o.username}
                                  </div>
                                  <div className="text-[11px] sub mt-0.5 truncate">
                                    {(ss[o.id] || 0) > 0
                                      ? `${ss[o.id]} message${ss[o.id] > 1 ? 's' : ''} non lu${ss[o.id] > 1 ? 's' : ''}`
                                      : c.length
                                        ? `Tu g\xE8res : ${c.join(' \xB7 ')}`
                                        : 'Suivi seul \u2014 tu ne g\xE8res aucun r\xE9glage'}
                                  </div>
                                </div>
                                {(ss[o.id] || 0) > 0 && (
                                  <span
                                    className="min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                                    style={{
                                      background: 'var(--ac)',
                                      color: 'var(--onac)',
                                    }}
                                  >
                                    {ss[o.id]}
                                  </span>
                                )}
                                <ChevronRightIcon size={16} className="faint shrink-0" />
                              </button>
                            );
                          })}
                        </div>
                      )}
                      <p className="text-[10.5px] faint mt-3 leading-relaxed">
                        Touche un coaché pour voir son suivi complet.
                      </p>
                    </>
                  ) : (
                    <>
                      {zn.length > 0 && (
                        <>
                          <div className="lbl mb-1.5">
                            Proposition{zn.length > 1 ? 's' : ''}
                            {' reçue'}
                            {zn.length > 1 ? 's' : ''}
                          </div>
                          <div className="card mb-4">
                            {zn.map((o) => (
                              <div
                                key={o.linkId}
                                className="flex items-center gap-3 px-4 py-3 hl-b"
                              >
                                <Avatar src={o.avatar} name={o.username} size={34} />
                                <div className="min-w-0 flex-1">
                                  <div className="text-[14px] truncate">@{o.username}</div>
                                  <div className="text-[10.5px] faint">veut devenir ton coach</div>
                                </div>
                                <button
                                  onClick={() => bl(o)}
                                  className="btn-ac px-3 py-1.5 text-[12.5px] shrink-0"
                                >
                                  Voir
                                </button>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                      <div className="lbl mb-1.5">Mon coach</div>
                      {xe ? (
                        <div className="card p-4">
                          <div className="flex items-center gap-3">
                            <Avatar src={xe.avatar} name={xe.username} size={44} />
                            <div className="min-w-0 flex-1">
                              <div className="text-[15px] font-semibold truncate">
                                @{xe.username}
                              </div>
                              <div className="text-[11px] sub">
                                {reviewCadenceLabel(xe.cadence)}
                              </div>
                            </div>
                          </div>
                          <div
                            className="rounded-xl p-3 mt-3"
                            style={{
                              background: 'var(--surface2)',
                            }}
                          >
                            <div className="text-[11.5px] font-semibold mb-1">
                              Ce que ton coach peut voir
                            </div>
                            <div className="text-[11px] sub leading-relaxed">
                              Tes séances détaillées et leurs notes · ton suivi de poids · tes
                              mensurations et photos · ta nutrition · ton assiduité et tes bilans.
                            </div>
                          </div>
                          {Object.keys(os).filter((o) => os[o]).length > 0 && (
                            <div
                              className="rounded-xl p-3 mt-2"
                              style={{
                                background: 'var(--hl-b)',
                              }}
                            >
                              <div className="text-[11.5px] font-semibold mb-1 acc">
                                Ce qu'il gère pour toi
                              </div>
                              <div
                                className="text-[11px] leading-relaxed acc"
                                style={{
                                  opacity: 0.85,
                                }}
                              >
                                {[
                                  os.reviews && 'tes bilans',
                                  os.body && 'ton suivi du corps',
                                  os.rpe && "l'affichage du RPE",
                                  os.kcal && 'ton suivi des calories',
                                ]
                                  .filter(Boolean)
                                  .join(' \xB7 ')}
                                {' — verrouillé dans tes Réglages tant que le coaching dure.'}
                              </div>
                            </div>
                          )}
                          <ConfirmButton
                            onConfirm={() => Gu(xe.linkId)}
                            className="w-full mt-3 py-2.5 rounded-xl text-[13px] font-medium"
                            label="Mettre fin au coaching ?"
                            style={{
                              background: 'var(--surface2)',
                            }}
                          >
                            <span
                              style={{
                                color: '#E5484D',
                              }}
                            >
                              Mettre fin au coaching
                            </span>
                          </ConfirmButton>
                        </div>
                      ) : (
                        <p className="text-[13px] faint py-3">
                          Tu n'as pas de coach. Quand quelqu'un te proposera un coaching, la demande
                          apparaîtra ici.
                        </p>
                      )}
                      {xe &&
                        (() => {
                          let o = xe.cadence || 'week',
                            u = !!j.find((m) => m.weekStart === startOfWeek(Date.now())),
                            c = !!y.find((m) => m.monthStart === startOfMonth(Date.now())),
                            p = [];
                          return (
                            o !== 'month' && !u && p.push('hebdo'),
                            o !== 'week' && !c && p.push('mensuel'),
                            (
                              <div className="mt-4">
                                <div className="lbl mb-2">Bilans à rendre</div>
                                <button
                                  onClick={() => {
                                    (He('reviews'),
                                      W(
                                        p.includes('mensuel') && !p.includes('hebdo')
                                          ? 'month'
                                          : 'week',
                                      ));
                                  }}
                                  className="card w-full flex items-center gap-3 p-3.5 text-left active-dim"
                                >
                                  <PencilIcon
                                    size={17}
                                    className="shrink-0"
                                    style={{
                                      color: p.length ? 'var(--ac)' : 'var(--faint)',
                                    }}
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="text-[13.5px] font-semibold">
                                      {p.length === 0
                                        ? 'Tout est \xE0 jour'
                                        : `Bilan ${p.join(' et ')} \xE0 r\xE9diger`}
                                    </div>
                                    <div className="text-[11px] sub mt-0.5">
                                      {reviewCadenceLabel(xe.cadence)}
                                    </div>
                                  </div>
                                  <ChevronRightIcon size={15} className="faint shrink-0" />
                                </button>
                              </div>
                            )
                          );
                        })()}
                      {xe && (
                        <div className="mt-4">
                          <div className="lbl mb-2">Messages</div>
                          <button
                            onClick={() => {
                              (zzSetChat({
                                coach: xe.id,
                                athlete: G.id,
                                name: xe.username,
                                avatar: xe.avatar,
                              }),
                                Hu(xe.id, G.id),
                                Ll(0));
                            }}
                            className="card w-full flex items-center gap-3 p-3.5 text-left active-dim"
                          >
                            <Avatar src={xe.avatar} name={xe.username} size={42} />
                            <div className="min-w-0 flex-1">
                              <div className="text-[14.5px] font-semibold tracking-tight truncate">
                                @{xe.username}
                              </div>
                              <div className="text-[11.5px] sub truncate">
                                {Ew > 0
                                  ? `${Ew} message${Ew > 1 ? 's' : ''} non lu${Ew > 1 ? 's' : ''}`
                                  : 'Ouvrir la conversation'}
                              </div>
                            </div>
                            {Ew > 0 ? (
                              <span
                                className="text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                                style={{
                                  background: 'var(--ac)',
                                  color: 'var(--onac)',
                                }}
                              >
                                {Ew}
                              </span>
                            ) : (
                              <span className="faint text-[18px] shrink-0">›</span>
                            )}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </>
              ) : (
                <p className="text-[13px] sub py-4">
                  Crée d'abord ton profil (pseudo) depuis l'onglet Amis pour utiliser le coaching.
                </p>
              )}
            </div>
            {zzToast && (
              <button
                onClick={() => {
                  let zq = zzToast.act;
                  (zzSetToast(null), zq && zq());
                }}
                className="fixed left-1/2 z-[90] w-[92%] max-w-md flex items-center gap-3 px-4 py-3 rounded-2xl text-left"
                style={{
                  top: 'calc(env(safe-area-inset-top, 0px) + 10px)',
                  transform: 'translateX(-50%)',
                  background: 'var(--raise)',
                  border: '1px solid var(--hairline)',
                  boxShadow: '0 12px 34px rgba(0,0,0,.45)',
                }}
              >
                <span
                  className="shrink-0 rounded-full"
                  style={{
                    width: 8,
                    height: 8,
                    background: 'var(--ac)',
                  }}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold tracking-tight truncate">
                    {zzToast.name}
                  </div>
                  <div className="text-[11.5px] sub truncate">{zzToast.text}</div>
                </div>
                {zzToast.act ? (
                  <span className="acc text-[11.5px] font-medium shrink-0">Ouvrir</span>
                ) : null}
              </button>
            )}
            {zzChat && (
              <div
                className="fixed inset-0 z-[70] flex flex-col"
                style={{
                  background: 'var(--bg)',
                }}
              >
                <div
                  className="flex items-center gap-3 px-4 shrink-0"
                  style={{
                    paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
                    paddingBottom: 12,
                    borderBottom: '1px solid var(--hairline)',
                  }}
                >
                  <button
                    onClick={() => {
                      (zzSetChat(null), Lk());
                    }}
                    className="acc shrink-0"
                    aria-label="Retour"
                  >
                    <span className="text-[20px] leading-none">‹</span>
                  </button>
                  <Avatar src={zzChat.avatar} name={zzChat.name} size={36} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[14.5px] font-semibold tracking-tight truncate">
                      @{zzChat.name}
                    </div>
                    <div className="text-[11px] sub">
                      {zzUp ? 'Envoi de la photo\u2026' : 'Conversation'}
                    </div>
                  </div>
                </div>
                <div
                  ref={zzScroll}
                  onScroll={(zo) => {
                    let zt = zo.currentTarget;
                    zzStick.current = zt.scrollHeight - zt.scrollTop - zt.clientHeight < 90;
                    zt.scrollTop < 70 &&
                      zzMore &&
                      !zzOlder &&
                      ((zzPrevH.current = zt.scrollHeight), zzOld(zzChat.coach, zzChat.athlete));
                  }}
                  className="flex-1 overflow-y-auto px-4 py-2"
                  style={{
                    overscrollBehavior: 'contain',
                    WebkitOverflowScrolling: 'touch',
                  }}
                >
                  <div className="max-w-md mx-auto w-full">
                    {zzOlder ? (
                      <p className="text-[11px] faint text-center py-3">Chargement…</p>
                    ) : null}
                    {!zzMore && Bu.length > 0 ? (
                      <p className="text-[10px] faint text-center py-3">Début de la conversation</p>
                    ) : null}
                    {Bu.length === 0 ? (
                      <p className="text-[13px] faint text-center py-10">
                        Aucun message pour l'instant.
                      </p>
                    ) : (
                      Bu.map((zo, zi) => {
                        let zu = zo.sender === G?.id,
                          zp = zi > 0 ? Bu[zi - 1] : null,
                          zd =
                            !zp ||
                            new Date(zp.created_at).toDateString() !==
                              new Date(zo.created_at).toDateString();
                        return (
                          <div key={zo.id}>
                            {zd ? (
                              <div className="text-[10px] faint text-center py-2.5">
                                {dayLabel(zo.created_at)}
                              </div>
                            ) : null}
                            <div className={`flex mb-1.5 ${zu ? 'justify-end' : 'justify-start'}`}>
                              <div
                                className="rounded-2xl px-3 py-2"
                                style={{
                                  maxWidth: 'min(78%, 30rem)',
                                  minWidth: 0,
                                  overflowWrap: 'anywhere',
                                  wordBreak: 'break-word',
                                  background: zu ? 'var(--ac)' : 'var(--surface2)',
                                  color: zu ? 'var(--onac)' : 'var(--text)',
                                }}
                              >
                                {zo.image_url ? (
                                  <img
                                    src={zo.image_url}
                                    alt=""
                                    loading="lazy"
                                    onClick={() => zzSetLb(zo.image_url)}
                                    className="rounded-xl mb-1 block"
                                    style={{
                                      maxWidth: '100%',
                                      maxHeight: '48vh',
                                      cursor: 'pointer',
                                    }}
                                  />
                                ) : null}
                                {zo.text ? (
                                  <div className="text-[13.5px] whitespace-pre-wrap leading-relaxed">
                                    {zo.text}
                                  </div>
                                ) : null}
                                <div
                                  className="text-[9.5px] mt-0.5 text-right"
                                  style={{
                                    opacity: 0.65,
                                  }}
                                >
                                  {formatTime(zo.created_at)}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
                <div
                  className="shrink-0"
                  style={{
                    borderTop: '1px solid var(--hairline)',
                    paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 10px)',
                    paddingTop: 10,
                  }}
                >
                  <div className="max-w-md mx-auto w-full flex items-end gap-2 px-3">
                    <label
                      className="shrink-0 rounded-xl flex items-center justify-center"
                      style={{
                        width: 38,
                        height: 38,
                        background: 'var(--surface2)',
                        color: 'var(--sub)',
                        cursor: 'pointer',
                        opacity: zzUp ? 0.4 : 1,
                      }}
                    >
                      <PlusIcon size={17} />
                      <input
                        type="file"
                        accept="image/*"
                        disabled={zzUp}
                        style={{
                          display: 'none',
                        }}
                        onChange={(zo) => {
                          let zt = zo.target.files && zo.target.files[0];
                          ((zo.target.value = ''), zt && zzPhoto(zzChat.coach, zzChat.athlete, zt));
                        }}
                      />
                    </label>
                    <textarea
                      value={kl}
                      rows={1}
                      placeholder="Message…"
                      className="tinput flex-1 min-w-0 resize-none"
                      style={{
                        maxHeight: 120,
                        overflowY: 'auto',
                      }}
                      onChange={(zo) => {
                        (Ef(zo.target.value),
                          (zo.target.style.height = 'auto'),
                          (zo.target.style.height = Math.min(zo.target.scrollHeight, 120) + 'px'));
                      }}
                    />
                    <button
                      onClick={() => {
                        ((zzStick.current = !0), wx(zzChat.coach, zzChat.athlete));
                      }}
                      disabled={Vg || !kl.trim()}
                      className="btn-ac shrink-0 disabled:opacity-40 rounded-xl"
                      style={{
                        width: 38,
                        height: 38,
                        padding: 0,
                      }}
                    >
                      ↑
                    </button>
                  </div>
                </div>
              </div>
            )}
            {zzMeal && (
              <div
                onClick={() => zzSetMeal(null)}
                className="fixed inset-0 z-[72] flex items-end"
                style={{
                  background: 'rgba(0,0,0,.5)',
                }}
              >
                <div
                  onClick={(zo) => zo.stopPropagation()}
                  className="w-full max-w-md mx-auto px-5 pt-5"
                  style={{
                    background: 'var(--surface)',
                    borderTopLeftRadius: 24,
                    borderTopRightRadius: 24,
                    maxHeight: '82vh',
                    overflowY: 'auto',
                    paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)',
                  }}
                >
                  <div className="flex items-baseline justify-between gap-3 mb-3">
                    <span className="text-[17px] font-semibold tracking-tight">
                      {zzMeal.name || 'Repas'}
                    </span>
                    {zzMeal.kcal ? (
                      <span className="data text-[19px] acc shrink-0">
                        {zzMeal.kcal} <span className="text-[10px] sub font-normal">kcal</span>
                      </span>
                    ) : null}
                  </div>
                  <p
                    className="text-[13.5px] sub whitespace-pre-wrap leading-relaxed"
                    style={{
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {zzMeal.note || 'Aucun d\u00e9tail pour ce repas.'}
                  </p>
                  <button onClick={() => zzSetMeal(null)} className="btn-ac w-full py-3.5 mt-5">
                    Fermer
                  </button>
                </div>
              </div>
            )}
            {zzLb && (
              <div
                onClick={() => zzSetLb(null)}
                className="fixed inset-0 z-[80] flex items-center justify-center p-4"
                style={{
                  background: 'rgba(0,0,0,.93)',
                }}
              >
                <img
                  src={zzLb}
                  alt=""
                  style={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    borderRadius: 12,
                  }}
                />
              </div>
            )}
            {Le && (
              <div
                className="fixed inset-0 z-[58] flex flex-col"
                style={{
                  background: 'var(--bg)',
                }}
              >
                <div className="flex-1 overflow-y-auto app-scroll px-5 pb-10 max-w-md mx-auto w-full safe-top">
                  <div
                    className="sticky top-0 z-20 pt-4 pb-2"
                    style={{
                      background: 'color-mix(in srgb, var(--bg) 88%, transparent)',
                    }}
                  >
                    <button
                      onClick={() => {
                        (Pr(null), Tr(null));
                      }}
                      className="flex items-center gap-1 text-[13px] sub"
                    >
                      <ChevronLeftIcon size={15} />
                      {' Coaching'}
                    </button>
                  </div>
                  <div className="flex items-center gap-3 mt-2 mb-4">
                    <Avatar src={Le.avatar} name={Le.username} size={52} />
                    <div className="min-w-0">
                      <div className="text-[20px] font-bold tracking-tight truncate">
                        @{Le.username}
                      </div>
                      <div className="text-[11px] sub">
                        {reviewCadenceLabel(Le.cadence)}
                        {Kg ? ` \xB7 maj ${formatDayMonth(new Date(Kg).getTime())}` : ''}
                      </div>
                    </div>
                  </div>
                  {Dw ? (
                    <p className="text-[13px] sub py-6 text-center">Chargement du suivi…</p>
                  ) : We ? (
                    (() => {
                      let o = We.unit || 'kg',
                        u = Date.now(),
                        c = {
                          '1m': 30,
                          '3m': 90,
                          '6m': 182,
                        },
                        p = (v) => (Mf === 'all' ? !0 : u - v <= c[Mf] * 864e5),
                        m = (We.workouts || [])
                          .filter((v) => p(v.date))
                          .sort((v, k) => k.date - v.date),
                        x = (We.body || []).filter((v) => p(v.date)),
                        w = x
                          .filter((v) => v.weight != null)
                          .map((v) => ({
                            date: v.date,
                            weight: v.weight,
                          }))
                          .sort((v, k) => v.date - k.date),
                        N = We.adherence?.goal || {
                          type: 'none',
                        },
                        _ = N.type === 'count' ? N.target : null;
                      return (
                        <>
                          <div className="grid grid-cols-3 gap-1.5 mb-3">
                            {[
                              ['workouts', 'S\xE9ances'],
                              ['body', 'Corps'],
                              ['adherence', 'Assiduit\xE9'],
                              ['reviews', 'Bilans'],
                              ['progs', 'Progr.'],
                              ['msg', 'Messages'],
                              ['diet', 'Di\xE8te'],
                              ['settings', 'R\xE9glages'],
                            ].map(([v, k]) => (
                              <button
                                key={v}
                                onClick={() => {
                                  (Rf(v),
                                    v === 'msg' &&
                                      (Hu(G.id, Le.id),
                                      ju((P) => ({
                                        ...P,
                                        [Le.id]: 0,
                                      }))));
                                }}
                                className="relative py-2 rounded-xl text-[12px] font-medium"
                                style={
                                  La === v
                                    ? {
                                        background: 'var(--ac)',
                                        color: 'var(--onac)',
                                      }
                                    : {
                                        background: 'var(--surface2)',
                                        color: 'var(--sub)',
                                      }
                                }
                              >
                                {k}
                                {v === 'msg' && (ss[Le.id] || 0) > 0 && (
                                  <span
                                    className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-1 rounded-full flex items-center justify-center text-[9px] font-bold"
                                    style={{
                                      background: 'var(--ac)',
                                      color: 'var(--onac)',
                                    }}
                                  >
                                    {ss[Le.id]}
                                  </span>
                                )}
                              </button>
                            ))}
                          </div>
                          {!(We.workouts || []).length && !(We.body || []).length && (
                            <p className="text-[11.5px] faint mb-3 leading-relaxed">
                              Il n'a encore rien publié. Tu peux déjà régler son suivi, lui envoyer
                              un programme, un plan alimentaire ou un message.
                            </p>
                          )}
                          {(La === 'workouts' || La === 'body') && (
                            <div className="flex gap-1.5 mb-3 flex-wrap">
                              {[
                                ['all', 'Tout'],
                                ['1m', '1 mois'],
                                ['3m', '3 mois'],
                                ['6m', '6 mois'],
                              ].map(([v, k]) => (
                                <button
                                  key={v}
                                  onClick={() => Jg(v)}
                                  className="px-3 py-1 rounded-full text-[12px]"
                                  style={
                                    Mf === v
                                      ? {
                                          background: 'var(--hl-b)',
                                          color: 'var(--ac)',
                                        }
                                      : {
                                          border: '0.5px solid var(--hairline)',
                                          color: 'var(--sub)',
                                        }
                                  }
                                >
                                  {k}
                                </button>
                              ))}
                            </div>
                          )}
                          {La === 'workouts' &&
                            (m.length === 0 ? (
                              <p className="text-[13px] faint py-4">
                                Aucune séance sur cette période.
                              </p>
                            ) : (
                              <div className="space-y-2">
                                {m.map((v) => {
                                  let k = Fw === v.id;
                                  return (
                                    <div key={v.id} className="card overflow-hidden">
                                      <button
                                        onClick={() => Qg(k ? null : v.id)}
                                        className="w-full p-3.5 text-left"
                                      >
                                        <div className="flex items-baseline justify-between gap-2">
                                          <span className="text-[14.5px] font-semibold tracking-tight truncate">
                                            {v.name || 'S\xE9ance'}
                                          </span>
                                          <span className="text-[11px] faint shrink-0">
                                            {formatDayMonth(v.date)}
                                          </span>
                                        </div>
                                        <div className="text-[11px] sub mt-0.5">
                                          {v.exercises?.length || 0}
                                          {' exo'}
                                          {(v.exercises?.length || 0) > 1 ? 's' : ''}
                                          {v.duration
                                            ? ` \xB7 ${Math.round(v.duration / 6e4)} min`
                                            : ''}
                                          {v.program ? ` \xB7 ${v.program}` : ''}
                                          <ChevronRightIcon
                                            size={12}
                                            className="inline ml-1"
                                            style={{
                                              transform: k ? 'rotate(90deg)' : 'none',
                                              transition: 'transform .15s',
                                            }}
                                          />
                                        </div>
                                      </button>
                                      {k && (
                                        <div className="px-3.5 pb-3.5 -mt-1">
                                          {v.review && (
                                            <p className="text-[12px] sub italic mb-2 whitespace-pre-wrap">
                                              {'« '}
                                              {v.review}
                                              {' »'}
                                            </p>
                                          )}
                                          <div className="space-y-2.5">
                                            {(v.exercises || []).map((P, A) => (
                                              <div key={A}>
                                                <div className="text-[13px] font-medium mb-0.5">
                                                  {equipDisplay(P)
                                                    ? P.name + ' \xB7 ' + equipDisplay(P)
                                                    : P.name}
                                                </div>
                                                <div className="space-y-0.5">
                                                  {(P.sets || []).map((R, q) => (
                                                    <div
                                                      key={q}
                                                      className="flex items-baseline gap-2 text-[12px]"
                                                    >
                                                      <span className="faint w-4">{q + 1}</span>
                                                      <span className="data">
                                                        {R.durSec != null
                                                          ? formatMinSec(R.durSec)
                                                          : R.min != null || R.sec != null
                                                            ? `${R.min || 0}:${String(R.sec || 0).padStart(2, '0')}${R.speed ? ` \xB7 ${R.speed}km/h` : ''}`
                                                            : `${R.weight ?? '\u2013'} ${o} \xD7 ${R.reps ?? '\u2013'}`}
                                                      </span>
                                                      {R.rpe != null && R.rpe !== '' && (
                                                        <span className="text-[10px] faint">
                                                          {'RPE '}
                                                          {R.rpe}
                                                        </span>
                                                      )}
                                                    </div>
                                                  ))}
                                                </div>
                                                {P.sessionNote && (
                                                  <div
                                                    className="text-[10.5px] mt-0.5 italic"
                                                    style={{
                                                      color: '#E5A23D',
                                                    }}
                                                  >
                                                    {P.sessionNote}
                                                  </div>
                                                )}
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            ))}
                          {La === 'body' &&
                            (() => {
                              let v = We.modules || {},
                                k = v.bodyTracking !== !1,
                                P = v.bodyMode || 'day';
                              return (
                                <>
                                  {x.length === 0 ? (
                                    <p className="text-[13px] faint py-4">
                                      Aucun relevé sur cette période.
                                    </p>
                                  ) : (
                                    <>
                                      {w.length > 1 && (
                                        <div className="card p-4 mb-2.5">
                                          <div className="flex items-baseline justify-between mb-1">
                                            <span className="lbl">Poids</span>
                                            <span className="data text-[22px]">
                                              {w[w.length - 1].weight}{' '}
                                              <span className="text-[12px] sub">{o}</span>
                                            </span>
                                          </div>
                                          <Sparkline
                                            values={w.map((A) => parseFloat(A.weight) || 0)}
                                          />
                                        </div>
                                      )}
                                      <div className="space-y-2">
                                        {x.map((A) => (
                                          <div key={A.id} className="card p-3.5">
                                            <div className="flex items-baseline justify-between">
                                              <span className="text-[13px] font-semibold">
                                                {A.weighins
                                                  ? capitalize(weekLabel(startOfWeek(A.date)))
                                                  : formatLongDate(A.date)}
                                              </span>
                                              {A.weight != null && (
                                                <span className="data text-[18px]">
                                                  {A.weight}{' '}
                                                  <span className="text-[11px] sub">{o}</span>
                                                </span>
                                              )}
                                            </div>
                                            {A.vals && Object.keys(A.vals).length > 0 && (
                                              <div className="text-[11.5px] sub mt-1.5">
                                                {BODY_MEASURES.filter((R) => A.vals[R.id] != null)
                                                  .map((R) => `${R.l} ${A.vals[R.id]}`)
                                                  .join(' \xB7 ')}
                                              </div>
                                            )}
                                            {A.nutrition && Object.keys(A.nutrition).length > 0 && (
                                              <div className="flex flex-wrap gap-1.5 mt-2">
                                                {A.nutrition.kcal != null && (
                                                  <span
                                                    className="px-2 py-0.5 rounded-full text-[11px]"
                                                    style={{
                                                      background: 'var(--hl-b)',
                                                      color: 'var(--ac)',
                                                    }}
                                                  >
                                                    {A.nutrition.kcal}
                                                    {' kcal'}
                                                  </span>
                                                )}
                                                {A.nutrition.prot != null && (
                                                  <span
                                                    className="px-2 py-0.5 rounded-full text-[11px] sub"
                                                    style={{
                                                      border: '0.5px solid var(--hairline)',
                                                    }}
                                                  >
                                                    {'P '}
                                                    {A.nutrition.prot}
                                                    {' g'}
                                                  </span>
                                                )}
                                                {A.nutrition.carb != null && (
                                                  <span
                                                    className="px-2 py-0.5 rounded-full text-[11px] sub"
                                                    style={{
                                                      border: '0.5px solid var(--hairline)',
                                                    }}
                                                  >
                                                    {'G '}
                                                    {A.nutrition.carb}
                                                    {' g'}
                                                  </span>
                                                )}
                                                {A.nutrition.fat != null && (
                                                  <span
                                                    className="px-2 py-0.5 rounded-full text-[11px] sub"
                                                    style={{
                                                      border: '0.5px solid var(--hairline)',
                                                    }}
                                                  >
                                                    {'L '}
                                                    {A.nutrition.fat}
                                                    {' g'}
                                                  </span>
                                                )}
                                              </div>
                                            )}
                                            {A.note && (
                                              <div className="text-[11.5px] sub italic mt-1.5">
                                                {'« '}
                                                {A.note}
                                                {' »'}
                                              </div>
                                            )}
                                            {(A.photoKeys || []).some((R) => We.photos?.[R]) && (
                                              <div
                                                className="flex gap-1.5 mt-2 overflow-x-auto"
                                                style={{
                                                  scrollbarWidth: 'none',
                                                }}
                                              >
                                                {(A.photoKeys || [])
                                                  .filter((R) => We.photos?.[R])
                                                  .map((R) => (
                                                    <img
                                                      key={R}
                                                      src={We.photos[R]}
                                                      alt=""
                                                      className="w-20 h-24 rounded-lg object-cover shrink-0"
                                                    />
                                                  ))}
                                              </div>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    </>
                                  )}
                                </>
                              );
                            })()}
                          {La === 'adherence' && (
                            <div className="card p-4">
                              <div className="lbl mb-1">Objectif</div>
                              <div className="text-[13px] mb-3">
                                {N.type === 'count'
                                  ? `${N.target} s\xE9ance${N.target > 1 ? 's' : ''} par semaine`
                                  : N.type === 'program'
                                    ? 'Terminer son programme chaque semaine'
                                    : 'Aucun objectif d\xE9fini'}
                              </div>
                              <div className="lbl mb-2">12 dernières semaines</div>
                              <div className="space-y-1.5">
                                {(We.adherence?.weeks || []).map((v, k) => {
                                  let P = _ ? v.done >= _ : v.done > 0,
                                    A = _
                                      ? Math.min(100, (v.done / _) * 100)
                                      : v.done > 0
                                        ? 100
                                        : 0;
                                  return (
                                    <div key={k} className="flex items-center gap-2.5">
                                      <span className="text-[10.5px] faint w-[92px] shrink-0">
                                        {weekLabel(v.weekStart).replace('Semaine du ', '')}
                                      </span>
                                      <div
                                        className="flex-1 h-2 rounded-full overflow-hidden"
                                        style={{
                                          background: 'var(--surface2)',
                                        }}
                                      >
                                        <div
                                          className="h-full rounded-full"
                                          style={{
                                            width: `${A}%`,
                                            background: P ? 'var(--ac)' : '#E5A23D',
                                          }}
                                        />
                                      </div>
                                      <span
                                        className="text-[11px] data w-8 text-right shrink-0"
                                        style={{
                                          color: P ? 'var(--ac)' : 'var(--sub)',
                                        }}
                                      >
                                        {v.done}
                                        {_ ? `/${_}` : ''}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                          {La === 'diet' && zzCoachKcal(We)}
                          {La === 'diet' &&
                            (() => {
                              let v = !!(Je.find((H) => H.id === Le.id) || Le).manages?.diet,
                                k = Rw || {
                                  tdee: {
                                    ...(We.tdee || {
                                      gender: 'm',
                                      activity: 1,
                                      scenario: 'maintain',
                                      diet: 'moderate',
                                    }),
                                  },
                                  meals: (We.dietPlan?.meals || []).map((H) => ({
                                    ...H,
                                  })),
                                },
                                P = (H) =>
                                  Gg({
                                    ...k,
                                    ...H,
                                  }),
                                A = (H, se) =>
                                  P({
                                    tdee: {
                                      ...k.tdee,
                                      [H]: se,
                                    },
                                  }),
                                R = (H, se) =>
                                  P({
                                    meals: k.meals.map((Ce, Ne) =>
                                      Ne === H
                                        ? {
                                            ...Ce,
                                            ...se,
                                          }
                                        : Ce,
                                    ),
                                  }),
                                q = parseFloat(String(k.tdee.weight ?? '').replace(',', '.')),
                                F = parseFloat(k.tdee.age),
                                re = parseFloat(k.tdee.height),
                                we = parseFloat(String(k.tdee.bf ?? '').replace(',', '.')),
                                fe = 0,
                                Z = 0,
                                $ = null;
                              if (q > 0 && F > 0 && re > 0) {
                                Z =
                                  we > 0 && we < 70
                                    ? 370 + 21.6 * q * (1 - we / 100)
                                    : k.tdee.gender === 'f'
                                      ? 10 * q + 6.25 * re - 5 * F - 161
                                      : 10 * q + 6.25 * re - 5 * F + 5;
                                let H = Math.round(
                                    Z *
                                      (ACTIVITY_LEVELS[k.tdee.activity ?? 1] || ACTIVITY_LEVELS[1])
                                        .m,
                                  ),
                                  se = k.tdee.scenario || 'maintain';
                                fe = H + gapOf(k.tdee, H);
                                let Ce =
                                  MACRO_SPLITS.find(
                                    (Ne) => Ne.id === (k.tdee.diet || 'moderate'),
                                  ) || MACRO_SPLITS[0];
                                $ = {
                                  prot: Math.round((fe * Ce.p) / 100 / 4),
                                  carb: Math.round((fe * Ce.c) / 100 / 4),
                                  fat: Math.round((fe * Ce.f) / 100 / 9),
                                  l: Ce.l,
                                };
                              }
                              let ee = k.meals.reduce((H, se) => H + (parseFloat(se.kcal) || 0), 0);
                              return v ? (
                                <>
                                  <div className="card p-4 mb-3">
                                    <div className="lbl mb-2">Ses données</div>
                                    <div className="grid grid-cols-2 gap-2 mb-3">
                                      <div>
                                        <div className="text-[10px] sub mb-1">Âge</div>
                                        <NumberInput
                                          value={k.tdee.age ?? ''}
                                          onChange={(H) => A('age', H)}
                                          placeholder="ans"
                                          className="w-full"
                                        />
                                      </div>
                                      <div>
                                        <div className="text-[10px] sub mb-1">Taille (cm)</div>
                                        <NumberInput
                                          value={k.tdee.height ?? ''}
                                          onChange={(H) => A('height', H)}
                                          placeholder="cm"
                                          className="w-full"
                                        />
                                      </div>
                                      <div>
                                        <div className="text-[10px] sub mb-1">Poids ({o})</div>
                                        <NumberInput
                                          value={k.tdee.weight ?? ''}
                                          onChange={(H) => A('weight', H)}
                                          placeholder={o}
                                          className="w-full"
                                        />
                                      </div>
                                      <div>
                                        <div className="text-[10px] sub mb-1">Masse grasse %</div>
                                        <NumberInput
                                          value={k.tdee.bf ?? ''}
                                          onChange={(H) => A('bf', H)}
                                          placeholder="—"
                                          className="w-full"
                                        />
                                      </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 mb-3">
                                      {[
                                        ['m', 'Homme'],
                                        ['f', 'Femme'],
                                      ].map(([H, se]) => (
                                        <button
                                          key={H}
                                          onClick={() => A('gender', H)}
                                          className="rounded-xl py-2.5 text-center text-[13px] font-semibold"
                                          style={
                                            (k.tdee.gender || 'm') === H
                                              ? {
                                                  background: 'var(--hl-b)',
                                                  border: '1.5px solid var(--ac)',
                                                  color: 'var(--ac)',
                                                }
                                              : {
                                                  background: 'var(--surface2)',
                                                  border: '1.5px solid transparent',
                                                }
                                          }
                                        >
                                          {se}
                                        </button>
                                      ))}
                                    </div>
                                    <div className="lbl mb-1.5">Activité</div>
                                    <div className="space-y-1.5">
                                      {ACTIVITY_LEVELS.map((H, se) => (
                                        <button
                                          key={se}
                                          onClick={() => A('activity', se)}
                                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left"
                                          style={
                                            (k.tdee.activity ?? 1) === se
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
                                            className="text-[13px] font-medium"
                                            style={
                                              (k.tdee.activity ?? 1) === se
                                                ? {
                                                    color: 'var(--ac)',
                                                  }
                                                : {}
                                            }
                                          >
                                            {H.l}
                                          </span>
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="card p-4 mb-3">
                                    <div className="lbl mb-1.5">Objectif</div>
                                    <div className="grid grid-cols-3 gap-2 mb-3">
                                      {[
                                        ['cut', 'S\xE8che'],
                                        ['maintain', 'Maintien'],
                                        ['bulk', 'Prise'],
                                      ].map(([H, se]) => (
                                        <button
                                          key={H}
                                          onClick={() =>
                                            P({
                                              tdee: {
                                                ...k.tdee,
                                                ...scenarioSettings(k.tdee, H),
                                              },
                                            })
                                          }
                                          className="rounded-xl py-2.5 text-center text-[12.5px] font-semibold"
                                          style={
                                            (k.tdee.scenario || 'maintain') === H
                                              ? {
                                                  background: 'var(--hl-b)',
                                                  border: '1.5px solid var(--ac)',
                                                  color: 'var(--ac)',
                                                }
                                              : {
                                                  background: 'var(--surface2)',
                                                  border: '1.5px solid transparent',
                                                }
                                          }
                                        >
                                          {se}
                                        </button>
                                      ))}
                                    </div>
                                    {GapPicker(
                                      k.tdee,
                                      Z > 0
                                        ? Math.round(
                                            Z *
                                              (
                                                ACTIVITY_LEVELS[k.tdee.activity ?? 1] ||
                                                ACTIVITY_LEVELS[1]
                                              ).m,
                                          )
                                        : 0,
                                      (x) =>
                                        P({
                                          tdee: {
                                            ...k.tdee,
                                            ...x,
                                          },
                                        }),
                                      We.unit,
                                    )}
                                    <div className="lbl mb-1.5">Répartition des macros</div>
                                    <div className="grid grid-cols-3 gap-2 mb-2">
                                      {MACRO_SPLITS.slice(0, 3).map((H) => (
                                        <button
                                          key={H.id}
                                          onClick={() => A('diet', H.id)}
                                          className="rounded-xl py-2.5 px-1 text-center"
                                          style={
                                            (k.tdee.diet || 'moderate') === H.id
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
                                            className="text-[12px] font-semibold"
                                            style={
                                              (k.tdee.diet || 'moderate') === H.id
                                                ? {
                                                    color: 'var(--ac)',
                                                  }
                                                : {}
                                            }
                                          >
                                            {H.l}
                                          </div>
                                        </button>
                                      ))}
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                      {MACRO_SPLITS.slice(3).map((H) => (
                                        <button
                                          key={H.id}
                                          onClick={() => A('diet', H.id)}
                                          className="rounded-xl py-2.5 px-1 text-center"
                                          style={
                                            (k.tdee.diet || 'moderate') === H.id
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
                                            className="text-[12px] font-semibold"
                                            style={
                                              (k.tdee.diet || 'moderate') === H.id
                                                ? {
                                                    color: 'var(--ac)',
                                                  }
                                                : {}
                                            }
                                          >
                                            {H.l}
                                          </div>
                                        </button>
                                      ))}
                                    </div>
                                    {fe > 0 && (
                                      <div
                                        className="rounded-xl p-3 mt-3 text-center"
                                        style={{
                                          background: 'var(--surface2)',
                                        }}
                                      >
                                        <div className="data text-[28px] leading-none">
                                          {fe.toLocaleString(locale())}{' '}
                                          <span className="text-[12px] sub font-normal">
                                            kcal / j
                                          </span>
                                        </div>
                                        {$ && (
                                          <div className="text-[11px] sub mt-2">
                                            <span
                                              style={{
                                                color: '#9B8CFF',
                                              }}
                                            >
                                              {$.prot}
                                              {' g'}
                                            </span>
                                            {' prot ·'}{' '}
                                            <span
                                              style={{
                                                color: '#E0B455',
                                              }}
                                            >
                                              {$.carb}
                                              {' g'}
                                            </span>
                                            {' gluc ·'}{' '}
                                            <span
                                              style={{
                                                color: '#5FC48E',
                                              }}
                                            >
                                              {$.fat}
                                              {' g'}
                                            </span>
                                            {' lip'}
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                  <div className="card p-4 mb-3">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="lbl">Repas de la journée</span>
                                      <span className="text-[10.5px] faint">
                                        {ee > 0
                                          ? `${Math.round(ee)} kcal r\xE9partis${fe > 0 ? ` / ${fe}` : ''}`
                                          : `${k.meals.length} repas`}
                                      </span>
                                    </div>
                                    <div className="space-y-2.5">
                                      {k.meals.map((H, se) => (
                                        <div
                                          key={H.id || se}
                                          className="rounded-xl p-3"
                                          style={{
                                            background: 'var(--surface2)',
                                          }}
                                        >
                                          <div className="flex gap-2 mb-2">
                                            <input
                                              value={H.name}
                                              onChange={(Ce) =>
                                                R(se, {
                                                  name: Ce.target.value,
                                                })
                                              }
                                              placeholder={`Repas ${se + 1}`}
                                              className="tinput flex-1 min-w-0"
                                              style={{
                                                fontSize: 13,
                                              }}
                                            />
                                            <NumberInput
                                              value={H.kcal ?? ''}
                                              onChange={(Ce) =>
                                                R(se, {
                                                  kcal: Ce,
                                                })
                                              }
                                              placeholder="kcal"
                                              className="w-20 shrink-0"
                                            />
                                            <button
                                              onClick={() =>
                                                P({
                                                  meals: k.meals.filter((Ce, Ne) => Ne !== se),
                                                })
                                              }
                                              className="p-1.5 faint shrink-0"
                                              aria-label="Retirer"
                                            >
                                              <XIcon size={15} />
                                            </button>
                                          </div>
                                          <textarea
                                            value={H.note || ''}
                                            onChange={(Ce) =>
                                              R(se, {
                                                note: Ce.target.value,
                                              })
                                            }
                                            rows={2}
                                            placeholder="Ce qu'il mange à ce repas…"
                                            className="tinput w-full resize-none"
                                            style={{
                                              fontSize: 12.5,
                                            }}
                                          />
                                        </div>
                                      ))}
                                    </div>
                                    <button
                                      onClick={() =>
                                        P({
                                          meals: [
                                            ...k.meals,
                                            {
                                              id: uid(),
                                              name: '',
                                              kcal: '',
                                              note: '',
                                            },
                                          ],
                                        })
                                      }
                                      className="text-[12.5px] acc font-medium mt-2.5 flex items-center gap-1"
                                    >
                                      <PlusIcon size={13} />
                                      {' Ajouter un repas'}
                                    </button>
                                  </div>
                                  <button
                                    onClick={() =>
                                      _k(Le.id, {
                                        tdee: k.tdee,
                                        plan: {
                                          meals: k.meals.filter(
                                            (H) =>
                                              (H.name || '').trim() ||
                                              H.kcal ||
                                              (H.note || '').trim(),
                                          ),
                                        },
                                      })
                                    }
                                    disabled={Cl}
                                    className="btn-ac w-full py-3.5 disabled:opacity-50"
                                  >
                                    {Cl ? '\u2026' : 'Envoyer le plan alimentaire'}
                                  </button>
                                  <p className="text-[10.5px] faint mt-2 leading-relaxed">
                                    Il recevra un onglet Nutrition dans son carnet, avec ses
                                    besoins, ses macros et ses repas.
                                  </p>
                                </>
                              ) : (
                                <div className="card p-4">
                                  <div className="text-[13.5px] font-medium mb-1">
                                    Alimentation non prise en charge
                                  </div>
                                  <p className="text-[11.5px] sub mb-3 leading-relaxed">
                                    Active « Alimentation » dans l'onglet Réglages pour lui préparer
                                    ses besoins caloriques et son plan de repas.
                                  </p>
                                  <button
                                    onClick={() => Rf('settings')}
                                    className="btn-ac w-full py-2.5 text-[12.5px]"
                                  >
                                    Ouvrir les réglages
                                  </button>
                                </div>
                              );
                            })()}
                          {La === 'settings' &&
                            (() => {
                              let v = Je.find((A) => A.id === Le.id) || Le,
                                k = v.manages || {},
                                P = We.modules || {};
                              return (
                                <>
                                  <div className="card p-4 mb-3">
                                    <div className="lbl mb-1.5">Ce que je prends en charge</div>
                                    <p className="text-[11px] faint mb-3 leading-relaxed">
                                      Ce que tu actives est verrouillé chez lui : il le voit mais ne
                                      peut plus le modifier. Le reste lui appartient.
                                    </p>
                                    {[
                                      [
                                        'reviews',
                                        'Bilans',
                                        'Bilans de s\xE9ance, hebdo et mensuels',
                                      ],
                                      ['body', 'Suivi du corps', 'Poids, mensurations, photos'],
                                      ['rpe', 'RPE', "Colonne d'intensit\xE9 en s\xE9ance"],
                                      [
                                        'diet',
                                        'Alimentation',
                                        'Besoins caloriques et plan de repas',
                                      ],
                                      [
                                        'kcal',
                                        'Suivi des calories',
                                        'Saisie du jour et bilan de la semaine',
                                      ],
                                    ].map(([A, R, q]) => (
                                      <div
                                        key={A}
                                        className="flex items-center justify-between gap-3 py-2.5"
                                        style={{
                                          borderTop: '1px solid var(--hairline)',
                                        }}
                                      >
                                        <div className="min-w-0">
                                          <div className="text-[13.5px] font-medium">{R}</div>
                                          <div className="text-[10.5px] sub mt-0.5">{q}</div>
                                        </div>
                                        <Toggle
                                          value={!!k[A]}
                                          onChange={(F) => Uk(v.linkId, A, F)}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                  {k.reviews && (
                                    <div className="card p-4 mb-3">
                                      <div className="flex items-center justify-between gap-3 mb-3">
                                        <div>
                                          <div className="text-[13.5px] font-medium">
                                            Module bilans
                                          </div>
                                          <div className="text-[10.5px] sub mt-0.5">
                                            {P.reviewsOn === !1
                                              ? 'D\xE9sactiv\xE9 chez lui'
                                              : 'Actif chez lui'}
                                          </div>
                                        </div>
                                        <Toggle
                                          value={P.reviewsOn !== !1}
                                          onChange={(A) =>
                                            Kn(
                                              Le.id,
                                              {
                                                reviewsOn: A,
                                              },
                                              A ? 'Bilans activ\xE9s' : 'Bilans d\xE9sactiv\xE9s',
                                            )
                                          }
                                        />
                                      </div>
                                      {P.reviewsOn !== !1 && (
                                        <>
                                          <div className="lbl mb-1.5">Cadence demandée</div>
                                          <div className="flex gap-1.5">
                                            {[
                                              ['week', 'Hebdo'],
                                              ['month', 'Mensuel'],
                                              ['both', 'Les deux'],
                                            ].map(([A, R]) => (
                                              <button
                                                key={A}
                                                onClick={() => $k(v.linkId, A)}
                                                className="pill flex-1"
                                                style={
                                                  (v.cadence || 'week') === A
                                                    ? {
                                                        background: 'var(--ac)',
                                                        color: 'var(--onac)',
                                                        borderColor: 'var(--ac)',
                                                      }
                                                    : {}
                                                }
                                              >
                                                {R}
                                              </button>
                                            ))}
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  )}
                                  {k.body && (
                                    <div className="card p-4 mb-3">
                                      <div className="flex items-center justify-between gap-3 mb-3">
                                        <div>
                                          <div className="text-[13.5px] font-medium">
                                            Module suivi du corps
                                          </div>
                                          <div className="text-[10.5px] sub mt-0.5">
                                            {P.bodyTracking === !1
                                              ? 'D\xE9sactiv\xE9 chez lui'
                                              : 'Actif chez lui'}
                                          </div>
                                        </div>
                                        <Toggle
                                          value={P.bodyTracking !== !1}
                                          onChange={(A) =>
                                            Kn(
                                              Le.id,
                                              {
                                                bodyTracking: A,
                                              },
                                              A
                                                ? 'Suivi du corps activ\xE9'
                                                : 'Suivi du corps d\xE9sactiv\xE9',
                                            )
                                          }
                                        />
                                      </div>
                                      {P.bodyTracking !== !1 && (
                                        <>
                                          <div className="lbl mb-1.5">Fréquence des relevés</div>
                                          <div className="flex gap-1.5">
                                            <button
                                              onClick={() =>
                                                Kn(
                                                  Le.id,
                                                  {
                                                    bodyMode: 'day',
                                                  },
                                                  'Relev\xE9s au jour',
                                                )
                                              }
                                              disabled={Cl}
                                              className="pill flex-1"
                                              style={
                                                (P.bodyMode || 'day') === 'day'
                                                  ? {
                                                      background: 'var(--ac)',
                                                      color: 'var(--onac)',
                                                      borderColor: 'var(--ac)',
                                                    }
                                                  : {}
                                              }
                                            >
                                              Par jour
                                            </button>
                                            <button
                                              onClick={() =>
                                                Kn(
                                                  Le.id,
                                                  {
                                                    bodyMode: 'week',
                                                  },
                                                  'Relev\xE9s en moyenne hebdo',
                                                )
                                              }
                                              disabled={Cl}
                                              className="pill flex-1"
                                              style={
                                                P.bodyMode === 'week'
                                                  ? {
                                                      background: 'var(--ac)',
                                                      color: 'var(--onac)',
                                                      borderColor: 'var(--ac)',
                                                    }
                                                  : {}
                                              }
                                            >
                                              Moyenne hebdo
                                            </button>
                                          </div>
                                          <p className="text-[10px] faint mt-2 leading-relaxed">
                                            La moyenne hebdo lisse les variations d'eau : plus
                                            fiable pour juger une sèche ou une prise.
                                          </p>
                                        </>
                                      )}
                                    </div>
                                  )}
                                  {k.rpe && (
                                    <div className="card p-4 mb-3">
                                      <div className="flex items-center justify-between gap-3">
                                        <div>
                                          <div className="text-[13.5px] font-medium">
                                            Colonne RPE
                                          </div>
                                          <div className="text-[10.5px] sub mt-0.5">
                                            Lui faire noter l'intensité de chaque série
                                          </div>
                                        </div>
                                        <Toggle
                                          value={!!P.showRpe}
                                          onChange={(A) =>
                                            Kn(
                                              Le.id,
                                              {
                                                showRpe: A,
                                              },
                                              A ? 'RPE activ\xE9' : 'RPE d\xE9sactiv\xE9',
                                            )
                                          }
                                        />
                                      </div>
                                    </div>
                                  )}
                                  {k.kcal && (
                                    <div className="card p-4 mb-3">
                                      <div className="flex items-center justify-between gap-3">
                                        <div>
                                          <div className="text-[13.5px] font-medium">
                                            Suivi des calories
                                          </div>
                                          <div className="text-[10.5px] sub mt-0.5">
                                            {P.kcalOn === !0
                                              ? 'Actif chez lui'
                                              : P.kcalOn === !1
                                                ? 'D\xE9sactiv\xE9 chez lui'
                                                : 'Lui faire noter ses calories chaque jour'}
                                          </div>
                                        </div>
                                        <Toggle
                                          value={P.kcalOn === !0}
                                          onChange={(A) =>
                                            Kn(
                                              Le.id,
                                              A
                                                ? {
                                                    alimOn: !0,
                                                    kcalOn: !0,
                                                  }
                                                : {
                                                    kcalOn: !1,
                                                  },
                                              A
                                                ? 'Suivi des calories activ\xE9'
                                                : 'Suivi des calories d\xE9sactiv\xE9',
                                            )
                                          }
                                        />
                                      </div>
                                    </div>
                                  )}
                                  <ConfirmButton
                                    onConfirm={() => {
                                      (Gu(v.linkId), Pr(null));
                                    }}
                                    className="w-full py-3 rounded-2xl text-[13.5px] font-medium"
                                    label="Mettre fin au coaching ?"
                                    style={{
                                      background: 'var(--surface2)',
                                    }}
                                  >
                                    <span
                                      style={{
                                        color: '#E5484D',
                                      }}
                                    >
                                      Mettre fin au coaching
                                    </span>
                                  </ConfirmButton>
                                </>
                              );
                            })()}
                          {La === 'progs' && (
                            <>
                              <div className="lbl mb-2">Ses programmes</div>
                              {(We.programs || []).filter((v) => !v.solo).length === 0 ? (
                                <p className="text-[13px] faint py-2 mb-3">Aucun programme.</p>
                              ) : (
                                <div className="space-y-2 mb-4">
                                  {(We.programs || [])
                                    .filter((v) => !v.solo)
                                    .map((v, k) => (
                                      <div key={k} className="card p-3">
                                        <div className="flex items-center gap-2">
                                          <div className="min-w-0 flex-1">
                                            <div className="text-[14px] font-semibold truncate">
                                              {v.name}
                                            </div>
                                            <div className="text-[11px] sub">
                                              {(v.routines || []).length}
                                              {' séance'}
                                              {(v.routines || []).length > 1 ? 's' : ''}
                                            </div>
                                          </div>
                                          <ConfirmButton
                                            onConfirm={() => Cx(Le.id, v.id, v.name)}
                                            className="text-[12px] py-1 px-2 shrink-0"
                                            label="Retirer ce programme ?"
                                          >
                                            <span
                                              style={{
                                                color: '#E5484D',
                                              }}
                                            >
                                              Retirer
                                            </span>
                                          </ConfirmButton>
                                        </div>
                                        <div className="text-[10.5px] faint mt-1 truncate">
                                          {(v.routines || []).map((P) => P.name).join(' \xB7 ')}
                                        </div>
                                      </div>
                                    ))}
                                </div>
                              )}
                              <div className="lbl mb-2">Programmes que je lui construis</div>
                              {Ku.filter((v) => v.forAthlete === Le.id).length === 0 ? (
                                <p className="text-[12.5px] faint py-1 mb-2">
                                  Aucun. Crée-lui un programme ci-dessous : tu l'édites comme les
                                  tiens, et chaque modification lui est envoyée automatiquement.
                                </p>
                              ) : (
                                <div className="space-y-2 mb-2">
                                  {Ku.filter((v) => v.forAthlete === Le.id).map((v) => (
                                    <div key={v.id} className="card flex items-center gap-2 p-3">
                                      <button
                                        onClick={() => {
                                          (He(null),
                                            Pr(null),
                                            at({
                                              programId: v.id,
                                            }),
                                            Za('programs'),
                                            _f('carnet'),
                                            r('programs'));
                                        }}
                                        className="min-w-0 flex-1 text-left active-dim"
                                      >
                                        <div className="text-[14px] font-medium truncate">
                                          {v.name}
                                        </div>
                                        <div className="text-[11px] sub">
                                          {v.routines.length}
                                          {' séance'}
                                          {v.routines.length > 1 ? 's' : ''}
                                          {' · synchronisé · toucher pour éditer'}
                                        </div>
                                      </button>
                                      <ConfirmButton
                                        onConfirm={() => {
                                          (Cx(Le.id, v.id, v.name),
                                            l((k) => k.filter((P) => P.id !== v.id)));
                                        }}
                                        className="text-[12px] py-1 px-2 shrink-0"
                                        label="Retirer des deux côtés ?"
                                      >
                                        <span
                                          style={{
                                            color: '#E5484D',
                                          }}
                                        >
                                          Retirer
                                        </span>
                                      </ConfirmButton>
                                    </div>
                                  ))}
                                </div>
                              )}
                              {Nn !== null ? (
                                <div className="flex gap-2 mb-4">
                                  <input
                                    autoFocus
                                    value={Nn}
                                    onChange={(v) => tl(v.target.value)}
                                    onKeyDown={(v) => {
                                      if (v.key === 'Enter' && Nn.trim()) {
                                        let k = {
                                          id: uid(),
                                          name: Nn.trim(),
                                          routines: [],
                                          forAthlete: Le.id,
                                        };
                                        (l((P) => [...P, k]),
                                          tl(null),
                                          He(null),
                                          Pr(null),
                                          at({
                                            programId: k.id,
                                          }),
                                          Za('programs'),
                                          _f('carnet'),
                                          r('programs'));
                                      }
                                    }}
                                    placeholder="Nom du programme"
                                    className="tinput flex-1"
                                  />
                                  <button
                                    onClick={() => {
                                      if (!Nn.trim()) return tl(null);
                                      let v = {
                                        id: uid(),
                                        name: Nn.trim(),
                                        routines: [],
                                        forAthlete: Le.id,
                                      };
                                      (l((k) => [...k, v]),
                                        tl(null),
                                        He(null),
                                        Pr(null),
                                        at({
                                          programId: v.id,
                                        }),
                                        Za('programs'),
                                        _f('carnet'),
                                        r('programs'));
                                    }}
                                    className="btn-ac px-4"
                                  >
                                    OK
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => tl('')}
                                  className="text-[13.5px] font-medium acc py-2 mb-4"
                                >
                                  + Créer un programme pour lui
                                </button>
                              )}
                              <AthleteLibrary
                                lib={zzBk(Le.id)}
                                onDel={(v, k) => zzDelLib(Le.id, v, k)}
                              />
                              <div className="lbl mb-2">Ou lui envoyer un de mes programmes</div>
                              {Ft.length === 0 ? (
                                <p className="text-[13px] faint py-2">
                                  Tu n'as aucun programme à envoyer.
                                </p>
                              ) : (
                                <div className="space-y-2">
                                  {Ft.map((v) => (
                                    <div key={v.id} className="card flex items-center gap-2 p-3">
                                      <div className="min-w-0 flex-1">
                                        <div className="text-[14px] font-medium truncate">
                                          {v.name}
                                        </div>
                                        <div className="text-[11px] sub">
                                          {v.routines.length}
                                          {' séance'}
                                          {v.routines.length > 1 ? 's' : ''}
                                        </div>
                                      </div>
                                      <button
                                        onClick={() => Ck(Le.id, v)}
                                        disabled={Cl}
                                        className="btn-ac px-3 py-1.5 text-[12.5px] shrink-0 disabled:opacity-50"
                                      >
                                        Envoyer
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                              <p className="text-[10.5px] faint mt-3 leading-relaxed">
                                Le programme envoyé apparaîtra chez lui marqué « Coach », sans qu'il
                                ait à copier quoi que ce soit.
                              </p>
                            </>
                          )}
                          {La === 'msg' && (
                            <>
                              <button
                                onClick={() => {
                                  (zzSetChat({
                                    coach: G.id,
                                    athlete: Le.id,
                                    name: Le.username,
                                    avatar: Le.avatar,
                                  }),
                                    Hu(G.id, Le.id),
                                    ju((zo) => ({
                                      ...zo,
                                      [Le.id]: 0,
                                    })));
                                }}
                                className="card w-full flex items-center gap-3 p-3.5 text-left active-dim"
                              >
                                <Avatar src={Le.avatar} name={Le.username} size={42} />
                                <div className="min-w-0 flex-1">
                                  <div className="text-[14.5px] font-semibold tracking-tight truncate">
                                    @{Le.username}
                                  </div>
                                  <div className="text-[11.5px] sub truncate">
                                    Ouvrir la conversation
                                  </div>
                                </div>
                                <span className="faint text-[18px] shrink-0">›</span>
                              </button>
                              <p className="text-[10.5px] faint mt-3 leading-relaxed">
                                La conversation s'ouvre en plein écran : photos, remontée du fil au
                                scroll, et messages marqués comme lus automatiquement.
                              </p>
                            </>
                          )}
                          {La === 'reviews' &&
                            (() => {
                              let v = We.modules ? We.modules.reviewsOn : !0,
                                k = (We.workouts || []).filter((F) => F.review).slice(0, 20),
                                P = (We.reviews || [])
                                  .slice()
                                  .sort((F, re) => re.weekStart - F.weekStart),
                                A = (We.monthReviews || [])
                                  .slice()
                                  .sort((F, re) => re.monthStart - F.monthStart),
                                R = A.length > 0,
                                q = R && J === 'month' ? A : P;
                              return (
                                <>
                                  {k.length > 0 && (
                                    <>
                                      <div className="lbl mb-2">Bilans de séance</div>
                                      <div className="space-y-1.5 mb-4">
                                        {k.map((F, re) => (
                                          <div key={re} className="card p-3">
                                            <div className="flex items-baseline justify-between gap-2 mb-1">
                                              <span className="text-[12.5px] font-semibold truncate">
                                                {F.name}
                                              </span>
                                              <span className="text-[10.5px] faint shrink-0">
                                                {formatDayMonth(F.date)}
                                              </span>
                                            </div>
                                            <p className="text-[12px] sub italic whitespace-pre-wrap leading-relaxed">
                                              {'« '}
                                              {F.review}
                                              {' »'}
                                            </p>
                                          </div>
                                        ))}
                                      </div>
                                      <div className="lbl mb-2">Bilans périodiques</div>
                                    </>
                                  )}
                                  {R && (
                                    <div className="seg mb-3">
                                      <button
                                        onClick={() => ne('week')}
                                        className={J !== 'month' ? 'on' : ''}
                                      >
                                        Hebdo
                                      </button>
                                      <button
                                        onClick={() => ne('month')}
                                        className={J === 'month' ? 'on' : ''}
                                      >
                                        Mensuel
                                      </button>
                                    </div>
                                  )}
                                  {q.length === 0 ? (
                                    <p className="text-[13px] faint py-4">Aucun bilan rédigé.</p>
                                  ) : (
                                    <div className="space-y-2">
                                      {q.map((F, re) => {
                                        let we = F.monthStart != null,
                                          fe = we ? MONTH_REVIEW_FIELDS : WEEK_REVIEW_FIELDS;
                                        return (
                                          <div key={re} className="card p-3.5">
                                            <div className="text-[13px] font-semibold mb-1.5">
                                              {we
                                                ? formatMonthYear(F.monthStart)
                                                : capitalize(weekLabel(F.weekStart))}
                                            </div>
                                            {fe
                                              .filter((Z) => (F.fields || {})[Z.id])
                                              .map((Z) => (
                                                <div key={Z.id} className="mb-1.5">
                                                  <div className="text-[10px] faint uppercase tracking-wide">
                                                    {Z.l}
                                                  </div>
                                                  <div className="text-[12.5px] sub whitespace-pre-wrap">
                                                    {F.fields[Z.id]}
                                                  </div>
                                                </div>
                                              ))}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </>
                              );
                            })()}
                        </>
                      );
                    })()
                  ) : (
                    <div className="card p-4">
                      <p className="text-[13px] sub leading-relaxed">
                        Aucune donnée publiée pour l'instant. Ton coaché doit ouvrir FONTE une fois
                        après avoir accepté pour que son suivi remonte.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
            {qn && (
              <div
                className="fixed inset-0 z-[60] flex items-end justify-center"
                style={{
                  background: 'var(--overlay)',
                }}
                onClick={() => bl(null)}
              >
                <div
                  className="w-full max-w-md rounded-t-3xl p-5 pb-8"
                  style={{
                    background: 'var(--surface)',
                    maxHeight: '88vh',
                    overflowY: 'auto',
                  }}
                  onClick={(o) => o.stopPropagation()}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar src={qn.avatar} name={qn.username} size={44} />
                    <div className="min-w-0">
                      <div className="text-[16px] font-semibold truncate">@{qn.username}</div>
                      <div className="text-[12px] sub">veut devenir ton coach</div>
                    </div>
                  </div>
                  <div
                    className="rounded-2xl p-3.5 mb-3"
                    style={{
                      background: 'var(--surface2)',
                    }}
                  >
                    <div className="text-[12.5px] font-semibold mb-1.5">
                      En acceptant, il pourra voir :
                    </div>
                    <ul className="text-[12px] sub leading-relaxed space-y-1">
                      <li>· Tes séances en détail, avec tes notes d'exercices</li>
                      <li>· Ton suivi de poids</li>
                      <li>· Tes mensurations et tes photos de suivi</li>
                      <li>· Ta nutrition et tes bilans</li>
                      <li>· Ton assiduité par rapport à ton programme</li>
                    </ul>
                  </div>
                  <div
                    className="rounded-2xl p-3.5 mb-3"
                    style={{
                      background: 'var(--surface2)',
                    }}
                  >
                    <div className="text-[12.5px] font-semibold mb-1.5">
                      Il pourra aussi gérer :
                    </div>
                    <ul className="text-[12px] sub leading-relaxed space-y-1">
                      <li>· Tes programmes : en créer, les modifier, en retirer</li>
                      <li>
                        · Certains réglages qu'il choisit de prendre en charge (bilans, suivi du
                        corps, RPE, suivi des calories) — tu les verras alors verrouillés
                      </li>
                    </ul>
                  </div>
                  <p className="text-[11px] faint mb-4 leading-relaxed">
                    C'est bien plus que ce que voient tes amis. N'accepte que si tu lui fais
                    confiance — tu peux mettre fin au coaching à tout moment : il perdra l'accès et
                    tu récupéreras aussitôt le contrôle de tous tes réglages.
                  </p>
                  <button
                    onClick={() => qk(qn.linkId)}
                    disabled={Nf}
                    className="btn-ac w-full py-3.5 mb-2 disabled:opacity-50"
                  >
                    J'accepte
                  </button>
                  <button
                    onClick={() => Gu(qn.linkId)}
                    className="w-full py-3 rounded-xl text-[14px] font-medium"
                    style={{
                      background: 'var(--surface2)',
                      color: '#E5484D',
                    }}
                  >
                    Refuser
                  </button>
                  <button onClick={() => bl(null)} className="w-full py-2.5 text-[13px] sub mt-1">
                    Plus tard
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      {Xx}
      {ol === 'history' && (
        <div
          className="fixed inset-0 z-[55] flex flex-col"
          style={{
            background: 'var(--bg)',
          }}
        >
          <div className="flex-1 overflow-y-auto app-scroll">
            <div
              className="sticky top-0 z-20 px-5 pt-4 pb-2 safe-top"
              style={{
                background: 'color-mix(in srgb, var(--bg) 88%, transparent)',
              }}
            >
              <button
                onClick={() => {
                  (He(null), gr(null));
                }}
                className="flex items-center gap-1 text-[13px] sub"
              >
                <ChevronLeftIcon size={15} />
                {' Profil'}
              </button>
            </div>
            {lL}
          </div>
        </div>
      )}
      {ol === 'body' && (
        <div
          className="fixed inset-0 z-[55] flex flex-col"
          style={{
            background: 'var(--bg)',
          }}
        >
          <div className="flex-1 overflow-y-auto app-scroll">
            <div
              className="sticky top-0 z-20 px-5 pt-4 pb-2 safe-top"
              style={{
                background: 'color-mix(in srgb, var(--bg) 88%, transparent)',
              }}
            >
              <button onClick={() => He(null)} className="flex items-center gap-1 text-[13px] sub">
                <ChevronLeftIcon size={15} />
                {' Profil'}
              </button>
            </div>
            {eL}
          </div>
        </div>
      )}
      {ol === 'reviews' && (
        <div
          className="fixed inset-0 z-[55] flex flex-col"
          style={{
            background: 'var(--bg)',
          }}
        >
          <div
            className={
              Kt === 'coaching'
                ? 'px-5 pb-10'
                : 'flex-1 overflow-y-auto app-scroll px-5 pb-10 max-w-md mx-auto w-full safe-top'
            }
          >
            <div
              className="sticky top-0 z-20 pt-4 pb-2"
              style={{
                background: 'color-mix(in srgb, var(--bg) 88%, transparent)',
              }}
            >
              <button
                onClick={() => {
                  (He(null), An(null));
                }}
                className="flex items-center gap-1 text-[13px] sub"
              >
                <ChevronLeftIcon size={15} />
                {' Profil'}
              </button>
            </div>
            <h1 className="data text-[34px] leading-none font-bold mt-2 mb-4">BILANS</h1>
            {(() => {
              let o = xe?.cadence || 'week';
              return o === 'month' || o === 'both' ? (
                <>
                  <div className="seg mb-4">
                    <button onClick={() => W('week')} className={V !== 'month' ? 'on' : ''}>
                      Hebdomadaire
                    </button>
                    <button onClick={() => W('month')} className={V === 'month' ? 'on' : ''}>
                      Mensuel
                    </button>
                  </div>
                  {V === 'month' ? oL : Gx}
                </>
              ) : (
                Gx
              );
            })()}
          </div>
        </div>
      )}
      {mr && (
        <div
          className="fixed inset-0 z-[64] flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => hu(null)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl p-5 pb-8"
            style={{
              background: 'var(--surface)',
            }}
            onClick={(o) => o.stopPropagation()}
          >
            <div className="text-[17px] font-semibold tracking-tight mb-1">Séance clôturée</div>
            <p className="text-[12.5px] sub mb-4 leading-relaxed">
              {mr.saved
                ? `\xAB ${mr.name} \xBB \xE9tait rest\xE9e ouverte trop longtemps. Elle a \xE9t\xE9 enregistr\xE9e avec ses ${mr.sets} s\xE9rie${mr.sets > 1 ? 's' : ''} valid\xE9e${mr.sets > 1 ? 's' : ''}, sans modifier ton programme.`
                : `\xAB ${mr.name} \xBB \xE9tait rest\xE9e ouverte trop longtemps sans aucune s\xE9rie valid\xE9e. Elle a \xE9t\xE9 abandonn\xE9e.`}
            </p>
            <button onClick={() => hu(null)} className="btn-ac w-full py-3.5">
              Compris
            </button>
          </div>
        </div>
      )}
      {d && Fa >= ux(d) && Fa <= zf(d) && (
        <div
          className="fixed inset-0 z-[64] flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
        >
          <div
            className="w-full max-w-md rounded-t-3xl p-5 pb-8"
            style={{
              background: 'var(--surface)',
            }}
          >
            <div className="text-[17px] font-semibold tracking-tight mb-1">
              Séance toujours en cours ?
            </div>
            <p className="text-[12.5px] sub mb-1 leading-relaxed">
              {'« '}
              {d.name}
              {' » tourne depuis '}
              {Math.floor((Date.now() - d.startTime) / 36e5)}
              {' h'}
              {d.lastSetAt
                ? ` \xB7 derni\xE8re s\xE9rie valid\xE9e il y a ${Math.max(1, Math.round((Date.now() - d.lastSetAt) / 6e4))} min`
                : ''}
              .
            </p>
            <p className="text-[11px] faint mb-4 leading-relaxed">
              {"Sans réponse d'ici "}
              {Math.max(1, Math.round((zf(d) - Fa) / 6e4))}
              {
                ' minutes, elle sera enregistrée automatiquement avec les séries déjà validées. Ton programme ne sera pas modifié.'
              }
            </p>
            <button onClick={uk} className="btn-ac w-full py-3.5 mb-2">
              Je m'entraîne encore
            </button>
            <button
              onClick={() => {
                (Mt((o) => ((o.snoozeUntil = Date.now() + ix), o)),
                  hr(!1),
                  _f('carnet'),
                  r('workout'),
                  pr(!0),
                  rf(!1),
                  af(!0));
              }}
              className="w-full py-3 rounded-xl text-[14px] font-medium mb-2"
              style={{
                background: 'var(--surface2)',
              }}
            >
              Terminer maintenant
            </button>
            <button onClick={dx} className="w-full py-2.5 text-[12.5px] sub">
              Enregistrer avec la durée réelle
            </button>
          </div>
        </div>
      )}
      {Tw && (
        <div
          className="fixed inset-0 z-[62] flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => wl(!1)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl p-5 pb-8"
            style={{
              background: 'var(--surface)',
              maxHeight: '88vh',
              overflowY: 'auto',
            }}
            onClick={(o) => o.stopPropagation()}
          >
            <div className="text-[17px] font-semibold tracking-tight mb-1">Déconnexion</div>
            <p className="text-[12.5px] sub mb-4 leading-relaxed">
              Tes données sont sauvegardées dans le cloud : elles reviendront à la reconnexion.
            </p>
            <button
              onClick={async () => {
                (await Ex(), wl(!1));
              }}
              className="w-full rounded-2xl p-4 mb-2.5 text-left active-dim"
              style={{
                background: 'var(--surface2)',
              }}
            >
              <div className="text-[14.5px] font-semibold mb-0.5">Me déconnecter</div>
              <div className="text-[11.5px] sub leading-relaxed">
                Les données restent sur cet appareil. À utiliser si tu comptes revenir sur ce
                compte.
              </div>
            </button>
            <ConfirmButton
              onConfirm={Ak}
              className="w-full rounded-2xl p-4 text-left"
              label="Effacer les données de cet appareil et changer de compte ?"
              style={{
                background: 'color-mix(in srgb, #E5484D 12%, transparent)',
              }}
            >
              <span className="block">
                <span
                  className="block text-[14.5px] font-semibold mb-0.5"
                  style={{
                    color: '#E5484D',
                  }}
                >
                  Changer de compte
                </span>
                <span
                  className="block text-[11.5px] leading-relaxed"
                  style={{
                    color: '#C08A8C',
                  }}
                >
                  Efface aussi les données de cet appareil, pour repartir propre sur un autre
                  compte. Ta sauvegarde cloud n'est pas touchée.
                </span>
              </span>
            </ConfirmButton>
            <button onClick={() => wl(!1)} className="w-full py-3 text-[13px] sub mt-2">
              Annuler
            </button>
          </div>
        </div>
      )}
      {Aw && (
        <div
          className="fixed inset-0 z-[58] flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => ka(!1)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl p-5 pb-8"
            style={{
              background: 'var(--surface)',
            }}
            onClick={(o) => o.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar src={rt?.avatar} name={rt?.username || '?'} size={38} />
                <div className="min-w-0">
                  <div className="text-[14.5px] font-semibold truncate">
                    {rt ? '@' + rt.username : 'Sans profil'}
                  </div>
                  <div className="text-[11px] sub">Changer d'espace</div>
                </div>
              </div>
              <button onClick={() => ka(!1)} className="p-1.5 sub shrink-0" aria-label="Fermer">
                <XIcon size={20} />
              </button>
            </div>
            <button
              onClick={() => {
                (_f('carnet'), r('workout'), ka(!1));
              }}
              className="w-full flex items-center gap-3.5 rounded-2xl p-4 mb-2.5 text-left active-dim"
              style={
                Kt === 'carnet'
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
              <DumbbellIcon
                size={24}
                className="shrink-0"
                style={{
                  color: Kt === 'carnet' ? 'var(--ac)' : 'var(--sub)',
                }}
              />
              <div className="min-w-0 flex-1">
                <div
                  className="data text-[20px] font-bold"
                  style={
                    Kt === 'carnet'
                      ? {
                          color: 'var(--ac)',
                        }
                      : {}
                  }
                >
                  CARNET
                </div>
                <div className="text-[11.5px] sub">Tes séances, programmes, suivi et amis</div>
              </div>
              {Kt === 'carnet' && <CheckIcon size={18} className="acc shrink-0" />}
            </button>
            <button
              onClick={() => {
                (_f('coaching'), r(Je.length > 0 ? 'athletes' : 'mycoach'), ka(!1));
              }}
              className="w-full flex items-center gap-3.5 rounded-2xl p-4 text-left active-dim"
              style={
                Kt === 'coaching'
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
              <IconProgram
                size={24}
                className="shrink-0"
                style={{
                  color: Kt === 'coaching' ? 'var(--ac)' : 'var(--sub)',
                }}
              />
              <div className="min-w-0 flex-1">
                <div
                  className="data text-[20px] font-bold flex items-center gap-2"
                  style={
                    Kt === 'coaching'
                      ? {
                          color: 'var(--ac)',
                        }
                      : {}
                  }
                >
                  COACHING
                  {Se.coaching > 0 && (
                    <span
                      className="min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[10px] font-bold"
                      style={{
                        background: 'var(--ac)',
                        color: 'var(--onac)',
                      }}
                    >
                      {Se.coaching}
                    </span>
                  )}
                </div>
                <div className="text-[11.5px] sub">
                  {Je.length > 0 && xe
                    ? `${Je.length} coach\xE9${Je.length > 1 ? 's' : ''} \xB7 coach\xE9 par @${xe.username}`
                    : Je.length > 0
                      ? `${Je.length} athl\xE8te${Je.length > 1 ? 's' : ''} suivi${Je.length > 1 ? 's' : ''}`
                      : xe
                        ? `Coach\xE9 par @${xe.username}`
                        : "Coacher quelqu'un ou \xEAtre coach\xE9"}
                </div>
              </div>
              {Kt === 'coaching' && <CheckIcon size={18} className="acc shrink-0" />}
            </button>
          </div>
        </div>
      )}
      {ol === 'feed' && (
        <div
          className="fixed inset-0 z-[55] flex flex-col"
          style={{
            background: 'var(--bg)',
          }}
        >
          <div className="flex-1 overflow-y-auto app-scroll px-5 pb-10 max-w-md mx-auto w-full safe-top">
            <div
              className="sticky top-0 z-20 pt-4 pb-2"
              style={{
                background: 'color-mix(in srgb, var(--bg) 88%, transparent)',
              }}
            >
              <button onClick={() => He(null)} className="flex items-center gap-1 text-[13px] sub">
                <ChevronLeftIcon size={15} />
                {' Profil'}
              </button>
            </div>
            <h1 className="data text-[34px] leading-none font-bold mt-2 mb-4">ACTIVITÉ</h1>
            <div className="space-y-2">
              {yl.map((o) => {
                let u = o.workout;
                return (
                  <button
                    key={o.userId + u.id}
                    onClick={() => {
                      let c = ts.find((p) => p.id === o.userId);
                      c && (He(null), r('friends'), Fx(c));
                    }}
                    className="card w-full p-3 flex items-center gap-3 text-left active-dim"
                  >
                    <Avatar src={o.avatar} name={o.username} size={40} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13.5px] truncate">
                        <span className="font-semibold">@{o.username}</span>
                        <span className="sub">
                          {' · '}
                          {u.name || 's\xE9ance'}
                        </span>
                      </div>
                      <div className="text-[11px] faint">
                        {formatDayMonth(u.date)}
                        {' · '}
                        {u.exercises?.length || 0}
                        {' exo'}
                        {(u.exercises?.length || 0) > 1 ? 's' : ''}
                        {u.duration ? ` \xB7 ${Math.round(u.duration / 60)} min` : ''}
                      </div>
                    </div>
                    <ChevronRightIcon size={15} className="faint shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {ol === 'account' && (
        <div
          className="fixed inset-0 z-[55] flex flex-col"
          style={{
            background: 'var(--bg)',
          }}
        >
          <div className="flex-1 overflow-y-auto app-scroll px-5 pb-10 max-w-md mx-auto w-full safe-top">
            <div
              className="sticky top-0 z-20 pt-4 pb-2"
              style={{
                background: 'color-mix(in srgb, var(--bg) 88%, transparent)',
              }}
            >
              <button onClick={() => He(null)} className="flex items-center gap-1 text-[13px] sub">
                <ChevronLeftIcon size={15} />
                {' Profil'}
              </button>
            </div>
            <h1 className="data text-[34px] leading-none font-bold mt-2 mb-4">COMPTE</h1>
            {dL}
          </div>
        </div>
      )}
      {zzAlim && zzAlimOn && zzAlimPage()}
      {vw && (
        <div
          className="fixed inset-0 z-[55] flex flex-col safe-top"
          style={{
            background: 'var(--bg)',
          }}
        >
          <div className="flex-1 overflow-y-auto app-scroll px-5 pb-10 max-w-md mx-auto w-full">
            <div
              className="sticky top-0 z-10 pt-4 pb-2"
              style={{
                background: 'color-mix(in srgb, var(--bg) 88%, transparent)',
              }}
            >
              <button onClick={() => ku(!1)} className="flex items-center gap-1 text-[13px] sub">
                <ChevronLeftIcon size={15} />
                {zzAlim ? ' Alimentation' : ' Accueil'}
              </button>
            </div>
            <h1 className="data text-[34px] leading-none font-bold mt-2 mb-4">NUTRITION</h1>
            {te ? (
              <div className="card p-4 mb-2.5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-[11px] sub mb-0.5">
                      {te.scenario === 'cut'
                        ? 'S\xE8che'
                        : te.scenario === 'bulk'
                          ? 'Prise de masse'
                          : 'Maintien'}
                      {' · '}
                      {te.diet.l}
                    </div>
                    <div className="data text-[34px] leading-none">
                      {te.target.toLocaleString(locale())}{' '}
                      <span className="text-[13px] sub font-normal">kcal / j</span>
                    </div>
                    <div className="text-[11px] faint mt-2">
                      {'Métabolisme de base '}
                      {Math.round(te.bmr).toLocaleString(locale())}
                      {' kcal · IMC '}
                      {Math.round(te.bmi * 10) / 10}
                    </div>
                  </div>
                  <button onClick={hg} className="text-[12px] acc font-medium py-1 shrink-0">
                    Modifier
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={hg}
                className="card w-full py-4 text-[14px] font-medium acc active-dim mb-2.5 flex items-center justify-center gap-2"
              >
                <TargetIcon size={16} />
                {' Calculer mes besoins caloriques'}
              </button>
            )}
            <div className="lbl mb-2 mt-5">Tes macros</div>
            <div className="space-y-2.5">
              {MACRO_INFO.map((o) => {
                let u = {
                    prot: ['#9B8CFF', IconProtein],
                    carb: ['#E0B455', IconCarbs],
                    fat: ['#5FC48E', IconFat],
                  }[o.id] || ['var(--ac)', IconProtein],
                  [c, P_] = u;
                return (
                  <div key={o.id} className="card p-4">
                    <div className="flex items-start gap-3 mb-2">
                      <span
                        className="tile"
                        style={{
                          background: `color-mix(in srgb, ${c} 16%, transparent)`,
                          color: c,
                        }}
                      >
                        <P_ />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[14.5px] font-semibold tracking-tight">
                            {o.l}{' '}
                            <span className="text-[10px] faint font-normal ml-1">{o.kcal}</span>
                          </span>
                          {te && (
                            <span
                              className="data text-[18px] shrink-0"
                              style={{
                                color: c,
                              }}
                            >
                              {te[o.id]}
                              {' g '}
                              <span className="text-[10px] sub font-normal">/ j</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <p className="text-[12.5px] sub leading-relaxed mb-2">{o.role}</p>
                    <p className="text-[11.5px] faint leading-relaxed">
                      <span className="sub font-medium">{'Où les trouver : '}</span>
                      {o.foods}
                    </p>
                  </div>
                );
              })}
            </div>
            {!te && (
              <p className="text-[11px] faint mt-3 leading-relaxed">
                Calcule tes besoins pour voir tes quantités personnalisées en grammes par jour.
              </p>
            )}
          </div>
        </div>
      )}
      {xw && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => uf(!1)}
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
              <button onClick={() => uf(!1)} className="p-1.5 sub" aria-label="Fermer">
                <XIcon size={18} />
              </button>
            </div>
            {(() => {
              let o = h.tdee || {},
                u = (F, re) =>
                  b((we) => ({
                    ...we,
                    tdee: {
                      ...(we.tdee || {}),
                      [F]: re,
                    },
                  })),
                c = o.gender || 'm',
                p = o.activity ?? 1,
                m = ACTIVITY_LEVELS,
                x = !!te,
                w = te?.bmr || 0,
                N = te?.tdee || 0,
                _ = te?.bmi || 0,
                v = o.scenario || 'maintain',
                k = MACRO_SPLITS.find((F) => F.id === (o.diet || 'moderate')) || MACRO_SPLITS[0],
                P = te?.target || 0,
                A = te?.prot ?? 0,
                R = te?.fat ?? 0,
                q = te?.carb ?? 0;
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
                      <div className="text-[10px] sub mb-1">Poids ({Me})</div>
                      <NumberInput
                        value={o.weight ?? ''}
                        onChange={(F) => u('weight', F)}
                        placeholder={Me}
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
                          {te && te.adapt ? 'Maintien (adaptatif)' : 'Maintien (TDEE)'}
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
                          {te && te.adapt
                            ? ' \xB7 formule ' + te.tdeeF.toLocaleString(locale()) + ' kcal'
                            : ''}
                        </div>
                      </div>
                      <div className="lbl mb-1.5">Ton objectif</div>
                      <div className="grid grid-cols-3 gap-2 mb-3">
                        {[
                          {
                            id: 'cut',
                            l: 'S\xE8che',
                            d: '\u2212' + gapAmount(o, 'cut', N) + ' kcal',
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
                              b((we) => ({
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
                            <div className="data text-[16px] mt-1">
                              {F.v.toLocaleString(locale())}
                            </div>
                            <div className="text-[9.5px] sub mt-0.5">{F.d}</div>
                          </button>
                        ))}
                      </div>
                      {GapPicker(
                        o,
                        N,
                        (x) =>
                          b((we) => ({
                            ...we,
                            tdee: {
                              ...(we.tdee || {}),
                              ...x,
                            },
                          })),
                        Me,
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
                      {k.id === 'prot2' && te?.lean && (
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
                          Calculer sur la masse maigre ({Math.round(te.lean)}
                          {' kg) au lieu du poids total'}
                        </button>
                      )}
                      {k.id === 'prot2' && (te?.issues || []).length > 0 && (
                        <div
                          className="rounded-xl p-3 mb-3"
                          style={{
                            background: 'var(--surface2)',
                          }}
                        >
                          {te.issues.map((F, re) => (
                            <div
                              key={re}
                              className="flex items-start gap-1.5 text-[11px] mb-1"
                              style={{
                                color: F.type === 'over' ? '#E5484D' : '#E5A23D',
                              }}
                            >
                              <span className="shrink-0 mt-px">
                                {F.type === 'over' ? '!' : F.type === 'low' ? '\u2193' : '\u2191'}
                              </span>
                              <span>{F.txt}</span>
                            </div>
                          ))}
                          <button
                            onClick={mg}
                            className="w-full mt-2 rounded-lg py-2 text-[11.5px] font-semibold"
                            style={{
                              background: 'var(--hl-b)',
                              color: 'var(--ac)',
                            }}
                          >
                            Corriger automatiquement
                          </button>
                          <p className="text-[9.5px] faint mt-1.5 leading-relaxed">
                            Bascule en diète perso avec des valeurs ajustées. Rien n'est modifié
                            sans ce bouton.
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
                            },
                            re = (fe, Z) => {
                              let $ = {
                                ...F,
                                [fe]: {
                                  ...(F[fe] || {}),
                                  ...Z,
                                },
                              };
                              (Z.mode === 'rest' &&
                                ['prot', 'carb', 'fat'].forEach((ee) => {
                                  ee !== fe &&
                                    ($[ee] || {}).mode === 'rest' &&
                                    ($[ee] = {
                                      mode: 'pct',
                                      v: te?.pct?.[ee] || 20,
                                    });
                                }),
                                u('custom', $));
                            };
                          return (
                            <div
                              className="rounded-xl p-3 mb-3"
                              style={{
                                background: 'var(--surface2)',
                              }}
                            >
                              <div className="text-[11px] sub mb-2.5 leading-relaxed">
                                Choisis le mode de chaque macro. « Reste » complète automatiquement
                                pour tomber pile sur tes calories.
                              </div>
                              <div className="space-y-2">
                                {[
                                  {
                                    k: 'prot',
                                    l: 'Prot\xE9ines',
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
                                let fe = te?.issues || [];
                                return fe.length ? (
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
                                          {Z.type === 'over'
                                            ? '!'
                                            : Z.type === 'low'
                                              ? '\u2193'
                                              : '\u2191'}
                                        </span>
                                        <span>{Z.txt}</span>
                                      </div>
                                    ))}
                                    <button
                                      onClick={mg}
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
                                ) : null;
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
                            ['#9B8CFF', A, 'Prot\xE9ines'],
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
                        {te?.over > 0 && (
                          <div
                            className="rounded-lg px-2.5 py-2 mt-3 text-[11px]"
                            style={{
                              background: 'color-mix(in srgb, #E5484D 14%, transparent)',
                              color: '#E5484D',
                            }}
                          >
                            {'Tes réglages dépassent tes calories de '}
                            {Math.round(te.over)}
                            {' kcal — les glucides ont été ramenés à '}
                            {te.carb}
                            {' g.'}
                          </div>
                        )}
                        <p className="text-[10px] faint mt-3 leading-relaxed">
                          {k.special
                            ? `Soit ${te?.pct?.prot ?? 0} % prot\xE9ines \xB7 ${te?.pct?.carb ?? 0} % glucides \xB7 ${te?.pct?.fat ?? 0} % lipides (${te?.kcalUsed ?? 0} kcal).`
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
      )}
      {Gt && (
        <div
          className="fixed inset-0 z-[65] flex flex-col safe-top"
          style={{
            background: 'var(--bg)',
          }}
        >
          <div className="flex-1 overflow-y-auto px-6 flex flex-col justify-center max-w-md mx-auto w-full text-center">
            <div
              className="mx-auto w-14 h-14 rounded-full flex items-center justify-center mb-3"
              style={{
                background: 'var(--hl-b)',
              }}
            >
              <CheckIcon size={28} strokeWidth={3} className="acc" />
            </div>
            <h2 className="data text-[30px] leading-none">SÉANCE TERMINÉE</h2>
            <p className="text-[13px] sub mt-1.5">
              {Gt.name}
              {' · '}
              {Math.max(1, Math.round(Gt.duration / 6e4))}
              {' min'}
            </p>
            <div className="grid grid-cols-2 gap-2.5 mt-6">
              <div className="card py-3.5">
                <div className="data text-[24px]">{Gt.sets}</div>
                <div className="text-[11px] sub">série{Gt.sets > 1 ? 's' : ''}</div>
              </div>
              <div className="card py-3.5">
                <div className="data text-[24px]">
                  {Gt.volume > 0 ? Gt.volume.toLocaleString(locale()) : '\u2014'}
                  {Gt.volume > 0 && (
                    <span className="text-[12px] sub font-normal"> {h.unit || 'kg'}</span>
                  )}
                </div>
                <div className="text-[11px] sub">volume total</div>
              </div>
            </div>
            {Gt.prs.length > 0 && (
              <div
                className="rounded-xl p-3.5 mt-2.5 text-left"
                style={{
                  background: 'var(--hl-b)',
                }}
              >
                <div className="flex items-center gap-2 mb-2.5">
                  <TrophyIcon size={20} className="acc shrink-0" />
                  <div className="text-[14px] font-semibold acc">
                    {Gt.prs.reduce((a, o) => a + (o.types || [0]).length, 0)}
                    {Gt.prs.reduce((a, o) => a + (o.types || [0]).length, 0) > 1
                      ? ' records battus'
                      : ' record battu'}
                  </div>
                </div>
                <div className="space-y-2.5">
                  {Gt.prs.map((o, zi) => (
                    <div key={zi}>
                      <div className="text-[13px] font-semibold truncate">{o.name}</div>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {(
                          o.types || [
                            {
                              k: 'e',
                              v: $u(o.weight, o.reps),
                              d: 0,
                            },
                          ]
                        ).map((t) => (
                          <span
                            key={t.k}
                            className="text-[11.5px] rounded-full"
                            style={{
                              background: 'var(--surface)',
                              padding: '3px 9px',
                            }}
                          >
                            {t.k === 'w'
                              ? 'Charge max :'
                              : t.k === 'e'
                                ? '1RM estim\u00e9 :'
                                : 'Volume :'}{' '}
                            <span className="font-semibold">{zzPrF(t)}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {dt && (
              <div className="card p-3.5 mt-2.5 text-left flex items-center gap-3">
                <FlameIcon
                  size={22}
                  className="shrink-0"
                  style={{
                    color: '#E5A23D',
                  }}
                  fill={dt.met ? '#E5A23D' : 'none'}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold">
                    {dt.met
                      ? 'Objectif de la semaine atteint !'
                      : `${dt.done}/${dt.target} s\xE9ances cette semaine`}
                  </div>
                  <div
                    className="h-1.5 rounded-full overflow-hidden mt-1.5"
                    style={{
                      background: 'var(--surface2)',
                    }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, (dt.done / dt.target) * 100)}%`,
                        background: '#E5A23D',
                      }}
                    />
                  </div>
                </div>
                {$n > 0 && (
                  <div
                    className="text-[14px] font-semibold shrink-0"
                    style={{
                      color: '#E5A23D',
                    }}
                  >
                    {$n}
                    {' sem.'}
                  </div>
                )}
              </div>
            )}
            <button onClick={() => Zh(null)} className="btn-ac w-full py-3.5 mt-7">
              Continuer
            </button>
          </div>
        </div>
      )}
      {zzCopy &&
        (() => {
          let o = n.find((v) => v.id === zzCopy.programId),
            u = o && o.routines.find((v) => v.id === zzCopy.routineId);
          if (!o || !u) return null;
          let c = n.filter((v) => !v.solo && !v.fromCoach);
          return (
            <div
              className="fixed inset-0 z-[60] flex items-end justify-center"
              style={{
                background: 'var(--overlay)',
              }}
              onClick={() => zzSetCopy(null)}
            >
              <div
                className="w-full max-w-md p-5 pb-8"
                style={{
                  background: 'var(--surface)',
                  borderRadius: '22px 22px 0 0',
                  maxHeight: '85vh',
                  overflowY: 'auto',
                }}
                onClick={(v) => v.stopPropagation()}
              >
                <h2 className="text-lg font-semibold tracking-tight">Copier la séance</h2>
                <p className="text-[12px] sub mt-1 mb-3">
                  {'« '}
                  {u.name}
                  {' » · '}
                  {u.exercises.length}
                  {' exercice'}
                  {u.exercises.length > 1 ? 's' : ''}
                  {' · choisis le programme de destination.'}
                </p>
                {c.length ? (
                  <div className="space-y-1.5">
                    {c.map((v) => {
                      let k = v.forAthlete
                        ? (Je.find((P) => P.id === v.forAthlete) || {}).username
                        : null;
                      return (
                        <button
                          key={v.id}
                          onClick={() => zzCopyRt(o, u, v.id)}
                          className="w-full flex items-center justify-between rounded-xl px-3.5 py-3 text-left active-dim"
                          style={{
                            background: 'var(--surface2)',
                          }}
                        >
                          <div className="min-w-0 pr-2">
                            <div className="text-[14.5px] font-medium truncate">{v.name}</div>
                            <div className="text-[10.5px] faint">
                              {v.routines.length}
                              {' séance'}
                              {v.routines.length > 1 ? 's' : ''}
                              {k ? ` \xB7 athl\xE8te @${k}` : ''}
                              {v.id === o.id ? ' \xB7 ce programme' : ''}
                            </div>
                          </div>
                          <PlusIcon size={16} className="acc shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[12.5px] faint">
                    Aucun programme de destination — crée d'abord un programme.
                  </p>
                )}
                <div className="text-center pt-3">
                  <button onClick={() => zzSetCopy(null)} className="text-[13px] sub px-3 py-2">
                    Annuler
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      {na != null && (
        <div
          className="fixed inset-0 z-[70] flex flex-col safe-top"
          style={{
            background: 'var(--bg)',
          }}
        >
          <div className="flex-1 overflow-y-auto px-6 flex flex-col justify-center max-w-md mx-auto w-full">
            {na === 0 && (
              <div className="text-center">
                <div className="flex justify-center">
                  <FonteLogo bg={h.logoBg || '#0B0B0C'} fg={h.logoFg || '#FF4F33'} size={84} />
                </div>
                <h1 className="data text-[44px] mt-5 leading-none">FONTE</h1>
                <p className="text-[14.5px] sub mt-3 leading-relaxed">
                  Ton journal de muscu.
                  <br />
                  Simple, précis, à toi.
                </p>
                <div className="text-left mt-9">
                  <div className="lbl mb-2">Ton pays</div>
                  {zzCtySelect(h.country || guessCountry(), (v) => zzSetCountry(v, !0), {
                    width: '100%',
                  })}
                  <p className="text-[11px] faint mt-1.5 leading-relaxed">
                    Règle la langue et l'unité de poids. Modifiable ensuite dans Réglages.
                  </p>
                </div>
                <button
                  onClick={() => {
                    (h.country || zzSetCountry(guessCountry(), !0), fr(1));
                  }}
                  className="btn-ac w-full py-3.5 mt-6"
                >
                  Commencer
                </button>
              </div>
            )}
            {na === 1 && yf && (
              <div>
                <h2 className="text-[24px] font-bold tracking-tight mb-1.5">
                  Nouveau mot de passe
                </h2>
                <p className="text-[13px] sub mb-6 leading-relaxed">
                  Choisis un nouveau mot de passe pour ton compte, puis tu seras connecté.
                </p>
                <input
                  type="password"
                  value={_u}
                  onChange={(o) => gl(o.target.value)}
                  placeholder="Nouveau mot de passe (6+ caractères)"
                  className="tinput w-full mb-2"
                />
                {st && (
                  <p
                    className="text-[12px] mb-2 leading-snug"
                    style={{
                      color: st.ok ? 'var(--ac)' : '#E5484D',
                    }}
                  >
                    {st.text}
                  </p>
                )}
                <button
                  onClick={_x}
                  disabled={Rt}
                  className="btn-ac w-full py-3 disabled:opacity-50"
                >
                  {Rt ? '\u2026' : 'Valider et me connecter'}
                </button>
                <button
                  onClick={() => {
                    (hl(!1), gl(''), de(null));
                  }}
                  className="w-full text-center text-[12.5px] sub py-2.5 mt-1"
                >
                  Annuler
                </button>
              </div>
            )}
            {na === 1 && !yf && (
              <div>
                <h2 className="text-[24px] font-bold tracking-tight mb-1.5">
                  Ne perds jamais tes données
                </h2>
                <p className="text-[13px] sub mb-6 leading-relaxed">
                  Crée un compte pour sauvegarder tes séances dans le cloud et les retrouver sur
                  tous tes appareils.
                </p>
                <input
                  type="email"
                  inputMode="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  value={kr}
                  onChange={(o) => vf(o.target.value)}
                  placeholder="Email"
                  className="tinput w-full mb-2"
                />
                <input
                  type="password"
                  value={ml}
                  onChange={(o) => Ns(o.target.value)}
                  placeholder={bf === 'signup' ? 'Mot de passe (6+ caract\xE8res)' : 'Mot de passe'}
                  className="tinput w-full mb-2"
                />
                {st && (
                  <p
                    className="text-[12px] mb-2 leading-snug"
                    style={{
                      color: st.ok ? 'var(--ac)' : '#E5484D',
                    }}
                  >
                    {st.text}
                  </p>
                )}
                {bf === 'signup' ? (
                  <>
                    <button
                      onClick={Px}
                      disabled={Rt}
                      className="btn-ac w-full py-3 disabled:opacity-50"
                    >
                      {Rt ? '\u2026' : 'Cr\xE9er mon compte'}
                    </button>
                    <button
                      onClick={() => {
                        (Pu('signin'), de(null));
                      }}
                      className="w-full text-center text-[12.5px] sub py-2.5 mt-1"
                    >
                      {'Déjà un compte ? '}
                      <span className="acc font-medium">Se connecter</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={Tx}
                      disabled={Rt}
                      className="btn-ac w-full py-3 disabled:opacity-50"
                    >
                      {Rt ? '\u2026' : 'Se connecter'}
                    </button>
                    <button
                      onClick={Ax}
                      disabled={Rt}
                      className="w-full text-center text-[12px] sub py-2 mt-1"
                    >
                      Mot de passe oublié ?
                    </button>
                    <button
                      onClick={() => {
                        (Pu('signup'), de(null));
                      }}
                      className="w-full text-center text-[12.5px] sub py-2.5"
                    >
                      {'Pas de compte ? '}
                      <span className="acc font-medium">En créer un</span>
                    </button>
                  </>
                )}
              </div>
            )}
            {na === 2 && (
              <div>
                <h2 className="text-[24px] font-bold tracking-tight mb-1.5">Ton objectif hebdo</h2>
                <p className="text-[13px] sub mb-6 leading-relaxed">
                  Combien de séances par semaine ? Ta régularité sera suivie avec une série 🔥 à
                  maintenir.
                </p>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {[2, 3, 4, 5].map((o) => (
                    <button
                      key={o}
                      onClick={() => {
                        (b((u) => ({
                          ...u,
                          goal: {
                            type: 'count',
                            target: o,
                            programId: null,
                          },
                        })),
                          fr(3));
                      }}
                      className="card py-4 text-center active-dim"
                    >
                      <div className="data text-[26px]">{o}</div>
                      <div className="text-[11px] sub">séances / semaine</div>
                    </button>
                  ))}
                </div>
                <button onClick={() => fr(3)} className="w-full text-center text-[12px] faint py-2">
                  Pas d'objectif pour l'instant
                </button>
              </div>
            )}
            {na === 3 && (
              <div>
                <h2 className="text-[24px] font-bold tracking-tight mb-1.5">
                  Ton premier programme
                </h2>
                <p className="text-[13px] sub mb-6 leading-relaxed">
                  Crée ton programme d'entraînement, ou récupère celui d'un pote avec un code de
                  partage.
                </p>
                <button
                  onClick={() => {
                    (Uu(), at({}), Za('programs'), r('programs'));
                  }}
                  className="btn-ac w-full py-3.5 mb-2"
                >
                  Créer mon programme
                </button>
                <button
                  onClick={() => {
                    (Uu(), at({}), Za('programs'), r('programs'), Zo(!0), pu(''), ba(null));
                  }}
                  className="w-full py-3.5 rounded-xl text-[14px] font-medium mb-2"
                  style={{
                    background: 'var(--surface2)',
                    color: 'var(--text)',
                  }}
                >
                  J'ai un code de partage
                </button>
                <button onClick={Uu} className="w-full text-center text-[12px] faint py-2">
                  Plus tard
                </button>
              </div>
            )}
          </div>
          {na != null && na > 0 && (
            <div className="pb-8 flex justify-center gap-1.5">
              {[1, 2, 3].map((o) => (
                <span
                  key={o}
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    background: o <= na ? 'var(--ac)' : 'var(--surface2)',
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
      {zzMod && (
        <div
          className="fixed inset-0 z-[72] flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => {
            Lr || (zzSetMod(null), zzSetRep(null));
          }}
        >
          <div
            className="w-full max-w-md rounded-t-3xl p-5 pb-8"
            style={{
              background: 'var(--surface)',
              maxHeight: '88vh',
              overflowY: 'auto',
            }}
            onClick={(o) => o.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <Avatar src={zzMod.avatar} name={zzMod.username} size={40} />
              <div className="flex-1 min-w-0 text-[16px] font-semibold truncate">
                @{zzMod.username}
              </div>
              <button
                onClick={() => {
                  (zzSetMod(null), zzSetRep(null));
                }}
                className="sub p-1.5"
                aria-label="Fermer"
              >
                <XIcon size={18} />
              </button>
            </div>
            {as && !as.ok && (
              <p
                className="text-[12px] mb-3"
                style={{
                  color: '#E5484D',
                }}
              >
                {as.text}
              </p>
            )}
            {zzRep ? (
              <>
                <div className="lbl mb-2">Pourquoi signales-tu ce compte ?</div>
                <div className="space-y-1.5 mb-3">
                  {[
                    ['nom', 'Pseudo ou photo inappropri\u00e9s'],
                    ['spam', 'Spam ou faux compte'],
                    ['harcelement', 'Harc\u00e8lement ou insultes'],
                    ['autre', 'Autre raison'],
                  ].map(([k, lb]) => (
                    <button
                      key={k}
                      onClick={() =>
                        zzSetRep((q) => ({
                          ...q,
                          reason: k,
                        }))
                      }
                      className="w-full flex items-center justify-between rounded-xl px-4 py-3 text-left text-[14px] active-dim"
                      style={
                        zzRep.reason === k
                          ? {
                              background: 'var(--hl-b)',
                              color: 'var(--ac)',
                            }
                          : {
                              background: 'var(--surface2)',
                            }
                      }
                      aria-pressed={zzRep.reason === k}
                    >
                      {lb}
                      {zzRep.reason === k && <CheckIcon size={16} strokeWidth={3} />}
                    </button>
                  ))}
                </div>
                <textarea
                  value={zzRep.details}
                  onChange={(o) =>
                    zzSetRep((q) => ({
                      ...q,
                      details: o.target.value.slice(0, 500),
                    }))
                  }
                  rows={3}
                  placeholder="Détails (optionnel)"
                  className="tinput w-full resize-none text-[14px] mb-3"
                />
                <button
                  onClick={() =>
                    zzSetRep((q) => ({
                      ...q,
                      block: !q.block,
                    }))
                  }
                  className="w-full flex items-center justify-between py-2 mb-3 text-[14px] text-left"
                  aria-pressed={!!zzRep.block}
                >
                  Bloquer aussi cet utilisateur
                  <span
                    className="rounded-full flex items-center justify-center shrink-0"
                    style={
                      zzRep.block
                        ? {
                            width: 22,
                            height: 22,
                            background: 'var(--ac)',
                            color: 'var(--onac)',
                          }
                        : {
                            width: 22,
                            height: 22,
                            border: '1.5px solid var(--hairline2)',
                          }
                    }
                  >
                    {zzRep.block && <CheckIcon size={13} strokeWidth={3} />}
                  </span>
                </button>
                <button
                  onClick={zzReport}
                  disabled={Lr || !zzRep.reason}
                  className="btn-ac w-full py-3 disabled:opacity-50"
                >
                  {Lr ? '\u2026' : 'Envoyer le signalement'}
                </button>
                <p className="text-[11.5px] sub mt-3 leading-relaxed">
                  Il ne sait pas que tu l'as signalé. Les comptes qui ne respectent pas les règles
                  sont supprimés.
                </p>
                <button
                  onClick={() => zzSetRep(null)}
                  className="w-full text-center text-[13px] sub py-2.5 mt-1"
                >
                  Retour
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    (gt(null),
                      zzSetRep({
                        reason: null,
                        details: '',
                        block: !0,
                      }));
                  }}
                  className="w-full rounded-xl px-4 py-3.5 text-left text-[14px] font-medium mb-2 active-dim"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  Signaler ce compte
                </button>
                <ConfirmButton
                  onConfirm={() => zzBlock(zzMod)}
                  className="w-full rounded-xl px-4 py-3.5 text-left text-[14px] font-medium active-dim"
                  style={{
                    background: 'var(--surface2)',
                    color: '#E5484D',
                  }}
                  label="Touche encore pour bloquer"
                >
                  Bloquer
                </ConfirmButton>
                <p className="text-[11.5px] sub mt-3 leading-relaxed">
                  Bloquer retire cet utilisateur de tes amis et met fin au coaching entre vous. Il
                  ne peut plus t'ajouter ni te proposer de coaching. Il n'est pas prévenu.
                </p>
                <button
                  onClick={() => {
                    (zzSetMod(null), zzSetRep(null));
                  }}
                  className="w-full text-center text-[13px] sub py-2.5 mt-2"
                >
                  Annuler
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {Jc && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => {
            (Qc(null), el(null));
          }}
        >
          <div
            className="w-full max-w-md rounded-t-3xl p-5 pb-8"
            style={{
              background: 'var(--surface)',
              maxHeight: '85vh',
              overflowY: 'auto',
            }}
            onClick={(o) => o.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-lg font-semibold tracking-tight flex items-center gap-2">
                <Share2Icon size={17} className="acc" />
                {' Partager'}
              </h2>
              <button
                onClick={() => {
                  (Qc(null), el(null));
                }}
                className="sub p-1.5"
              >
                <XIcon size={18} />
              </button>
            </div>
            <p className="text-[12.5px] sub mb-3 leading-relaxed">
              {'Voici le code de « '}
              <span className="text-[var(--text)] font-medium">{uw}</span>
              {
                ' ». Envoie-le à ton pote (SMS, WhatsApp…). Il le colle dans son app via Programmes → Importer, et il récupère le programme avec tous les exercices.'
              }
            </p>
            <textarea
              readOnly
              value={Jc}
              onClick={(o) => o.target.select()}
              rows={5}
              className="tinput w-full resize-none text-[11px] leading-snug"
              style={{
                fontFamily: 'monospace',
                wordBreak: 'break-all',
              }}
            />
            <button
              onClick={Gw}
              className="btn-ac w-full py-3 mt-3 flex items-center justify-center gap-2"
            >
              <ClipboardListIcon size={15} /> {cw || 'Copier le code'}
            </button>
          </div>
        </div>
      )}
      {Yh && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => Zo(!1)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl p-5 pb-8"
            style={{
              background: 'var(--surface)',
              maxHeight: '85vh',
              overflowY: 'auto',
            }}
            onClick={(o) => o.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-lg font-semibold tracking-tight flex items-center gap-2">
                <DownloadIcon size={17} className="acc" />
                {' Importer un programme'}
              </h2>
              <button onClick={() => Zo(!1)} className="sub p-1.5">
                <XIcon size={18} />
              </button>
            </div>
            <p className="text-[12.5px] sub mb-3 leading-relaxed">
              Colle ici le code que ton pote t'a envoyé. Le programme, ses exercices et ses muscles
              s'ajouteront à ton app sans rien écraser.
            </p>
            <textarea
              autoFocus
              value={Yc}
              onChange={(o) => {
                (pu(o.target.value), ba(null));
              }}
              rows={5}
              placeholder="Colle le code FONTE1:… ici"
              className="tinput w-full resize-none text-[12px] leading-snug"
              style={{
                fontFamily: 'monospace',
                wordBreak: 'break-all',
              }}
            />
            {On && (
              <p
                className="text-[12px] mt-2"
                style={{
                  color: On.ok ? 'var(--ac)' : '#E5484D',
                }}
              >
                {On.text}
              </p>
            )}
            <button
              onClick={Ww}
              disabled={!Yc.trim()}
              className="btn-ac w-full py-3 mt-3 disabled:opacity-40"
            >
              Importer
            </button>
          </div>
        </div>
      )}
      {!Yh && On && (On.ok || On.warn) && (
        <div
          className="fixed left-0 right-0 z-[70] flex justify-center px-5"
          style={{
            bottom: 'calc(env(safe-area-inset-bottom, 0px) + 72px)',
          }}
          onClick={() => ba(null)}
        >
          <div
            className="max-w-md w-full rounded-xl px-4 py-3 text-[13px] text-center"
            style={
              On.warn
                ? {
                    background: '#E5484D',
                    color: '#FFFFFF',
                  }
                : {
                    background: 'var(--ac)',
                    color: 'var(--onac)',
                  }
            }
          >
            {On.text}
          </div>
        </div>
      )}
      {cr && (
        <div
          className="fixed inset-0 z-40 flex flex-col"
          style={{
            background: 'var(--bg)',
          }}
        >
          <div className="app-scroll flex-1 overflow-y-auto">
            <div className="max-w-md mx-auto px-5 pt-5 pb-32">
              <button
                onClick={() => fu(null)}
                className="flex items-center gap-1 text-[13px] sub mb-4"
              >
                <ChevronLeftIcon size={15} />
                {' Annuler'}
              </button>
              <h1
                className="data font-bold uppercase tracking-tight leading-[0.9] mb-1"
                style={{
                  fontSize: 'clamp(28px, 7.5vw, 38px)',
                }}
              >
                Remplacer
              </h1>
              <p className="text-[12px] sub mb-4">Choisis l'exercice qui prend la place.</p>
              <AddExerciseSheet
                exercises={O}
                muscles={oa}
                onAddMuscle={rs}
                equips={zzEqAll}
                onAddEquip={zzAddEq}
                showRpe={h.showRpe}
                recent={zzRecOf(O)}
                onPick={(o, u, c, p) => ak(o, u, c, p)}
                onCancel={() => fu(null)}
              />
            </div>
          </div>
        </div>
      )}
      {Tn === 'workout' && d && (
        <ReorderList
          title="Réorganiser"
          initial={d.exercises.map((o) => ({
            id: o.id,
            name: o.name,
            sub:
              o.kind === 'cardio'
                ? cardioTypeLabel(o.cardioType)
                : o.kind !== 'timed' && o.kind !== 'rotation'
                  ? zzEqL((zzLibR(o) || o).equip)
                  : null,
          }))}
          onApply={jf}
          onClose={() => Cs(null)}
        />
      )}
      {Tn === 'routine' && ve && Q && (
        <ReorderList
          title="Réorganiser"
          initial={ve.exercises.map((o, u) => ({
            id: 'r' + u,
            name: o.name,
            sub:
              o.kind === 'cardio'
                ? cardioTypeLabel(o.cardioType)
                : o.kind !== 'timed' && o.kind !== 'rotation'
                  ? zzEqL((zzLibR(o) || o).equip)
                  : null,
          }))}
          onApply={jf}
          onClose={() => Cs(null)}
        />
      )}
      {Tn === 'routines' && Q && (
        <ReorderList
          title="Ordre des séances"
          initial={Q.routines.map((o, u) => ({
            id: 'rt' + u,
            name: o.name,
            sub: `${o.exercises.length} exo${o.exercises.length > 1 ? 's' : ''}`,
          }))}
          onApply={jf}
          onClose={() => Cs(null)}
        />
      )}
      {Fn && (
        <div
          className="fixed inset-0 z-50 flex flex-col"
          style={{
            background: 'rgba(0,0,0,0.93)',
          }}
          onClick={() => Su(null)}
        >
          <div
            className="flex items-center justify-between px-5 py-4"
            onClick={(o) => o.stopPropagation()}
          >
            <span
              className="text-[13px]"
              style={{
                color: '#fff',
              }}
            >
              {Ds ? formatLongDate(Ds.date) : ''}
            </span>
            <button
              onClick={() => Su(null)}
              style={{
                color: '#fff',
              }}
            >
              <XIcon size={20} />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center px-3 min-h-0">
            {Ba[Fn] && (
              <img
                src={Ba[Fn]}
                alt=""
                className="max-w-full max-h-full object-contain rounded-xl"
                onClick={(o) => o.stopPropagation()}
              />
            )}
          </div>
          <div className="py-4 px-5 text-center" onClick={(o) => o.stopPropagation()}>
            {Ds && (
              <div className="mb-3">
                {Ds.weight != null && (
                  <div
                    className="data text-2xl"
                    style={{
                      color: '#fff',
                    }}
                  >
                    {Ds.weight}{' '}
                    <span
                      className="text-sm"
                      style={{
                        color: '#bbb',
                      }}
                    >
                      {Me}
                    </span>
                  </div>
                )}
                {Object.keys(Ds.vals || {}).length > 0 && (
                  <div
                    className="text-[12px] mt-1"
                    style={{
                      color: '#bbb',
                    }}
                  >
                    {BODY_MEASURES.filter((o) => Ds.vals[o.id] != null)
                      .map((o) => `${o.l} ${Ds.vals[o.id]}`)
                      .join(' \xB7 ')}
                  </div>
                )}
              </div>
            )}
            <ConfirmButton
              onConfirm={() => xk(Fn)}
              className="text-[13px]"
              label="Supprimer cette photo ?"
            >
              <span
                style={{
                  color: '#FF6B6B',
                }}
              >
                Supprimer
              </span>
            </ConfirmButton>
          </div>
        </div>
      )}
      {tg && d && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => pr(!1)}
        >
          <div
            className="w-full max-w-md p-5 pb-8 overflow-y-auto"
            style={{
              background: 'var(--surface)',
              borderRadius: '22px 22px 0 0',
              maxHeight: '88vh',
            }}
            onClick={(o) => o.stopPropagation()}
          >
            <h2 className="text-lg font-semibold tracking-tight mb-4">Terminer la séance ?</h2>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                {
                  v: formatDuration(Fa - d.startTime),
                  l: 'Dur\xE9e',
                },
                {
                  v: String(Gn.sets),
                  l: 'Blocs \u2713',
                },
                Gn.volume > 0 || Gn.timeSec === 0
                  ? {
                      v: Math.round(Gn.volume).toLocaleString(locale()),
                      l: `Volume ${Me}`,
                    }
                  : {
                      v: formatMinSec(Gn.timeSec),
                      l: 'Temps',
                    },
              ].map((o) => (
                <div
                  key={o.l}
                  className="rounded-2xl p-3 text-center"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  <div className="data text-xl tabular-nums">{o.v}</div>
                  <div className="lbl mt-1">{o.l}</div>
                </div>
              ))}
            </div>
            {(() => {
              let o = 0,
                u = 0;
              d.exercises.forEach((p) => {
                p.sets.forEach((m) => {
                  m.done || (Of(m, p.kind) ? o++ : u++);
                });
              });
              let c = u > 0 && d.routineId;
              return o === 0 && !c ? null : (
                <div className="mb-4 space-y-2">
                  {o > 0 && (
                    <div
                      className="flex items-center justify-between gap-3 rounded-2xl p-3.5"
                      style={{
                        background: 'color-mix(in srgb, var(--ac) 10%, var(--surface2))',
                      }}
                    >
                      <div className="pr-1">
                        <div className="text-[14px] font-medium">
                          {'Valider '}
                          {o}
                          {' série'}
                          {o > 1 ? 's' : ''}
                          {' remplie'}
                          {o > 1 ? 's' : ''}
                        </div>
                        <div className="text-[11px] sub mt-0.5">
                          Tu as saisi ces séries sans les cocher. Les enregistrer comme faites ?
                        </div>
                      </div>
                      <Toggle value={tf} onChange={af} />
                    </div>
                  )}
                  {c && (
                    <div
                      className="flex items-center gap-2.5 rounded-2xl p-3 text-[12.5px]"
                      style={{
                        background: 'var(--surface2)',
                      }}
                    >
                      <MinusIcon
                        size={15}
                        className="shrink-0"
                        style={{
                          color: '#E5A23D',
                        }}
                      />
                      <span className="sub">
                        {'Il te manque '}
                        <span
                          className="font-semibold"
                          style={{
                            color: 'var(--text)',
                          }}
                        >
                          {u}
                        </span>
                        {' série'}
                        {u > 1 ? 's' : ''}
                        {' prévue'}
                        {u > 1 ? 's' : ''}
                        {' au programme.'}
                      </span>
                    </div>
                  )}
                </div>
              );
            })()}
            {Ms &&
              (() => {
                let o = nk();
                return (
                  <div
                    className="rounded-2xl p-3.5 mb-4"
                    style={{
                      background: 'var(--surface2)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="pr-1">
                        <div className="text-[14px]">Mettre à jour le modèle</div>
                        <div className="text-[11px] sub mt-0.5">
                          {'Appliquer ces changements à « '}
                          {d.name}
                          {' »'}
                          {d.program ? ` dans ${d.program}` : ''}
                          {' ?'}
                        </div>
                      </div>
                      <Toggle value={sg} onChange={rf} />
                    </div>
                    {o.length > 0 && (
                      <div
                        className="mt-3 pt-2.5 space-y-1"
                        style={{
                          borderTop: '1px solid var(--hairline)',
                        }}
                      >
                        {o.map((u, c) => (
                          <div key={c} className="flex items-start gap-2 text-[11.5px]">
                            <span
                              className="shrink-0 font-bold data"
                              style={{
                                color:
                                  u.t === 'add'
                                    ? 'var(--ac)'
                                    : u.t === 'del'
                                      ? '#E5484D'
                                      : 'var(--faint)',
                              }}
                            >
                              {u.t === 'add' ? '+' : u.t === 'del' ? '\u2212' : '~'}
                            </span>
                            <span className="sub">{u.s}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            {h.reviewsOn && (
              <div className="mb-4">
                <div className="lbl mb-1.5">Bilan de séance (optionnel)</div>
                <textarea
                  value={ag}
                  onChange={(o) => sf(o.target.value)}
                  rows={2}
                  className="tinput w-full resize-none"
                  placeholder="Ressenti, points à retravailler…"
                />
              </div>
            )}
            {(() => {
              let o = tf && d.exercises.some((c) => c.sets.some((p) => !p.done && Of(p, c.kind))),
                u = Gn.sets === 0 && !o;
              return (
                <>
                  {u && (
                    <p className="text-xs sub mb-3">
                      Aucune série validée — rien à enregistrer pour l'instant.
                    </p>
                  )}
                  <button
                    onClick={ok}
                    disabled={u}
                    className="btn-ac w-full py-3.5 text-[15px] disabled:opacity-40 mb-2"
                  >
                    Enregistrer
                  </button>
                </>
              );
            })()}
            <button
              onClick={() => pr(!1)}
              className="w-full py-3 rounded-full text-[14px] font-medium"
              style={{
                background: 'var(--surface2)',
              }}
            >
              Continuer la séance
            </button>
            <div className="text-center mt-3">
              <ConfirmButton
                onConfirm={cx}
                className="text-xs faint py-2 px-4"
                label="Abandonner sans enregistrer ?"
              >
                Abandonner la séance
              </ConfirmButton>
            </div>
          </div>
        </div>
      )}
      {ig && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center px-6"
          style={{
            background: 'var(--overlay)',
          }}
        >
          <div
            className="w-full max-w-sm p-5 rounded-3xl"
            style={{
              background: 'var(--surface)',
            }}
          >
            <h2 className="text-lg font-semibold tracking-tight mb-1">Séance déjà en cours</h2>
            <p className="text-[13px] sub mb-5">
              {'« '}
              {d?.name}
              {' » est en cours depuis '}
              {formatDuration(Fa - (d?.startTime || Fa))}. La remplacer effacera sa saisie.
            </p>
            <button
              onClick={() => {
                (hr(!1), _f('carnet'), r('workout'), vu(null));
              }}
              className="btn-ac w-full py-3 text-[14px] mb-2"
            >
              Reprendre la séance en cours
            </button>
            <button
              onClick={() => {
                (g(ig), vu(null), hr(!1), _f('carnet'), r('workout'));
              }}
              className="w-full py-3 rounded-full text-[14px] font-medium mb-1"
              style={{
                background: 'var(--surface2)',
              }}
            >
              Remplacer par la nouvelle
            </button>
            <button onClick={() => vu(null)} className="w-full py-2.5 text-[13px] sub">
              Annuler
            </button>
          </div>
        </div>
      )}
      {d && (sl || a !== 'workout') && (
        <button
          onClick={() => {
            ((zzRet.current =
              Kt !== 'carnet' || a !== 'workout'
                ? {
                    k: Kt,
                    t: a,
                  }
                : null),
              _f('carnet'),
              hr(!1),
              r('workout'));
          }}
          className="fixed left-0 right-0 z-30 px-4 active-dim"
          style={{
            bottom: 'calc(env(safe-area-inset-bottom, 0px) + 76px)',
          }}
        >
          <div className="navbar max-w-md mx-auto flex items-center gap-3 px-4 py-2.5">
            <span
              className="rec-dot w-2 h-2 rounded-full shrink-0"
              style={{
                background: 'var(--ac)',
              }}
            />
            <div className="min-w-0 flex-1 text-left">
              <div className="text-[13px] font-semibold truncate">{d.name}</div>
              <div className="text-[10.5px] sub">Séance en cours — toucher pour reprendre</div>
            </div>
            <span className="data text-[17px] tabular-nums acc shrink-0">
              {formatDuration(Fa - d.startTime)}
            </span>
          </div>
        </button>
      )}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none"
        style={{
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 10px)',
        }}
      >
        <div className="max-w-md mx-auto px-4">
          <div className="navbar pointer-events-auto flex items-stretch px-1">
            {pL.map((o) => {
              let U_ = o.icon,
                c = a === o.id;
              return (
                <button
                  key={o.id}
                  onClick={() => {
                    (r(o.id), va(!1), ya(null), cg(null), gr(null), vr(null));
                  }}
                  className="relative flex-1 flex flex-col items-center gap-[3px] pt-2 pb-2"
                  style={{
                    color: c ? 'var(--ac)' : 'var(--faint)',
                  }}
                >
                  <span
                    className="nav-ico relative"
                    style={
                      c
                        ? {
                            background: 'color-mix(in srgb, var(--ac) 14%, transparent)',
                          }
                        : {}
                    }
                  >
                    <U_ size={19} strokeWidth={c ? 2.3 : 1.8} />
                    {o.id === 'workout' && d && !c && (
                      <span
                        className="rec-dot absolute -top-0.5 right-1 w-1.5 h-1.5 rounded-full"
                        style={{
                          background: 'var(--ac)',
                        }}
                      />
                    )}
                    {(() => {
                      let p =
                        o.id === 'profile'
                          ? Se.friends
                          : o.id === 'programs'
                            ? Se.progs
                            : o.id === 'athletes'
                              ? Se.athMsgs
                              : o.id === 'mycoach'
                                ? Se.msgs + Se.requests
                                : 0;
                      return p <= 0 ? null : (
                        <span
                          className="absolute -top-1 right-0 min-w-[15px] h-[15px] px-1 rounded-full flex items-center justify-center text-[9px] font-bold"
                          style={{
                            background: 'var(--ac)',
                            color: 'var(--onac)',
                          }}
                        >
                          {p}
                        </span>
                      );
                    })()}
                  </span>
                  <span className="text-[9px] font-semibold tracking-wide">{o.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
