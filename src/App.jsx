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
  let [isLoaded, setIsLoaded] = useState(false);
  let [tab, setTab] = useState('workout');
  let [programs, setPrograms] = useState([]);
  let [history, setHistory] = useState([]);
  let [blockedUsers, setBlockedUsers] = useState([]);
  let [zzMod, zzSetMod] = useState(null);
  let [zzRep, zzSetRep] = useState(null);
  let zzBlR = useRef(new Set());
  let [activeSession, setActiveSession] = useState(null);
  let [settings, setSettings] = useState(DEFAULT_SETTINGS);
  i18n.set(
    settings && settings.langPick && settings.langPick !== 'auto'
      ? settings.langPick
      : settings && settings.lang,
    settings && settings.country,
  );
  let zzLS = 0;
  let [body, setBody] = useState({
    entries: [],
  });
  let [exerciseNotes, setExerciseNotes] = useState({});
  let [zzAlim, zzSetAlim] = useState(false);
  let [zzTour, zzSetTour] = useState(null);
  let [kcalLog, setKcalLog] = useState({});
  let [zzKSel, zzSetKSel] = useState(null);
  let [zzKHist, zzSetKHist] = useState(false);
  let [zzKOff, zzSetKOff] = useState(0);
  let [reviews, setReviews] = useState([]);
  let [monthReviews, setMonthReviews] = useState([]);
  let [E, z] = useState(null);
  let [V, W] = useState('week');
  let [J, ne] = useState('week');
  let [ae, ue] = useState({});
  let [exercises, setExercises] = useState([]);
  let [muscles, setMuscles] = useState([]);
  let [equipments, setEquipments] = useState([]);
  let [coachLibrary, setCoachLibrary] = useState({});
  let [zzEqAdd, zzSetEqAdd] = useState(false);
  let [zzEqTxt, zzSetEqTxt] = useState('');
  let [it, Y] = useState(false);
  let [je, tt] = useState('');
  let [Ls, at] = useState({});
  let [ow, lw] = useState(null);
  let [Fa, iw] = useState(Date.now());
  let [Qh, va] = useState(false);
  let [cr, fu] = useState(null);
  let [Ln, Qo] = useState(null);
  let [Xc, Yo] = useState(null);
  let [Jc, Qc] = useState(null);
  let [uw, dw] = useState('');
  let [Yh, Zo] = useState(false);
  let [na, fr] = useState(null);
  let [Gt, Zh] = useState(null);
  let [Yc, pu] = useState('');
  let [cw, el] = useState(null);
  let [Cn, Sn] = useState(null);
  let [Nn, tl] = useState(null);
  let [Zc, mu] = useState(null);
  let [zzRtEd, zzSetRtEd] = useState(null);
  let [ef, eg] = useState('week');
  let [In, al] = useState(null);
  let [tg, pr] = useState(false);
  let [mr, hu] = useState(null);
  let [sl, hr] = useState(false);
  let [tf, af] = useState(true);
  let [ag, sf] = useState('');
  let [sg, rf] = useState(false);
  let [rg, gu] = useState('1');
  let [ng, xu] = useState('30');
  let [og, _n] = useState('');
  let [lg, Pn] = useState('');
  let [ig, vu] = useState(null);
  let [ug, gr] = useState(null);
  let [fw, rl] = useState(null);
  let [dg, nf] = useState('');
  let [ze, ya] = useState(null);
  let [Tn, Cs] = useState(null);
  let [pw, cg] = useState(null);
  let [bI, wI] = useState('sessions');
  let [of, An] = useState(null);
  let [fg, yu] = useState({});
  let [bu, pg] = useState(false);
  let [mw, hw] = useState(() => {
    let o = new Date();
    return new Date(o.getFullYear(), o.getMonth(), 1);
  });
  let [Oa, wu] = useState(null);
  let [En, nl] = useState(null);
  let [lf, gw] = useState(false);
  let [xw, uf] = useState(false);
  let [vw, ku] = useState(false);
  let [ol, He] = useState(null);
  let te = useMemo(() => {
    let o = settings.tdee || {};
    let u = parseFloat(String(o.weight ?? '').replace(',', '.'));
    let c = settings.unit === 'lb' ? u * 0.45359 : u;
    let p = parseFloat(o.age);
    let m = parseFloat(o.height);
    let x = parseFloat(String(o.bf ?? '').replace(',', '.'));
    if (!(c > 0) || !(p > 0) || !(m > 0)) {
      return null;
    }
    let w;
    if (x > 0 && x < 70) {
      w = 370 + c * 21.6 * (1 - x / 100);
    } else {
      w =
        (o.gender || 'm') === 'f' ? c * 10 + m * 6.25 - p * 5 - 161 : c * 10 + m * 6.25 - p * 5 + 5;
    }
    let zN0 = Math.round(w * (ACTIVITY_LEVELS[o.activity ?? 1] || ACTIVITY_LEVELS[1]).m);
    let zAd =
      (settings.adaptMod ?? true) &&
      settings.kcalOn !== false &&
      settings.alimOn !== false &&
      o.adaptOn &&
      o.adaptKcal > 0;
    let N = zAd ? Math.round(o.adaptKcal) : zN0;
    let _ = o.scenario || 'maintain';
    let v = N + gapOf(o, N);
    let k = MACRO_SPLITS.find(($) => $.id === (o.diet || 'moderate')) || MACRO_SPLITS[0];
    let P = x > 0 && x < 70 ? c * (1 - x / 100) : null;
    let A;
    let R;
    let q;
    let F = 0;
    let re = null;
    if (k.id === 'prot2') {
      let $ = o.protOnLean && P ? P : c;
      A = Math.round($ * 2);
      q = Math.round((v * 0.22) / 9);
      let ee = v - A * 4 - q * 9;
      R = Math.max(0, Math.round(ee / 4));
      if (ee < 0) {
        F = -ee;
      }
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
      };
      let ee = (Ne) => {
        let Xn = $[Ne] || {};
        let Wf = parseFloat(String(Xn.v ?? '').replace(',', '.'));
        if (Wf > 0) {
          if (Xn.mode === 'gkg') {
            return Math.round((Xn.onLean && P ? P : c) * Wf);
          } else {
            return Math.round((v * (Wf / 100)) / KCAL_PER_GRAM[Ne]);
          }
        } else {
          return 0;
        }
      };
      let H = ['prot', 'carb', 'fat'].find((Ne) => ($[Ne] || {}).mode === 'rest');
      let se = {
        prot: 0,
        carb: 0,
        fat: 0,
      };
      ['prot', 'carb', 'fat'].forEach((Ne) => {
        if (Ne !== H) {
          se[Ne] = ee(Ne);
        }
      });
      let Ce = ['prot', 'carb', 'fat'].reduce((Ne, Xn) => Ne + se[Xn] * KCAL_PER_GRAM[Xn], 0);
      if (H) {
        let Ne = v - Ce;
        se[H] = Math.max(0, Math.round(Ne / KCAL_PER_GRAM[H]));
        if (Ne < 0) {
          F = -Ne;
        }
      } else {
        let Ne = Ce - v;
        if (Math.abs(Ne) > 20) {
          F = Ne;
        }
      }
      A = se.prot;
      R = se.carb;
      q = se.fat;
      re = H;
    } else {
      A = Math.round((v * (k.p / 100)) / 4);
      R = Math.round((v * (k.c / 100)) / 4);
      q = Math.round((v * (k.f / 100)) / 9);
    }
    let we = A * 4 + R * 4 + q * 9;
    let fe = ($, ee) => (v > 0 ? Math.round((($ * KCAL_PER_GRAM[ee]) / v) * 100) : 0);
    let Z = [];
    if (k.id === 'custom' || k.id === 'prot2') {
      let $ = c > 0 ? A / c : 0;
      let ee = v > 0 ? ((q * 9) / v) * 100 : 0;
      if ($ > 0 && $ < MACRO_LIMITS.protMin) {
        Z.push({
          k: 'prot',
          type: 'low',
          txt: `Prot\xE9ines \xE0 ${$.toFixed(1)} g/kg \u2014 sous le plancher de ${MACRO_LIMITS.protMin} g/kg`,
        });
      }
      if ($ > MACRO_LIMITS.protMax) {
        Z.push({
          k: 'prot',
          type: 'high',
          txt: `Prot\xE9ines \xE0 ${$.toFixed(1)} g/kg \u2014 au-del\xE0 de ${MACRO_LIMITS.protMax} g/kg, sans b\xE9n\xE9fice de plus`,
        });
      }
      if (ee > 0 && ee < MACRO_LIMITS.fatMinPct) {
        Z.push({
          k: 'fat',
          type: 'low',
          txt: `Lipides \xE0 ${Math.round(ee)} % \u2014 sous le seuil hormonal de ${MACRO_LIMITS.fatMinPct} %`,
        });
      }
      if (ee > MACRO_LIMITS.fatMaxPct) {
        Z.push({
          k: 'fat',
          type: 'high',
          txt: `Lipides \xE0 ${Math.round(ee)} % \u2014 au-del\xE0 de ${MACRO_LIMITS.fatMaxPct} %, tes glucides s'effondrent`,
        });
      }
      if (F > 0) {
        Z.push({
          k: 'kcal',
          type: 'over',
          txt: `D\xE9passe ta cible de ${Math.round(F)} kcal`,
        });
      }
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
  }, [settings.tdee, settings.unit, settings.adaptMod, settings.kcalOn, settings.alimOn]);
  let mg = () => {
    let o = te;
    if (!o) {
      return;
    }
    let { kg: u, target } = o;
    let p = MACRO_LIMITS;
    let m = settings.tdee?.custom || {
      prot: {
        mode: 'gkg',
      },
      fat: {
        mode: 'pct',
      },
      carb: {
        mode: 'rest',
      },
    };
    let x = (A) => (m[A] || {}).mode || (A === 'carb' ? 'rest' : 'pct');
    let w = Math.min(u * p.protMax, Math.max(u * p.protMin, o.prot));
    let N = Math.min(
      target * (p.fatMaxPct / 100),
      Math.max(target * (p.fatMinPct / 100), o.fat * 9),
    );
    let _ = target - w * 4 - N;
    if (_ < 0) {
      N = target * (p.fatMinPct / 100);
      _ = target - w * 4 - N;
    }
    if (_ < 0) {
      w = u * p.protMin;
      _ = target - w * 4 - N;
    }
    let v = Math.max(0, _ / 4);
    let k = (A, R) =>
      x(A) === 'gkg'
        ? u > 0
          ? Math.round((R / u) * 10) / 10
          : 0
        : target > 0
          ? Math.round(((R * KCAL_PER_GRAM[A]) / target) * 100)
          : 0;
    let P = {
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
    if (!['prot', 'carb', 'fat'].some((A) => P[A].mode === 'rest')) {
      P.carb = {
        mode: 'rest',
      };
    }
    setSettings((A) => ({
      ...A,
      tdee: {
        ...(A.tdee || {}),
        diet: 'custom',
        custom: P,
      },
    }));
  };
  let hg = () => {
    if (!settings.tdee?.weight) {
      let o = (body.entries || [])
        .filter((u) => u.weight != null && u.weight !== '')
        .sort((u, c) => c.date - u.date)[0];
      if (o) {
        setSettings((u) => ({
          ...u,
          tdee: {
            ...(u.tdee || {}),
            weight: String(o.weight),
          },
        }));
      }
    }
    uf(true);
  };
  let [yw, bw] = useState(() => {
    let o = new Date();
    return new Date(o.getFullYear(), o.getMonth(), 1);
  });
  let [xr, gg] = useState(null);
  let [df, Za] = useState('programs');
  let [xg, ww] = useState('');
  let [kI, vr] = useState(null);
  let [es, Rn] = useState(null);
  let [vg, yg] = useState('');
  let [cf, Mn] = useState(false);
  let [kw, ll] = useState(false);
  let [bg, il] = useState(null);
  let [Ss, Lu] = useState('all');
  let [Cu, wg] = useState(10);
  let [yr, Dn] = useState({});
  let ff = useRef(false);
  let br = useRef(0);
  let pf = useRef(false);
  let [kg, ul] = useState(false);
  let [Lw, mf] = useState(false);
  let [Ba, dl] = useState({});
  let [Fn, Su] = useState(null);
  let [Lg, Nu] = useState(false);
  let [be, Xe] = useState(null);
  let [Cg, hf] = useState([]);
  let [Cw, Sg] = useState([]);
  let [Sw, Ng] = useState(false);
  let [On, ba] = useState(null);
  let [user, setUser] = useState(null);
  let [Rt, ut] = useState(false);
  let [st, de] = useState(null);
  let [gf, Bn] = useState(null);
  let [Ig, Iu] = useState(false);
  let [xf, ja] = useState('idle');
  let cl = useRef(false);
  let fl = useRef('');
  let pl = useRef(null);
  let [kr, vf] = useState('');
  let [ml, Ns] = useState('');
  let [yf, hl] = useState(false);
  let [_u, gl] = useState('');
  let [bf, Pu] = useState('signin');
  let Tu = useRef(null);
  let [rt, Au] = useState(null);
  let [Is, jn] = useState({
    username: '',
    avatar: '',
  });
  let [ts, _g] = useState([]);
  let [Eu, Pg] = useState([]);
  let [wf, Tg] = useState([]);
  let [Ag, Nw] = useState('');
  let [Eg, Ru] = useState([]);
  let [Lr, wa] = useState(false);
  let [as, gt] = useState(null);
  let [Mu, Cr] = useState('list');
  let [Du, Rg] = useState(null);
  let [za, xl] = useState(null);
  let [Iw, Mg] = useState(false);
  let [_s, Fu] = useState('workouts');
  let [vl, Dg] = useState('all');
  let [kf, Fg] = useState('');
  let [_w, Og] = useState(null);
  let [yl, Lf] = useState([]);
  let Sr = useRef(null);
  let [Je, Bg] = useState([]);
  let [xe, jg] = useState(null);
  let [zn, zg] = useState([]);
  let [Cf, qg] = useState([]);
  let [Ug, Pw] = useState('');
  let [$g, Ou] = useState([]);
  let [Sf, Ve] = useState(null);
  let [Nf, Ps] = useState(false);
  let [If, Hg] = useState('athletes');
  let [qn, bl] = useState(null);
  let Nr = useRef(null);
  let [Tw, wl] = useState(false);
  let [Aw, ka] = useState(false);
  let [space, setSpace] = useState('carnet');
  let [seen, setSeen] = useState({});
  let [Bu, Af] = useState([]);
  let [kl, Ef] = useState('');
  let [Vg, Wg] = useState(false);
  let [Ew, Ll] = useState(0);
  let [ss, ju] = useState({});
  let [Cl, Ts] = useState(false);
  let [Rw, Gg] = useState(null);
  let [zzExoMus, zzSetExoMus] = useState(null);
  let [zzNmDraft, zzSetNmDraft] = useState(null);
  let [zzChat, zzSetChat] = useState(null);
  let [zzCopy, zzSetCopy] = useState(null);
  let [zzOlder, zzSetOlder] = useState(false);
  let [zzMore, zzSetMore] = useState(false);
  let [zzUp, zzSetUp] = useState(false);
  let [zzLb, zzSetLb] = useState(null);
  let [zzMeal, zzSetMeal] = useState(null);
  let [zzAllMeals, zzSetAllMeals] = useState(false);
  let zzScroll = useRef(null);
  let zzStick = useRef(true);
  let zzPrevH = useRef(0);
  let [toast, setToast] = useState(null);
  let zzToastT = useRef(null);
  let zzChatR = useRef(null);
  let zzMsgR = useRef(null);
  let zzRt = useRef(null);
  let [zzSel, zzSetSel] = useState(null);
  let zzNotifR = useRef(null);
  let zzPos = useRef({});
  let zzNavT = useRef(null);
  let zzRet = useRef(null);
  let Ir = useRef(null);
  let _r = useRef(null);
  let [Le, Pr] = useState(null);
  let [We, Tr] = useState(null);
  let [Kg, Mw] = useState(null);
  let [Dw, Xg] = useState(false);
  let [La, Rf] = useState('workouts');
  let [Mf, Jg] = useState('all');
  let [Fw, Qg] = useState(null);
  let As = useRef(null);
  let Sl = useRef(false);
  let Yg = (o) => ({
    onTouchStart: () => {
      Sl.current = false;
      clearTimeout(As.current);
      As.current = setTimeout(() => {
        if (!Sl.current) {
          try {
            if (navigator.vibrate) {
              navigator.vibrate(12);
            }
          } catch {}
          o();
        }
      }, 450);
    },
    onTouchMove: () => {
      Sl.current = true;
      clearTimeout(As.current);
    },
    onTouchEnd: () => clearTimeout(As.current),
    onMouseDown: () => {
      Sl.current = false;
      clearTimeout(As.current);
      As.current = setTimeout(() => {
        if (!Sl.current) {
          o();
        }
      }, 450);
    },
    onMouseUp: () => clearTimeout(As.current),
    onMouseLeave: () => clearTimeout(As.current),
    onContextMenu: (u) => u.preventDefault(),
  });
  let Nl = (o) => ({
    open: pw === o,
    onOpenChange: (u) => cg(u ? o : null),
  });
  useEffect(() => {
    if (tab === 'workout' && activeSession) {
      return;
    }
    let zk = `${space}|${tab}|${es?.id || ''}|${Ls?.programId || ''}|${Ls?.routineId || ''}`;
    let zy = zzPos.current[zk] || 0;
    if (zzNavT.current) {
      clearTimeout(zzNavT.current);
    }
    if (zy > 0) {
      requestAnimationFrame(() => window.scrollTo(0, zy));
      zzNavT.current = setTimeout(() => window.scrollTo(0, zy), 110);
    } else {
      window.scrollTo(0, 0);
    }
    return () => {
      if (zzNavT.current) {
        clearTimeout(zzNavT.current);
      }
      zzPos.current[zk] = window.scrollY;
    };
  }, [space, tab, es?.id, Ls?.programId, Ls?.routineId]);
  useEffect(() => {
    if (tab === 'workout' && space !== 'carnet') {
      setSpace('carnet');
    }
  }, [tab, space]);
  useEffect(() => {
    if (!activeSession) {
      zzRet.current = null;
    }
  }, [!!activeSession]);
  useEffect(() => {
    zzChatR.current = zzChat;
    zzMsgR.current = async (zo) => {
      if (!zo || !user || zo.sender === user.id) {
        return;
      }
      let zt = zzChatR.current;
      if (zt && zt.coach === zo.coach_id && zt.athlete === zo.athlete_id) {
        await Hu(zo.coach_id, zo.athlete_id);
        Lx();
        return;
      }
      Lx();
      let zn =
        zo.athlete_id === user.id
          ? xe
            ? '@' + xe.username
            : 'Ton coach'
          : (() => {
              let zp = Je.find((zq) => zq.id === zo.athlete_id);
              if (zp) {
                return '@' + zp.username;
              } else {
                return 'Un athlète';
              }
            })();
      setToast({
        name: zn,
        text: zo.text ? String(zo.text).slice(0, 70) : zo.image_url ? 'Photo' : 'Nouveau message',
        act: () => {
          zzSetChat({
            coach: zo.coach_id,
            athlete: zo.athlete_id,
            name: String(zn).replace('@', ''),
            avatar: null,
          });
          Hu(zo.coach_id, zo.athlete_id);
        },
      });
      if (zzToastT.current) {
        clearTimeout(zzToastT.current);
      }
      zzToastT.current = setTimeout(() => setToast(null), 7000);
    };
    zzNotifR.current = async (zk, zp) => {
      if (!user || !zp) {
        return;
      }
      let zr = zp.new || {};
      let ze = zp.eventType;
      let zw = async (zi) => {
        try {
          let zc = await oe();
          let { data } = await zc.from('profiles').select('username').eq('id', zi).maybeSingle();
          if (data?.username) {
            return '@' + data.username;
          } else {
            return null;
          }
        } catch {
          return null;
        }
      };
      let zn = null;
      let zt = null;
      let za = null;
      if (zk === 'friend') {
        if (ze === 'INSERT' && zr.addressee === user.id && zr.status === 'pending') {
          zn = "Demande d'ami";
          zt = (await zw(zr.requester)) || "Quelqu'un veut t'ajouter";
          za = () => {
            setSpace('carnet');
            setTab('friends');
          };
        } else if (ze === 'UPDATE' && zr.status === 'accepted' && zr.requester === user.id) {
          zn = 'Demande acceptée';
          zt = ((await zw(zr.addressee)) || 'Ton ami') + ' a accepté';
          za = () => {
            setSpace('carnet');
            setTab('friends');
          };
        } else {
          return;
        }
      } else if (zk === 'coaching') {
        if (ze === 'INSERT' && zr.athlete_id === user.id && zr.status === 'pending') {
          zn = 'Proposition de coaching';
          zt = ((await zw(zr.coach_id)) || 'Un coach') + ' veut te suivre';
          za = () => {
            setSpace('coaching');
            setTab('mycoach');
          };
        } else if (ze === 'UPDATE' && zr.status === 'accepted' && zr.coach_id === user.id) {
          zn = 'Coaching accepté';
          zt = ((await zw(zr.athlete_id)) || 'Ton athlète') + ' a accepté';
          za = () => {
            setSpace('coaching');
            setTab('athletes');
          };
        } else {
          return;
        }
      } else if (zk === 'assign') {
        if (ze !== 'INSERT' || zr.athlete_id !== user.id) {
          return;
        }
        if (zr.action === 'remove') {
          return;
        }
        zn =
          zr.action === 'diet'
            ? 'Nouveau plan alimentaire'
            : zr.action === 'settings'
              ? 'Réglages mis à jour'
              : 'Nouveau programme';
        zt = 'De la part de ton coach';
        za = () => {
          setSpace('carnet');
          setTab(zr.action === 'diet' ? 'nutrition' : 'programs');
        };
      } else {
        return;
      }
      setToast({
        name: zn,
        text: zt,
        act: za,
      });
      if (zzToastT.current) {
        clearTimeout(zzToastT.current);
      }
      zzToastT.current = setTimeout(() => setToast(null), 7000);
    };
  });
  useEffect(() => {
    if (!user) {
      return;
    }
    let zo = null;
    let zu = true;
    (async () => {
      let zc = await oe();
      if (!zu) {
        return;
      }
      zo = zc
        .channel('msg-rt-' + user.id)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'coach_messages',
            filter: `athlete_id=eq.${user.id}`,
          },
          (zp) => zzMsgR.current && zzMsgR.current(zp.new),
        )
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'coach_messages',
            filter: `coach_id=eq.${user.id}`,
          },
          (zp) => zzMsgR.current && zzMsgR.current(zp.new),
        )
        .subscribe();
      zzRt.current = zo;
    })();
    return () => {
      zu = false;
      let zc = zo || zzRt.current;
      zzRt.current = null;
      if (zc) {
        (async () => {
          try {
            (await oe()).removeChannel(zc);
          } catch {}
        })();
      }
    };
  }, [user?.id]);
  useEffect(() => {
    let o = zzScroll.current;
    if (o) {
      if (zzStick.current) {
        o.scrollTop = o.scrollHeight;
      } else {
        let u = o.scrollHeight - zzPrevH.current;
        if (u > 0) {
          o.scrollTop = o.scrollTop + u;
        }
        zzStick.current = false;
      }
    }
  }, [Bu, zzChat]);
  useEffect(() => {
    (async () => {
      let o = await loadStored('gymlog-programs', []);
      let u = await loadStored('gymlog-history', []);
      setPrograms(o);
      setHistory(u);
      setActiveSession(await loadStored('gymlog-active', null));
      let c = await loadStored('gymlog-settings', {});
      let p = {
        ...DEFAULT_SETTINGS,
        ...c,
      };
      if (c.restTarget === null) {
        p.restOn = false;
        p.restTarget = 90;
      } else if (typeof c.restOn === 'undefined' && typeof c.restTarget == 'number') {
        p.restOn = true;
      }
      setSettings(p);
      let m = p.restTarget || 90;
      gu(String(Math.floor(m / 60)));
      xu(String(m % 60));
      setBody(
        normalizeBodyData(
          await loadStored('gymlog-body', {
            entries: [],
          }),
        ),
      );
      setExerciseNotes(await loadStored('gymlog-exnotes', {}));
      setKcalLog(
        ((zq) => (zq && typeof zq == 'object' && !Array.isArray(zq) ? zq : {}))(
          await loadStored('gymlog-kcal', {}),
        ),
      );
      setReviews(await loadStored('gymlog-reviews', []));
      setMonthReviews(await loadStored('gymlog-month-reviews', []));
      setSeen(await loadStored('gymlog-seen', {}));
      let x = await loadStored('gymlog-exercises', []);
      let w = new Set(x.map((v) => norm(v.name)));
      let N = (v, zE, zI, zKd) => {
        if (!v || typeof v != 'string' || zKd === 'rotation') {
          return;
        }
        if (zI && x.some((y) => y.id === zI)) {
          return;
        }
        let zn = norm(v);
        let zS = x.filter((y) => y && norm(String(y.name || '')) === zn);
        if (!zS.length) {
          w.add(zn);
          x.push({
            id: zI || uid(),
            name: v,
            kind: 'strength',
            muscle: 'autre',
            equip: zE || 'autre',
            cardioType: null,
          });
          return;
        }
        if (
          !zE ||
          !zS.every((y) => (y.kind || 'strength') === 'strength') ||
          zS.some((y) => (y.equip || 'autre') === zE) ||
          (!zI && zS.length < 2)
        ) {
          return;
        }
        x.push({
          id: zI || uid(),
          name: zS[0].name,
          kind: 'strength',
          muscle: zS[0].muscle || 'autre',
          equip: zE,
          cardioType: null,
        });
      };
      if (!(await loadStored('gymlog-seeded', false))) {
        buildStarterExercises().forEach((v) => {
          if (!w.has(norm(v.name))) {
            w.add(norm(v.name));
            x.push(v);
          }
        });
        try {
          await window.storage.set('gymlog-seeded', JSON.stringify(true));
        } catch {}
      }
      o.forEach((v) => {
        if (!v.forAthlete) {
          v.routines.forEach((k) => k.exercises.forEach((P) => N(P.name, P.equip, P.exId, P.kind)));
        }
      });
      u.forEach((v) => v.exercises.forEach((k) => N(k.name, k.equip, k.exId)));
      setExercises(x);
      setMuscles(await loadStored('gymlog-muscles', []));
      setEquipments(await loadStored('gymlog-equips', []));
      setCoachLibrary(await loadStored('gymlog-coachlib', {}));
      setIsLoaded(true);
      Tk();
      try {
        if (!(await loadStored('gymlog-onboarded', false))) {
          if ((u || []).length === 0 && (o || []).length === 0) {
            fr(0);
          } else {
            window.storage.set('gymlog-onboarded', JSON.stringify(true)).catch(() => {});
          }
        }
      } catch {}
    })();
  }, []);
  usePersist('gymlog-programs', programs, isLoaded);
  usePersist('gymlog-history', history, isLoaded);
  usePersist('gymlog-active', activeSession, isLoaded);
  usePersist('gymlog-settings', settings, isLoaded);
  usePersist('gymlog-body', body, isLoaded);
  usePersist('gymlog-exnotes', exerciseNotes, isLoaded);
  usePersist('gymlog-kcal', kcalLog, isLoaded);
  usePersist('gymlog-reviews', reviews, isLoaded);
  usePersist('gymlog-month-reviews', monthReviews, isLoaded);
  usePersist('gymlog-seen', seen, isLoaded);
  usePersist('gymlog-exercises', exercises, isLoaded);
  usePersist('gymlog-muscles', muscles, isLoaded);
  usePersist('gymlog-equips', equipments, isLoaded);
  usePersist('gymlog-coachlib', coachLibrary, isLoaded);
  useEffect(() => {
    if (isLoaded && na === 0 && !settings.country) {
      zzSetCountry(guessCountry(), true);
    }
  }, [isLoaded, na, settings.country]);
  useEffect(() => {
    if (!isLoaded || !settings.tdee) {
      return;
    }
    let sc = settings.tdee.scenario || 'maintain';
    if (settings.tdee.scPrev !== sc) {
      setSettings((q) =>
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
    }
  }, [isLoaded, settings.tdee?.scenario]);
  useEffect(() => {
    try {
      if (!isLoaded) {
        return;
      }
      let o = settings.tdee;
      if (!o || !o.adaptOn || !(settings.adaptMod ?? true) || os.kcal) {
        return;
      }
      let w0 = startOfWeek(Date.now());
      if (o.adaptAt && o.adaptAt >= w0) {
        return;
      }
      let a = zzAdapt();
      if (!a || !a.ok || a.weird) {
        return;
      }
      let c = o.adaptKcal > 0 ? o.adaptKcal : a.est;
      let nv = Math.round(Math.max(c - 150, Math.min(c + 150, a.est)) / 10) * 10;
      setSettings((q) => ({
        ...q,
        tdee: {
          ...(q.tdee || {}),
          adaptKcal: nv,
          adaptAt: w0,
        },
      }));
    } catch {}
  }, [isLoaded, settings.tdee?.adaptOn, settings.adaptMod, kcalLog, body]);
  useEffect(() => {
    if (!!Ig && !!cl.current && !!user && Wu() !== fl.current) {
      if (pl.current) {
        clearTimeout(pl.current);
      }
      ja('syncing');
      pl.current = setTimeout(() => {
        pl.current = null;
        fl.current = Wu();
        Rx();
      }, 3000);
      return () => {
        if (pl.current) {
          clearTimeout(pl.current);
        }
      };
    }
  }, [
    programs,
    history,
    settings,
    body,
    exerciseNotes,
    reviews,
    monthReviews,
    exercises,
    muscles,
    equipments,
    coachLibrary,
    kcalLog,
    Ig,
    user,
  ]);
  let zzRtIds = useMemo(() => {
    let o = new Set();
    programs.forEach((u) => (u.routines || []).forEach((c) => o.add(c.id)));
    return o;
  }, [programs]);
  let oa = useMemo(() => {
    let o = DEFAULT_MUSCLES.filter((p) => p.id !== 'autre');
    let u = muscles.map((p) => ({
      id: p.id,
      l: p.l,
    }));
    let c = DEFAULT_MUSCLES.find((p) => p.id === 'autre');
    return [...o, ...u, c];
  }, [muscles]);
  let zu = (o) => {
    if (!o || o === 'autre') {
      return 'Autre';
    }
    let u = oa.find((m) => m.id === o);
    if (u) {
      return u.l;
    }
    let c = muscles.find((m) => m.id === o || norm(m.l) === norm(String(o)));
    if (c) {
      return c.l;
    }
    let v = muscleRegistry.find((m) => m.id === o);
    if (v) {
      return v.l;
    }
    let p = DEFAULT_MUSCLES.find((m) => m.id === o);
    if (p) {
      return p.l;
    } else {
      return 'Autre';
    }
  };
  let rs = (o) => {
    let u = o.trim();
    if (!u) {
      return null;
    }
    let c = oa.find((m) => norm(m.l) === norm(u));
    if (c) {
      return c.id;
    }
    let p = 'm_' + uid();
    setMuscles((m) => [
      ...m,
      {
        id: p,
        l: u,
      },
    ]);
    return p;
  };
  let zzEqAll = useMemo(() => {
    let o = DEFAULT_EQUIPMENT.filter((v) => v.id !== 'autre');
    let u = equipments.map((v) => ({
      id: v.id,
      l: v.l,
    }));
    let c = DEFAULT_EQUIPMENT.find((v) => v.id === 'autre');
    return [...o, ...u, c];
  }, [equipments]);
  let zzCLE = [];
  let zzCLM = [];
  Object.keys(coachLibrary || {}).forEach((o) => {
    let u = (coachLibrary || {})[o] || {};
    (u.eq || []).forEach((c) => zzCLE.push(c));
    (u.mu || []).forEach((c) => zzCLM.push(c));
  });
  setEquipRegistry([...equipments, ...zzCLE]);
  setMuscleRegistry([...muscles, ...zzCLM]);
  let zzBk = (o) =>
    (coachLibrary || {})[o] || {
      eq: [],
      mu: [],
      ex: [],
    };
  let zzCA = (o) => (o && o.forAthlete) || null;
  let zzPush = (o, u, c) =>
    setCoachLibrary((p) => {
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
    });
  let zzAddEq = (o) => {
    let u = String(o || '').trim();
    if (!u) {
      return null;
    }
    let c = zzEqAll.find((v) => norm(v.l) === norm(u));
    if (c) {
      return c.id;
    }
    let p = 'eq_' + uid();
    setEquipments((v) => [
      ...v,
      {
        id: p,
        l: u,
      },
    ]);
    return p;
  };
  let zzEqFor = (o) => {
    let u = zzCA(o);
    if (!u) {
      return zzEqAll;
    }
    let c = zzBk(u);
    return [
      ...zzEqAll.filter((p) => p.id !== 'autre'),
      ...c.eq,
      DEFAULT_EQUIPMENT[DEFAULT_EQUIPMENT.length - 1],
    ];
  };
  let zzAddEqFor = (o, u) => {
    let c = zzCA(u);
    if (!c) {
      return zzAddEq(o);
    }
    let p = String(o || '').trim();
    if (!p) {
      return null;
    }
    let m = zzEqFor(u).find((x) => norm(x.l) === norm(p));
    if (m) {
      return m.id;
    }
    let v = 'eq_' + uid();
    zzPush(c, 'eq', {
      id: v,
      l: p,
    });
    return v;
  };
  let zzMuFor = (o) => {
    let u = zzCA(o);
    if (!u) {
      return oa;
    }
    let c = zzBk(u);
    return [
      ...oa.filter((p) => p.id !== 'autre'),
      ...c.mu,
      DEFAULT_MUSCLES[DEFAULT_MUSCLES.length - 1],
    ];
  };
  let zzAddMuFor = (o, u) => {
    let c = zzCA(u);
    if (!c) {
      return rs(o);
    }
    let p = String(o || '').trim();
    if (!p) {
      return null;
    }
    let m = zzMuFor(u).find((x) => norm(x.l) === norm(p));
    if (m) {
      return m.id;
    }
    let v = 'm_' + uid();
    zzPush(c, 'mu', {
      id: v,
      l: p,
    });
    return v;
  };
  let zzExFor = (o) => {
    let u = zzCA(o);
    if (u) {
      return [...exercises, ...zzBk(u).ex];
    } else {
      return exercises;
    }
  };
  let zzAddExFor = (o, u) => {
    let c = zzCA(u);
    if (c) {
      zzPush(c, 'ex', o);
    } else {
      setExercises((p) => [...p, o]);
    }
  };
  let zzDelLib = (o, u, c) => {
    let p = u === 'eq' ? 'equip' : 'muscle';
    setCoachLibrary((m) => {
      let x = m[o] || {
        eq: [],
        mu: [],
        ex: [],
      };
      let w = {
        eq: [...(x.eq || [])],
        mu: [...(x.mu || [])],
        ex: [...(x.ex || [])],
      };
      w[u] = w[u].filter((N) => N.id !== c);
      if (u !== 'ex') {
        w.ex = w.ex.map((N) =>
          N[p] === c
            ? {
                ...N,
                [p]: 'autre',
              }
            : N,
        );
      }
      return {
        ...m,
        [o]: w,
      };
    });
    if (u !== 'ex') {
      setPrograms((m) =>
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
      );
    }
  };
  useEffect(() => {
    if (!activeSession) {
      return;
    }
    let o = () => {
      let q = liveSync;
      if (q && q.d && q.d.id === activeSession.id && Date.now() > zf(q.d)) {
        q.dx();
      }
    };
    o();
    let u = setInterval(o, 20000);
    return () => clearInterval(u);
  }, [activeSession?.id, activeSession?.snoozeUntil]);
  useEffect(() => {
    if (tab !== 'workout' || !activeSession || !!sl) {
      return;
    }
    let u = setTimeout(() => {
      if (pf.current) {
        pf.current = false;
        let c = document.getElementById('ex-0');
        if (c) {
          c.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }
      } else if (br.current > 0) {
        window.scrollTo(0, br.current);
      }
    }, 60);
    return () => {
      clearTimeout(u);
      if (tab === 'workout' && activeSession) {
        br.current = window.scrollY;
      }
    };
  }, [tab, sl, activeSession?.id]);
  useEffect(() => {
    if (tab === 'workout' && !!activeSession) {
      if (ze) {
        br.current = window.scrollY;
        return;
      }
      if (br.current > 0) {
        let o = setTimeout(() => window.scrollTo(0, br.current), 40);
        return () => clearTimeout(o);
      }
    }
  }, [ze]);
  useEffect(() => {
    if (!activeSession) {
      return;
    }
    let o = setInterval(() => iw(Date.now()), 1000);
    return () => clearInterval(o);
  }, [!!activeSession]);
  useEffect(() => {
    if (!ze) {
      _n('');
      Pn('');
      return;
    }
    let o = null;
    if (ze.type === 'workout') {
      o = activeSession?.exercises[ze.index];
    } else {
      o = programs.find((p) => p.id === Ls.programId)?.routines.find((p) => p.id === Ls.routineId)
        ?.exercises[ze.index];
    }
    if (o && typeof o.rest == 'number' && o.rest > 0) {
      _n(String(Math.floor(o.rest / 60)));
      Pn(String(o.rest % 60));
    } else {
      _n('');
      Pn('');
    }
  }, [ze]);
  let Ow = (o, u, c, p) => {
    o.width = u;
    o.height = u;
    let m = o.getContext('2d');
    let x = u / 1024;
    m.fillStyle = c;
    m.fillRect(0, 0, u, u);
    m.fillStyle = p;
    let w = (N, _, v, k, P) => {
      m.beginPath();
      if (m.roundRect) {
        m.roundRect(N * x, _ * x, v * x, k * x, P * x);
      } else {
        m.rect(N * x, _ * x, v * x, k * x);
      }
      m.fill();
    };
    w(170, 486, 684, 52, 26);
    w(248, 322, 104, 380, 44);
    w(672, 322, 104, 380, 44);
    w(140, 380, 88, 264, 40);
    w(796, 380, 88, 264, 40);
  };
  let Bw = () => {
    let o = settings.logoBg || '#0B0B0C';
    let u = settings.logoFg || '#FF4F33';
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
        w.href = x.toDataURL('image/png');
        w.download = p;
        w.click();
      }, m * 400);
    });
  };
  let xt = THEMES[settings.theme] || THEMES.dark;
  let jw = accentColor(settings);
  let zw = accentTextColor(settings);
  let Me = settings.unit;
  let Es = activeSession?.rest
    ? activeSession.rest.duration * 1000 - (Fa - activeSession.rest.startedAt)
    : null;
  useEffect(() => {
    if (activeSession?.rest && Es != null && Es <= 0 && !activeSession.rest.buzzed) {
      try {
        if (navigator.vibrate) {
          navigator.vibrate([180, 80, 180]);
        }
      } catch {}
      setActiveSession((o) =>
        o?.rest
          ? {
              ...o,
              rest: {
                ...o.rest,
                buzzed: true,
              },
            }
          : o,
      );
    }
  }, [Es != null && Es <= 0]);
  let zzIx = useMemo(() => {
    let a = new Map();
    let b = new Map();
    (exercises || []).forEach((x) => {
      if (!x || !x.id) {
        return;
      }
      a.set(x.id, x);
      if (x.kind === 'rotation') {
        return;
      }
      let k = norm(String(x.name || ''));
      if (!b.has(k)) {
        b.set(k, []);
      }
      b.get(k).push(x);
    });
    return {
      byId: a,
      byName: b,
    };
  }, [exercises]);
  let zzHK = useMemo(() => new WeakMap(), [zzIx]);
  let zzHk = (h) => {
    let c = zzHK.get(h);
    if (c === undefined) {
      c = zzK(h.name, h.equip, h.exId);
      zzHK.set(h, c);
    }
    return c;
  };
  let zzIsS = (x) => !x || x.kind === 'strength' || x.kind == null;
  let zzK = (nm, eq, id) => {
    if (id && zzIx.byId.has(id) && zzIx.byId.get(id).kind !== 'rotation') {
      return '#' + id;
    }
    let n = norm(nm);
    let V0 = zzIx.byName.get(n);
    if (!V0 || !V0.length) {
      return '~' + n + '|' + (eq || '');
    }
    let o = lowerTrim(nm);
    let VX = V0.length > 1 ? V0.filter((x) => lowerTrim(x.name) === o) : V0;
    let V = VX.length ? VX : V0;
    if (eq) {
      let q = (x) => zzIsS(x) && (x.equip || 'autre') === eq;
      let f = V.find(q) || V0.find(q);
      if (f) {
        return '#' + f.id;
      }
      let S = V0.filter(zzIsS);
      if (S.length === 1 && !id) {
        return '#' + S[0].id;
      }
      if (!S.length) {
        return '#' + V[0].id;
      }
      return '~' + n + '|' + eq;
    }
    return '#' + V[0].id;
  };
  let zzKeyOf = (o) => {
    if (o == null) {
      return '~|';
    }
    if (typeof o == 'string') {
      if (o[0] === '#' || o[0] === '~') {
        return o;
      } else {
        return zzK(o, null, null);
      }
    }
    if (o.exId && zzIx.byId.has(o.exId)) {
      return '#' + o.exId;
    }
    if (o.id && zzIx.byId.has(o.id)) {
      return '#' + o.id;
    }
    return zzK(o.name, o.equip, o.exId);
  };
  let zzM = (o) => {
    let k = zzKeyOf(o);
    return (h) => !!h && typeof h == 'object' && zzHk(h) === k;
  };
  let zzLib = (o) => {
    let k = zzKeyOf(o);
    return (k[0] === '#' && zzIx.byId.get(k.slice(1))) || null;
  };
  let zzLibR = (o) => {
    if (!o) {
      return null;
    }
    let L = zzLib(o);
    if (L) {
      return L;
    }
    let n = norm(String(o.name || ''));
    return (
      exercises.find((x) => x && x.kind === 'rotation' && norm(String(x.name || '')) === n) || null
    );
  };
  let zzClash = (c, L) => {
    if (!c) {
      return null;
    }
    let n = norm(String(c.name || ''));
    return (
      (L || exercises).find(
        (x) =>
          x &&
          x.id !== c.id &&
          norm(String(x.name || '')) === n &&
          (x.kind === 'rotation' ||
            c.kind === 'rotation' ||
            !zzIsS(x) ||
            !zzIsS(c) ||
            (x.equip || 'autre') === (c.equip || 'autre')),
      ) || null
    );
  };
  let zzEqL = (e) => {
    if (!e || e === 'autre') {
      return null;
    }
    let l = equipLabel(e);
    if (l === 'Autre') {
      return null;
    } else {
      return l;
    }
  };
  let zzDn = (nm, eq) => {
    let V = zzIx.byName.get(norm(String(nm || ''))) || [];
    let l = V.length > 1 ? zzEqL(eq) : null;
    if (l) {
      return nm + ' · ' + l;
    } else {
      return nm;
    }
  };
  let zzLegOwn = (L) => {
    if (!L || L.kind === 'rotation') {
      return true;
    }
    let V0 = zzIx.byName.get(norm(L.name)) || [];
    let o = lowerTrim(L.name);
    let VX = V0.filter((x) => lowerTrim(x.name) === o);
    return !VX.length || VX[0].id === L.id;
  };
  let zzNoteGet = (o) => {
    let L = zzLibR(o);
    let H = Object.prototype.hasOwnProperty;
    if (!L) {
      let nm = o && o.name;
      let n = norm(nm);
      if ((zzIx.byName.get(n) || []).length) {
        return '';
      } else {
        return exerciseNotes[lowerTrim(nm)] || exerciseNotes[n] || '';
      }
    }
    let k = '#' + L.id;
    if (H.call(exerciseNotes, k)) {
      return exerciseNotes[k] || '';
    }
    if (zzLegOwn(L)) {
      return exerciseNotes[lowerTrim(L.name)] || '';
    } else {
      return '';
    }
  };
  let zzNoteSet = (id, val) => {
    let L = zzIx.byId.get(id);
    setExerciseNotes((c) => {
      let m = {
        ...c,
      };
      let k = '#' + id;
      let v = String(val ?? '');
      if (L && zzLegOwn(L)) {
        delete m[lowerTrim(L.name)];
      }
      if (v.trim()) {
        m[k] = v;
      } else {
        delete m[k];
      }
      return m;
    });
  };
  let zzNoteSetFor = (o, val) => {
    let L = zzLibR(o);
    if (L) {
      zzNoteSet(L.id, val);
    } else {
      fx(String((o && o.name) || ''), String(val ?? ''));
    }
  };
  let zzImgK = (L) => '#' + L.id + '@' + (L.imgKey || '');
  let zzImg = (o) => {
    let L = zzLibR(o);
    return (L && yr[zzImgK(L)]) || null;
  };
  let zzRk = (e) => {
    if (!e) {
      return '';
    }
    let L = e.exId ? zzIx.byId.get(e.exId) : null;
    if (L && L.kind === 'rotation') {
      return 'r:' + L.id;
    }
    if (e.kind === 'rotation') {
      let n = norm(String(e.name || ''));
      let R = exercises.find((x) => x && x.kind === 'rotation' && norm(String(x.name || '')) === n);
      return 'r:' + (R ? R.id : n);
    }
    return zzKeyOf(e);
  };
  let zzWarn = (t) => {
    ba({
      ok: false,
      warn: true,
      text: t,
    });
    setTimeout(() => ba((c) => (c && c.warn && c.text === t ? null : c)), 4000);
  };
  let zzRelink = (id, patch) => {
    let L = zzIx.byId.get(id);
    if (!L) {
      return false;
    }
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
    ) {
      return false;
    }
    let K = '#' + id;
    let isR = L.kind === 'rotation';
    let ln = norm(String(L.name || ''));
    let nn = norm(String(N2.name || ''));
    let Tv =
      !isR && lowerTrim(N2.name) !== lowerTrim(L.name)
        ? (zzIx.byName.get(nn) || []).filter((x) => x.id !== id)
        : [];
    let Tn = new Set(Tv.map((x) => x.id));
    let nmCh = N2.name !== L.name;
    let chg =
      nmCh ||
      (N2.equip || null) !== (L.equip || null) ||
      (N2.kind || 'strength') !== (L.kind || 'strength');
    let fix = (e) => {
      if (!e || typeof e != 'object') {
        return e;
      }
      if (isR) {
        if (
          e.kind === 'rotation' &&
          (e.exId === id || (!e.exId && norm(String(e.name || '')) === ln))
        ) {
          return {
            ...e,
            name: N2.name,
            exId: id,
          };
        } else {
          return e;
        }
      }
      if (e.kind === 'rotation') {
        return e;
      }
      let k0 = zzK(e.name, e.equip, e.exId);
      if (k0 !== K) {
        let t = k0[0] === '#' && Tn.has(k0.slice(1)) ? zzIx.byId.get(k0.slice(1)) : null;
        if (!t || (e.exId === t.id && (!zzIsS(t) || e.equip === (t.equip || 'autre')))) {
          return e;
        }
        let r = {
          ...e,
          exId: t.id,
        };
        if (zzIsS(t)) {
          r.equip = t.equip || 'autre';
        }
        return r;
      }
      let r = {
        ...e,
        name: N2.name,
        exId: id,
      };
      if (zzIsS(N2)) {
        r.equip = N2.equip || 'autre';
      }
      return r;
    };
    if (chg) {
      if (!isR) {
        setHistory((h) =>
          h.map((x) => {
            let ch = false;
            let ex = (x.exercises || []).map((e) => {
              let r = fix(e);
              if (r !== e) {
                ch = true;
              }
              return r;
            });
            if (ch) {
              return {
                ...x,
                exercises: ex,
              };
            } else {
              return x;
            }
          }),
        );
      }
      setPrograms((p) =>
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
      );
      setActiveSession((w) =>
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
      );
      if (nmCh) {
        setExerciseNotes((c) => {
          let H = Object.prototype.hasOwnProperty;
          let k = '#' + id;
          let lk = lowerTrim(L.name);
          let m = null;
          if (!H.call(c, k) && H.call(c, lk) && zzLegOwn(L)) {
            m = {
              ...c,
            };
            m[k] = c[lk];
            delete m[lk];
          }
          let tk = lowerTrim(N2.name);
          let t = Tv.find((x) => lowerTrim(x.name) === tk) || Tv[0];
          if (t && H.call(c, tk) && !H.call(c, '#' + t.id) && zzLegOwn(t)) {
            m = m || {
              ...c,
            };
            m['#' + t.id] = c[tk];
            delete m[tk];
          }
          return m || c;
        });
      }
    }
    setExercises((o) =>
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
    );
    return true;
  };
  let zzFreeze = (ids) => {
    let S = new Set((ids || []).filter((q) => zzIx.byId.has(q)));
    if (!S.size) {
      return;
    }
    let fz = (e) => {
      if (!e || typeof e != 'object' || e.kind === 'rotation') {
        return e;
      }
      let k = zzK(e.name, e.equip, e.exId);
      if (k[0] !== '#' || !S.has(k.slice(1))) {
        return e;
      }
      let L = zzIx.byId.get(k.slice(1));
      if (e.exId === L.id && (!zzIsS(L) || e.equip === (L.equip || 'autre'))) {
        return e;
      }
      let r = {
        ...e,
        exId: L.id,
      };
      if (zzIsS(L)) {
        r.equip = L.equip || 'autre';
      }
      return r;
    };
    setHistory((h) =>
      h.map((x) => {
        let ch = false;
        let ex = (x.exercises || []).map((e) => {
          let r = fz(e);
          if (r !== e) {
            ch = true;
          }
          return r;
        });
        if (ch) {
          return {
            ...x,
            exercises: ex,
          };
        } else {
          return x;
        }
      }),
    );
    setPrograms((p) =>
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
    );
    setActiveSession((w) =>
      w && Array.isArray(w.exercises)
        ? {
            ...w,
            exercises: w.exercises.map(fz),
          }
        : w,
    );
    setExercises((o) =>
      o.map((x) =>
        x.kind === 'rotation' && Array.isArray(x.items)
          ? {
              ...x,
              items: x.items.map(fz),
            }
          : x,
      ),
    );
    setExerciseNotes((c) => {
      let H = Object.prototype.hasOwnProperty;
      let m = null;
      S.forEach((q) => {
        let L = zzIx.byId.get(q);
        let n = lowerTrim(L.name);
        if (zzLegOwn(L) && H.call(c, n) && !H.call(c, '#' + q)) {
          m = m || {
            ...c,
          };
          m['#' + q] = c[n];
          delete m[n];
        }
      });
      return m || c;
    });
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
  };
  let zzKBody = useMemo(() => {
    let m = {};
    (body.entries || []).forEach((x) => {
      if (!x || (Array.isArray(x.weighins) && x.weighins.length) || !x.nutrition) {
        return;
      }
      let v = parseFloat(x.nutrition.kcal);
      if (v > 0) {
        m[zzDk(x.date)] = Math.round(v);
      }
    });
    return m;
  }, [body.entries]);
  let zzKAct = (k) => {
    let v = kcalLog[k];
    if (v && v.act > 0) {
      return v.act;
    } else {
      return 0;
    }
  };
  let zzKDay = (k) => {
    let v = kcalLog[k];
    if (v && v.kcal > 0) {
      return {
        kcal: v.kcal,
        ref: v.ref || (te ? te.target : null),
        act: zzKAct(k),
        src: 'log',
      };
    }
    let b2 = zzKBody[k];
    if (b2 > 0) {
      return {
        kcal: b2,
        ref: (v && v.ref) || (te ? te.target : null),
        act: zzKAct(k),
        src: 'body',
      };
    } else {
      return null;
    }
  };
  let zzKWeek = (w0) => {
    let sd = new Date(w0);
    let td = startOfDay(Date.now());
    let days = [];
    let bal = 0;
    let logged = 0;
    let filled = 0;
    let hasT = false;
    let sumL = 0;
    let refS = 0;
    let refN = 0;
    let balB = 0;
    let actT = 0;
    let fAct = 0;
    for (let q = 0; q < 7; q++) {
      let dd = new Date(sd.getFullYear(), sd.getMonth(), sd.getDate() + q);
      let ts = dd.getTime();
      let k = zzDk(ts);
      let v = zzKDay(k);
      let past = ts <= td;
      days.push({
        t: ts,
        k,
        e: v,
        past,
      });
      if (!past) {
        continue;
      }
      let aA = zzKAct(k);
      actT += aA;
      if (v) {
        logged++;
        sumL += v.kcal;
        if (v.ref > 0) {
          let dB = v.kcal - v.ref - aA;
          bal += dB;
          hasT = true;
          refS += v.ref;
          refN++;
          if (ts < td) {
            balB += dB;
          }
        }
      } else if (ts < td) {
        filled++;
        fAct += aA;
      }
    }
    let rW = refN ? refS / refN : te ? te.target : 0;
    let avg = logged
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
  };
  let zzKToday = () => {
    if (!te) {
      return null;
    }
    let now = Date.now();
    let td = startOfDay(now);
    let w = zzKWeek(startOfWeek(now));
    let dow = (new Date(td).getDay() + 6) % 7;
    let rem = 7 - dow;
    let ref = te.target;
    let raw = ref - w.balB / rem;
    let lo = Math.min(ref, Math.max(Math.round(te.bmr || 0), ref - 500));
    let hi = ref + 500;
    let t = Math.round(Math.min(hi, Math.max(lo, raw)));
    let act = zzKAct(zzDk(td));
    return {
      ref,
      act,
      target: t + act,
      adj: t - ref,
      rem,
      clamped: Math.round(raw) !== t,
      balB: w.balB,
    };
  };
  let zzKSet = (k, val, fld) => {
    fld = fld || 'kcal';
    let n = Math.round(
      parseFloat(
        String(val ?? '')
          .replace(/[\s\u202F\u00A0]/g, '')
          .replace(',', '.'),
      ),
    );
    setKcalLog((c) => {
      if (n >= (fld === 'act' ? 10000 : 20000)) {
        return c;
      }
      let m = {
        ...c,
      };
      let e = {
        ...(c[k] || {}),
      };
      if (n > 0) {
        e[fld] = n;
      } else {
        delete e[fld];
      }
      if (!e.ref && te) {
        e.refSc = te.scenario;
        e.refGap = te.gap || 0;
      }
      e.ref = e.ref || (te ? te.target : null);
      if (e.kcal > 0 || e.act > 0) {
        m[k] = e;
      } else {
        delete m[k];
      }
      return m;
    });
  };
  let zzKPhase = () =>
    te
      ? te.scenario === 'cut'
        ? 'sèche'
        : te.scenario === 'bulk'
          ? 'prise de masse'
          : 'maintien'
      : '';
  let zzKFmt = (n) =>
    (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(Math.round(n)).toLocaleString(locale()) + ' kcal';
  let zzAlimOn = settings.alimOn ?? (!!te || settings.kcalOn === true);
  let zzKOn = () => zzAlimOn && (settings.kcalOn ?? true);
  let zzAlimShow = zzAlimOn;
  let zzAlimSub = () => {
    if (!te) {
      return 'Calcule ton besoin calorique';
    }
    if (zzKOn()) {
      if (new Date().getDay() === 1) {
        let w = zzKWeek(startOfWeek(Date.now()) - 604800000 + 3600000);
        if (w.logged && w.hasT) {
          return (
            'Sem. dernière ' +
            zzKFmt(w.bal) +
            ' · moy. ' +
            w.avg.toLocaleString(locale()) +
            ' kcal / j'
          );
        }
      }
      let t = zzKToday();
      if (t && t.target !== t.ref) {
        return (
          "Aujourd'hui " +
          t.target.toLocaleString(locale()) +
          ' kcal · réf. ' +
          t.ref.toLocaleString(locale())
        );
      }
    }
    return 'Réf. ' + zzKPhase() + ' · ' + te.target.toLocaleString(locale()) + ' kcal / j';
  };
  let zzKcalCard = () => {
    let now = Date.now();
    let td = startOfDay(now);
    let cw = startOfWeek(now);
    let wsOf = (off) => {
      let dd = new Date(cw);
      return new Date(dd.getFullYear(), dd.getMonth(), dd.getDate() + off * 7).getTime();
    };
    let vw = zzKWeek(wsOf(zzKOff));
    let cur = zzKWeek(cw);
    let last = zzKWeek(wsOf(-1));
    let pastDays = vw.days.filter((x) => x.past);
    let selK =
      zzKSel && pastDays.some((x) => x.k === zzKSel)
        ? zzKSel
        : (pastDays[pastDays.length - 1] || {}).k;
    let selD = vw.days.find((x) => x.k === selK);
    let raw = selK && kcalLog[selK] && kcalLog[selK].kcal > 0 ? String(kcalLog[selK].kcal) : '';
    let rawA = selK && zzKAct(selK) ? String(zzKAct(selK)) : '';
    let bodyV = selK && !raw && zzKBody[selK] > 0 ? zzKBody[selK] : null;
    let T = te ? te.target : null;
    let tdy = zzKToday();
    let fmt = zzKFmt;
    let lab = (n) => (Math.abs(n) < 100 ? 'Dans la cible' : n > 0 ? 'Surplus' : 'Déficit');
    let col = (n) => {
      if (!te) {
        return 'var(--text)';
      }
      let g = te.scenario;
      if (g === 'cut') {
        if (n <= 100) {
          return '#5FC48E';
        } else {
          return '#E5A23D';
        }
      } else if (g === 'bulk') {
        if (n >= -100) {
          return '#5FC48E';
        } else {
          return '#E5A23D';
        }
      } else if (Math.abs(n) < 700) {
        return '#5FC48E';
      } else {
        return '#E5A23D';
      }
    };
    let dLab = (q) =>
      q === td
        ? "Aujourd'hui"
        : q === startOfDay(td - 86400000 + 3600000)
          ? 'Hier'
          : capitalize(
              new Date(q).toLocaleDateString(locale(), {
                weekday: 'long',
                day: 'numeric',
                month: 'short',
              }),
            );
    let row = (title, w, isLast) => (
      <div className="flex items-center justify-between py-2.5 hl-b">
        <div className="min-w-0 pr-3">
          <div className="text-[12.5px] font-semibold">{title}</div>
          <div className="text-[10.5px] sub mt-0.5">
            {w.logged +
              ' j noté' +
              (w.logged > 1 ? 's' : '') +
              (w.filled ? ' · ' + w.filled + ' j au besoin' : '') +
              (w.avg ? ' · moy. ' + w.avg.toLocaleString(locale()) + ' / j' : '') +
              (w.act ? ' · activité +' + w.act.toLocaleString(locale()) : '')}
          </div>
        </div>
        <div className="text-right shrink-0">
          <div
            className="data text-[17px]"
            style={{
              color: w.hasT ? col(w.bal) : 'var(--text)',
            }}
          >
            {w.hasT ? fmt(w.bal) : w.logged ? '—' : '0 kcal'}
          </div>
          <div className="text-[10.5px] sub">
            {w.hasT ? lab(w.bal) : w.logged ? 'Besoin non calculé' : 'Rien de noté'}
          </div>
        </div>
      </div>
    );
    let isMon = new Date(now).getDay() === 1;
    let rows = isMon
      ? [row('Semaine dernière', last, true), row('Cette semaine', cur, false)]
      : [row('Cette semaine', cur, false), row('Semaine dernière', last, true)];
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
                  ? "Ta référence : tu es déjà au minimum conseillé, l'écart restera sur la semaine."
                  : 'Ta référence : rien à rattraper cette semaine.'
                : 'Réf. ' +
                  tdy.ref.toLocaleString(locale()) +
                  (tdy.act ? ' + ' + tdy.act.toLocaleString(locale()) + " d'activité" : '') +
                  (tdy.adj !== 0
                    ? (tdy.adj > 0 ? ' + ' : ' − ') +
                      Math.abs(tdy.adj).toLocaleString(locale()) +
                      ' pour rattraper ton ' +
                      (tdy.balB > 0 ? 'surplus' : 'déficit') +
                      ' de ' +
                      Math.abs(tdy.balB).toLocaleString(locale()) +
                      ' kcal, ' +
                      (tdy.rem > 1
                        ? 'réparti sur les ' + tdy.rem + ' jours restants'
                        : 'dernier jour de la semaine')
                    : '') +
                  (tdy.clamped ? ' (rattrapage limité pour rester raisonnable)' : '') +
                  '.'}
            </div>
          </div>
        )}
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={() => {
              zzSetKOff((o) => o - 1);
              zzSetKSel(null);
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
                ? 'Semaine dernière'
                : weekLabel(vw.days[0].t)}
          </span>
          <button
            onClick={() => {
              zzSetKOff((o) => Math.min(0, o + 1));
              zzSetKSel(null);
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
                {x.e ? (x.e.kcal / 1000).toFixed(1).replace('.', ',') + 'k' : '—'}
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
                    let ce = kcalLog[selK] || {};
                    let e = selD.e;
                    let rf = ce.ref > 0 ? ce.ref : 0;
                    if (e && rf) {
                      let a = e.act || 0;
                      let d = e.kcal - rf - a;
                      let sc = ce.refSc || (te ? te.scenario : null);
                      let ph = ce.refSc
                        ? ce.refSc === 'cut'
                          ? 'sèche'
                          : ce.refSc === 'bulk'
                            ? 'prise de masse'
                            : 'maintien'
                        : null;
                      let gp =
                        ce.refSc && ce.refSc !== 'maintain' && ce.refGap
                          ? ' ' +
                            (ce.refGap > 0 ? '+' : '−') +
                            Math.abs(ce.refGap).toLocaleString(locale())
                          : '';
                      let c =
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
                        (bodyV ? 'Depuis ton relevé · ' : '') +
                          (selD.t === td ? 'Réf. du jour : ' : 'Objectif ce jour-là : ') +
                          rf.toLocaleString(locale()) +
                          ' kcal' +
                          (a ? ' + ' + a.toLocaleString(locale()) + " d'activité" : '') +
                          (ph ? ' (' + ph + gp + ')' : ''),
                        <div
                          key={'dj'}
                          className="text-[11px] font-semibold mt-0.5"
                          style={{
                            color: c,
                          }}
                        >
                          {'Écart du jour : ' + fmt(d) + ' · ' + lab(d)}
                        </div>,
                      ];
                    }
                    if (bodyV) {
                      return 'Depuis ton relevé : ' + bodyV.toLocaleString(locale()) + ' kcal';
                    } else if (T) {
                      return (
                        'Non noté = ton besoin du jour (' +
                        (T + zzKAct(selK)).toLocaleString(locale()) +
                        ' kcal)'
                      );
                    } else {
                      return 'Total de la journée';
                    }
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
              if (raw) {
                return null;
              }
              let pd = new Date(selD.t);
              let pk = zzDk(new Date(pd.getFullYear(), pd.getMonth(), pd.getDate() - 1).getTime());
              let pv = zzKDay(pk);
              if (!pv || !(pv.kcal > 0)) {
                return null;
              }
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
                      ' · ' +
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
                          ? fmt(w.bal) + ' · moy. ' + w.avg.toLocaleString(locale()) + '/j'
                          : w.logged + ' j notés'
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
  };
  let zzAdapt = () => {
    let td = startOfDay(Date.now());
    let D = 28;
    let bd = new Date(td);
    let t0 = new Date(bd.getFullYear(), bd.getMonth(), bd.getDate() - D).getTime();
    let kc = [];
    let act = 0;
    let scA = (settings.tdee || {}).scAt || 0;
    let scE = scA ? startOfDay(scA) + 604800000 : 0;
    let cut = scE > t0;
    if (cut) {
      t0 = Math.min(td, scE);
    }
    for (let q = D; q >= 1; q--) {
      let dt = new Date(bd.getFullYear(), bd.getMonth(), bd.getDate() - q).getTime();
      if (dt < t0) {
        continue;
      }
      let k = zzDk(dt);
      let v = zzKDay(k);
      if (v && v.kcal > 0) {
        kc.push(v.kcal);
        act += zzKAct(k);
      }
    }
    let lb = settings.unit === 'lb';
    let pw = (v) => {
      let x = parseFloat(String(v ?? '').replace(',', '.'));
      if (x > 0) {
        if (lb) {
          return x * 0.45359237;
        } else {
          return x;
        }
      } else {
        return null;
      }
    };
    let pts = [];
    (body.entries || []).forEach((e) => {
      if (!e) {
        return;
      }
      if (Array.isArray(e.weighins) && e.weighins.length) {
        e.weighins.forEach((w) => {
          let y = pw(w && w.weight);
          let t =
            w && w.date != null && w.date !== ''
              ? typeof w.date == 'number'
                ? w.date
                : parseISODate(w.date)
              : null;
          if (y && t) {
            pts.push([t, y]);
          }
        });
      } else {
        let y = pw(e.weight);
        if (y && e.date) {
          pts.push([+e.date, y]);
        }
      }
    });
    pts = pts.filter((p) => p[0] >= t0 && p[0] < td + 86400000);
    let nK = kc.length;
    let nW = pts.length;
    let sp =
      nW > 1
        ? (Math.max(...pts.map((p) => p[0])) - Math.min(...pts.map((p) => p[0]))) / 86400000
        : 0;
    let r = {
      nK,
      nW,
      span: Math.round(sp),
      ok: false,
      cut,
      wait: scE > td ? Math.ceil((scE - td) / 86400000) : 0,
    };
    if (nK < 14 || nW < 4 || sp < 14) {
      return r;
    }
    let mx = pts.reduce((a, p) => a + p[0], 0) / nW;
    let my = pts.reduce((a, p) => a + p[1], 0) / nW;
    let sxx = 0;
    let sxy = 0;
    pts.forEach((p) => {
      sxx += (p[0] - mx) * (p[0] - mx);
      sxy += (p[0] - mx) * (p[1] - my);
    });
    let sl = sxx > 0 ? (sxy / sxx) * 86400000 : 0;
    let avg = kc.reduce((a, v) => a + v, 0) / nK;
    let est = Math.round((avg - sl * 7700 - act / nK) / 10) * 10;
    let f = te ? te.tdeeF : null;
    r.ok = true;
    r.est = est;
    r.avg = Math.round(avg);
    r.chg4 = sl * 28;
    r.good = nK >= 21 && nW >= 8 && sp >= 21;
    r.formula = f;
    r.weird = est < 1200 || est > 6000 || (!!f && !!(Math.abs(est - f) > 1000));
    return r;
  };
  let zzAdaptCard = () => {
    if (!te || !(settings.adaptMod ?? true) || !zzKOn()) {
      return null;
    }
    let a = zzAdapt();
    let o = settings.tdee || {};
    let on = !!o.adaptOn;
    let Uu = settings.unit === 'lb' ? 'lb' : 'kg';
    let fk = (n) => Math.round(n).toLocaleString(locale());
    let row = (l, v) => (
      <div className="flex items-center justify-between gap-3 text-[12px] py-1">
        <span className="sub">{l}</span>
        <span className="font-medium text-right">{v}</span>
      </div>
    );
    let hd = <div className="lbl mb-2">Maintien adaptatif</div>;
    let nw = a.cut ? (
      <p
        className="text-[11.5px] leading-relaxed mb-2 px-3 py-2 rounded-xl"
        style={{
          background: 'var(--hl-b)',
          color: 'var(--ac)',
        }}
      >
        {a.wait
          ? 'Objectif changé récemment : les 7 premiers jours sont ignorés (eau et glycogène, pas du gras). Reprise du calcul dans ' +
            a.wait +
            ' j.'
          : 'Objectif changé récemment : seuls les jours après la première semaine comptent (eau et glycogène ignorés).'}
      </p>
    ) : null;
    let help = (
      <p className="text-[11px] faint leading-relaxed mt-3">
        Calculé sur tes 4 dernières semaines : la moyenne de tes calories notées, corrigée par
        l'évolution de ton poids (7 700 kcal ≈ 1 kg). Les jours non notés sont ignorés.
      </p>
    );
    let tg = (nt) =>
      os.kcal ? (
        <p className="text-[11.5px] acc mt-3">Tes calories sont gérées par @{xe && xe.username}.</p>
      ) : (
        <div className="flex items-center justify-between mt-3 pt-3 hl-t">
          <div className="pr-3">
            <div className="text-[13.5px] font-medium">Utiliser comme maintien</div>
            <div className="text-[11px] sub leading-relaxed mt-0.5">{nt}</div>
          </div>
          <Toggle
            value={on}
            onChange={(q) => {
              if (!q || (!!a.ok && !a.weird)) {
                setSettings((u) => ({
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
              }
            }}
          />
        </div>
      );
    if (!a.ok) {
      return (
        <div className="card p-4 mb-2.5 mt-4">
          {hd}
          {nw}
          <p className="text-[12.5px] sub leading-relaxed mb-2">
            Encore un peu de données pour mesurer ton vrai maintien.
          </p>
          {row('Calories notées (4 sem.)', Math.min(a.nK, 14) + ' / 14 jours')}
          {row('Pesées', Math.min(a.nW, 4) + ' / 4')}
          {row('Période couverte par les pesées', Math.min(a.span, 14) + ' / 14 jours')}
          {!settings.bodyTracking && (
            <p className="text-[11.5px] acc mt-2">
              Active le suivi du corps (Réglages → Modules) pour noter tes pesées.
            </p>
          )}
          {on &&
            o.adaptKcal > 0 &&
            tg(
              'Référence actuelle ' +
                fk(o.adaptKcal) +
                " kcal · en pause tant qu'il manque des données récentes.",
            )}
          {help}
        </div>
      );
    }
    let chg = a.chg4 * (Uu === 'lb' ? 2.2046226218 : 1);
    let chS =
      (chg >= 0.05 ? '+' : chg <= -0.05 ? '−' : '') +
      Math.abs(Math.round(chg * 10) / 10).toLocaleString(locale()) +
      ' ' +
      Uu;
    let d = a.formula ? a.est - a.formula : null;
    let kf = Uu === 'lb' ? 2.2046226218 : 1;
    let rt = (x) => {
      let y = x * kf;
      return (
        (y >= 0.005 ? '+' : y <= -0.005 ? '−' : '') +
        Math.abs(Math.round(y * 100) / 100).toLocaleString(locale()) +
        ' ' +
        Uu +
        ' / sem.'
      );
    };
    let sc = te.scenario || 'maintain';
    let gp = te.gap || 0;
    let nt2 = Math.round(a.est + gp);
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
            {a.good ? 'Fiabilité bonne' : 'Fiabilité correcte'}
          </span>
        </div>
        <div className="mt-3">
          {row(
            'Formule',
            a.formula
              ? fk(a.formula) + ' kcal (' + (d > 0 ? '+' : d < 0 ? '−' : '') + fk(Math.abs(d)) + ')'
              : '—',
          )}
          {row('Moyenne mangée', fk(a.avg) + ' kcal / j')}
          {row('Évolution du poids (4 sem.)', chS)}
          {row('Données', a.nK + ' j notés · ' + a.nW + ' pesées')}
        </div>
        <div className="mt-2 pt-2 hl-t">
          {row(
            'Rythme prévu (' +
              (sc === 'cut' ? 'sèche' : sc === 'bulk' ? 'prise' : 'maintien') +
              ')',
            sc === 'maintain' ? 'stable' : rt((gp * 7) / 7700),
          )}
          {row('Rythme réel', rt(a.chg4 / 4))}
          {row(
            'Cible avec ce maintien',
            fk(nt2) + ' kcal / j' + (nt2 !== te.target ? ' (actuelle ' + fk(te.target) + ')' : ''),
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
            ? 'Référence actuelle ' +
                fk(o.adaptKcal) +
                ' kcal · ajustée chaque lundi (±150 kcal max)'
            : 'Tes calories de référence partiront de ce maintien au lieu de la formule.',
        )}
        {help}
      </div>
    );
  };
  let zzSetCountry = (c, fresh) => {
    let x = COUNTRIES.find((q) => q[0] === c);
    if (!x) {
      return;
    }
    let pl = phoneLanguage();
    let lg = fresh && (pl === 'fr' || i18n.has(pl)) ? pl : x[2];
    if (!fresh && (settings.unit || 'kg') !== x[3]) {
      zzUnitTo(x[3]);
    }
    setSettings((u) => ({
      ...u,
      country: c,
      lang: lg,
      ...(fresh
        ? {
            unit: x[3],
          }
        : {}),
    }));
  };
  let zzLangNote = (c) => {
    let x = COUNTRIES.find((q) => q[0] === c) || COUNTRIES[0];
    let lp =
      settings.langPick && settings.langPick !== 'auto' ? settings.langPick : settings.lang || x[2];
    let ok = lp === 'fr' || i18n.has(lp);
    return (
      (ok
        ? 'Langue : ' + languageName(lp)
        : 'Langue : ' +
          languageName(lp) +
          " (traduction à venir : l'app s'affiche en anglais en attendant)") +
      ' · poids en ' +
      (settings.unit || x[3])
    );
  };
  let zzCtySelect = (val, onCh, st) => (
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
  );
  let zzLangSelect = () => (
    <select
      value={settings.langPick || 'auto'}
      onChange={(o) => {
        let v = o.target.value;
        setSettings((u) => ({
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
  );
  let zzTourPages = [
    {
      e: '👋',
      t: 'Bienvenue sur FONTE',
      i: "Ton carnet de muscu : tu notes tes séances, FONTE retient tout et te montre tes progrès. Voici l'app, écran par écran.",
      l: [
        ['🏋️ Séance', "Ton accueil : ta semaine, ton programme et le bouton pour t'entraîner."],
        ['📅 Programmes', "Tes séances types (Push, Pull, Jambes…) et ta liste d'exercices."],
        ['🧑 Profil', 'Ton historique, tes bilans, ton suivi du corps et tes calories.'],
        ['👥 Amis', 'Tes amis et le coaching. Visible quand tu es connecté à ton compte.'],
        ['⚙️ Réglages', 'Apparence, unité kg / lb, et les modules à activer ou couper.'],
      ],
      n: 'Tu peux revoir cette visite à tout moment : Réglages → Visite guidée.',
    },
    {
      e: '🏠',
      t: "L'accueil",
      i: "C'est l'onglet Séance. Tout ce qui concerne ta semaine est ici.",
      l: [
        [
          'Démarrer une séance libre',
          'Une séance sans programme : tu ajoutes les exercices au fur et à mesure.',
        ],
        ['Programme suivi', 'Ta semaine jour par jour. Le bouton ▶ lance la séance.'],
        [
          'Suggérée',
          "La prochaine séance dans l'ordre de ton programme, d'après la dernière que tu as faite.",
        ],
        [
          'Objectif de la semaine 🔥',
          'Ton nombre de séances visé. Chaque semaine réussie allonge ta série 🔥 ; une semaine ratée la remet à zéro.',
        ],
        [
          'Cette semaine · Dernière séance',
          'Tes chiffres de la semaine. Touche-les pour ouvrir ton historique.',
        ],
      ],
    },
    {
      e: '⏱️',
      t: 'Pendant une séance',
      i: 'Tu notes chaque série au moment où tu la fais.',
      l: [
        [
          'Série et reps',
          "Une rep (répétition) = un mouvement. Une série = un groupe de reps d'affilée. Exemple : 8 reps à 60 kg = 1 série.",
        ],
        [
          '✓ Valider la série',
          'Touche le rond quand la série est faite. Seules les séries validées sont enregistrées.',
        ],
        [
          'Préc.',
          'Ce que tu as fait la dernière fois sur cet exercice : ton repère pour faire un peu mieux.',
        ],
        [
          'RPE',
          "L'effort ressenti, sur 10. RPE 8 = il te restait environ 2 reps. Facultatif (Réglages → Entraînement).",
        ],
        [
          'Minuteur de repos',
          'Un compte à rebours lancé à chaque série validée. À activer dans Réglages → Entraînement.',
        ],
        [
          'Terminer',
          'Enregistre la séance. Si tu oublies, FONTE la clôture seule après 3 h 30 avec tes séries validées.',
        ],
      ],
      n: 'Astuce : appui long sur un exercice pour le déplacer.',
    },
    {
      e: '📅',
      t: 'Les programmes',
      i: "Un programme, c'est ton plan d'entraînement, fait de plusieurs séances.",
      l: [
        [
          'Programme et séances',
          'Exemple : le programme « PPL » contient 3 séances : Push (pousser), Pull (tirer), Jambes.',
        ],
        ['Jours', "Assigne chaque séance à des jours : ta semaine s'affiche sur l'accueil."],
        [
          'Suivre',
          "Le programme suivi est celui affiché sur l'accueil. Il est surligné dans la liste.",
        ],
        [
          'Séance seule',
          "Une séance hors programme (ex. cardio + abdos), lancée d'un tap depuis l'accueil.",
        ],
        [
          'Roulement',
          'Un exercice qui change à chaque séance, parmi plusieurs du même muscle. Exemple pour les triceps : barre au front, puis poulie, puis dips.',
        ],
        ['Exos', "Ta bibliothèque d'exercices. Tu peux créer les tiens."],
        ['Partager · Importer', 'Envoie un programme à un pote avec un code, ou importe le sien.'],
      ],
    },
    {
      e: '🧑',
      t: 'Ton profil',
      i: 'Tout ton suivi, au même endroit.',
      l: [
        ['Historique', 'Toutes tes séances, par semaine ou par mois.'],
        ["Progression d'un exercice", 'Touche un exercice pour voir sa courbe et tes records.'],
        [
          'Bilans',
          'Chaque semaine : tes améliorations, tes points à améliorer, tes erreurs. Chaque mois : un point plus large (progrès, blocages, sommeil, objectifs).',
        ],
        [
          'Suivi du corps',
          'Un relevé = ton poids, tes mensurations et des photos. Par jour, ou par semaine avec une moyenne.',
        ],
        [
          'Besoins caloriques',
          'Ton maintien (les calories pour garder ton poids) et ta cible selon ton objectif.',
        ],
        ['Compte et cloud', "L'icône en haut du profil : sauvegarde automatique, déconnexion."],
      ],
    },
    {
      e: '🍗',
      t: "L'alimentation",
      i: "Le raccourci est en bas de l'accueil, une fois tes besoins caloriques calculés.",
      l: [
        [
          'Sèche · Maintien · Prise de masse',
          'Perdre du gras, rester stable, ou prendre du muscle. Ta cible de calories en dépend.',
        ],
        ['Calories de référence', 'Ce que tu dois manger par jour selon ton objectif.'],
        [
          'Noter tes calories',
          'Un chiffre par jour. « Comme hier » recopie la veille. Un jour non noté compte comme ta référence.',
        ],
        [
          'Activité en plus',
          "Un cardio ou un sport en plus de d'habitude augmente ta cible du jour.",
        ],
        [
          'Bilan de la semaine',
          'Surplus (trop mangé) ou déficit (pas assez). FONTE répartit le rattrapage sur les jours restants.',
        ],
        [
          'Maintien adaptatif',
          'Après 2 à 3 semaines de calories et de pesées, FONTE mesure ton vrai maintien et ajuste ta cible chaque lundi.',
        ],
      ],
    },
    {
      e: '👥',
      t: 'Amis et coaching',
      i: "Crée ton pseudo dans l'onglet Amis pour commencer.",
      l: [
        ['Amis', 'Ajoute-les par pseudo et suis leurs séances.'],
        [
          'Coaching',
          "Un coach peut t'envoyer des programmes et gérer tes calories. Tu vois ce qu'il voit, et tu peux arrêter quand tu veux.",
        ],
        ['Nutrition', 'Si ton coach te prépare un plan de repas, un onglet Nutrition apparaît.'],
      ],
    },
    {
      e: '⚙️',
      t: 'Les réglages',
      i: "Adapte FONTE à ta façon de t'entraîner.",
      l: [
        [
          'Modules',
          "Active ou coupe ce dont tu n'as pas besoin : suivi du corps, alimentation, bilans…",
        ],
        ['Unité kg / lb', 'Tes charges et ton poids sont convertis automatiquement.'],
        ['Entraînement', 'Minuteur de repos, affichage du RPE.'],
        ['Objectif hebdo', 'Ton nombre de séances visé par semaine.'],
        ['Apparence', "Thème sombre, noir ou clair, et couleur d'accent."],
      ],
      n: "C'est tout ! Prochaine étape : crée ton programme ou lance une séance libre.",
    },
  ];
  let zzTourView = () => {
    if (zzTour == null) {
      return null;
    }
    let P = zzTourPages;
    let k = Math.max(0, Math.min(P.length - 1, zzTour));
    let p = P[k];
    let last = k === P.length - 1;
    let close = () => {
      zzSetTour(null);
      setSettings((u) => ({
        ...u,
        fsTour: true,
      }));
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
  };
  let zzFsSteps = () => {
    let st = [
      {
        id: 'tour',
        t: 'Découvrir FONTE',
        d: 'Chaque écran expliqué, en 2 minutes',
        done: !!settings.fsTour,
        go: () => zzSetTour(0),
      },
      {
        id: 'prog',
        t: 'Créer ton programme',
        d: 'Tes séances types (Push, Pull, Jambes…)',
        done: programs.length > 0,
        go: () => setTab('programs'),
      },
      {
        id: 'sess',
        t: 'Faire ta première séance',
        d: "Démarre-la depuis l'accueil, valide tes séries, termine",
        done: history.length > 0,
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
    if (settings.bodyTracking) {
      st.push({
        id: 'body',
        t: 'Noter ton poids',
        d: 'Ton premier relevé du suivi du corps',
        done: (body.entries || []).length > 0,
        go: () => {
          setTab('profile');
          He('body');
          hx();
        },
      });
    }
    return st;
  };
  let zzFsCard = () => {
    if (settings.fsHide || (settings.fsHide === undefined && history.length >= 5)) {
      return null;
    }
    let st = zzFsSteps();
    let dn = st.filter((x) => x.done).length;
    let all = dn === st.length;
    let hide = () =>
      setSettings((u) => ({
        ...u,
        fsHide: true,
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
                    {x.done ? '✓' : ''}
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
                          : undefined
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
  };
  let zzAlimPage = () => (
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
            onClick={() => zzSetAlim(false)}
            className="flex items-center gap-1 text-[13px] sub"
          >
            <ChevronLeftIcon size={15} />
            {' Accueil'}
          </button>
        </div>
        <h1 className="data text-[34px] leading-none font-bold mt-2 mb-4">ALIMENTATION</h1>
        <button
          onClick={() => ku(true)}
          className="card w-full p-4 mb-4 text-left active-dim flex items-center gap-3"
          aria-label="Besoin calorique"
        >
          <div className="flex-1 min-w-0">
            <div className="text-[11px] sub mb-0.5">
              {te
                ? 'Calories de référence · ' +
                  capitalize(zzKPhase()) +
                  (te.adapt ? ' · adaptatif' : '')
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
  );
  let zzKPayload = () => {
    if (!zzKOn()) {
      return null;
    }
    let cw = startOfWeek(Date.now());
    let W = [];
    for (let q = 0; q < 12; q++) {
      let d0 = new Date(cw);
      let w0 = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - q * 7).getTime();
      let w = zzKWeek(w0);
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
  };
  let zzCoachKcal = (P) => {
    let K = P && P.kcal;
    let md = (P && P.modules) || {};
    let hd = <div className="lbl mb-1.5">Suivi des calories</div>;
    if (!K || !Array.isArray(K.weeks)) {
      return (
        <div className="card p-4 mb-3">
          {hd}
          <p className="text-[11.5px] faint leading-relaxed">
            {md.alimOn === false || md.kcalOn === false
              ? 'Il ne note pas ses calories : la saisie est désactivée dans ses réglages.'
              : 'Pas encore de données. Elles apparaîtront quand il aura ouvert la dernière version de FONTE et activé le module Alimentation.'}
          </p>
        </div>
      );
    }
    let R = K.ref;
    let sc = R && R.scenario;
    let ph = sc === 'cut' ? 'sèche' : sc === 'bulk' ? 'prise de masse' : 'maintien';
    let lab = (n) => (Math.abs(n) < 100 ? 'Dans la cible' : n > 0 ? 'Surplus' : 'Déficit');
    let col = (n) =>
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
              : '#E5A23D';
    let sub = (w) =>
      w.logged +
      ' j noté' +
      (w.logged > 1 ? 's' : '') +
      (w.filled ? ' · ' + w.filled + ' j au besoin' : '') +
      (w.avg ? ' · moy. ' + w.avg.toLocaleString(locale()) + ' / j' : '') +
      (w.act ? ' · activité +' + w.act.toLocaleString(locale()) : '');
    let row = (t, w) =>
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
              {w.hasT ? zzKFmt(w.bal) : w.logged ? '—' : '0 kcal'}
            </div>
            <div className="text-[10.5px] sub">
              {w.hasT ? lab(w.bal) : w.logged ? 'Besoin non calculé' : 'Rien de noté'}
            </div>
          </div>
        </div>
      ) : null;
    let strip = (t, w) =>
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
                  {x.kcal ? (x.kcal / 1000).toFixed(1).replace('.', ',') + 'k' : '—'}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null;
    let W0 = K.weeks[0];
    let W1 = K.weeks[1];
    return (
      <div className="card p-4 mb-3">
        <div className="flex items-center justify-between mb-2">
          <span className="lbl">Suivi des calories</span>
          <span className="text-[11px] sub">
            {R
              ? 'Réf. ' + ph + ' · ' + R.target.toLocaleString(locale()) + ' kcal / j'
              : 'Besoin non calculé'}
          </span>
        </div>
        {strip('Cette semaine', W0)}
        {strip('Semaine dernière', W1)}
        <div className="mt-1">
          {row('Cette semaine', W0)}
          {row('Semaine dernière', W1)}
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
                      (w.avg ? ' · moy. ' + w.avg.toLocaleString(locale()) + '/j' : '')
                    : w.logged + ' j notés'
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
    history.forEach((u) => {
      let c = new Set();
      u.exercises.forEach((p) => {
        let m = zzK(p.name, p.equip, p.exId);
        if (!c.has(m)) {
          c.add(m);
          o.set(m, (o.get(m) || 0) + 1);
        }
      });
    });
    return o;
  }, [history, zzIx]);
  let Df = () => {
    if (!activeSession || !activeSession.routineId) {
      return null;
    }
    let o = history.filter((c) => c.routineId === activeSession.routineId);
    if (o.length) {
      return o;
    } else {
      return null;
    }
  };
  let Uw = (o) => {
    let u = zzM(o);
    let c = [];
    let p = Df();
    if (p) {
      c.push(p);
    }
    c.push(history);
    for (let m of c) {
      for (let x of m) {
        let w = x.exercises.find((N) => u(N));
        if (w && w.sets.length) {
          return w.sets;
        }
      }
    }
    return null;
  };
  let Zg = (o) => {
    let u = zzM(o);
    let c = [];
    let p = Df();
    if (p) {
      c.push(p);
    }
    c.push(history);
    for (let m of c) {
      for (let x of m) {
        let w = x.exercises.find((_) => u(_));
        if (!w) {
          continue;
        }
        let N = w.sessionNote ? String(w.sessionNote).trim() : '';
        if (N) {
          return {
            note: N,
            date: x.date,
          };
        } else {
          return null;
        }
      }
    }
    return null;
  };
  let qu = (o) => zzLibR(o);
  let ex = (o, u) => {
    if (!o || o.kind !== 'rotation' || !o.items || o.items.length === 0) {
      return null;
    }
    let c = (u ?? (o.rotIndex || 0)) % o.items.length;
    return o.items[c];
  };
  let $w = (o) => {
    if (o.kind === 'rotation') {
      let p = zzLibR(o);
      return (p && p.muscle) || o.muscle || 'autre';
    }
    let u = qu(o);
    if (o.kind === 'cardio' || (u && u.kind === 'cardio')) {
      return 'cardio';
    } else {
      return (u && u.muscle) || o.muscle || 'autre';
    }
  };
  let tx = (o) => {
    let u = new Map();
    let c = 0;
    let p = 0;
    o.forEach((x) => {
      let w = $w(x) || 'autre';
      let N = Math.max(1, parseInt(x.sets) || 0);
      c += 1;
      p += N;
      if (!u.has(w)) {
        u.set(w, {
          exos: 0,
          sets: 0,
          items: [],
        });
      }
      let _ = u.get(w);
      _.exos += 1;
      _.sets += N;
      _.items.push({
        name: x.kind === 'rotation' ? x.name : zzDn(x.name, (qu(x) || x).equip),
        sets: N,
      });
    });
    return {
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
    };
  };
  let qa = (o) => {
    let u = exercises.find((c) => norm(c.name) === norm(o || ''));
    if (u && u.kind === 'cardio') {
      return {
        kind: 'cardio',
        cardioType: u.cardioType || 'tapis',
      };
    } else if (u && u.kind === 'timed') {
      return {
        kind: 'timed',
        cardioType: null,
      };
    } else {
      return {
        kind: 'strength',
        cardioType: null,
      };
    }
  };
  let Il = useMemo(() => {
    let o = startOfWeek(Date.now());
    let u = history.filter((m) => m.date >= o);
    let c = u.reduce((m, x) => m + x.exercises.reduce((w, N) => w + N.sets.length, 0), 0);
    let p = new Set(u.map((m) => startOfDay(m.date))).size;
    return {
      count: u.length,
      vol: u.reduce((m, x) => m + sessionVolume(x), 0),
      dur: u.reduce((m, x) => m + x.duration, 0),
      sets: c,
      days: p,
    };
  }, [history]);
  let Rs = history[0] || null;
  let zzWk = (() => {
    let o = startOfWeek(Date.now());
    let lv = activeSession && activeSession.startTime >= o ? activeSession : null;
    let ls = lv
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
  })();
  let Hw = (o) => {
    let u = o + 604800000;
    let c = history.filter((p) => p.date >= o && p.date < u);
    return {
      count: c.length,
      vol: c.reduce((p, m) => p + sessionVolume(m), 0),
      dur: c.reduce((p, m) => p + m.duration, 0),
    };
  };
  let vt = settings.goal || {
    type: 'none',
  };
  let Un = vt.type === 'program' ? programs.find((o) => o.id === vt.programId) : null;
  useEffect(() => {
    if (
      vt.type === 'program' &&
      settings.followedProgramId &&
      vt.programId !== settings.followedProgramId
    ) {
      setSettings((o) => ({
        ...o,
        goal: {
          ...o.goal,
          programId: settings.followedProgramId,
        },
      }));
    }
  }, [settings.followedProgramId, vt.type]);
  let Ff = (o) => {
    let u = o + 604800000;
    let c = history.filter((p) => p.date >= o && p.date < u);
    if (vt.type === 'count') {
      let p = Math.max(1, vt.target || 4);
      return {
        done: c.length,
        target: p,
        met: c.length >= p,
      };
    }
    if (vt.type === 'program' && Un) {
      let p = new Set(Un.routines.map((N) => N.id));
      let m = new Map(Un.routines.map((N) => [norm(N.name), 'r:' + N.id]));
      let x = new Set();
      c.forEach((N) => {
        if (N.routineId && p.has(N.routineId)) {
          x.add('r:' + N.routineId);
          return;
        }
        if (N.routineId && zzRtIds.has(N.routineId)) {
          return;
        }
        if (N.name && m.has(norm(N.name))) {
          x.add(m.get(norm(N.name)));
        }
      });
      let w = Un.routines.length || 1;
      return {
        done: x.size,
        target: w,
        met: x.size >= w,
      };
    }
    return null;
  };
  let dt = useMemo(
    () => (vt.type === 'none' ? null : Ff(startOfWeek(Date.now()))),
    [history, settings.goal, programs],
  );
  let $n = useMemo(() => {
    if (vt.type === 'none') {
      return 0;
    }
    let o = startOfWeek(Date.now());
    let u = 0;
    let c = o;
    let p = Ff(o);
    if (!p || !p.met) {
      c = o - 604800000;
    }
    for (let m = 0; m < 260; m++) {
      let x = Ff(c);
      if (x && x.met) {
        u++;
        c -= 604800000;
      } else {
        break;
      }
    }
    return u;
  }, [history, settings.goal, programs]);
  let Hn = useMemo(() => {
    let o = Date.now();
    let u = o - 36720000000;
    let c = o - 26352000000;
    let p = o - 5184000000;
    let m = (v, k) => (v > 0 && k > 0 ? v * (1 + k / 30) : 0);
    let x = {};
    let w = {};
    for (let v of history) {
      let k = v.date >= u && v.date <= c;
      let P = v.date >= p;
      if (!!k || !!P) {
        for (let A of v.exercises || []) {
          for (let R of A.sets || []) {
            let q = m(R.weight, R.reps);
            if (q <= 0) {
              continue;
            }
            let F = zzK(A.name, A.equip, A.exId);
            let re = k ? x : w;
            if (!re[F] || q > re[F].er) {
              re[F] = {
                er: q,
                name: zzDn(A.name, A.equip),
                weight: R.weight,
                reps: R.reps,
              };
            }
          }
        }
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
    if (!N.length) {
      return null;
    }
    let _ = Math.floor(o / 604800000);
    return N[_ % N.length];
  }, [history, zzIx]);
  let Vn = (o) =>
    o === 'cardio'
      ? {
          min: '',
          sec: '',
          speed: '',
          incline: '',
          done: false,
        }
      : o === 'timed'
        ? {
            min: '',
            sec: '',
            done: false,
          }
        : {
            weight: '',
            reps: '',
            rpe: '',
            done: false,
          };
  let Of = (o, u) =>
    o
      ? u === 'cardio'
        ? [o.min, o.sec, o.speed].some((c) => c !== '' && c != null)
        : u === 'timed'
          ? [o.min, o.sec].some((c) => c !== '' && c != null)
          : o.weight !== '' && o.weight != null && o.reps !== '' && o.reps != null
      : false;
  let Vw = (o, u) => ({
    id: uid(),
    name: o ? o.name : 'Séance libre',
    program: u || null,
    routineId: o ? o.id : null,
    startTime: Date.now(),
    rest: null,
    exercises: o
      ? o.exercises.map((c) => {
          let p = zzLibR(c);
          if (p && p.kind === 'rotation' && p.items && p.items.length) {
            let _ = ex(p);
            let v = _.kind === 'cardio' ? 'cardio' : _.kind === 'timed' ? 'timed' : 'strength';
            let k = zzLib(_);
            let P = v === 'cardio';
            let A = v === 'timed';
            let R = c.target || {};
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
                        done: false,
                      }
                    : A
                      ? {
                          min: R.min || '',
                          sec: R.sec || '',
                          done: false,
                        }
                      : Vn('strength'),
              ),
            };
          }
          let m = qa(c.name);
          let x = m.kind === 'cardio';
          let w = m.kind === 'timed';
          let N = c.target || {};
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
                      done: false,
                    }
                  : w
                    ? {
                        min: N.min || '',
                        sec: N.sec || '',
                        done: false,
                      }
                    : Vn('strength'),
            ),
          };
        })
      : [],
  });
  let Wn = (o, u) => {
    let c = Vw(o, u);
    if (activeSession) {
      vu(c);
    } else {
      pf.current = true;
      br.current = 0;
      setActiveSession(c);
      hr(false);
      setSpace('carnet');
      setTab('workout');
    }
  };
  let ax = () => {
    let o = (Xc || '').trim();
    if (!o) {
      Yo(null);
      return;
    }
    let u = uid();
    let c = uid();
    setPrograms((p) => [
      ...p,
      {
        id: u,
        name: o,
        solo: true,
        routines: [
          {
            id: c,
            name: o,
            exercises: [],
          },
        ],
      },
    ]);
    Yo(null);
    Za('programs');
    at({
      programId: u,
      routineId: c,
    });
    setTab('programs');
  };
  let sx = (o) => {
    let u = new Set();
    o.routines.forEach((w) =>
      w.exercises.forEach((N) => {
        let L = zzLibR(N);
        if (L) {
          u.add(L.id);
          if (L.kind === 'rotation') {
            (L.items || []).forEach((q) => {
              let I = zzLib(q);
              if (I) {
                u.add(I.id);
              }
            });
          }
        }
      }),
    );
    let c = exercises.filter((w) => u.has(w.id));
    let p = new Set(c.map((w) => w.muscle).filter(Boolean));
    let m = muscles.filter((w) => p.has(w.id));
    let x = encodeShareCode({
      t: 'program',
      v: 1,
      program: o,
      exercises: c,
      muscles: m,
    });
    if (x) {
      dw(o.name);
      Qc(x);
    }
  };
  let Ww = () => {
    let o = decodeShareCode(Yc);
    if (!o || o.t !== 'program' || !o.program) {
      ba({
        ok: false,
        text: 'Code invalide. Vérifie que tu as bien collé tout le code.',
      });
      return;
    }
    let u = {};
    let c = [];
    (o.muscles || []).forEach((P) => {
      let A = oa.find((R) => norm(R.l) === norm(P.l));
      if (A) {
        u[P.id] = A.id;
      } else {
        let R = 'm_' + uid();
        u[P.id] = R;
        c.push({
          id: R,
          l: P.l,
        });
      }
    });
    let p = {};
    let m = [];
    (o.exercises || []).forEach((P) => {
      let A = zzClash(
        {
          ...P,
          id: '__imp__',
          kind: P.kind || 'strength',
          equip: P.equip || ((P.kind || 'strength') === 'strength' ? 'autre' : null),
        },
        [...exercises, ...m],
      );
      if (A) {
        p[norm(P.name) + '|' + (P.equip || '')] = A.id;
        if (P.id) {
          p['#' + P.id] = A.id;
        }
        return;
      }
      let R = uid();
      let q = P.muscle && u[P.muscle] ? u[P.muscle] : P.muscle;
      m.push({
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
      });
      p[norm(P.name) + '|' + (P.equip || '')] = R;
      if (P.id) {
        p['#' + P.id] = R;
      }
    });
    let x = o.program.name || 'Programme importé';
    let w = x;
    if (programs.some((P) => norm(P.name) === norm(w))) {
      w = x + ' (importé)';
    }
    let N = 2;
    while (programs.some((P) => norm(P.name) === norm(w))) {
      w = `${x} (import\xE9 ${N++})`;
    }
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
    if (c.length) {
      setMuscles((P) => [...P, ...c]);
    }
    if (m.length) {
      setExercises((P) => [...P, ...m]);
    }
    setPrograms((P) => [...P, _]);
    let v = _.routines.length;
    let k = m.length;
    pu('');
    Zo(false);
    ba({
      ok: true,
      text: `\xAB ${w} \xBB import\xE9${v > 1 ? ` \xB7 ${v} s\xE9ances` : ''}${k > 0 ? ` \xB7 ${k} nouvel${k > 1 ? 's' : ''} exercice${k > 1 ? 's' : ''}` : ''}.`,
    });
  };
  let Gw = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(Jc);
        el('Copié !');
      } else {
        throw new Error();
      }
    } catch {
      el('Sélectionne le code puis copie-le.');
    }
    setTimeout(() => el(null), 2000);
  };
  let Kw = () => {
    zzFreeze(exercises.filter(isStarterExercise).map((u) => u.id));
    setExercises((o) => o.filter((u) => !isStarterExercise(u)));
  };
  let rx = () => {
    setExercises((o) => {
      let c = buildStarterExercises().filter((p) => !zzClash(p, o));
      return [...o, ...c];
    });
  };
  let Bf = exercises.filter((o) => isStarterExercise(o)).length;
  let Mt = (o) => setActiveSession((u) => u && o(structuredClone(u)));
  let zzRecOf = (L0) => {
    let sn = new Set();
    let out = [];
    for (let w of history || []) {
      for (let x of w.exercises || []) {
        let k = x.exId || x.name;
        if (sn.has(k)) {
          continue;
        }
        sn.add(k);
        let m = (L0 || []).find((q) => (x.exId && q.id === x.exId) || q.name === x.name);
        if (m && m.kind !== 'rotation' && (out.push(m), out.length >= 8)) {
          return out;
        }
      }
    }
    return out;
  };
  let zzPrevBest = (o) => {
    let u = zzM(o);
    let r = {
      w: 0,
      vol: 0,
      n: 0,
    };
    for (let q of history || []) {
      let m = (q.exercises || []).find((x) => u(x));
      if (!m) {
        continue;
      }
      let sv = 0;
      let any = false;
      (m.sets || []).forEach((x) => {
        if (x.weight > 0 && x.reps > 0) {
          any = true;
          sv += x.weight * x.reps;
          if (x.weight > r.w) {
            r.w = x.weight;
          }
        }
      });
      if (any) {
        r.n++;
        if (sv > r.vol) {
          r.vol = sv;
        }
      }
    }
    return r;
  };
  let zzPrF = (t) => {
    let U = settings.unit || 'kg';
    let r = (n) => (Math.round(n * 10) / 10).toLocaleString(locale());
    let R = (n) => Math.round(n).toLocaleString(locale());
    if (t.k === 'v') {
      return R(t.v) + ' ' + U + ' (+' + R(t.d) + ')';
    } else {
      return r(t.v) + ' ' + U + ' (+' + r(t.d) + ')';
    }
  };
  let Xw = (o, u, c) =>
    Mt((p) => {
      Object.assign(p.exercises[o].sets[u], c);
      return p;
    });
  let Jw = (o, u) =>
    Mt((c) => {
      Object.assign(c.exercises[o], u);
      return c;
    });
  let zzRg = (o, u) => {
    try {
      let ex = activeSession && activeSession.exercises[o];
      if (!ex || ex.kind !== 'strength') {
        return;
      }
      let st = ex.sets[u];
      if (!st || st.done) {
        return;
      }
      let tg = ex.target || {};
      let lo = parseFloat(tg.repLo) || 0;
      let hi = parseFloat(tg.repHi) || 0;
      let top = hi || lo;
      if (!(top > 0)) {
        return;
      }
      let ss = ex.sets.map((q, i) =>
        i === u
          ? {
              ...q,
              done: true,
            }
          : q,
      );
      if (!ss.every((q) => q.done && (parseFloat(q.reps) || 0) >= top)) {
        return;
      }
      let rg = lo && hi && lo !== hi;
      setToast({
        name: ex.name + (rg ? ' — fourchette validée' : ' — objectif atteint'),
        text: `Toutes tes s\u00e9ries \u00e0 ${top} reps ou plus : monte la charge la prochaine fois.`,
        act: null,
      });
      try {
        if (navigator.vibrate) {
          navigator.vibrate([40, 60, 40]);
        }
      } catch (_) {}
      if (zzToastT.current) {
        clearTimeout(zzToastT.current);
      }
      zzToastT.current = setTimeout(() => setToast(null), 6000);
    } catch (_) {}
  };
  let Qw = (o, u) => {
    zzRg(o, u);
    return Mt((c) => {
      let p = c.exercises[o].sets[u];
      p.done = !p.done;
      if (p.done) {
        c.lastSetAt = Date.now();
      }
      if (p.done && settings.restOn) {
        let m = c.exercises[o].rest;
        let x = m === 0 ? null : typeof m == 'number' ? m : settings.restTarget || 90;
        c.rest = x
          ? {
              startedAt: Date.now(),
              duration: x,
              buzzed: false,
            }
          : null;
      }
      return c;
    });
  };
  let nx = (o) =>
    Mt((u) => {
      if (u.rest) {
        u.rest.duration = Math.max(5, u.rest.duration + o);
        u.rest.buzzed = false;
      }
      return u;
    });
  let Yw = () =>
    Mt((o) => {
      o.rest = null;
      return o;
    });
  let Zw = (o) =>
    Mt((u) => {
      let c = u.exercises[o];
      let p = qa(c.name).kind;
      let m = c.sets[c.sets.length - 1];
      let x = Vn(p);
      if (m) {
        if (p === 'cardio') {
          x.min = m.min ?? '';
          x.sec = m.sec ?? '';
          x.speed = m.speed ?? '';
          x.incline = m.incline ?? '';
        } else if (p === 'timed') {
          x.min = m.min ?? '';
          x.sec = m.sec ?? '';
        } else {
          x.weight = m.weight ?? '';
        }
      }
      c.sets.push(x);
      return u;
    });
  let ek = (o) =>
    Mt((u) => {
      if (u.exercises[o].sets.length > 1) {
        u.exercises[o].sets.pop();
      }
      return u;
    });
  let tk = (o) => {
    Mt((u) => {
      u.exercises.splice(o, 1);
      return u;
    });
    ya(null);
  };
  let ox = (o, u, c, p) => {
    if (c) {
      setExercises((x) => [...x, o]);
    }
    let m =
      o.kind === 'strength' && p && (p.repLo || p.repHi || p.rpe)
        ? {
            repLo: p.repLo || '',
            repHi: p.repHi || '',
            rpe: p.rpe || '',
          }
        : null;
    if (o.kind === 'rotation' && o.items && o.items.length) {
      let x = ex(o);
      let w = x.kind === 'cardio' ? 'cardio' : x.kind === 'timed' ? 'timed' : 'strength';
      let N = zzLib(x);
      Mt((_) => {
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
          linked: false,
          tempo: '',
          sessionNote: '',
          target: m,
          sets: Array.from(
            {
              length: u || 3,
            },
            () => Vn(w),
          ),
        });
        return _;
      });
      va(false);
      return;
    }
    Mt((x) => {
      x.exercises.push({
        id: uid(),
        exId: o.id,
        name: o.name,
        kind: o.kind,
        cardioType: o.cardioType,
        equip: o.equip || null,
        muscle: o.muscle || null,
        linked: false,
        tempo: '',
        sessionNote: '',
        target: m,
        sets: Array.from(
          {
            length: u,
          },
          () => Vn(o.kind),
        ),
      });
      return x;
    });
    va(false);
  };
  let ak = (o, u, c, p) => {
    if (c) {
      setExercises((x) => [...x, o]);
    }
    let m =
      o.kind === 'strength' && p && (p.repLo || p.repHi || p.rpe)
        ? {
            repLo: p.repLo || '',
            repHi: p.repHi || '',
            rpe: p.rpe || '',
          }
        : null;
    if (cr) {
      if (cr.type === 'workout') {
        Mt((x) => {
          let w = x.exercises[cr.index];
          if (w) {
            x.exercises[cr.index] = {
              id: uid(),
              exId: o.id,
              name: o.name,
              kind: o.kind,
              cardioType: o.cardioType,
              equip: o.equip || null,
              muscle: o.muscle || null,
              linked: w.linked || false,
              tempo: '',
              sessionNote: '',
              target: m,
              sets: Array.from(
                {
                  length: Math.max(1, u || (w.sets ? w.sets.length : 1)),
                },
                () => Vn(o.kind),
              ),
            };
          }
          return x;
        });
      } else if (cr.type === 'routine' && Q && ve) {
        Dt(Q.id, ve.id, (x) => ({
          ...x,
          exercises: x.exercises.map((w, N) =>
            N === cr.index
              ? {
                  name: o.name,
                  exId: o.id,
                  sets: w.sets,
                  linked: w.linked || false,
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
        }));
      }
      fu(null);
    }
  };
  let jf = (o) => {
    if (Tn === 'workout') {
      Mt((u) => {
        u.exercises = o.map((c) => u.exercises[c]);
        return u;
      });
    } else if (Tn === 'routine' && Q && ve) {
      Dt(Q.id, ve.id, (u) => ({
        ...u,
        exercises: o.map((c) => u.exercises[c]),
      }));
    } else if (Tn === 'routines' && Q) {
      Ar(Q.id, (u) => ({
        ...u,
        routines: o.map((c) => u.routines[c]),
      }));
    }
  };
  let Gn = useMemo(() => {
    if (!activeSession) {
      return null;
    }
    let o = 0;
    let u = 0;
    let c = 0;
    activeSession.exercises.forEach((p) => {
      let m = qa(p.name).kind;
      p.sets.forEach((x) => {
        if (x.done) {
          o++;
          if (m === 'cardio' || m === 'timed') {
            c += (parseFloat(x.min) || 0) * 60 + (parseFloat(x.sec) || 0);
          } else {
            u += (parseFloat(x.weight) || 0) * (parseFloat(x.reps) || 0);
          }
        }
      });
    });
    return {
      sets: o,
      volume: u,
      timeSec: c,
    };
  }, [activeSession]);
  let sk = () => {
    if (!activeSession) {
      return null;
    }
    for (let o of programs) {
      for (let u of o.routines) {
        if (
          activeSession.routineId
            ? u.id === activeSession.routineId
            : o.name === activeSession.program && u.name === activeSession.name
        ) {
          return {
            program: o,
            routine: u,
          };
        }
      }
    }
    return null;
  };
  let rk = () =>
    activeSession.exercises.map((o) => {
      let u = qa(o.name);
      let zR = o.rotId ? zzIx.byId.get(o.rotId) : null;
      let zL = zR ? null : zzLib(o);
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
        ...(o.rest !== undefined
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
    });
  let lx = (o) =>
    JSON.stringify(
      o.map((u) => [
        zzRk(u),
        Math.max(1, parseInt(u.sets) || 1),
        !!u.linked,
        u.tempo || '',
        u.rest === undefined ? 'def' : u.rest,
      ]),
    );
  let Ms =
    tg && activeSession
      ? (() => {
          let o = sk();
          if (!o) {
            return null;
          }
          let u = rk();
          if (lx(u) !== lx(o.routine.exercises)) {
            return {
              src: o,
              shape: u,
            };
          } else {
            return null;
          }
        })()
      : null;
  let nk = () => {
    if (!Ms) {
      return [];
    }
    let o = Ms.src.routine.exercises || [];
    let u = Ms.shape || [];
    let c = (v) => new Map(v.map((k) => [zzRk(k), k]));
    let p = c(o);
    let m = c(u);
    let x = (v) => (v == null ? 'par défaut' : v === 0 ? 'aucun' : formatSeconds(v));
    let w = [];
    u.forEach((v) => {
      if (!p.has(zzRk(v))) {
        w.push({
          t: 'add',
          s: `${zzDn(v.name, v.equip)} ajout\xE9 \xB7 ${v.sets} s\xE9rie${v.sets > 1 ? 's' : ''}`,
        });
      }
    });
    o.forEach((v) => {
      if (!m.has(zzRk(v))) {
        w.push({
          t: 'del',
          s: `${zzDn(v.name, v.equip)} retir\xE9`,
        });
      }
    });
    u.forEach((v) => {
      let k = p.get(zzRk(v));
      if (!k) {
        return;
      }
      let P = Math.max(1, parseInt(k.sets) || 1);
      if (P !== v.sets) {
        w.push({
          t: 'mod',
          s: `${zzDn(v.name, v.equip)} \xB7 ${P} \u2192 ${v.sets} s\xE9ries`,
        });
      }
      if ((k.tempo || '') !== (v.tempo || '')) {
        w.push({
          t: 'mod',
          s: `${zzDn(v.name, v.equip)} \xB7 tempo ${k.tempo || '—'} \u2192 ${v.tempo || '—'}`,
        });
      }
      if ((k.rest ?? null) !== (v.rest ?? null)) {
        w.push({
          t: 'mod',
          s: `${zzDn(v.name, v.equip)} \xB7 repos ${x(k.rest)} \u2192 ${x(v.rest)}`,
        });
      }
      if (!!k.linked != !!v.linked) {
        w.push({
          t: 'mod',
          s: `${zzDn(v.name, v.equip)} \xB7 ${v.linked ? 'mis en superset' : 'retiré du superset'}`,
        });
      }
    });
    let N = o
      .map((v) => zzRk(v))
      .filter((v) => m.has(v))
      .join('|');
    let _ = u
      .map((v) => zzRk(v))
      .filter((v) => p.has(v))
      .join('|');
    if (N !== _) {
      w.push({
        t: 'mod',
        s: 'Ordre des exercices modifié',
      });
    }
    return w;
  };
  let ok = () => {
    if (sg && Ms) {
      Dt(Ms.src.program.id, Ms.src.routine.id, (x) => ({
        ...x,
        exercises: Ms.shape,
      }));
    }
    let o = activeSession.exercises
      .map((x) => {
        let w = qu(x);
        let N = w
          ? {
              kind: w.kind === 'cardio' ? 'cardio' : w.kind === 'timed' ? 'timed' : 'strength',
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
      .filter((x) => x.sets.length);
    let u = 0;
    let c = 0;
    let p = [];
    o.forEach((x) => {
      u += x.sets.length;
      if (!x.sets.some((v) => v.weight > 0 && v.reps > 0)) {
        return;
      }
      let w = xx(x);
      let N = null;
      let _ = 0;
      let zW = 0;
      let zV = 0;
      x.sets.forEach((v) => {
        if (v.weight > 0 && v.reps > 0) {
          c += v.weight * v.reps;
          zV += v.weight * v.reps;
          if (v.weight > zW) {
            zW = v.weight;
          }
          let k = $u(v.weight, v.reps);
          if (k > _) {
            _ = k;
            N = v;
          }
        }
      });
      let zP = zzPrevBest(x);
      if (N && zP.n > 0) {
        let zT = [];
        if (zW > zP.w) {
          zT.push({
            k: 'w',
            v: zW,
            d: zW - zP.w,
          });
        }
        if (_ > w && w > 0) {
          zT.push({
            k: 'e',
            v: _,
            d: _ - w,
          });
        }
        if (zP.vol > 0 && zV > zP.vol) {
          zT.push({
            k: 'v',
            v: zV,
            d: zV - zP.vol,
          });
        }
        if (zT.length) {
          p.push({
            name: zzDn(x.name, x.equip),
            weight: N.weight,
            reps: N.reps,
            types: zT,
          });
        }
      }
    });
    Zh({
      name: activeSession.name,
      duration: Date.now() - activeSession.startTime,
      sets: u,
      volume: Math.round(c),
      prs: p,
    });
    setHistory((x) => [
      {
        id: activeSession.id,
        name: activeSession.name,
        program: activeSession.program,
        routineId: activeSession.routineId || null,
        date: activeSession.startTime,
        duration: Date.now() - activeSession.startTime,
        review: ag.trim() || null,
        exercises: o,
      },
      ...x,
    ]);
    let m = new Set(activeSession.exercises.filter((x) => x.rotId).map((x) => x.rotId));
    if (m.size) {
      setExercises((x) =>
        x.map((w) =>
          m.has(w.id) && w.kind === 'rotation'
            ? {
                ...w,
                rotIndex: (w.rotIndex || 0) + 1,
              }
            : w,
        ),
      );
    }
    setActiveSession(null);
    pr(false);
    sf('');
    hr(false);
  };
  let lk = 10800000;
  let ik = 1800000;
  let ix = 7200000;
  let ux = (o) => (o?.snoozeUntil ? o.snoozeUntil : (o?.startTime || 0) + lk);
  let zf = (o) => ux(o) + ik;
  let dx = () => {
    if (!activeSession) {
      return;
    }
    let o = activeSession.exercises
      .map((c) => {
        let p = qu(c);
        let m = p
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
      hu({
        name: activeSession.name,
        saved: false,
      });
      setActiveSession(null);
      hr(false);
      return;
    }
    let u = activeSession.lastSetAt ? activeSession.lastSetAt + 300000 : Date.now();
    setHistory((c) => [
      {
        id: activeSession.id,
        name: activeSession.name,
        program: activeSession.program,
        routineId: activeSession.routineId || null,
        date: activeSession.startTime,
        duration: Math.max(60000, u - activeSession.startTime),
        review: null,
        autoClosed: true,
        exercises: o,
      },
      ...c,
    ]);
    hu({
      name: activeSession.name,
      saved: true,
      sets: o.reduce((c, p) => c + p.sets.length, 0),
    });
    setActiveSession(null);
    hr(false);
    pr(false);
  };
  let uk = () => {
    Mt((o) => {
      o.snoozeUntil = Date.now() + ix;
      return o;
    });
  };
  let cx = () => {
    setActiveSession(null);
    pr(false);
    sf('');
    hr(false);
  };
  let zzUnitTo = (o) => {
    let q0 = settings.unit || 'kg';
    if (o === q0) {
      return;
    }
    let k = o === 'lb' ? 2.2046226218 : 0.45359237;
    let st = o === 'lb' ? 10 : 20;
    let cv = (v) => {
      if (v == null || v === '') {
        return v;
      }
      let x = parseFloat(String(v).replace(',', '.'));
      if (!(x > 0)) {
        return v;
      }
      let y = Math.round(x * k * st) / st;
      if (typeof v == 'string') {
        return String(y);
      } else {
        return y;
      }
    };
    let cs = (t) =>
      t && t.weight != null && t.weight !== ''
        ? {
            ...t,
            weight: cv(t.weight),
          }
        : t;
    let ce = (e) =>
      e && Array.isArray(e.sets)
        ? {
            ...e,
            sets: e.sets.map(cs),
          }
        : e;
    setHistory((q) =>
      (q || []).map((z) =>
        z && Array.isArray(z.exercises)
          ? {
              ...z,
              exercises: z.exercises.map(ce),
            }
          : z,
      ),
    );
    setActiveSession((q) =>
      q && Array.isArray(q.exercises)
        ? {
            ...q,
            exercises: q.exercises.map(ce),
          }
        : q,
    );
    setBody((q) => ({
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
    }));
    setSettings((q) => ({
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
    }));
  };
  setLiveSync({
    d: activeSession,
    dx: dx,
    sync: (q) => {
      if (!Ig || !cl.current || !user) {
        return;
      }
      if (q) {
        if (pl.current) {
          clearTimeout(pl.current);
        }
        pl.current = null;
      } else if (pl.current) {
        return;
      }
      if (Wu() !== fl.current) {
        fl.current = Wu();
        Rx();
      }
    },
  });
  let zzLiveSet = 0;
  let Ar = (o, u) => setPrograms((c) => c.map((p) => (p.id === o ? u(structuredClone(p)) : p)));
  let Dt = (o, u, c) =>
    Ar(o, (p) => {
      p.routines = p.routines.map((m) => (m.id === u ? c(m) : m));
      return p;
    });
  let zzCopyRt = (o, u, c) => {
    let p = programs.find((w) => w.id === c);
    if (!p) {
      return;
    }
    let m = uniqueSessionName(p.routines, u.name);
    let w = {
      id: uid(),
      name: m,
      days: (u.days || []).slice(),
      exercises: structuredClone(u.exercises || []),
    };
    Ar(c, (N) => {
      N.routines.push(w);
      return N;
    });
    zzSetCopy(null);
    ba({
      ok: true,
      text: `\xAB ${m} \xBB copi\xE9e dans \xAB ${p.name} \xBB.`,
    });
    setTimeout(() => ba(null), 3500);
  };
  let fx = (o, u) =>
    setExerciseNotes((c) => {
      let p = norm(o);
      let m = {
        ...c,
      };
      if (u.trim()) {
        m[p] = u;
      } else {
        delete m[p];
      }
      return m;
    });
  let zzRenameExo = (zzOld, zzNew) => {
    let zk = norm(zzOld || '');
    let zn = (zzNew || '').trim();
    if (!zk || !zn || norm(zn) === zk) {
      return;
    }
    let zm = (zx0) =>
      norm(zx0.name) === zk
        ? {
            ...zx0,
            name: zn,
          }
        : zx0;
    setExercises((zl) =>
      zl.map((ze0) => {
        let zr =
          norm(ze0.name) === zk
            ? {
                ...ze0,
                name: zn,
              }
            : ze0;
        if (zr.kind === 'rotation' && Array.isArray(zr.items)) {
          return {
            ...zr,
            items: zr.items.map(zm),
          };
        } else {
          return zr;
        }
      }),
    );
    setPrograms((zp) =>
      zp.map((zP) => ({
        ...zP,
        routines: (zP.routines || []).map((zR) => ({
          ...zR,
          exercises: (zR.exercises || []).map(zm),
        })),
      })),
    );
    setActiveSession((zw) =>
      zw && Array.isArray(zw.exercises)
        ? {
            ...zw,
            exercises: zw.exercises.map(zm),
          }
        : zw,
    );
    setHistory((zh) =>
      zh.map((zs) => ({
        ...zs,
        exercises: (zs.exercises || []).map(zm),
      })),
    );
    setExerciseNotes((zv) => {
      if (!zv || zv[zk] === undefined) {
        return zv;
      }
      let zc = {
        ...zv,
      };
      let zt = zc[zk];
      delete zc[zk];
      zc[norm(zn)] = zt;
      return zc;
    });
  };
  let dk = (o) => {
    let u = [];
    o.forEach((c, p) => {
      if (c.linked && u.length) {
        u[u.length - 1].push({
          ex: c,
          i: p,
        });
      } else {
        u.push([
          {
            ex: c,
            i: p,
          },
        ]);
      }
    });
    return u;
  };
  let px = useMemo(() => {
    let o = new Set([startOfWeek(Date.now())]);
    reviews.forEach((u) => o.add(u.weekStart));
    return [...o].sort((u, c) => c - u);
  }, [reviews]);
  let qf = (o) => {
    let u = reviews.find((c) => c.weekStart === o);
    yu(
      u
        ? {
            ...u.fields,
          }
        : {},
    );
    An(o);
  };
  let ck = () => {
    let o = {};
    WEEK_REVIEW_FIELDS.forEach((u) => {
      let c = (fg[u.id] || '').trim();
      if (c) {
        o[u.id] = c;
      }
    });
    setReviews((u) => {
      let c = u.filter((p) => p.weekStart !== of);
      if (Object.keys(o).length) {
        return [
          ...c,
          {
            id: uid(),
            weekStart: of,
            fields: o,
          },
        ];
      } else {
        return c;
      }
    });
    An(null);
    yu({});
  };
  useEffect(() => {
    if (tab === 'body' && !!settings.bodyTracking) {
      body.entries.forEach((o) => {
        (o.photoKeys || []).forEach((u) => {
          if (!Ba[u]) {
            window.storage
              .get(u)
              .then((c) => {
                if (c?.value) {
                  dl((p) => ({
                    ...p,
                    [u]: c.value,
                  }));
                }
              })
              .catch(() => {});
          }
        });
      });
    }
  }, [tab, body.entries, settings.bodyTracking]);
  useEffect(() => {
    ff.current = false;
  }, [ze?.index, ze?.type, ze == null]);
  let mx = useRef({});
  useEffect(() => {
    if (!user || !Ku.length) {
      return;
    }
    let o = setTimeout(() => {
      Ku.forEach((u) => {
        let c = JSON.stringify([u.name, u.routines]);
        if (mx.current[u.id] !== c) {
          mx.current[u.id] = c;
          Sk(u);
        }
      });
    }, 2500);
    return () => clearTimeout(o);
  }, [programs, user?.id]);
  useEffect(() => {
    if (!user) {
      return;
    }
    let o = () => {
      if (document.visibilityState === 'visible') {
        Vu(user.id);
        ns(user.id);
        Lx();
      }
    };
    document.addEventListener('visibilitychange', o);
    window.addEventListener('focus', o);
    return () => {
      document.removeEventListener('visibilitychange', o);
      window.removeEventListener('focus', o);
    };
  }, [user?.id, xe?.id]);
  useEffect(() => {
    if (user) {
      Lx();
      Vu(user.id);
    }
  }, [xe?.id, user?.id]);
  useEffect(() => {
    exercises.forEach((o) => {
      let u = zzImgK(o);
      if (yr[u] === undefined) {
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
  }, [exercises]);
  useEffect(() => {
    if (activeSession) {
      activeSession.exercises.forEach((o) => {
        let c = zzLibR(o);
        if (!c) {
          return;
        }
        let u = zzImgK(c);
        if (yr[u] !== undefined) {
          return;
        }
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
    }
  }, [activeSession?.id, activeSession?.exercises?.length, exercises]);
  useEffect(() => {
    if (tab === 'friends' && user && Mu === 'list') {
      Er(user.id);
    }
    if (tab === 'profile' && user && ts.length > 0) {
      Ox(ts);
    }
  }, [tab]);
  let Uu = () => {
    fr(null);
    window.storage.set('gymlog-onboarded', JSON.stringify(true)).catch(() => {});
  };
  useEffect(() => {
    if (na === 1 && user) {
      fr(2);
    }
  }, [user]);
  useEffect(() => {
    if (na != null && na >= 2 && (history.length > 0 || programs.length > 0)) {
      Uu();
    }
  }, [history, programs]);
  let hx = () => {
    if (settings.bodyMode === 'week') {
      let o = startOfWeek(Date.now());
      let u = body.entries.find(
        (c) => Array.isArray(c.weighins) && c.weighins.length > 0 && startOfWeek(c.date) === o,
      );
      if (u) {
        Uf(u);
        return;
      }
    }
    Uf(null);
  };
  let Uf = (o) => {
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
      let u = settings.bodyMode === 'week';
      let c = toISODate(Date.now());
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
    hf([]);
    Sg([]);
    Nu(true);
  };
  let fk = async (o) => {
    if (o) {
      Ng(true);
      try {
        let u = await resizeImage(o);
        let c = `gymlog-photo-${uid()}`;
        await window.storage.set(c, u);
        dl((p) => ({
          ...p,
          [c]: u,
        }));
        Xe((p) => ({
          ...p,
          photoKeys: [...p.photoKeys, c],
        }));
        hf((p) => [...p, c]);
      } catch {}
      Ng(false);
    }
  };
  let pk = (o) => {
    Xe((u) => ({
      ...u,
      photoKeys: u.photoKeys.filter((c) => c !== o),
    }));
    if (Cg.includes(o)) {
      window.storage.delete(o).catch(() => {});
      hf((u) => u.filter((c) => c !== o));
    } else {
      Sg((u) => [...u, o]);
    }
  };
  let gx = () => {
    Cg.forEach((o) => window.storage.delete(o).catch(() => {}));
    Nu(false);
    Xe(null);
  };
  let mk = () => {
    let o = {};
    BODY_MEASURES.forEach((A) => {
      let R = parseFloat(be.vals[A.id]);
      if (R > 0) {
        o[A.id] = R;
      }
    });
    let u = null;
    let c = null;
    let p = parseISODate(be.date);
    if (be.weekly) {
      let A = (be.weighins || [])
        .map((R) => ({
          date: parseISODate(R.date),
          weight: parseFloat(String(R.weight).replace(',', '.')),
        }))
        .filter((R) => R.weight > 0)
        .sort((R, q) => R.date - q.date);
      if (A.length) {
        c = A;
        u = Math.round((A.reduce((R, q) => R + q.weight, 0) / A.length) * 10) / 10;
        p = A[A.length - 1].date;
      }
    } else {
      u = parseFloat(String(be.weight).replace(',', '.')) || null;
    }
    let m = {};
    let x = parseFloat(be.nutrition?.kcal);
    if (x > 0) {
      m.kcal = x;
    }
    let w = parseFloat(be.nutrition?.prot);
    if (w > 0) {
      m.prot = w;
    }
    let N = parseFloat(be.nutrition?.carb);
    if (N > 0) {
      m.carb = N;
    }
    let _ = parseFloat(be.nutrition?.fat);
    if (_ > 0) {
      m.fat = _;
    }
    let v = Object.keys(m).length > 0;
    let k = (be.note || '').trim();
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
    setBody((A) => ({
      entries: [...A.entries.filter((R) => R.id !== P.id), P].sort((R, q) => q.date - R.date),
    }));
    Nu(false);
    Xe(null);
  };
  let hk = (o) => {
    if (o) {
      (o.photoKeys || []).forEach((u) => window.storage.delete(u).catch(() => {}));
      setBody((u) => ({
        entries: u.entries.filter((c) => c.id !== o.id),
      }));
      Nu(false);
      Xe(null);
    }
  };
  let _l = useMemo(() => {
    let o = {};
    BODY_MEASURES.forEach((u) => {
      for (let c of body.entries) {
        if (c.vals && c.vals[u.id] != null) {
          o[u.id] = c.vals[u.id];
          break;
        }
      }
    });
    return o;
  }, [body.entries]);
  let $f = useMemo(() => body.entries.filter((o) => o.weight != null), [body.entries]);
  let gk = (o) => body.entries.find((u) => (u.photoKeys || []).includes(o));
  let xk = (o) => {
    window.storage.delete(o).catch(() => {});
    setBody((u) => ({
      entries: u.entries.map((c) => ({
        ...c,
        photoKeys: (c.photoKeys || []).filter((p) => p !== o),
      })),
    }));
    Su(null);
  };
  let $u = (o, u) => (o > 0 && u > 0 ? o * (1 + u / 30) : 0);
  let xx = (o) => {
    let u = zzM(o);
    let c = 0;
    for (let p of history) {
      let m = p.exercises.find((x) => u(x));
      if (m) {
        m.sets.forEach((x) => {
          if (x.reps > 0 && x.weight > 0) {
            let w = $u(x.weight, x.reps);
            if (w > c) {
              c = w;
            }
          }
        });
      }
    }
    return c;
  };
  let vk = (o) => {
    let u = zzM(o);
    let c = 0;
    let p = 0;
    for (let v of history) {
      let k = v.exercises.find((P) => u(P));
      if (k) {
        k.sets.forEach((P) => {
          if (P.weight > 0 && P.reps > 0 && (P.weight > c || (P.weight === c && P.reps > p))) {
            c = P.weight;
            p = P.reps;
          }
        });
      }
    }
    let m = 0;
    let x = 0;
    let w = null;
    let N = [];
    let _ = Df();
    if (_) {
      N.push(_);
    }
    N.push(history);
    for (let v of N) {
      for (let k of v) {
        let P = k.exercises.find((q) => u(q));
        if (!P) {
          continue;
        }
        let A = 0;
        let R = 0;
        P.sets.forEach((q) => {
          if (q.weight > 0 && q.reps > 0 && (q.weight > A || (q.weight === A && q.reps > R))) {
            A = q.weight;
            R = q.reps;
          }
        });
        if (A > 0) {
          m = A;
          x = R;
          w = k.date;
          break;
        }
      }
      if (w != null) {
        break;
      }
    }
    return {
      maxWeight: c,
      maxReps: p,
      lastWeight: m,
      lastReps: x,
      lastDate: w,
    };
  };
  let zzChart = (o, u, zx) => {
    let c = zzKeyOf(o);
    let zzMc = zzM(c);
    let p = [];
    for (let z of history) {
      let w = z.exercises.find((N) => zzMc(N));
      if (!w) {
        continue;
      }
      let g = null;
      let r = null;
      if (z.routineId) {
        for (let v of programs) {
          let k = v.routines.find((P) => P.id === z.routineId);
          if (k) {
            g = v;
            r = k;
            break;
          }
        }
      }
      if (!g && z.program) {
        g = programs.find((v) => norm(v.name) === norm(z.program)) || null;
      }
      if (!r && g) {
        r = g.routines.find((v) => norm(v.name) === norm(z.name || '')) || null;
      }
      let f = null;
      if (r) {
        let k = r.exercises.find((P) => zzMc(P) || (zx && P.exId === zx));
        if (k && k.target) {
          let P = parseFloat(k.target.repLo);
          if (Number.isFinite(P) && P > 0) {
            f = P;
          }
        }
      }
      p.push({
        date: z.date,
        pid: g ? g.id : '__none',
        pname: g ? g.name : z.program || 'Séances libres',
        rid: r ? r.id : z.routineId || '__none',
        rname: r ? r.name : z.name || 'Séance',
        floor: f,
        sets: w.sets,
      });
    }
    let m = [];
    p.forEach((z) => {
      let w = m.find((N) => N.id === z.pid);
      if (w) {
        w.n++;
      } else {
        m.push({
          id: z.pid,
          name: z.pname,
          n: 1,
        });
      }
    });
    let x = u && u.ex === c ? u : null;
    let d = x ? x.progId : null;
    if (!d || (d !== '__all' && !m.some((z) => z.id === d))) {
      d = yt && m.some((z) => z.id === yt.id) ? yt.id : p[0] ? p[0].pid : null;
    }
    let _ = p.filter((z) => d === '__all' || z.pid === d);
    let v = [];
    _.forEach((z) => {
      let w = v.find((N) => N.id === z.rid);
      if (w) {
        w.n++;
      } else {
        v.push({
          id: z.rid,
          name: z.rname,
          n: 1,
        });
      }
    });
    let k = x && x.progId === d && x.routineId ? x.routineId : '__all';
    if (!v.some((z) => z.id === k)) {
      k = '__all';
    }
    let P = _.filter((z) => k === '__all' || z.rid === k);
    let A = [];
    let R = 0;
    let q = 0;
    P.slice()
      .reverse()
      .forEach((z) => {
        let F = 0;
        z.sets.forEach((re) => {
          if (
            re.weight > 0 &&
            re.reps > 0 &&
            (z.floor == null || re.reps >= z.floor) &&
            re.weight > F
          ) {
            F = re.weight;
          }
        });
        if (F > 0) {
          A.push({
            x: z.date,
            y: F,
          });
          if (F > R) {
            R = F;
          }
        }
      });
    P.forEach((z) => {
      if (z.floor != null) {
        q++;
      }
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
  };
  let yk = (o) => {
    let u = zzM(o);
    let c = new Map();
    let p = 0;
    let m = null;
    let x = null;
    let w = null;
    let N = null;
    let _ = null;
    let v = 0;
    let k = 0;
    let P = [];
    let A = [];
    let R = [];
    let q = [];
    let F = [];
    let re = [...history].reverse();
    for (let we of re) {
      let fe = we.exercises.find((se) => u(se));
      if (!fe) {
        continue;
      }
      let Z = 0;
      let $ = null;
      let ee = null;
      let H = null;
      fe.sets.forEach((se) => {
        if (se.durSec != null) {
          if (H == null || se.durSec > H) {
            H = se.durSec;
          }
        } else if (se.min != null || se.sec != null) {
          let Ce = (parseFloat(se.min) || 0) * 60 + (parseFloat(se.sec) || 0);
          let Ne = parseFloat(se.speed) || 0;
          if ($ == null || Ne > $) {
            $ = Ne;
          }
          if (ee == null || Ce > ee) {
            ee = Ce;
          }
        } else if (se.reps > 0) {
          let Ce = $u(se.weight, se.reps);
          if (Ce > Z) {
            Z = Ce;
          }
        }
      });
      if (Z > 0) {
        A.push({
          x: we.date,
          y: Math.round(Z * 10) / 10,
        });
      }
      if ($ != null) {
        R.push({
          x: we.date,
          y: $,
        });
      }
      if (ee != null) {
        q.push({
          x: we.date,
          y: ee,
        });
      }
      if (H != null) {
        F.push({
          x: we.date,
          y: H,
        });
      }
    }
    for (let we of history) {
      let fe = we.exercises.find((Z) => u(Z));
      if (fe) {
        p++;
        m ||= we.date;
        if (P.length < 5) {
          P.push({
            date: we.date,
            sets: fe.sets,
          });
        }
        fe.sets.forEach((Z) => {
          if (Z.durSec != null) {
            if (_ == null || Z.durSec > _) {
              _ = Z.durSec;
            }
            v += Z.durSec;
          } else if (Z.min != null || Z.sec != null) {
            let $ = (parseFloat(Z.min) || 0) * 60 + (parseFloat(Z.sec) || 0);
            if (w == null || Z.speed > w) {
              w = Z.speed;
            }
            if (N == null || $ > N) {
              N = $;
            }
          } else if (Z.reps > 0) {
            let $ = c.get(Z.reps);
            if (!$ || Z.weight > $.weight) {
              c.set(Z.reps, {
                weight: Z.weight,
                date: we.date,
              });
            }
            if (!x || Z.weight > x.weight || (Z.weight === x.weight && Z.reps > x.reps)) {
              x = {
                weight: Z.weight,
                reps: Z.reps,
                date: we.date,
              };
            }
            let ee = $u(Z.weight, Z.reps);
            if (ee > k) {
              k = ee;
            }
          }
        });
      }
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
  };
  let oe = async () => {
    Tu.current ||= createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'fonte-auth',
      },
    });
    return Tu.current;
  };
  let vx = async () => {
    let o = {};
    for (let u of body.entries) {
      for (let c of u.photoKeys || []) {
        let p = Ba[c];
        if (!p) {
          try {
            p = (await window.storage.get(c))?.value;
          } catch {}
        }
        if (p) {
          o[c] = p;
        }
      }
    }
    return {
      programs: programs,
      history: history,
      body: body,
      exNotes: exerciseNotes,
      kcalLog: kcalLog,
      reviews: reviews,
      monthReviews: monthReviews,
      exercises: exercises,
      customMuscles: muscles,
      customEquips: equipments,
      coachLib: coachLibrary,
      settings: settings,
      photosData: o,
      savedAt: new Date().toISOString(),
    };
  };
  let bk = async () => {
    let o = async (P) => {
      try {
        let A = await window.storage.get(P);
        if (A?.value != null) {
          return JSON.parse(A.value);
        } else {
          return null;
        }
      } catch {
        return null;
      }
    };
    let u = await o('gymlog-history');
    let c = await o('gymlog-programs');
    let p = await o('gymlog-body');
    let m = Array.isArray(u) && u.length >= (history?.length || 0) ? u : history || [];
    let x = Array.isArray(c) && c.length >= (programs?.length || 0) ? c : programs || [];
    let w =
      p && (p.entries?.length || 0) >= (body?.entries?.length || 0)
        ? p
        : body || {
            entries: [],
          };
    let N = Date.now() - 31536000000;
    let _ = (m || [])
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
          if (A.equip) {
            R.equip = A.equip;
            if (equipLabelFromId(A.equip)) {
              R.equipL = equipLabelFromId(A.equip);
            }
          }
          if (A.sessionNote) {
            R.sessionNote = A.sessionNote;
          }
          R.sets = (A.sets || []).map((q) => {
            let F = {};
            if (q.weight != null && q.weight !== '') {
              F.weight = q.weight;
            }
            if (q.reps != null && q.reps !== '') {
              F.reps = q.reps;
            }
            if (q.rpe != null && q.rpe !== '') {
              F.rpe = q.rpe;
            }
            if (q.min != null && q.min !== '') {
              F.min = q.min;
            }
            if (q.sec != null && q.sec !== '') {
              F.sec = q.sec;
            }
            if (q.speed != null && q.speed !== '') {
              F.speed = q.speed;
            }
            if (q.incline != null && q.incline !== '') {
              F.incline = q.incline;
            }
            if (q.durSec != null) {
              F.durSec = q.durSec;
            }
            return F;
          });
          return R;
        }),
      }));
    let v = (w?.entries || [])
      .filter((P) => P.weight != null && P.weight !== '')
      .map((P) => ({
        date: P.date,
        weight: P.weight,
      }))
      .sort((P, A) => P.date - A.date);
    let k = (x || []).map((P) => ({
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
  };
  let wk = 6;
  let yx = 40;
  let kk = async () => {
    let o = async ($) => {
      try {
        let ee = await window.storage.get($);
        if (ee?.value != null) {
          return JSON.parse(ee.value);
        } else {
          return null;
        }
      } catch {
        return null;
      }
    };
    let u = await o('gymlog-history');
    let c = await o('gymlog-body');
    let p = await o('gymlog-programs');
    let m = await o('gymlog-reviews');
    let x = await o('gymlog-settings');
    let w = Array.isArray(u) && u.length >= (history?.length || 0) ? u : history || [];
    let N =
      c && (c.entries?.length || 0) >= (body?.entries?.length || 0)
        ? c
        : body || {
            entries: [],
          };
    let _ = Array.isArray(p) && p.length >= (programs?.length || 0) ? p : programs || [];
    let v = Array.isArray(m) ? m : reviews || [];
    let k = x || settings || {};
    let P = Date.now() - 31536000000;
    let A = (w || [])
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
            ['weight', 'reps', 'rpe', 'min', 'sec', 'speed', 'incline', 'durSec'].forEach((Ce) => {
              if (H[Ce] != null && H[Ce] !== '') {
                se[Ce] = H[Ce];
              }
            });
            return se;
          }),
        })),
      }));
    let R = (N.entries || []).slice().sort(($, ee) => ee.date - $.date);
    let q = R.map(($) => ({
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
    }));
    let F = {};
    let re = 0;
    let we = Date.now() - wk * 30.5 * 86400000;
    for (let $ of R) {
      if (($.date || 0) < we) {
        break;
      }
      for (let ee of $.photoKeys || []) {
        if (re >= yx) {
          break;
        }
        let H = Ba[ee];
        if (!H) {
          try {
            H = (await window.storage.get(ee))?.value || null;
          } catch {}
        }
        if (H) {
          F[ee] = H;
          re++;
        }
      }
      if (re >= yx) {
        break;
      }
    }
    let fe = k.goal || {
      type: 'none',
    };
    let Z = [];
    for (let $ = 0; $ < 12; $++) {
      let ee = startOfWeek(Date.now() - $ * 7 * 86400000);
      let H = (w || []).filter((se) => startOfWeek(se.date) === ee).length;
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
      monthReviews: (await o('gymlog-month-reviews')) || monthReviews || [],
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
  };
  let bx = async (o) => {
    if (!!o && !!xe) {
      try {
        let u = await oe();
        let c = await kk();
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
    }
  };
  let Hu = async (o, u) => {
    try {
      let c = await oe();
      let { data } = await c
        .from('coach_messages')
        .select('*')
        .eq('coach_id', o)
        .eq('athlete_id', u)
        .order('created_at', {
          ascending: false,
        })
        .limit(30);
      zzStick.current = true;
      Af((data || []).slice().reverse());
      zzSetMore((data || []).length === 30);
      let m = user?.id;
      let x = (data || []).filter((w) => w.sender !== m && !w.read_at).map((w) => w.id);
      if (x.length) {
        await c
          .from('coach_messages')
          .update({
            read_at: new Date().toISOString(),
          })
          .in('id', x);
      }
    } catch {
      Af([]);
    }
  };
  let zzOld = async (o, u) => {
    if (zzOlder || !zzMore) {
      return;
    }
    zzSetOlder(true);
    try {
      let c = await oe();
      let p = Bu[0]?.created_at;
      let m = c
        .from('coach_messages')
        .select('*')
        .eq('coach_id', o)
        .eq('athlete_id', u)
        .order('created_at', {
          ascending: false,
        })
        .limit(30);
      if (p) {
        m = m.lt('created_at', p);
      }
      let { data } = await m;
      let w = (data || []).slice().reverse();
      if (w.length) {
        zzStick.current = false;
        Af((k) => [...w, ...k]);
      }
      zzSetMore((data || []).length === 30);
    } catch {}
    zzSetOlder(false);
  };
  let zzPhoto = async (o, u, c) => {
    if (!!c && !!user) {
      zzSetUp(true);
      try {
        let p = await oe();
        let m =
          (c.name || 'jpg')
            .split('.')
            .pop()
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '') || 'jpg';
        let x = `${o}/${u}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${m}`;
        let { error } = await p.storage.from('coach-photos').upload(x, c, {
          contentType: c.type || 'image/jpeg',
          upsert: false,
        });
        if (error) {
          throw error;
        }
        let { data } = p.storage.from('coach-photos').getPublicUrl(x);
        let { error: P } = await p.from('coach_messages').insert({
          coach_id: o,
          athlete_id: u,
          sender: user.id,
          text: '',
          image_url: data.publicUrl,
        });
        if (P) {
          throw P;
        }
        await Hu(o, u);
      } catch (p) {
        Ve({
          ok: false,
          text: 'Photo non envoyée : ' + (p?.message || 'réessaie.'),
        });
      }
      zzSetUp(false);
    }
  };
  let wx = async (o, u) => {
    let c = kl.trim();
    if (!!c && !!user) {
      Wg(true);
      try {
        let p = await oe();
        let { error } = await p.from('coach_messages').insert({
          coach_id: o,
          athlete_id: u,
          sender: user.id,
          text: c,
        });
        if (error) {
          throw error;
        }
        Ef('');
        await Hu(o, u);
      } catch (p) {
        Ve({
          ok: false,
          text: 'Message non envoyé : ' + (p?.message || 'réessaie.'),
        });
      }
      Wg(false);
    }
  };
  let kx = async (o, u) => {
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
  };
  let Lk = async () => {
    if (Ir.current) {
      try {
        (await oe()).removeChannel(Ir.current);
      } catch {}
      Ir.current = null;
    }
  };
  let Lx = async () => {
    if (!user) {
      Ll(0);
      ju({});
      return;
    }
    try {
      let o = await oe();
      if (xe) {
        let { data } = await o
          .from('coach_messages')
          .select('id')
          .eq('coach_id', xe.id)
          .eq('athlete_id', user.id)
          .neq('sender', user.id)
          .is('read_at', null);
        Ll((data || []).length);
      } else {
        Ll(0);
      }
      if (Je.length) {
        let { data } = await o
          .from('coach_messages')
          .select('athlete_id')
          .eq('coach_id', user.id)
          .neq('sender', user.id)
          .is('read_at', null);
        let c = {};
        (data || []).forEach((p) => {
          c[p.athlete_id] = (c[p.athlete_id] || 0) + 1;
        });
        ju(c);
      } else {
        ju({});
      }
    } catch {}
  };
  let Ck = async (o, u) => {
    if (user) {
      Ts(true);
      Ve(null);
      try {
        let c = await oe();
        let p = {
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
        };
        let { error } = await c.from('coach_assignments').insert({
          coach_id: user.id,
          athlete_id: o,
          action: 'add',
          program: p,
        });
        if (error) {
          throw error;
        }
        Ve({
          ok: true,
          text: `\xAB ${u.name} \xBB envoy\xE9. Il l'aura \xE0 sa prochaine ouverture.`,
        });
      } catch (c) {
        Ve({
          ok: false,
          text: 'Envoi impossible : ' + (c?.message || 'réessaie.'),
        });
      }
      Ts(false);
    }
  };
  let Cx = async (o, u, c) => {
    if (user) {
      Ts(true);
      Ve(null);
      try {
        let p = await oe();
        let { error } = await p.from('coach_assignments').insert({
          coach_id: user.id,
          athlete_id: o,
          action: 'remove',
          program_ref: u || c,
        });
        if (error) {
          throw error;
        }
        Ve({
          ok: true,
          text: `Retrait de \xAB ${c} \xBB demand\xE9.`,
        });
      } catch (p) {
        Ve({
          ok: false,
          text: 'Retrait impossible : ' + (p?.message || 'réessaie.'),
        });
      }
      Ts(false);
    }
  };
  let Sk = async (o) => {
    if (!!user && !!o?.forAthlete) {
      try {
        let u = await oe();
        let c = {};
        (o.routines || []).forEach((m) =>
          (m.exercises || []).forEach((x) => {
            let zzAll = [...exercises, ...zzBk(o.forAthlete).ex];
            let w =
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
          coach_id: user.id,
          athlete_id: o.forAthlete,
          action: 'upsert',
          program: p,
          program_ref: o.id,
        });
      } catch {}
    }
  };
  let Kn = async (o, u, c) => {
    if (user) {
      Ts(true);
      Ve(null);
      try {
        let p = await oe();
        let { error } = await p.from('coach_assignments').insert({
          coach_id: user.id,
          athlete_id: o,
          action: 'settings',
          program: u,
        });
        if (error) {
          throw error;
        }
        Ve({
          ok: true,
          text: `${c} \u2014 appliqu\xE9 \xE0 sa prochaine ouverture.`,
        });
        Tr(
          (x) =>
            x && {
              ...x,
              modules: {
                ...(x.modules || {}),
                ...u,
              },
            },
        );
      } catch (p) {
        Ve({
          ok: false,
          text: 'Impossible : ' + (p?.message || 'réessaie.'),
        });
      }
      Ts(false);
    }
  };
  let LI = (o, u) =>
    Kn(
      o,
      {
        [u]: true,
      },
      u === 'reviewsOn' ? 'Bilans activés' : 'Suivi du corps activé',
    );
  let Nk = async (o) => {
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
            Vu(o);
            if (zzNotifR.current) {
              zzNotifR.current('assign', zp);
            }
          },
        )
        .subscribe();
      _r.current = c;
    } catch {}
  };
  let Ik = async () => {
    if (_r.current) {
      try {
        (await oe()).removeChannel(_r.current);
      } catch {}
      _r.current = null;
    }
  };
  let _k = async (o, u) => {
    if (user) {
      Ts(true);
      Ve(null);
      try {
        let c = await oe();
        let { error } = await c.from('coach_assignments').insert({
          coach_id: user.id,
          athlete_id: o,
          action: 'diet',
          program: u,
        });
        if (error) {
          throw error;
        }
        Ve({
          ok: true,
          text: 'Plan alimentaire envoyé.',
        });
        Tr(
          (m) =>
            m && {
              ...m,
              tdee: u.tdee,
              dietPlan: {
                ...(u.plan || {}),
                enabled: true,
              },
            },
        );
      } catch (c) {
        Ve({
          ok: false,
          text: 'Envoi impossible : ' + (c?.message || 'réessaie.'),
        });
      }
      Ts(false);
    }
  };
  let Vu = async (o) => {
    if (o && syncBusy) {
      setSyncAgain(o);
      return;
    }
    if (o) {
      setSyncBusy(true);
      try {
        let u = await oe();
        let { data } = await u
          .from('coach_assignments')
          .select('id, action, program, program_ref, coach_id, created_at')
          .eq('athlete_id', o)
          .is('applied_at', null)
          .order('created_at', {
            ascending: true,
          });
        if (!data || !data.length) {
          return;
        }
        let p = [];
        for (let m of data) {
          if (m.action === 'diet' && m.program) {
            let { tdee, plan } = m.program;
            setSettings((N) => ({
              ...N,
              ...(tdee
                ? {
                    tdee: {
                      ...(N.tdee || {}),
                      ...tdee,
                    },
                  }
                : {}),
              dietPlan: {
                ...(plan || {}),
                enabled: true,
                byCoach: m.coach_id,
                updatedAt: Date.now(),
              },
            }));
          } else if (m.action === 'settings' && m.program) {
            let x = {};
            if (typeof m.program.dietOn === 'boolean') {
              x.dietOn = m.program.dietOn;
            }
            if (m.program.dietOn === false) {
              setSettings((N) => ({
                ...N,
                tdee: null,
                dietPlan: null,
              }));
            }
            if (typeof m.program.reviewsOn == 'boolean') {
              x.reviewsOn = m.program.reviewsOn;
            }
            if (typeof m.program.bodyTracking == 'boolean') {
              x.bodyTracking = m.program.bodyTracking;
            }
            if (typeof m.program.showRpe == 'boolean') {
              x.showRpe = m.program.showRpe;
            }
            if (typeof m.program.alimOn == 'boolean') {
              x.alimOn = m.program.alimOn;
            }
            if (typeof m.program.kcalOn == 'boolean') {
              x.kcalOn = m.program.kcalOn;
            }
            if (m.program.bodyMode === 'day' || m.program.bodyMode === 'week') {
              x.bodyMode = m.program.bodyMode;
            }
            if (Object.keys(x).length) {
              setSettings((w) => ({
                ...w,
                ...x,
              }));
            }
          } else if (m.action === 'upsert' && m.program) {
            let x = m.program.exDefs || {};
            let zzNE = [];
            let zzNM = [];
            let zzCE = {};
            let zzCM = {};
            let zzR = (P) => remapExercise(P, equipments, muscles, zzNE, zzNM, zzCE, zzCM);
            let zzD = Object.values(x).map((P) => zzR(P));
            setExercises((N) => {
              let zzSK = (k) =>
                norm(k.name) +
                '|' +
                ((k.kind || 'strength') === 'strength' ? k.equip || 'autre' : '~');
              let _ = new Set(N.map(zzSK));
              let v = zzD
                .filter(
                  (k) =>
                    k.name &&
                    !_.has(zzSK(k)) &&
                    !N.some(
                      (y) =>
                        norm(y.name) === norm(k.name) &&
                        ((y.kind || 'strength') !== 'strength' ||
                          (k.kind || 'strength') !== 'strength'),
                    ),
                )
                .map((k) => ({
                  id: uid(),
                  name: k.name,
                  kind: k.kind || 'strength',
                  muscle: k.muscle || null,
                  equip: k.equip || null,
                  cardioType: k.cardioType || null,
                  fromCoach: true,
                }));
              if (v.length) {
                return [...N, ...v];
              } else {
                return N;
              }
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
            if (zzNE.length) {
              setEquipments((P) => [...P, ...zzNE]);
            }
            if (zzNM.length) {
              setMuscles((P) => [...P, ...zzNM]);
            }
            setPrograms((N) => {
              let _ = N.findIndex((k) => k.coachProgId && k.coachProgId === m.program_ref);
              if (_ === -1) {
                return [
                  ...N,
                  {
                    id: uid(),
                    ...w,
                  },
                ];
              }
              let v = [...N];
              v[_] = {
                ...v[_],
                ...w,
              };
              return v;
            });
          } else if (m.action === 'add' && m.program) {
            let zzNE = [];
            let zzNM = [];
            let zzCE = {};
            let zzCM = {};
            let x = {
              id: uid(),
              name: m.program.name || 'Programme reçu',
              receivedAt: Date.now(),
              routines: (m.program.routines || []).map((w) => ({
                id: uid(),
                name: w.name,
                days: w.days || [],
                exercises: (w.exercises || []).map((N) =>
                  remapExercise(N, equipments, muscles, zzNE, zzNM, zzCE, zzCM),
                ),
              })),
            };
            if (zzNE.length) {
              setEquipments((w) => [...w, ...zzNE]);
            }
            if (zzNM.length) {
              setMuscles((w) => [...w, ...zzNM]);
            }
            setPrograms((w) => [...w, x]);
          } else if (m.action === 'remove' && m.program_ref) {
            setPrograms((x) =>
              x.filter(
                (w) =>
                  !w.fromCoach ||
                  (w.coachProgId !== m.program_ref &&
                    w.id !== m.program_ref &&
                    w.name !== m.program_ref),
              ),
            );
          }
          p.push(m.id);
        }
        if (p.length) {
          await u
            .from('coach_assignments')
            .update({
              applied_at: new Date().toISOString(),
            })
            .in('id', p);
        }
      } catch {
      } finally {
        setSyncBusy(false);
        if (syncAgain) {
          let a = syncAgain;
          setSyncAgain(null);
          Vu(a);
        }
      }
    }
  };
  let Pk = async (o) => {
    Gg(null);
    Pr(o);
    Tr(null);
    Xg(true);
    Rf('workouts');
    Jg('all');
    Qg(null);
    try {
      let u = await oe();
      let { data } = await u
        .from('coach_data')
        .select('payload, updated_at')
        .eq('athlete_id', o.id)
        .maybeSingle();
      Tr(data?.payload || {});
      Mw(data?.updated_at || null);
    } catch {
      Tr({});
    }
    Xg(false);
  };
  let Sx = async (o, u) => {
    try {
      let c = await oe();
      let p = await bk();
      let { error } = await c.from('shared_data').upsert(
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
      if (error) {
        return {
          ok: false,
          error: error.message,
          count: p.recentWorkouts.length,
        };
      } else {
        return {
          ok: true,
          count: p.recentWorkouts.length,
          progs: p.programs.length,
        };
      }
    } catch (c) {
      return {
        ok: false,
        error: c?.message || 'inconnu',
      };
    }
  };
  let Nx = async (o) => Sx(o, rt);
  let Ix = async (o) => {
    if (!o || typeof o != 'object') {
      return false;
    }
    if (Array.isArray(o.programs)) {
      setPrograms(o.programs);
    }
    if (Array.isArray(o.history)) {
      setHistory(o.history);
    }
    if (o.exNotes && typeof o.exNotes == 'object') {
      setExerciseNotes(o.exNotes);
    }
    if (o.kcalLog && typeof o.kcalLog == 'object' && !Array.isArray(o.kcalLog)) {
      setKcalLog(o.kcalLog);
    }
    if (Array.isArray(o.reviews)) {
      setReviews(o.reviews);
    }
    if (Array.isArray(o.monthReviews)) {
      setMonthReviews(o.monthReviews);
    }
    if (Array.isArray(o.exercises)) {
      setExercises(o.exercises);
    }
    if (Array.isArray(o.customMuscles)) {
      setMuscles(o.customMuscles);
    }
    if (Array.isArray(o.customEquips)) {
      setEquipments(o.customEquips);
    }
    if (o.coachLib && typeof o.coachLib == 'object') {
      setCoachLibrary(o.coachLib);
    }
    if (o.settings && typeof o.settings == 'object') {
      setSettings((u) => ({
        ...DEFAULT_SETTINGS,
        ...o.settings,
      }));
    }
    if (o.body && typeof o.body == 'object') {
      setBody(normalizeBodyData(o.body));
    }
    if (o.photosData && typeof o.photosData == 'object') {
      for (let [u, c] of Object.entries(o.photosData)) {
        if (typeof c == 'string' && u.startsWith('gymlog-photo-')) {
          try {
            await window.storage.set(u, c);
          } catch {}
        }
      }
      dl((u) => ({
        ...u,
        ...o.photosData,
      }));
    }
    return true;
  };
  let Tk = async () => {
    try {
      let o = await oe();
      let u = typeof location !== 'undefined' && location.hash ? location.hash : '';
      let c = typeof location !== 'undefined' && location.search ? location.search : '';
      let p = u + c;
      let m = p.includes('type=recovery');
      if (m) {
        fr((v) => (v != null ? 1 : v));
      }
      let x = p.includes('error=') || p.includes('error_code=');
      let w = p.includes('access_token') || p.includes('code=');
      o.auth.onAuthStateChange((v, k) => {
        if (v === 'PASSWORD_RECOVERY') {
          hl(true);
          setTab('settings');
          if (k?.user) {
            setUser({
              id: k.user.id,
              email: k.user.email,
            });
          }
        }
      });
      if (x) {
        try {
          window.history.replaceState(null, '', location.pathname);
        } catch {}
        setTab('settings');
        de({
          ok: false,
          text: 'Lien expiré ou invalide. Refais une demande de réinitialisation.',
        });
        return;
      }
      await new Promise((v) => setTimeout(v, 350));
      let { data } = await o.auth.getSession();
      let _ = data?.session?.user;
      if (m) {
        try {
          window.history.replaceState(null, '', location.pathname);
        } catch {}
        hl(true);
        setTab('settings');
        if (_) {
          setUser({
            id: _.id,
            email: _.email,
          });
        }
        return;
      }
      if (_) {
        if (w) {
          try {
            window.history.replaceState(null, '', location.pathname);
          } catch {}
        }
        setUser({
          id: _.id,
          email: _.email,
        });
        Hf(_.id);
      }
    } catch {}
  };
  let _x = async () => {
    if (_u.length < 6) {
      de({
        ok: false,
        text: 'Mot de passe : 6 caractères minimum.',
      });
      return;
    }
    ut(true);
    de(null);
    try {
      let o = await oe();
      let { error } = await o.auth.updateUser({
        password: _u,
      });
      if (error) {
        throw error;
      }
      gl('');
      hl(false);
      de({
        ok: true,
        text: 'Mot de passe modifié. Tu es connecté.',
      });
      let { data } = await o.auth.getSession();
      if (data?.session?.user) {
        setUser({
          id: data.session.user.id,
          email: data.session.user.email,
        });
        Hf(data.session.user.id);
      }
    } catch (o) {
      de({
        ok: false,
        text: isSamePasswordError(o),
      });
    }
    ut(false);
  };
  let CI = async (o, u) => {
    try {
      let { data } = await o.from('backups').select('updated_at').eq('user_id', u).maybeSingle();
      if (data) {
        Bn({
          updated_at: data.updated_at,
        });
      }
    } catch {}
  };
  let Px = async () => {
    let o = kr.trim();
    let u = ml;
    if (!o || !u) {
      de({
        ok: false,
        text: 'Renseigne un email et un mot de passe.',
      });
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o)) {
      de({
        ok: false,
        text: 'Adresse email invalide.',
      });
      return;
    }
    if (u.length < 6) {
      de({
        ok: false,
        text: 'Mot de passe : 6 caractères minimum.',
      });
      return;
    }
    ut(true);
    de(null);
    try {
      let c = await oe();
      let { data, error } = await c.auth.signUp({
        email: o,
        password: u,
        options: {
          emailRedirectTo: APP_URL,
        },
      });
      if (error) {
        throw error;
      }
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        de({
          ok: false,
          text: 'Cet email a déjà un compte. Connecte-toi, ou utilise « Mot de passe oublié ».',
        });
        ut(false);
        return;
      }
      if (data.session && data.user) {
        setUser({
          id: data.user.id,
          email: data.user.email,
        });
        Ns('');
        cl.current = true;
        fl.current = '';
        Iu(true);
        ja('syncing');
        Rx();
        de({
          ok: true,
          text: 'Compte créé. Tes données se synchronisent automatiquement.',
        });
      } else {
        Ns('');
        de({
          ok: true,
          text: `Compte cr\xE9\xE9. Un email de confirmation a \xE9t\xE9 envoy\xE9 \xE0 ${o}. Clique le lien, puis connecte-toi ici.`,
        });
      }
    } catch (c) {
      de({
        ok: false,
        text: isSamePasswordError(c),
      });
    }
    ut(false);
  };
  let Tx = async () => {
    let o = kr.trim();
    let u = ml;
    if (!o || !u) {
      de({
        ok: false,
        text: 'Renseigne un email et un mot de passe.',
      });
      return;
    }
    ut(true);
    de(null);
    try {
      let c = await oe();
      let { data, error } = await c.auth.signInWithPassword({
        email: o,
        password: u,
      });
      if (error) {
        throw error;
      }
      setUser({
        id: data.user.id,
        email: data.user.email,
      });
      Ns('');
      Hf(data.user.id);
      de({
        ok: true,
        text: 'Connecté.',
      });
    } catch (c) {
      de({
        ok: false,
        text: isSamePasswordError(c),
      });
    }
    ut(false);
  };
  let Ax = async () => {
    let o = kr.trim();
    if (!o) {
      de({
        ok: false,
        text: "Saisis ton email d'abord, puis retape « Mot de passe oublié ».",
      });
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o)) {
      de({
        ok: false,
        text: 'Adresse email invalide.',
      });
      return;
    }
    ut(true);
    de(null);
    try {
      let u = await oe();
      let { error } = await u.auth.resetPasswordForEmail(o, {
        redirectTo: APP_URL,
      });
      if (error) {
        throw error;
      }
      de({
        ok: true,
        text: `Si un compte existe pour ${o}, un email de r\xE9initialisation vient d'\xEAtre envoy\xE9.`,
      });
    } catch (u) {
      de({
        ok: false,
        text: isSamePasswordError(u),
      });
    }
    ut(false);
  };
  let SI = async () => {
    let o = kr.trim();
    if (!o) {
      de({
        ok: false,
        text: "Saisis ton email d'abord.",
      });
      return;
    }
    ut(true);
    de(null);
    try {
      let u = await oe();
      let { error } = await u.auth.resend({
        type: 'signup',
        email: o,
        options: {
          emailRedirectTo: APP_URL,
        },
      });
      if (error) {
        throw error;
      }
      de({
        ok: true,
        text: `Nouvel email de confirmation envoy\xE9 \xE0 ${o}.`,
      });
    } catch (u) {
      de({
        ok: false,
        text: isSamePasswordError(u),
      });
    }
    ut(false);
  };
  let Ex = async () => {
    try {
      await (await oe()).auth.signOut();
    } catch {}
    setUser(null);
    Bn(null);
    de(null);
    Iu(false);
    ja('idle');
    cl.current = false;
    window.storage.delete('gymlog-synced-at').catch(() => {});
    window.storage.delete('gymlog-sync-fp').catch(() => {});
    Au(null);
    _g([]);
    Pg([]);
    Tg([]);
    Ru([]);
    Cr('list');
    Bg([]);
    jg(null);
    zg([]);
    qg([]);
    Ou([]);
    Af([]);
    Ll(0);
    Pr(null);
    Tr(null);
    setSpace('carnet');
    setTab('workout');
    Lf([]);
    Mk();
    jk();
    Lk();
    Ik();
  };
  let Ak = async () => {
    await Ex();
    try {
      let { keys } = await window.storage.list('gymlog-');
      let u = new Set(['gymlog-onboarded']);
      for (let c of keys || []) {
        if (!u.has(c)) {
          try {
            await window.storage.delete(c);
          } catch {}
        }
      }
    } catch {}
    setPrograms([]);
    setHistory([]);
    setActiveSession(null);
    setBody({
      entries: [],
    });
    setReviews([]);
    setMonthReviews([]);
    setExerciseNotes({});
    setSeen({});
    setKcalLog({});
    setExercises(buildStarterExercises());
    setMuscles([]);
    setEquipments([]);
    setCoachLibrary({});
    setSettings((o) => ({
      ...DEFAULT_SETTINGS,
      theme: o.theme,
      accent: o.accent,
      customColor: o.customColor,
      unit: o.unit,
      logoBg: o.logoBg,
      logoFg: o.logoFg,
    }));
    wl(false);
  };
  let NI = async () => {
    if (user) {
      ut(true);
      de(null);
      try {
        let o = await oe();
        let { data } = await o.auth.getSession();
        let c = data?.session?.user?.id;
        if (!c) {
          de({
            ok: false,
            text: 'Session expirée. Reconnecte-toi (Déconnexion puis Se connecter).',
          });
          ut(false);
          return;
        }
        let p = await vx();
        let { error } = await o.from('backups').upsert(
          {
            user_id: c,
            data: p,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: 'user_id',
          },
        );
        if (error) {
          throw error;
        }
        Bn({
          updated_at: new Date().toISOString(),
        });
        de({
          ok: true,
          text: 'Sauvegarde envoyée dans le cloud.',
        });
      } catch (o) {
        de({
          ok: false,
          text: 'Échec de la sauvegarde : ' + (o?.message || 'réessaie.'),
        });
      }
      ut(false);
    }
  };
  let II = async () => {
    if (user) {
      ut(true);
      de(null);
      try {
        let o = await oe();
        let { data, error } = await o
          .from('backups')
          .select('data, updated_at')
          .eq('user_id', user.id)
          .maybeSingle();
        if (error) {
          throw error;
        }
        if (!data || !data.data) {
          de({
            ok: false,
            text: 'Aucune sauvegarde trouvée dans le cloud.',
          });
          ut(false);
          return;
        }
        await Ix(data.data);
        Bn({
          updated_at: data.updated_at,
        });
        de({
          ok: true,
          text: 'Données restaurées depuis le cloud.',
        });
      } catch (o) {
        de({
          ok: false,
          text: 'Échec de la restauration : ' + (o?.message || 'réessaie.'),
        });
      }
      ut(false);
    }
  };
  let Wu = () => {
    try {
      return hashString(
        JSON.stringify([
          programs,
          history,
          settings,
          body,
          exerciseNotes,
          reviews,
          monthReviews,
          exercises,
          muscles,
          equipments,
          coachLibrary,
          kcalLog,
        ]),
      );
    } catch {
      return String(Date.now());
    }
  };
  let Hf = async (o) => {
    let zzPulled = false;
    try {
      ja('syncing');
      let u = await oe();
      let { data, error } = await u
        .from('backups')
        .select('data, updated_at')
        .eq('user_id', o)
        .maybeSingle();
      if (error) {
        throw error;
      }
      let m = await loadStored('gymlog-synced-at', null);
      if (data && data.data) {
        let x = data.updated_at;
        if (!m || new Date(x) > new Date(m)) {
          await Ix(data.data);
          await window.storage.set('gymlog-synced-at', JSON.stringify(x)).catch(() => {});
          Bn({
            updated_at: x,
          });
          zzPulled = true;
        }
      }
      let zzFp = zzPulled ? null : await loadStored('gymlog-sync-fp', null);
      cl.current = true;
      fl.current = zzFp;
      Iu(true);
      ja('synced');
      Ek(o);
    } catch {
      let zzFp = await loadStored('gymlog-sync-fp', null);
      cl.current = true;
      fl.current = zzFp ?? Wu();
      Iu(true);
      ja('offline');
    }
  };
  let Rx = async () => {
    if (user) {
      try {
        ja('syncing');
        let zfp = Wu();
        let o = await oe();
        let { data } = await o.auth.getSession();
        let c = data?.session?.user?.id;
        if (!c) {
          fl.current = null;
          ja('offline');
          return;
        }
        let p = await vx();
        let m = new Date().toISOString();
        let { error } = await o.from('backups').upsert(
          {
            user_id: c,
            data: p,
            updated_at: m,
          },
          {
            onConflict: 'user_id',
          },
        );
        if (error) {
          throw error;
        }
        await window.storage.set('gymlog-synced-at', JSON.stringify(m)).catch(() => {});
        await window.storage.set('gymlog-sync-fp', JSON.stringify(zfp)).catch(() => {});
        Bn({
          updated_at: m,
        });
        if (rt) {
          Nx(c);
        }
        if (xe) {
          bx(c);
        }
        ja('synced');
      } catch {
        fl.current = null;
        ja('offline');
      }
    }
  };
  let Ek = async (o) => {
    try {
      let u = await oe();
      let { data } = await u.from('profiles').select('username, avatar').eq('id', o).maybeSingle();
      if (data) {
        Au(data);
        jn({
          username: data.username || '',
          avatar: data.avatar || '',
        });
        setTimeout(() => Sx(o, data), 2500);
      } else {
        Au(null);
      }
      await Er(o);
      Rk(o);
      ns(o);
      Bk(o);
      Nk(o);
      Vu(o);
    } catch {}
  };
  let Er = async (o) => {
    try {
      let u = await oe();
      let { data } = await u.from('friendships').select('id, requester, addressee, status');
      if (!data) {
        return;
      }
      let zb = new Set(await zzLoadBl(o));
      data = data.filter((_) => !zb.has(_.requester === o ? _.addressee : _.requester));
      let p = new Set();
      data.forEach((_) => {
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
      let x = [];
      let w = [];
      let N = [];
      data.forEach((_) => {
        let v = _.requester === o ? _.addressee : _.requester;
        let k = m[v] || {
          id: v,
          username: '(inconnu)',
          avatar: null,
        };
        if (_.status === 'accepted') {
          x.push({
            ...k,
            friendshipId: _.id,
          });
        } else if (_.status === 'pending') {
          if (_.addressee === o) {
            w.push({
              ...k,
              friendshipId: _.id,
            });
          } else {
            N.push({
              ...k,
              friendshipId: _.id,
            });
          }
        }
      });
      _g(x);
      Pg(w);
      Tg(N);
      Ox(x);
    } catch {}
  };
  let Rk = async (o) => {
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
            Er(o);
            if (zzNotifR.current) {
              zzNotifR.current('friend', zp);
            }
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
            Er(o);
            if (zzNotifR.current) {
              zzNotifR.current('friend', zp);
            }
          },
        )
        .subscribe();
      Sr.current = c;
    } catch {}
  };
  let Mk = async () => {
    if (Sr.current) {
      try {
        (await oe()).removeChannel(Sr.current);
      } catch {}
      Sr.current = null;
    }
  };
  let Dk = async () => {
    if (!user) {
      return;
    }
    let o = (Is.username || '').trim().toLowerCase().replace(/^@/, '');
    if (!/^[a-z0-9_.]{3,20}$/.test(o)) {
      gt({
        ok: false,
        text: 'Pseudo : 3 à 20 caractères (lettres, chiffres, _ ou .).',
      });
      return;
    }
    wa(true);
    gt(null);
    try {
      let u = await oe();
      let { error } = await u.from('profiles').upsert(
        {
          id: user.id,
          username: o,
          avatar: Is.avatar || null,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'id',
        },
      );
      if (error) {
        if ((error.message || '').toLowerCase().includes('duplicate') || error.code === '23505') {
          gt({
            ok: false,
            text: 'Ce pseudo est déjà pris, choisis-en un autre.',
          });
        } else {
          throw error;
        }
        wa(false);
        return;
      }
      Au({
        username: o,
        avatar: Is.avatar || null,
      });
      gt({
        ok: true,
        text: 'Profil enregistré.',
      });
      Cr('list');
      setTab('profile');
      Nx(user.id);
    } catch (u) {
      gt({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
    }
    wa(false);
  };
  let Mx = async () => {
    let o = Ag.trim().toLowerCase().replace(/^@/, '');
    if (o.length < 2) {
      Ru([]);
      return;
    }
    wa(true);
    try {
      let u = await oe();
      let { data } = await u
        .from('profiles')
        .select('id, username, avatar')
        .ilike('username', `%${o}%`)
        .limit(15);
      let p = user?.id;
      let m = new Set([...ts, ...Eu, ...wf].map((x) => x.id));
      Ru(
        (data || [])
          .filter((x) => x.id !== p && !zzBlR.current.has(x.id))
          .map((x) => ({
            ...x,
            relation: m.has(x.id) ? 'known' : 'none',
          })),
      );
    } catch {}
    wa(false);
  };
  let Fk = async (o) => {
    if (user) {
      wa(true);
      gt(null);
      try {
        let u = await oe();
        let { error } = await u.from('friendships').insert({
          requester: user.id,
          addressee: o,
          status: 'pending',
        });
        if (error) {
          if (error.code === '42501') {
            gt({
              ok: false,
              text: "Impossible d'envoyer la demande à cet utilisateur.",
            });
            wa(false);
            return;
          }
          throw error;
        }
        gt({
          ok: true,
          text: 'Demande envoyée.',
        });
        await Er(user.id);
        Ru((p) =>
          p.map((m) =>
            m.id === o
              ? {
                  ...m,
                  relation: 'known',
                }
              : m,
          ),
        );
      } catch (u) {
        gt({
          ok: false,
          text: 'Erreur : ' + (u?.message || 'réessaie.'),
        });
      }
      wa(false);
    }
  };
  let Ok = async (o) => {
    wa(true);
    gt(null);
    try {
      let u = await oe();
      let { error } = await u
        .from('friendships')
        .update({
          status: 'accepted',
        })
        .eq('id', o);
      if (error) {
        throw error;
      }
      await Er(user.id);
    } catch (u) {
      gt({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
    }
    wa(false);
  };
  let Vf = async (o) => {
    wa(true);
    gt(null);
    try {
      let u = await oe();
      let { error } = await u.from('friendships').delete().eq('id', o);
      if (error) {
        throw error;
      }
      await Er(user.id);
    } catch (u) {
      gt({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
    }
    wa(false);
  };
  let zzLoadBl = async (o) => {
    try {
      let u = await oe();
      let { data, error } = await u.from('blocks').select('blocked').eq('blocker', o);
      if (error || !data) {
        return [...zzBlR.current];
      }
      let ids = data.map((x) => x.blocked);
      let m = {};
      if (ids.length) {
        let { data: pp } = await u.from('profiles').select('id, username, avatar').in('id', ids);
        (pp || []).forEach((v) => {
          m[v.id] = v;
        });
      }
      zzBlR.current = new Set(ids);
      setBlockedUsers(
        ids.map(
          (id) =>
            m[id] || {
              id,
              username: '(inconnu)',
              avatar: null,
            },
        ),
      );
      return ids;
    } catch {
      return [...zzBlR.current];
    }
  };
  let zzBlock = async (o) => {
    if (!user || !o || !o.id) {
      return false;
    }
    wa(true);
    gt(null);
    try {
      let u = await oe();
      let { error } = await u.from('blocks').insert({
        blocker: user.id,
        blocked: o.id,
      });
      if (error && error.code !== '23505') {
        throw error;
      }
      zzBlR.current = new Set([...zzBlR.current, o.id]);
      await u
        .from('friendships')
        .delete()
        .or(
          `and(requester.eq.${user.id},addressee.eq.${o.id}),and(requester.eq.${o.id},addressee.eq.${user.id})`,
        );
      await u
        .from('coaching')
        .delete()
        .or(
          `and(coach_id.eq.${user.id},athlete_id.eq.${o.id}),and(coach_id.eq.${o.id},athlete_id.eq.${user.id})`,
        );
      zzSetMod(null);
      zzSetRep(null);
      if (Du && Du.id === o.id) {
        Cr('list');
        Rg(null);
        xl(null);
      }
      Ru((p) => p.filter((m) => m.id !== o.id));
      Ou((p) => p.filter((m) => m.id !== o.id));
      gt({
        ok: true,
        text: 'Utilisateur bloqué.',
      });
      await Er(user.id);
      await ns(user.id);
      wa(false);
      return true;
    } catch (u) {
      gt({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
      wa(false);
      return false;
    }
  };
  let zzUnblock = async (id) => {
    if (!user) {
      return;
    }
    wa(true);
    gt(null);
    try {
      let u = await oe();
      let { error } = await u.from('blocks').delete().eq('blocker', user.id).eq('blocked', id);
      if (error) {
        throw error;
      }
      let n2 = new Set(zzBlR.current);
      n2.delete(id);
      zzBlR.current = n2;
      await zzLoadBl(user.id);
      gt({
        ok: true,
        text: 'Utilisateur débloqué.',
      });
    } catch (u) {
      gt({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
    }
    wa(false);
  };
  let zzReport = async () => {
    let o = zzMod;
    let R = zzRep;
    if (!user || !o || !R || !R.reason) {
      return;
    }
    wa(true);
    gt(null);
    try {
      let u = await oe();
      let { error } = await u.from('reports').insert({
        reporter: user.id,
        reported: o.id,
        reason: R.reason,
        details: (R.details || '').trim().slice(0, 500) || null,
      });
      if (error) {
        throw error;
      }
      wa(false);
      if (R.block) {
        if (await zzBlock(o)) {
          gt({
            ok: true,
            text: 'Signalement envoyé, utilisateur bloqué.',
          });
        }
      } else {
        zzSetRep(null);
        zzSetMod(null);
        gt({
          ok: true,
          text: 'Signalement envoyé. Merci.',
        });
      }
    } catch (u) {
      gt({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
      wa(false);
    }
  };
  let ns = async (o) => {
    try {
      let u = await oe();
      let { data } = await u
        .from('coaching')
        .select('id, coach_id, athlete_id, status, cadence, manages');
      if (!data) {
        return;
      }
      data = data.filter((v) => !zzBlR.current.has(v.coach_id === o ? v.athlete_id : v.coach_id));
      let p = new Set();
      data.forEach((v) => p.add(v.coach_id === o ? v.athlete_id : v.coach_id));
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
      let x = [];
      let w = [];
      let N = [];
      let _ = null;
      data.forEach((v) => {
        let k = v.coach_id === o;
        let P = k ? v.athlete_id : v.coach_id;
        let R = {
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
        if (v.status === 'accepted') {
          if (k) {
            x.push(R);
          } else {
            _ = R;
          }
        } else if (v.status === 'pending') {
          if (k) {
            N.push(R);
          } else {
            w.push(R);
          }
        }
      });
      Bg(x);
      jg(_);
      zg(w);
      qg(N);
    } catch {}
  };
  let Bk = async (o) => {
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
            ns(o);
            if (zzNotifR.current) {
              zzNotifR.current('coaching', zp);
            }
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
            ns(o);
            if (zzNotifR.current) {
              zzNotifR.current('coaching', zp);
            }
          },
        )
        .subscribe();
      Nr.current = c;
    } catch {}
  };
  let jk = async () => {
    if (Nr.current) {
      try {
        (await oe()).removeChannel(Nr.current);
      } catch {}
      Nr.current = null;
    }
  };
  let Dx = async () => {
    let o = Ug.trim().toLowerCase().replace(/^@/, '');
    if (o.length < 2) {
      Ou([]);
      return;
    }
    Ps(true);
    try {
      let u = await oe();
      let { data } = await u
        .from('profiles')
        .select('id, username, avatar')
        .ilike('username', `%${o}%`)
        .limit(15);
      let p = user?.id;
      let m = new Set([...Je, ...Cf].map((x) => x.id));
      Ou(
        (data || [])
          .filter((x) => x.id !== p && !zzBlR.current.has(x.id))
          .map((x) => ({
            ...x,
            known: m.has(x.id),
          })),
      );
    } catch {}
    Ps(false);
  };
  let zk = async (o) => {
    if (user) {
      Ps(true);
      Ve(null);
      try {
        let u = await oe();
        let { error } = await u.from('coaching').insert({
          coach_id: user.id,
          athlete_id: o,
          status: 'pending',
          cadence: 'week',
        });
        if (error) {
          throw error;
        }
        Ve({
          ok: true,
          text: 'Proposition envoyée. En attente de son accord.',
        });
        await ns(user.id);
        Ou((p) =>
          p.map((m) =>
            m.id === o
              ? {
                  ...m,
                  known: true,
                }
              : m,
          ),
        );
      } catch (u) {
        Ve({
          ok: false,
          text: 'Erreur : ' + (u?.message || 'réessaie.'),
        });
      }
      Ps(false);
    }
  };
  let qk = async (o) => {
    Ps(true);
    Ve(null);
    try {
      let u = await oe();
      let { error } = await u
        .from('coaching')
        .update({
          status: 'accepted',
        })
        .eq('id', o);
      if (error) {
        throw error;
      }
      bl(null);
      await ns(user.id);
      setTimeout(() => bx(user.id), 800);
    } catch (u) {
      Ve({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
    }
    Ps(false);
  };
  let Gu = async (o) => {
    Ps(true);
    Ve(null);
    try {
      let u = await oe();
      let { error } = await u.from('coaching').delete().eq('id', o);
      if (error) {
        throw error;
      }
      bl(null);
      await ns(user.id);
    } catch (u) {
      Ve({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
    }
    Ps(false);
  };
  let Uk = async (o, u, c) => {
    try {
      let p = await oe();
      let x = {
        ...(Je.find((w) => w.linkId === o)?.manages || {}),
        [u]: c,
      };
      if (!c) {
        delete x[u];
      }
      await p
        .from('coaching')
        .update({
          manages: x,
        })
        .eq('id', o);
      if (u === 'diet') {
        let { error } = await p.from('coach_assignments').insert({
          coach_id: user.id,
          athlete_id: (Je.find((w) => w.linkId === o) || {}).id,
          action: 'settings',
          program: {
            dietOn: c,
          },
        });
        if (error) {
          throw error;
        }
      }
      await ns(user.id);
    } catch {}
  };
  let $k = async (o, u) => {
    try {
      await (
        await oe()
      )
        .from('coaching')
        .update({
          cadence: u,
        })
        .eq('id', o);
      await ns(user.id);
    } catch {}
  };
  let Fx = async (o) => {
    Rg(o);
    xl(null);
    Mg(true);
    Fu('workouts');
    Dg('all');
    Fg('');
    Og(null);
    Cr('friend');
    try {
      let u = await oe();
      let { data } = await u
        .from('shared_data')
        .select('payload, username, avatar, updated_at')
        .eq('user_id', o.id)
        .maybeSingle();
      if (data && data.payload) {
        xl({
          ...data.payload,
          updated_at: data.updated_at,
        });
      } else {
        xl({
          empty: true,
        });
      }
    } catch {
      xl({
        error: true,
      });
    }
    Mg(false);
  };
  let Ox = async (o) => {
    try {
      let u = o || ts;
      if (!u.length) {
        Lf([]);
        return;
      }
      let c = await oe();
      let p = u.map((w) => w.id);
      let { data } = await c
        .from('shared_data')
        .select('user_id, username, avatar, payload, updated_at')
        .in('user_id', p);
      let x = [];
      (data || []).forEach((w) => {
        (w.payload?.recentWorkouts || []).forEach((N) => {
          x.push({
            userId: w.user_id,
            username: w.username,
            avatar: w.avatar,
            workout: N,
          });
        });
      });
      x.sort((w, N) => (N.workout.date || 0) - (w.workout.date || 0));
      Lf(x);
    } catch {}
  };
  let Hk = (o) => {
    let u = o.name;
    if (programs.some((p) => norm(p.name) === norm(u))) {
      u = u + ' ' + Math.floor(Math.random() * 90 + 10);
    }
    let zzNE = [];
    let zzNM = [];
    let zzCE = {};
    let zzCM = {};
    let c = {
      id: uid(),
      name: u,
      solo: !!o.solo,
      routines: (o.routines || []).map((p) => ({
        id: uid(),
        name: p.name,
        exercises: (p.exercises || []).map((m) =>
          remapExercise(m, equipments, muscles, zzNE, zzNM, zzCE, zzCM),
        ),
      })),
    };
    if (zzNE.length) {
      setEquipments((p) => [...p, ...zzNE]);
    }
    if (zzNM.length) {
      setMuscles((p) => [...p, ...zzNM]);
    }
    setPrograms((p) => [...p, c]);
    gt({
      ok: true,
      text: `Programme \xAB ${o.name} \xBB copi\xE9 dans tes programmes.${zzNE.length ? ` Mat\xE9riel ajout\xE9 : ${zzNE.map((p) => p.l).join(', ')}.` : ''}`,
    });
  };
  let _I = async () => {
    try {
      let o = {};
      for (let m of body.entries) {
        for (let x of m.photoKeys || []) {
          let w = Ba[x];
          if (!w) {
            try {
              w = (await window.storage.get(x))?.value;
            } catch {}
          }
          if (w) {
            o[x] = w;
          }
        }
      }
      let u = new Blob(
        [
          JSON.stringify(
            {
              programs: programs,
              history: history,
              body: body,
              exNotes: exerciseNotes,
              kcalLog: kcalLog,
              reviews: reviews,
              monthReviews: monthReviews,
              exercises: exercises,
              customMuscles: muscles,
              customEquips: equipments,
              coachLib: coachLibrary,
              settings: settings,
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
      );
      let c = URL.createObjectURL(u);
      let p = document.createElement('a');
      p.href = c;
      p.download = 'fonte-export.json';
      p.click();
      setTimeout(() => URL.revokeObjectURL(c), 1500);
    } catch {}
  };
  let PI = (o) => {
    if (!o) {
      return;
    }
    let u = new FileReader();
    u.onload = async () => {
      try {
        let c = JSON.parse(u.result);
        if (!c || typeof c != 'object') {
          throw new Error('invalid');
        }
        if (Array.isArray(c.programs)) {
          setPrograms(c.programs);
        }
        if (Array.isArray(c.history)) {
          setHistory(c.history);
        }
        if (c.exNotes && typeof c.exNotes == 'object') {
          setExerciseNotes(c.exNotes);
        }
        if (c.kcalLog && typeof c.kcalLog == 'object' && !Array.isArray(c.kcalLog)) {
          setKcalLog(c.kcalLog);
        }
        if (Array.isArray(c.reviews)) {
          setReviews(c.reviews);
        }
        if (Array.isArray(c.monthReviews)) {
          setMonthReviews(c.monthReviews);
        }
        if (Array.isArray(c.exercises)) {
          setExercises(c.exercises);
        }
        if (Array.isArray(c.customMuscles)) {
          setMuscles(c.customMuscles);
        }
        if (c.settings && typeof c.settings == 'object') {
          setSettings((p) => ({
            ...DEFAULT_SETTINGS,
            ...c.settings,
          }));
        }
        if (c.body && typeof c.body == 'object') {
          setBody(normalizeBodyData(c.body));
        }
        if (c.photosData && typeof c.photosData == 'object') {
          for (let [p, m] of Object.entries(c.photosData)) {
            if (typeof m == 'string' && p.startsWith('gymlog-photo-')) {
              try {
                await window.storage.set(p, m);
              } catch {}
            }
          }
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
    };
    u.onerror = () => {
      ba('err');
      setTimeout(() => ba(null), 3500);
    };
    u.readAsText(o);
  };
  let TI = () => {
    body.entries.forEach((o) =>
      (o.photoKeys || []).forEach((u) => window.storage.delete(u).catch(() => {})),
    );
    setPrograms([]);
    setHistory([]);
    setActiveSession(null);
    setBody({
      entries: [],
    });
    setExerciseNotes({});
    setReviews([]);
    setExercises([]);
    setMuscles([]);
    window.storage.delete('gymlog-seeded').catch(() => {});
    dl({});
    at({});
    gr(null);
    An(null);
    vr(null);
  };
  if (!isLoaded) {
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
  }
  let Q = programs.find((o) => o.id === Ls.programId);
  let ve = Q?.routines.find((o) => o.id === Ls.routineId);
  let Vk = space === 'coaching' ? (tab === 'mycoach' ? 'coach' : 'athletes') : If;
  let os = xe?.manages || {};
  let Wk = programs.filter(
    (o) => o.fromCoach && o.coachUpdatedAt && o.coachUpdatedAt > ((seen.progs || {})[o.id] || 0),
  );
  let Gk = Object.values(ss).reduce((o, u) => o + u, 0);
  let Se = {
    msgs: Ew,
    athMsgs: Gk,
    progs: Wk.length,
    requests: zn.length,
    friends: Eu.length,
  };
  Se.coaching = Se.msgs + Se.athMsgs + Se.requests;
  Se.profile = Se.friends;
  Se.total = Se.coaching + Se.progs + Se.friends;
  let Kk = (o) =>
    setSeen((u) => ({
      ...u,
      progs: {
        ...(u.progs || {}),
        [o]: Date.now(),
      },
    }));
  let Ft = programs.filter((o) => !o.solo && !o.forAthlete);
  let Ku = programs.filter((o) => !o.solo && o.forAthlete);
  let yt = Ft.find((o) => o.id === settings.followedProgramId) || null;
  let Xk = yt ? [yt] : Ft;
  let Xu = (() => {
    let o = yt;
    if (!o || o.routines.length === 0) {
      return null;
    }
    let u = null;
    for (let p of history) {
      let m = p.routineId ? o.routines.findIndex((x) => x.id === p.routineId) : -1;
      if (m === -1 && (!p.routineId || !zzRtIds.has(p.routineId))) {
        m = o.routines.findIndex((x) => norm(x.name) === norm(p.name || ''));
      }
      if (m !== -1 && (!u || p.date > u.date)) {
        u = {
          idx: m,
          date: p.date,
        };
      }
    }
    let c = u ? (u.idx + 1) % o.routines.length : 0;
    return {
      routine: o.routines[c],
      program: o,
      fresh: !u,
    };
  })();
  let Rr = programs
    .filter((o) => o.solo && o.routines[0])
    .map((o) => ({
      prog: o,
      routine: o.routines[0],
    }));
  let AI = false;
  let Jk = (o) => {
    if (!settings.restOn || o.rest === 0) {
      return null;
    }
    let u = typeof o.rest == 'number' ? o.rest : settings.restTarget || 90;
    if (u) {
      return formatSeconds(u);
    } else {
      return null;
    }
  };
  let Bx = ({ ex: o, i: u }) => {
    let c = qu(o);
    let p = c
      ? {
          kind: c.kind === 'cardio' ? 'cardio' : c.kind === 'timed' ? 'timed' : 'strength',
          cardioType: c.cardioType,
        }
      : qa(o.name);
    let m = (c && c.equip) || o.equip || null;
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
        showRpe={settings.showRpe}
        restLabel={Jk(o)}
        permNote={zzNoteGet(o)}
        lastNote={Zg(o)}
        prBest={p.kind === 'strength' ? xx(o) : 0}
        prInfo={p.kind === 'strength' ? vk(o) : null}
        lpProps={activeSession.exercises.length > 1 ? Yg(() => Cs('workout')) : {}}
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
  };
  let Qk =
    activeSession && !sl ? (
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
                {formatDuration(Fa - activeSession.startTime)}
              </span>
              {(() => {
                let o = activeSession.exercises.some((c) => (c.sets || []).some((p) => p.done));
                let u =
                  activeSession.exercises.length > 0 &&
                  activeSession.exercises.every((c) => (c.sets || []).every((p) => p.done));
                if (!activeSession.lastSetAt || !o || u) {
                  return null;
                } else {
                  return (
                    <span
                      className="flex items-center gap-1 mb-1 sub"
                      title="Depuis la dernière série validée"
                    >
                      <TimerIcon size={13} />
                      <span className="data text-[15px] tabular-nums">
                        {formatDuration(Fa - activeSession.lastSetAt)}
                      </span>
                    </span>
                  );
                }
              })()}
            </div>
            <div className="flex items-center gap-1.5 mb-0.5">
              <button
                onClick={() => {
                  hr(true);
                  let z = zzRet.current;
                  zzRet.current = null;
                  if (z) {
                    setSpace(z.k);
                    setTab(z.t);
                  }
                }}
                className="p-2 sub active-dim"
                aria-label="Réduire la séance"
                title="Réduire — la séance continue"
              >
                <ChevronDownIcon size={20} />
              </button>
              <button
                onClick={() => {
                  pr(true);
                  rf(false);
                  af(true);
                }}
                className="btn-ac px-4 py-2"
              >
                Terminer
              </button>
            </div>
          </div>
          <div className="text-xs sub mt-1.5 truncate">
            {activeSession.name}
            {activeSession.program ? (
              <span className="faint">
                {' · '}
                {activeSession.program}
              </span>
            ) : (
              ''
            )}
          </div>
          {activeSession.rest && (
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
                    width: `${Math.max(0, Math.min(100, (Es / (activeSession.rest.duration * 1000)) * 100))}%`,
                    transition: 'width 1s linear',
                  }}
                />
              </div>
            </div>
          )}
        </header>
        <div className="px-3 pt-3 space-y-3">
          {dk(activeSession.exercises).map((o, u) =>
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
              exercises={exercises}
              muscles={oa}
              onAddMuscle={rs}
              equips={zzEqAll}
              onAddEquip={zzAddEq}
              showRpe={settings.showRpe}
              multi
              recent={zzRecOf(exercises)}
              onPick={ox}
              onCreateRotation={(o, u) => {
                if (u === 'lib') {
                  setExercises((c) => [...c, o]);
                  return;
                }
                setExercises((c) => [...c, o]);
                ox(o, 1, false, null);
                va(false);
              }}
              onCancel={() => va(false)}
            />
          ) : (
            <button
              onClick={() => va(true)}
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
            {user && (
              <button
                onClick={() => ka(true)}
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
                nl(startOfWeek(Date.now()));
                wu(null);
                pg(false);
                setTab('profile');
                He('history');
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
                nl(startOfWeek(Rs.date));
                wu(null);
                pg(false);
                setTab('profile');
                He('history');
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
                    ))(Hw(startOfWeek(startOfWeek(Date.now()) - 86400000)))}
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
                  let o = dt.target - dt.done;
                  let u = history[0]?.date;
                  let c = u ? Math.floor((Date.now() - u) / 86400000) : null;
                  let p = $n > 0;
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
                            {p && c != null && c >= 2 ? ' · ' : ''}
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
          let o =
            settings.reviewsOn && !reviews.find((c) => c.weekStart === startOfWeek(Date.now()));
          let u = settings.bodyTracking;
          if (!o && !u) {
            return null;
          } else {
            return (
              <div className="px-5 mt-4">
                <div className={`grid ${o && u ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5`}>
                  {o && (
                    <button
                      onClick={() => {
                        setTab('profile');
                        qf(startOfWeek(Date.now()));
                        He('reviews');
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
                        setTab('profile');
                        He('body');
                        hx();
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
          }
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
                    {Hn.old.weight} {settings.unit || 'kg'}
                    {' × '}
                    {Hn.old.reps}
                    {' → '}
                  </span>
                  <span className="data acc">
                    {Hn.now.weight} {settings.unit || 'kg'}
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
                    at({});
                    Za('programs');
                    setTab('programs');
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
                      if (o > 0) {
                        return ` \xB7 ${o} exercice${o > 1 ? 's' : ''}`;
                      } else {
                        return '';
                      }
                    })()}
                  </div>
                </div>
                {(() => {
                  if (yt.routines.some((u) => (u.days || []).length)) {
                    let u = todayWeekday();
                    return (
                      <div>
                        {WEEKDAYS.map((c) => {
                          let p = yt.routines.filter((x) => (x.days || []).includes(c.i));
                          let m = c.i === u;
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
                          if (q.length) {
                            return (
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
                            );
                          } else {
                            return null;
                          }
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
                                  {u.exercises.map((p) => p.name).join(' · ')}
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
                    at({});
                    Za('programs');
                    setTab('programs');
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
                    onClick={() => setTab('programs')}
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
                      let u = ow === o.id;
                      let c = o.routines.reduce((p, m) => p + m.exercises.length, 0);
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
                                        {p.exercises.map((m) => m.name).join(' · ')}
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
                {Rr.map(({ prog, routine }) => (
                  <button
                    key={prog.id}
                    onClick={() => Wn(routine, null)}
                    disabled={routine.exercises.length === 0}
                    className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-left active-dim disabled:opacity-50"
                    style={{
                      background: 'var(--surface2)',
                    }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-[14.5px] font-semibold tracking-tight truncate">
                        {prog.name}
                      </div>
                      <div className="text-[11px] faint mt-0.5 truncate">
                        {routine.exercises.length === 0
                          ? 'Vide — ajoute des exercices'
                          : routine.exercises.map((c) => c.name).join(' · ')}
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
                gr(Rs.id);
                nl(null);
                wu(null);
                setTab('profile');
                He('history');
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
              onClick={() => zzSetAlim(true)}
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
        {!zzAlimShow && settings.modules?.dietOn === true && !settings.dietPlan?.meals?.length && (
          <div className="px-5 mt-8">
            <button
              onClick={() => ku(true)}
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
                    ? `${te.target.toLocaleString(locale())} kcal / j \xB7 ${te.scenario === 'cut' ? 'Sèche' : te.scenario === 'bulk' ? 'Prise de masse' : 'Maintien'}`
                    : 'Calcule tes besoins et découvre tes macros'}
                </div>
              </div>
              <ChevronRightIcon size={16} className="faint shrink-0" />
            </button>
          </div>
        )}
      </div>
    );
  let Pl;
  let nt = es;
  let jx = (o) => {
    let u = exercises.find((c) => c.id === o);
    if (u) {
      Rn({
        ...u,
      });
      yg(zzNoteGet(u));
      Mn(false);
      il(null);
      Lu('all');
      wg(10);
      if (u.imgKey) {
        window.storage
          .get(u.imgKey)
          .then((c) => il(c?.value || null))
          .catch(() => {});
      }
      vr(o);
    }
  };
  let ls = (o) => {
    Rn((u) => ({
      ...u,
      ...(typeof o == 'function' ? o(u) : o),
    }));
    Mn(true);
  };
  let zx = () => {
    if (es) {
      if (
        zzRelink(es.id, {
          ...es,
          name: cleanName(es.name),
        })
      ) {
        zzNoteSet(es.id, vg);
        Mn(false);
        vr(null);
        Rn(null);
      } else {
        zzWarn(
          zzIsS(es)
            ? 'Un autre exercice porte déjà ce nom avec ce matériel.'
            : 'Un autre exercice porte déjà ce nom.',
        );
      }
    }
  };
  let Yk = () => {
    if (cf) {
      ll(true);
      return;
    }
    vr(null);
    Rn(null);
  };
  if (nt) {
    let o = yk(exercises.some((zq) => zq.id === nt.id) ? '#' + nt.id : nt);
    let u = nt.kind === 'cardio';
    let c = nt.kind === 'timed';
    let zzDup =
      !String(nt.name || '').trim() ||
      (() => {
        let zo = exercises.find((zq) => zq.id === nt.id);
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
                ? 'Le nom ne peut pas être vide.'
                : zzIsS(nt) && zzIsS(zzClash(nt))
                  ? 'Un autre exercice porte déjà ce nom avec ce matériel.'
                  : 'Un autre exercice porte déjà ce nom.'}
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
                      p.target.value = '';
                      if (m) {
                        try {
                          let x = await resizeImage(m);
                          let w = es.imgKey || `gymlog-photo-exo-${uid()}`;
                          await window.storage.set(w, x);
                          il(x);
                          ls({
                            imgKey: w,
                          });
                        } catch {}
                      }
                    }}
                  />
                </label>
                <button
                  onClick={() => {
                    if (es.imgKey) {
                      window.storage.delete(es.imgKey).catch(() => {});
                    }
                    il(null);
                    ls({
                      imgKey: null,
                    });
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
                  p.target.value = '';
                  if (m) {
                    try {
                      let x = await resizeImage(m);
                      let w = `gymlog-photo-exo-${uid()}`;
                      await window.storage.set(w, x);
                      il(x);
                      ls({
                        imgKey: w,
                      });
                    } catch {}
                  }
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
                  l: 'Durée',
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
                        : undefined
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
              let zc = zzChart(
                exercises.some((zq) => zq.id === nt.id) ? '#' + nt.id : nt,
                zzSel,
                nt.id,
              );
              let zp = (zq) =>
                zzSetSel({
                  ex: zc.ex,
                  progId: zq,
                  routineId: '__all',
                });
              let zr = (zq) =>
                zzSetSel({
                  ex: zc.ex,
                  progId: zc.pid,
                  routineId: zq,
                });
              if (zc.progs.length === 0) {
                return (
                  <p className="text-[12px] faint">Aucune séance enregistrée pour cet exercice.</p>
                );
              } else {
                return (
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
                                  : undefined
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
                                : undefined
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
                                : undefined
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
                                  : undefined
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
                        ? 'Aucune fourchette de reps définie ici : toutes les séries comptent.'
                        : `${zc.kept} s\u00e9ance${zc.kept > 1 ? 's' : ''} retenue${zc.kept > 1 ? 's' : ''} sur ${zc.total} \u00b7 une s\u00e9rie ne compte que si ses reps atteignent la fourchette de la s\u00e9ance.`}
                    </p>
                  </>
                );
              }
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
                  <div className="data text-xl">{o.maxSpeed ?? '—'}</div>
                  <div className="lbl mt-1">Vitesse max km/h</div>
                </div>
                <div
                  className="rounded-xl p-3 text-center"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  <div className="data text-xl">
                    {o.maxDurSec != null ? formatMinSec(o.maxDurSec) : '—'}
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
          let p = zzM(exercises.some((zq) => zq.id === nt.id) ? '#' + nt.id : nt);
          let m = history
            .map((_) => {
              let v = _.exercises.find((k) => p(k));
              if (!v || !v.sets?.length) {
                return null;
              } else {
                return {
                  date: _.date,
                  sets: v.sets,
                  wName: _.name || 'Séance libre',
                  program: _.program || null,
                  routineId: _.routineId || null,
                  note: v.sessionNote || null,
                };
              }
            })
            .filter(Boolean);
          if (!m.length) {
            return null;
          }
          let x = [...new Set(m.map((_) => _.wName))];
          let w = [...new Set(m.map((_) => _.program).filter(Boolean))];
          let N = m.filter((_) =>
            Ss === 'all'
              ? true
              : Ss.startsWith('s:')
                ? _.wName === Ss.slice(2)
                : Ss.startsWith('p:')
                  ? _.program === Ss.slice(2)
                  : true,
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
              yg(p.target.value);
              Mn(true);
            }}
            rows={2}
            className="tinput w-full resize-none"
            placeholder="ex. Coudes serrés, banc incliné 30°…"
          />
        </div>
        <div className="text-center">
          <ConfirmButton
            onConfirm={() => {
              zzFreeze([es.id]);
              setExercises((p) => p.filter((m) => m.id !== es.id));
              vr(null);
              Rn(null);
              Mn(false);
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
            onClick={() => ll(false)}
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
                  ll(false);
                  zx();
                }}
                className="btn-ac w-full py-3 mb-2"
              >
                Enregistrer
              </button>
              <button
                onClick={() => {
                  ll(false);
                  vr(null);
                  Rn(null);
                  Mn(false);
                }}
                className="w-full py-3 rounded-xl text-[14px] font-medium"
                style={{
                  background: 'var(--surface2)',
                  color: '#E5484D',
                }}
              >
                Abandonner les modifications
              </button>
              <button onClick={() => ll(false)} className="w-full py-2.5 text-[13px] sub mt-1">
                Continuer l'édition
              </button>
            </div>
          </div>
        )}
      </div>
    );
  } else if (ve && Q) {
    Pl = (
      <div className="px-5 pt-5 pb-32">
        <button
          onClick={() => {
            at(
              Q.solo
                ? {}
                : {
                    programId: Q.id,
                  },
            );
            va(false);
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
                  Dt(Q.id, ve.id, (c) => ({
                    ...c,
                    name: u,
                  }));
                  if (Q.solo) {
                    Ar(Q.id, (c) => ({
                      ...c,
                      name: u,
                    }));
                  }
                }
                zzSetRtEd(null);
              }}
              onKeyDown={(o) => {
                if (o.key === 'Enter') {
                  o.currentTarget.blur();
                }
                if (o.key === 'Escape') {
                  zzSetRtEd(null);
                }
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
                if (!Q.fromCoach) {
                  zzSetRtEd(ve.name);
                }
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
                Ar(o, (u) => {
                  u.routines = u.routines.filter((c) => c.id !== ve.id);
                  return u;
                });
                at({
                  programId: o,
                });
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
                        if (p.has(o.i)) {
                          p.delete(o.i);
                        } else {
                          p.add(o.i);
                        }
                        return {
                          ...c,
                          days: [...p].sort((m, x) => m - x),
                        };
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
            let c = zzLibR(o);
            let p = c && c.kind === 'rotation';
            let m = p
              ? {
                  kind: 'rotation',
                  cardioType: null,
                }
              : qa(o.name);
            let x = m.kind === 'cardio';
            let w = m.kind === 'timed';
            let N = c;
            let _ = (N && N.equip) || o.equip || null;
            let v = o.linked || (ve.exercises[u + 1] && ve.exercises[u + 1].linked);
            let k = [];
            if (p) {
              k.push(`Roulement \xB7 ${(N.items || []).length} exos`);
            }
            if (x) {
              k.push(cardioTypeLabel(m.cardioType));
            }
            if (w) {
              k.push('Durée');
            }
            if (m.kind === 'strength' && _ && _ !== 'autre') {
              k.push(equipLabel(_));
            }
            if (settings.restOn && o.rest === 0) {
              k.push('Repos off');
            } else if (settings.restOn && typeof o.rest == 'number' && o.rest > 0) {
              k.push('Repos ' + formatSeconds(o.rest));
            }
            if (m.kind === 'strength' && o.tempo) {
              k.push('Tempo ' + o.tempo);
            }
            if (zzNoteGet(o)) {
              k.push('📌');
            }
            return (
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
                        if (ve.exercises.length > 1) {
                          Cs('routine');
                        }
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
                        <div className="text-[10px] faint truncate mt-0.5">{k.join(' · ')}</div>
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
                            }));
                          let A = o.target || {};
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
                              }));
                            let A = o.target || {};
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
                              }));
                            let A = o.target || {};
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
            showRpe={settings.showRpe}
            onPick={(o, u, c, p) => {
              if (c) {
                zzAddExFor(o, Q);
              }
              let m =
                o.kind === 'strength' && p && (p.repLo || p.repHi || p.rpe)
                  ? {
                      repLo: p.repLo || '',
                      repHi: p.repHi || '',
                      rpe: p.rpe || '',
                    }
                  : null;
              Dt(Q.id, ve.id, (x) => ({
                ...x,
                exercises: [
                  ...x.exercises,
                  {
                    name: o.name,
                    exId: o.id,
                    sets: u,
                    linked: false,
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
              }));
              va(false);
            }}
            onCreateRotation={(o, u) => {
              if (u === 'lib') {
                setExercises((c) => [...c, o]);
                return;
              }
              setExercises((c) => [...c, o]);
              Dt(Q.id, ve.id, (c) => ({
                ...c,
                exercises: [
                  ...c.exercises,
                  {
                    name: o.name,
                    exId: o.id,
                    sets: 3,
                    linked: false,
                    tempo: '',
                    kind: 'rotation',
                    cardioType: null,
                    equip: null,
                    muscle: o.muscle || null,
                    items: o.items,
                    rotIndex: 0,
                  },
                ],
              }));
              va(false);
            }}
            onCancel={() => va(false)}
          />
        ) : (
          <button onClick={() => va(true)} className="text-[14px] font-medium acc py-2">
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
  } else if (Q) {
    Pl = (
      <div className="px-5 pt-5 pb-32">
        <button
          onClick={() => {
            if (Q.forAthlete) {
              let o = Je.find((u) => u.id === Q.forAthlete);
              at({});
              Za('programs');
              setSpace('coaching');
              Hg('athletes');
              setTab('athletes');
              if (o) {
                Pk(o);
              }
              return;
            }
            at({});
          }}
          className="flex items-center gap-1 text-[13px] sub mb-4"
        >
          <ChevronLeftIcon size={15} />{' '}
          {Q.forAthlete
            ? '@' + ((Je.find((o) => o.id === Q.forAthlete) || {}).username || 'Mes coachés')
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
                if (o && o !== Q.name) {
                  Ar(Q.id, (u) => ({
                    ...u,
                    name: o,
                  }));
                }
                mu(null);
              }}
              onKeyDown={(o) => {
                if (o.key === 'Enter') {
                  o.currentTarget.blur();
                }
                if (o.key === 'Escape') {
                  mu(null);
                }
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
                setPrograms((o) => o.filter((u) => u.id !== Q.id));
                at({});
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
              setSettings((o) => ({
                ...o,
                followedProgramId: o.followedProgramId === Q.id ? null : Q.id,
              }))
            }
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-medium mb-5 active-dim"
            style={
              settings.followedProgramId === Q.id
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
            {settings.followedProgramId === Q.id ? (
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
              label: Q.routines.length > 1 ? 'séances' : 'séance',
            }}
          />
        )}
        {Q.forAthlete && (
          <div className="card p-3 mb-3">
            <p className="text-[11.5px] leading-relaxed">
              <span className="acc font-semibold">
                Programme pour @
                {(Je.find((o) => o.id === Q.forAthlete) || {}).username || 'ton athlète'}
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
              let u = Q.routines.filter((p) => (p.days || []).includes(o.i));
              let c = o.i === todayWeekday();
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
                        al(o.i);
                        Sn('');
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
              if (o.length) {
                return (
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
                );
              } else {
                return null;
              }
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
                    Ar(Q.id, (u) => {
                      u.routines = u.routines.filter((c) => c.id !== o.id);
                      return u;
                    })
                  }
                >
                  <button
                    {...(Q.routines.length > 1 && !Q.fromCoach
                      ? Yg(() => {
                          globalThis.zzRtLP = Date.now();
                          Cs('routines');
                        })
                      : {})}
                    onClick={() => {
                      if (Date.now() - (globalThis.zzRtLP || 0) < 800) {
                        return;
                      }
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
                if (o.key === 'Enter' && Cn.trim()) {
                  Ar(Q.id, (u) => {
                    u.routines.push({
                      id: uid(),
                      name: uniqueSessionName(u.routines, Cn),
                      exercises: [],
                      days: In != null ? [In] : [],
                    });
                    return u;
                  });
                  Sn(null);
                  al(null);
                }
              }}
              placeholder={
                In != null
                  ? `S\xE9ance du ${WEEKDAYS[In].l.toLowerCase()}\u2026`
                  : 'Ex. Push, Pull, Legs…'
              }
              className="tinput flex-1"
            />
            <button
              onClick={() => {
                if (!Cn.trim()) {
                  Sn(null);
                  al(null);
                  return;
                }
                Ar(Q.id, (o) => {
                  o.routines.push({
                    id: uid(),
                    name: uniqueSessionName(o.routines, Cn),
                    exercises: [],
                    days: In != null ? [In] : [],
                  });
                  return o;
                });
                Sn(null);
                al(null);
              }}
              className="btn-ac px-4"
            >
              OK
            </button>
          </div>
        ) : Q.fromCoach ? null : (
          <button
            onClick={() => {
              al(null);
              Sn('');
            }}
            className="text-[14px] font-medium acc py-2"
          >
            + Nouvelle séance
          </button>
        )}
      </div>
    );
  } else {
    let o = norm(xg);
    let zzMu = zzExoMus;
    let zzFlt = !!o || !!zzMu;
    let u = zzFlt
      ? exercises
          .filter(
            (m) =>
              (!o ||
                norm(m.name).includes(o) ||
                (currentLang !== 'fr' && norm(i18n.t(m.name)).includes(o))) &&
              (!zzMu ||
                (zzMu === 'cardio'
                  ? m.kind === 'cardio'
                  : m.kind !== 'cardio' && (m.muscle || 'autre') === zzMu)),
          )
          .sort((m, x) => m.name.localeCompare(x.name, 'fr'))
      : null;
    let c = [];
    if (!zzFlt) {
      let m = exercises
        .filter((x) => x.kind === 'cardio')
        .sort((x, w) => x.name.localeCompare(w.name, 'fr'));
      oa.forEach((x) => {
        let w = exercises
          .filter((N) => N.kind !== 'cardio' && (N.muscle || 'autre') === x.id)
          .sort((N, _) => N.name.localeCompare(_.name, 'fr'));
        if (w.length) {
          c.push({
            label: x.l,
            list: w,
          });
        }
      });
      if (m.length) {
        c.push({
          label: 'Cardio',
          list: m,
        });
      }
    }
    let p = (m) => {
      let x = qw.get(zzKeyOf(m)) || 0;
      return (
        <SwipeToDelete
          key={m.id}
          {...Nl('exo-' + m.id)}
          onDelete={() => {
            zzFreeze([m.id]);
            setExercises((w) => w.filter((N) => N.id !== m.id));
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
                Za(m);
                ul(false);
              }}
            />
          }
          onMenu={user ? () => ka(true) : null}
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
                    onDelete={() => setPrograms((x) => x.filter((w) => w.id !== m.id))}
                  >
                    <button
                      onClick={() => {
                        at({
                          programId: m.id,
                        });
                        if (m.fromCoach) {
                          Kk(m.id);
                        }
                      }}
                      className={
                        'w-full flex items-center justify-between px-3.5 py-3.5 hl-b text-left active-dim' +
                        (settings.followedProgramId === m.id ? ' hot' : '')
                      }
                      style={
                        settings.followedProgramId === m.id
                          ? {
                              background: 'color-mix(in srgb, var(--ac) 12%, transparent)',
                            }
                          : undefined
                      }
                    >
                      <div className="min-w-0">
                        <div className="text-[15px] font-medium tracking-tight flex items-center gap-2">
                          <span
                            className="truncate"
                            style={
                              settings.followedProgramId === m.id
                                ? {
                                    color: 'var(--ac)',
                                    fontWeight: 600,
                                  }
                                : undefined
                            }
                          >
                            {m.name}
                          </span>
                          {settings.followedProgramId === m.id && (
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
                          {m.fromCoach && m.coachUpdatedAt > ((seen.progs || {})[m.id] || 0) && (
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
                        if (m.key === 'Enter' && Ln.trim()) {
                          setPrograms((x) => [
                            ...x,
                            {
                              id: uid(),
                              name: Ln.trim(),
                              routines: [],
                            },
                          ]);
                          Qo(null);
                        }
                      }}
                      placeholder="Ex. PPL ×2, Full body…"
                      className="tinput flex-1"
                    />
                    <button
                      onClick={() => {
                        if (!Ln.trim()) {
                          return Qo(null);
                        }
                        setPrograms((m) => [
                          ...m,
                          {
                            id: uid(),
                            name: Ln.trim(),
                            routines: [],
                          },
                        ]);
                        Qo(null);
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
                      Zo(true);
                      pu('');
                      ba(null);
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
                  {Rr.map(({ prog, routine }) => (
                    <SwipeToDelete
                      key={prog.id}
                      {...Nl('solo-' + prog.id)}
                      onDelete={() => setPrograms((w) => w.filter((N) => N.id !== prog.id))}
                    >
                      <button
                        onClick={() =>
                          at({
                            programId: prog.id,
                            routineId: routine.id,
                          })
                        }
                        className="w-full flex items-center justify-between px-3.5 py-3.5 hl-b text-left active-dim"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="text-[15px] font-medium tracking-tight truncate">
                            {prog.name}
                          </div>
                          <div className="text-xs sub mt-0.5">
                            {routine.exercises.length}
                            {' exercice'}
                            {routine.exercises.length > 1 ? 's' : ''}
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
                        if (m.key === 'Enter') {
                          ax();
                        }
                        if (m.key === 'Escape') {
                          Yo(null);
                        }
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
                      ? undefined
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
                        : undefined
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
                      : undefined
                  }
                >
                  Cardio
                </button>
              </div>
              {kg ? (
                <div className="mb-4">
                  <CreateExerciseForm
                    exercises={exercises}
                    muscles={oa}
                    onAddMuscle={rs}
                    equips={zzEqAll}
                    onAddEquip={zzAddEq}
                    onCreate={(m) => {
                      setExercises((x) => [...x, m]);
                      ul(false);
                    }}
                    onUseExisting={(m) => {
                      ul(false);
                      jx(m.id);
                    }}
                    onCancel={() => ul(false)}
                  />
                </div>
              ) : Lw ? (
                <div className="mb-4">
                  <RotationEditor
                    equips={zzEqAll}
                    onAddEquip={zzAddEq}
                    exercises={exercises}
                    muscles={oa}
                    onCreateExo={(m) => setExercises((x) => [...x, m])}
                    onCreate={(m) => {
                      setExercises((x) => [...x, m]);
                      mf(false);
                    }}
                    onCancel={() => mf(false)}
                  />
                </div>
              ) : (
                <div className="flex items-center gap-4 mb-2">
                  <button onClick={() => ul(true)} className="text-[14px] font-medium acc py-1.5">
                    + Nouvel exercice
                  </button>
                  <button
                    onClick={() => mf(true)}
                    className="text-[14px] font-medium sub py-1.5 flex items-center gap-1.5"
                  >
                    <RepeatIcon size={14} />
                    {' Roulement'}
                  </button>
                </div>
              )}
              {exercises.length === 0 && !kg && (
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
  let Tl = $f[0];
  let qx = $f[1];
  let Al = Tl && qx ? Tl.weight - qx.weight : null;
  let Zk = new Set(body.entries.map((o) => startOfDay(o.date)));
  let Ux = xr ? body.entries.filter((o) => startOfDay(o.date) === xr) : body.entries;
  let eL = (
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
                  ? 'Modifier le relevé'
                  : be.weekly
                    ? 'Relevé de la semaine'
                    : 'Nouveau relevé'}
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
                    if (o.length < 1) {
                      return <span className="text-[10px] faint">min. 2 pesées</span>;
                    }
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
                      placeholder={_l[o.id] != null ? String(_l[o.id]) : '—'}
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
                  <span className="text-[9px] sub">{Sw ? '…' : 'Ajouter'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(o) => {
                      fk(o.target.files?.[0]);
                      o.target.value = '';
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
                  onConfirm={() => hk(body.entries.find((o) => o.id === be.editId))}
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
                ? 'Aucun relevé ce jour-là.'
                : 'Tes relevés (poids, photos, mensurations) apparaîtront ici, groupés par date.'}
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
                        {o.weighins ? ' · moy.' : ''}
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
                    .join(' · ')}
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
  );
  let tL = new Set(history.map((o) => startOfDay(o.date)));
  let EI = new Set(reviews.map((o) => o.weekStart));
  let $x = Oa
    ? history.filter((o) => startOfDay(o.date) === Oa)
    : En != null
      ? history.filter((o) => startOfWeek(o.date) === En)
      : history;
  let Hx = Oa ? px.filter((o) => o === startOfWeek(Oa)) : px;
  let aL = (
    <div>
      {$x.length === 0 && (
        <p className="text-[13px] faint text-center mt-10 leading-relaxed">
          {Oa ? 'Aucune séance ce jour-là.' : "Aucune séance enregistrée pour l'instant."}
        </p>
      )}
      {$x.map((o) => {
        let u = o.exercises.reduce((p, m) => p + m.sets.length, 0);
        let c = sessionVolume(o);
        return (
          <div key={o.id} className="hl-b">
            <button
              onClick={() => gr(o.id)}
              className="w-full flex items-center gap-2 py-3.5 text-left active-dim"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[15px] font-medium tracking-tight truncate">{o.name}</span>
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
  );
  let Vx = ug ? history.find((o) => o.id === ug) : null;
  let Wx =
    Vx &&
    (() => {
      let o = Vx;
      let u = o.exercises.reduce((m, x) => m + x.sets.length, 0);
      let c = sessionVolume(o);
      let p = fw === o.id;
      return (
        <div className="px-5 pt-5 pb-32">
          <button
            onClick={() => {
              gr(null);
              rl(null);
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
                l: 'Durée',
              },
              {
                v: String(u),
                l: u > 1 ? 'Séries' : 'Série',
              },
              {
                v: c > 0 ? Math.round(c).toLocaleString(locale()) : '—',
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
          {settings.reviewsOn && (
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
                        setHistory((m) =>
                          m.map((x) =>
                            x.id === o.id
                              ? {
                                  ...x,
                                  review: dg.trim() || null,
                                }
                              : x,
                          ),
                        );
                        rl(null);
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
                        rl(o.id);
                        nf(o.review);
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
                    rl(o.id);
                    nf('');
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
                setHistory((m) => m.filter((x) => x.id !== o.id));
                gr(null);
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
    })();
  let sL = () => {
    let o = {};
    MONTH_REVIEW_FIELDS.forEach((u) => {
      let c = (ae[u.id] || '').trim();
      if (c) {
        o[u.id] = c;
      }
    });
    setMonthReviews((u) => {
      let c = u.filter((p) => p.monthStart !== E);
      if (Object.keys(o).length) {
        return [
          ...c,
          {
            id: uid(),
            monthStart: E,
            fields: o,
          },
        ];
      } else {
        return c;
      }
    });
    z(null);
    ue({});
  };
  let rL = (o) => {
    let u = monthReviews.find((c) => c.monthStart === o);
    ue(
      u
        ? {
            ...u.fields,
          }
        : {},
    );
    z(o);
  };
  let nL = (() => {
    let o = new Set([startOfMonth(Date.now())]);
    monthReviews.forEach((u) => o.add(u.monthStart));
    return [...o].sort((u, c) => c - u);
  })();
  let oL = (
    <div className="space-y-3">
      {nL.map((o) => {
        let u = monthReviews.find((v) => v.monthStart === o);
        let c = E === o;
        let p = o === startOfMonth(Date.now());
        let m = new Date(new Date(o).getFullYear(), new Date(o).getMonth() + 1, 1).getTime();
        let x = history.filter((v) => v.date >= o && v.date < m).length;
        let w = (body.entries || []).filter((v) => v.date >= o && v.date < m && v.weight != null);
        let N = w.length ? w[w.length - 1].weight : null;
        let _ = w.length ? w[0].weight : null;
        return (
          <div key={o} className="card p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[15px] font-semibold tracking-tight">{formatMonthYear(o)}</div>
                <div className="text-[11px] sub mt-0.5">
                  {x}
                  {' séance'}
                  {x > 1 ? 's' : ''}
                  {N != null && _ != null && N !== _ ? ` \xB7 ${N} \u2192 ${_} ${Me}` : ''}
                </div>
              </div>
              {!c && (u || p) && (
                <button onClick={() => rL(o)} className="text-[13px] font-medium acc shrink-0 py-1">
                  {u ? 'Modifier' : 'Rédiger'}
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
                      z(null);
                      ue({});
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
  );
  let Gx = (
    <div className="space-y-3">
      {Hx.length === 0 && (
        <p className="text-[13px] faint text-center py-6">Aucun bilan pour cette période.</p>
      )}
      {Hx.map((o) => {
        let u = reviews.find((x) => x.weekStart === o);
        let c = Hw(o);
        let p = of === o;
        let m = o === startOfWeek(Date.now());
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
                <button onClick={() => qf(o)} className="text-[13px] font-medium acc shrink-0 py-1">
                  {u ? 'Modifier' : 'Rédiger'}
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
                        setReviews((x) => x.filter((w) => w.weekStart !== o));
                        An(null);
                      }}
                      className="text-[12px] faint px-2 py-2 mr-auto"
                      label="Supprimer ce bilan ?"
                    >
                      Supprimer
                    </ConfirmButton>
                  )}
                  <button
                    onClick={() => {
                      An(null);
                      yu({});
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
  );
  let lL = Wx || (
    <div className="pb-32">
      <ScreenHeader
        title="Historique"
        right={
          <>
            <button
              onClick={() => {
                if (!bu) {
                  nl(null);
                }
                pg(!bu);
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
              wu(o);
              if (o != null) {
                nl(null);
              }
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
              {En === startOfWeek(Date.now()) ? ' · en cours' : ''}
            </span>
            <button onClick={() => nl(null)} className="text-[12px] acc font-medium">
              Tout afficher
            </button>
          </div>
        )}
        {aL}
      </div>
    </div>
  );
  let iL = async (o) => {
    if (o) {
      try {
        let u = await cropSquareImage(o);
        jn((c) => ({
          ...c,
          avatar: u,
        }));
      } catch {}
    }
  };
  let uL = (
    <div className="pb-32">
      <ScreenHeader title="Amis" onMenu={user ? () => ka(true) : null} badge={Se.coaching} />
      <div className="px-5">
        {Mu === 'friend' && Du ? (
          <>
            <button
              onClick={() => {
                Cr('list');
                Rg(null);
                xl(null);
              }}
              className="flex items-center gap-1 text-[13px] sub mb-4"
            >
              <ChevronLeftIcon size={15} />
              {' Mes amis'}
            </button>
            <div className="flex items-center gap-3 mb-5">
              <Avatar src={Du.avatar} name={Du.username} size={56} />
              <div className="min-w-0">
                <div className="text-[19px] font-bold tracking-tight truncate">@{Du.username}</div>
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
                let o = Date.now();
                let u = {
                  '1m': 30,
                  '3m': 90,
                  '6m': 182,
                };
                let c = (v) => {
                  if (vl === 'all') {
                    return true;
                  }
                  if (vl === 'day') {
                    if (!kf) {
                      return true;
                    }
                    let k = new Date(v);
                    let P = new Date(kf + 'T00:00:00');
                    return (
                      k.getFullYear() === P.getFullYear() &&
                      k.getMonth() === P.getMonth() &&
                      k.getDate() === P.getDate()
                    );
                  }
                  return o - v <= u[vl] * 24 * 60 * 60 * 1000;
                };
                let p = za.recentWorkouts || [];
                let m = za.weights || [];
                let x = p.filter((v) => c(v.date));
                let w = m.filter((v) => c(v.date));
                let N = m.length > 0;
                let _ = (za.programs || []).length > 0;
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
                                      {v.name || 'Séance'}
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
                                                      : `${R.weight ?? '–'} ${settings.unit || 'kg'} \xD7 ${R.reps ?? '–'}`}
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
                                <span className="text-[12px] sub">{settings.unit || 'kg'}</span>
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
                                  {v.weight} {settings.unit || 'kg'}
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
                                {(v.routines || []).map((P) => P.name).join(' · ')}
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
                Cr('profile');
                gt(null);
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
                {Lr ? '…' : 'Enregistrer'}
              </button>
              {rt && (
                <button
                  onClick={() => {
                    Cr('list');
                    gt(null);
                    jn({
                      username: rt.username || '',
                      avatar: rt.avatar || '',
                    });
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
                    if (o.key === 'Enter') {
                      Mx();
                    }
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
            {blockedUsers.length > 0 && (
              <div className="mt-5">
                <div className="lbl mb-2">Utilisateurs bloqués</div>
                <div className="space-y-2">
                  {blockedUsers.map((o) => (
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
  );
  let dL = (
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
                {Rt ? '…' : 'Valider le nouveau mot de passe'}
              </button>
              <button
                onClick={() => {
                  hl(false);
                  gl('');
                  de(null);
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
        ) : user ? (
          <>
            <div className="flex items-center justify-between mb-3">
              <div className="min-w-0">
                <div className="text-[10px] lbl">Connecté</div>
                <div className="text-[13.5px] truncate">{user.email}</div>
              </div>
              <button
                onClick={() => wl(true)}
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
              {Rt ? '…' : 'Se connecter'}
            </button>
            <div className="text-center text-[12.5px] sub">
              Pas encore de compte ?{' '}
              <button
                onClick={() => {
                  Pu('signup');
                  de(null);
                  Ns('');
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
              {Rt ? '…' : 'Créer mon compte'}
            </button>
            <div className="text-center text-[12.5px] sub">
              Déjà un compte ?{' '}
              <button
                onClick={() => {
                  Pu('signin');
                  de(null);
                  Ns('');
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
  );
  let Kx = startOfWeek(Date.now());
  let Ju = reviews.find((o) => o.weekStart === Kx);
  let Qu = history[0];
  let cL = (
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
            {user && (
              <button
                onClick={() => ka(true)}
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
            {user ? (
              <div className="text-[11px] sub truncate">{user.email}</div>
            ) : (
              <button onClick={() => He('account')} className="text-[12px] acc font-medium">
                Se connecter
              </button>
            )}
          </div>
          {user && (
            <button
              onClick={() => {
                setTab('friends');
                Cr('profile');
                gt(null);
                if (rt) {
                  jn({
                    username: rt.username || '',
                    avatar: rt.avatar || '',
                  });
                }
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
          <button onClick={() => setTab('friends')} className="card py-3.5 text-center active-dim">
            <div className="data text-[26px]">{user ? ts.length : '—'}</div>
            <div className="text-[11px] sub">ami{ts.length > 1 ? 's' : ''}</div>
          </button>
          <div className="card py-3.5 text-center">
            <div className="data text-[26px]">{history.length}</div>
            <div className="text-[11px] sub">entraînement{history.length > 1 ? 's' : ''}</div>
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
                  : 'Aucune séance enregistrée'}
              </span>
            </span>
            <ChevronRightIcon size={16} className="faint shrink-0" />
          </button>
          {settings.bodyTracking && (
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
                  {body.entries.length > 0
                    ? `${body.entries[0].weight != null && body.entries[0].weight !== '' ? body.entries[0].weight + ' ' + Me : 'Relevé'} \xB7 ${formatDayMonth(body.entries[0].date)}${body.entries[0].weighins ? ' · moyenne' : ''}`
                    : 'Poids, mensurations, photos'}
                </span>
              </span>
              <ChevronRightIcon size={16} className="faint shrink-0" />
            </button>
          )}
          {settings.reviewsOn && (
            <button
              onClick={() => {
                if (!Ju) {
                  qf(Kx);
                }
                He('reviews');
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
                  {Ju ? 'Bilan de la semaine rédigé' : 'Bilan de la semaine à rédiger'}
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
            onClick={() => ku(true)}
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
                  ? `${te.target.toLocaleString(locale())} kcal / j \xB7 ${te.scenario === 'cut' ? 'Sèche' : te.scenario === 'bulk' ? 'Prise' : 'Maintien'} \xB7 ${te.diet.l}`
                  : 'Calcule tes besoins et tes macros'}
              </span>
            </span>
            <ChevronRightIcon size={16} className="faint shrink-0" />
          </button>
        </div>
        {user && yl.length > 0 && (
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
                    {yl[0].workout.name || 'séance'}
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
  );
  let fL = (
    <div className="pb-32">
      <ScreenHeader title="Réglages" onMenu={user ? () => ka(true) : null} badge={Se.coaching} />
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
          {settings.fsHide && (
            <button
              onClick={() =>
                setSettings((u) => ({
                  ...u,
                  fsHide: false,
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
            {zzCtySelect(settings.country || 'FR', (v) => zzSetCountry(v, false), {
              maxWidth: 190,
            })}
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3.5 hl-t">
            <div className="text-[14px] shrink-0">Langue</div>
            {zzLangSelect()}
          </div>
          <p className="text-[11px] faint leading-relaxed px-4 pb-3.5">
            {zzLangNote(settings.country || 'FR')}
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
              value={settings.theme}
              onChange={(o) =>
                setSettings((u) => ({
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
                let u = o[settings.theme === 'light' ? 'light' : 'dark'];
                let c = settings.accent === o.id;
                return (
                  <button
                    key={o.id}
                    onClick={() =>
                      setSettings((p) => ({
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
                    settings.accent === 'custom'
                      ? settings.customColor
                      : 'conic-gradient(#ff5959,#ffd159,#7bf07b,#59c9ff,#b07bff,#ff5959)',
                  border: '1px solid var(--hairline2)',
                  boxShadow:
                    settings.accent === 'custom'
                      ? `0 0 0 2px var(--surface), 0 0 0 4px ${settings.customColor}`
                      : 'none',
                }}
                aria-label="Couleur personnalisée"
              >
                <input
                  type="color"
                  value={settings.customColor}
                  onChange={(o) =>
                    setSettings((u) => ({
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
          {muscles.length > 0 && (
            <>
              <div className="lbl mb-1.5">Mes muscles</div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {muscles.map((o) => (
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
                        setMuscles((u) => u.filter((c) => c.id !== o.id));
                        setExercises((u) =>
                          u.map((c) =>
                            c.muscle === o.id
                              ? {
                                  ...c,
                                  muscle: 'autre',
                                }
                              : c,
                          ),
                        );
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
                  if (o.key === 'Enter' && je.trim()) {
                    rs(je);
                    tt('');
                    Y(false);
                  }
                  if (o.key === 'Escape') {
                    Y(false);
                    tt('');
                  }
                }}
                placeholder="Nom du muscle"
                className="tinput flex-1"
              />
              <button
                onClick={() => {
                  if (je.trim()) {
                    rs(je);
                  }
                  tt('');
                  Y(false);
                }}
                className="btn-ac px-4"
              >
                OK
              </button>
            </div>
          ) : (
            <button
              onClick={() => Y(true)}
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
          {equipments.length > 0 && (
            <>
              <div className="lbl mb-1.5">Mon matériel</div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {equipments.map((o) => (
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
                        setEquipments((u) => u.filter((c) => c.id !== o.id));
                        setExercises((u) =>
                          u.map((c) =>
                            c.equip === o.id
                              ? {
                                  ...c,
                                  equip: 'autre',
                                }
                              : c,
                          ),
                        );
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
                  if (o.key === 'Enter' && zzEqTxt.trim()) {
                    zzAddEq(zzEqTxt);
                    zzSetEqTxt('');
                    zzSetEqAdd(false);
                  }
                  if (o.key === 'Escape') {
                    zzSetEqAdd(false);
                    zzSetEqTxt('');
                  }
                }}
                placeholder="Nom du matériel"
                className="tinput flex-1"
              />
              <button
                onClick={() => {
                  if (zzEqTxt.trim()) {
                    zzAddEq(zzEqTxt);
                  }
                  zzSetEqTxt('');
                  zzSetEqAdd(false);
                }}
                className="btn-ac px-4"
              >
                OK
              </button>
            </div>
          ) : (
            <button
              onClick={() => zzSetEqAdd(true)}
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
            Fixe-toi un objectif pour la semaine. Il s'affiche sur l'accueil avec ta progression et
            ta série de semaines tenues.
          </p>
          <Segmented
            options={[
              {
                v: 'none',
                l: 'Aucun',
              },
              {
                v: 'count',
                l: 'Nb séances',
              },
              {
                v: 'program',
                l: 'Programme',
              },
            ]}
            value={vt.type}
            onChange={(o) =>
              setSettings((u) => ({
                ...u,
                goal: {
                  ...(u.goal || {}),
                  type: o,
                  target: u.goal?.target || 4,
                  programId:
                    o === 'program'
                      ? settings.followedProgramId || u.goal?.programId || (Ft[0]?.id ?? null)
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
                      setSettings((u) => ({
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
                    Ton objectif suit automatiquement ton programme suivi. Change-le depuis l'onglet
                    Programmes.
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
                          setSettings((u) => ({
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
                            : undefined
                        }
                      >
                        {o.name}
                      </button>
                    ))}
                  </div>
                  <p className="text-[10.5px] faint mt-2">
                    L'objectif est atteint quand toutes les séances du programme sont faites dans la
                    semaine.
                  </p>
                </>
              )}
            </div>
          )}
        </div>
        <div className="lbl mb-2">Bibliothèque d'exercices</div>
        <div className="card p-4 mb-7">
          <p className="text-[11.5px] sub mb-3 leading-relaxed">
            FONTE fournit une liste d'exercices courants prêts à l'emploi. Tu peux tous les retirer
            d'un coup, ou les remettre quand tu veux. Tes propres exercices ne sont jamais touchés.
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
              value={settings.unit}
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
                value={settings.showRpe}
                onChange={(o) =>
                  setSettings((u) => ({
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
                value={settings.restOn}
                onChange={(o) =>
                  setSettings((u) => ({
                    ...u,
                    restOn: o,
                  }))
                }
              />
            </div>
            {settings.restOn && (
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                <span className="text-xs sub">Durée par défaut</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={rg}
                  onChange={(o) => {
                    gu(o.target.value);
                    let u = (parseInt(o.target.value) || 0) * 60 + (parseInt(ng) || 0);
                    if (u > 0) {
                      setSettings((c) => ({
                        ...c,
                        restTarget: u,
                      }));
                    }
                  }}
                  onBlur={() => {
                    let o = settings.restTarget || 90;
                    gu(String(Math.floor(o / 60)));
                    xu(String(o % 60));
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
                    if (u > 0) {
                      setSettings((c) => ({
                        ...c,
                        restTarget: u,
                      }));
                    }
                  }}
                  onBlur={() => {
                    let o = settings.restTarget || 90;
                    gu(String(Math.floor(o / 60)));
                    xu(String(o % 60));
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
                    {formatSeconds(settings.restTarget || 90)}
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
                value={settings.bodyTracking}
                onChange={(o) =>
                  setSettings((u) => ({
                    ...u,
                    bodyTracking: o,
                  }))
                }
              />
            )}
          </div>
          {settings.bodyTracking && (
            <div className="px-4 py-3.5 hl-b">
              <div className="text-[13px] mb-0.5">Fréquence des relevés</div>
              <div className="text-[11px] sub mb-2.5 leading-relaxed">
                En hebdomadaire, un relevé regroupe plusieurs pesées de la semaine et affiche leur
                moyenne (plus fiable que le poids d'un seul jour).
              </div>
              {os.body ? (
                <p className="text-[12px] acc font-medium">
                  {(settings.bodyMode || 'day') === 'week' ? 'Moyenne hebdomadaire' : 'Par jour'}
                  {' — choisi par @'}
                  {xe.username}
                </p>
              ) : (
                <div className="seg">
                  <button
                    onClick={() =>
                      setSettings((o) => ({
                        ...o,
                        bodyMode: 'day',
                      }))
                    }
                    className={(settings.bodyMode || 'day') === 'day' ? 'on' : ''}
                  >
                    Par jour
                  </button>
                  <button
                    onClick={() =>
                      setSettings((o) => ({
                        ...o,
                        bodyMode: 'week',
                      }))
                    }
                    className={settings.bodyMode === 'week' ? 'on' : ''}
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
                  setSettings((u) => ({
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
                  Saisie des calories du jour et bilan surplus / déficit de la semaine par rapport à
                  ton besoin selon ton objectif. Un jour non noté compte comme ce besoin.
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
                    setSettings((u) => ({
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
                value={settings.adaptMod ?? true}
                onChange={(o) =>
                  setSettings((u) => ({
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
                value={settings.reviewsOn}
                onChange={(o) =>
                  setSettings((u) => ({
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
  );
  let Xx = null;
  if (ze) {
    let o = ze.type === 'workout';
    let u = o ? activeSession?.exercises[ze.index] : ve?.exercises[ze.index];
    if (u) {
      let c = qa(u.name).kind === 'cardio';
      let p = qa(u.name).kind === 'timed';
      let m = (N) => {
        if (o) {
          Jw(ze.index, N);
        } else {
          Dt(Q.id, ve.id, (_) => ({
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
        }
      };
      let x = () => {
        if (o) {
          tk(ze.index);
        } else {
          Dt(Q.id, ve.id, (N) => ({
            ...N,
            exercises: N.exercises.filter((_, v) => v !== ze.index),
          }));
          ya(null);
        }
      };
      let w = o ? activeSession.exercises.length : ve.exercises.length;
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
              let N = zzLibR(u);
              let _ = N && N.video && N.video.trim();
              if (!_) {
                return null;
              }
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
              if (!N) {
                return null;
              }
              let _ = (k) => {
                if (!zzRelink(N.id, k)) {
                  zzWarn(
                    k.equip !== undefined && k.kind === undefined
                      ? 'Un exercice « ' + N.name + ' » avec ce matériel existe déjà.'
                      : 'Un autre exercice porte déjà ce nom.',
                  );
                }
              };
              let v = N.kind || 'strength';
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
                        if (zq.key === 'Enter') {
                          zq.target.blur();
                        }
                      }}
                      onBlur={() => {
                        let zv = zzNmDraft && zzNmDraft.id === N.id ? cleanName(zzNmDraft.v) : '';
                        if (zv && zv !== N.name) {
                          if (
                            !zzRelink(N.id, {
                              name: zv,
                            })
                          ) {
                            zzWarn(
                              zzIsS(N)
                                ? 'Un autre exercice porte déjà ce nom avec ce matériel.'
                                : 'Un autre exercice porte déjà ce nom.',
                            );
                          }
                        }
                        zzSetNmDraft(null);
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
                          l: 'Durée',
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
                              : undefined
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
                  ya(null);
                  Cs(o ? 'workout' : 'routine');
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
              {settings.restOn ? (
                (() => {
                  let N = (v, k) => {
                    let P = (parseInt(v) || 0) * 60 + (parseInt(k) || 0);
                    if (P > 0) {
                      m({
                        rest: P,
                      });
                    }
                  };
                  let _ = typeof u.rest == 'number' && u.rest > 0;
                  return (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        onClick={() => {
                          m({
                            rest: undefined,
                          });
                          _n('');
                          Pn('');
                        }}
                        className="pill"
                        style={
                          u.rest == null
                            ? {
                                background: 'var(--ac)',
                                color: 'var(--onac)',
                              }
                            : undefined
                        }
                      >
                        Défaut ({formatSeconds(settings.restTarget || 90)})
                      </button>
                      <button
                        onClick={() => {
                          m({
                            rest: 0,
                          });
                          _n('');
                          Pn('');
                        }}
                        className="pill"
                        style={
                          u.rest === 0
                            ? {
                                background: 'var(--ac)',
                                color: 'var(--onac)',
                              }
                            : undefined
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
                          _n(v.target.value);
                          N(v.target.value, lg);
                        }}
                        className="ninput data w-12"
                        style={{
                          fontSize: 15,
                          height: 36,
                          boxShadow: _ ? 'inset 0 0 0 1.5px var(--ac)' : undefined,
                        }}
                      />
                      <span className="text-[11px] sub">min</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        value={lg}
                        placeholder="0"
                        onChange={(v) => {
                          Pn(v.target.value);
                          N(og, v.target.value);
                        }}
                        className="ninput data w-12"
                        style={{
                          fontSize: 15,
                          height: 36,
                          boxShadow: _ ? 'inset 0 0 0 1.5px var(--ac)' : undefined,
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
                  {settings.showRpe && (
                    <>
                      <span className="text-[11px] sub ml-1">RPE</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={(u.target || {}).rpe ?? ''}
                        placeholder="—"
                        onChange={(N) => {
                          let _ = N.target.value.replace(',', '.').replace(/[^0-9.]/g, '');
                          let v = parseFloat(_);
                          if (!isNaN(v) && v > 10) {
                            _ = '10';
                          }
                          m({
                            target: {
                              ...(u.target || {}),
                              rpe: _,
                            },
                          });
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
                    if (!!N && ze?.focus === 'note' && !ff.current) {
                      ff.current = true;
                      setTimeout(
                        () =>
                          N.scrollIntoView({
                            behavior: 'smooth',
                            block: 'center',
                          }),
                        120,
                      );
                    }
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
                  if (N) {
                    return (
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
                    );
                  } else {
                    return null;
                  }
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
                  ya(null);
                  fu(N);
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
    space === 'coaching'
      ? [
          {
            id: 'athletes',
            label: 'Mes coachés',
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
            label: 'Séance',
            icon: IconWorkout,
          },
          {
            id: 'programs',
            label: 'Programmes',
            icon: IconPlanning,
          },
          ...(settings.modules?.dietOn === true || settings.dietPlan?.meals?.length
            ? [
                {
                  id: 'nutrition',
                  label: 'Nutrition',
                  icon: IconFood,
                },
              ]
            : []),
          ...(user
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
            label: 'Réglages',
            icon: IconSettings,
          },
        ];
  let Ds = Fn ? gk(Fn) : null;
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
          activeSession && (sl || tab !== 'workout')
            ? {
                paddingBottom: 56,
              }
            : undefined
        }
      >
        {zzTourView()}
        {tab === 'workout' && Qk}
        {tab === 'programs' && Pl}
        {tab === 'profile' && cL}
        {tab === 'friends' && uL}
        {tab === 'settings' && fL}
        {tab === 'nutrition' &&
          (() => {
            let o = settings.dietPlan || {};
            let u = o.meals || [];
            let c = u.reduce((m, x) => m + (parseFloat(x.kcal) || 0), 0);
            let p = o.byCoach && xe ? xe.username : null;
            return (
              <div className="pb-32">
                <ScreenHeader
                  title="Nutrition"
                  sub={p ? `Plan de @${p}` : 'Ton plan alimentaire'}
                  onMenu={user ? () => ka(true) : null}
                  badge={Se.coaching}
                />
                <div className="px-5">
                  {te && (
                    <>
                      <div className="lbl mb-2">Besoins</div>
                      <div className="card p-4 mb-6 text-center">
                        <div className="text-[10.5px] sub">
                          {te.scenario === 'cut'
                            ? 'Sèche'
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
                            ['#9B8CFF', te.prot, 'Protéines'],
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
                            ? 'Réduire la liste'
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
                    onClick={() => ku(true)}
                    className="w-full text-[12.5px] acc font-medium py-3 mt-2"
                  >
                    Voir le détail des macros
                  </button>
                </div>
              </div>
            );
          })()}
        {space === 'coaching' && (
          <div className="pb-32">
            <ScreenHeader
              onMenu={() => ka(true)}
              badge={Se.coaching}
              title={tab === 'mycoach' ? 'Mon coach' : 'Mes coachés'}
              sub={
                tab === 'mycoach'
                  ? xe
                    ? '@' + xe.username
                    : zn.length
                      ? 'Proposition en attente'
                      : 'Aucun coach'
                  : Je.length
                    ? `${Je.length} athl\xE8te${Je.length > 1 ? 's' : ''} suivi${Je.length > 1 ? 's' : ''}`
                    : "Aucun athlète pour l'instant"
              }
            />
            <div className="px-5">
              {rt ? (
                <>
                  {space !== 'coaching' && (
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
                            if (o.key === 'Enter') {
                              Dx();
                            }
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
                            let u = o.manages || {};
                            let c = [
                              u.reviews && 'bilans',
                              u.body && 'suivi',
                              u.rpe && 'RPE',
                            ].filter(Boolean);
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
                                        ? `Tu g\xE8res : ${c.join(' · ')}`
                                        : 'Suivi seul — tu ne gères aucun réglage'}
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
                                  .join(' · ')}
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
                          let o = xe.cadence || 'week';
                          let u = !!reviews.find((m) => m.weekStart === startOfWeek(Date.now()));
                          let c = !!monthReviews.find(
                            (m) => m.monthStart === startOfMonth(Date.now()),
                          );
                          let p = [];
                          if (o !== 'month' && !u) {
                            p.push('hebdo');
                          }
                          if (o !== 'week' && !c) {
                            p.push('mensuel');
                          }
                          return (
                            <div className="mt-4">
                              <div className="lbl mb-2">Bilans à rendre</div>
                              <button
                                onClick={() => {
                                  He('reviews');
                                  W(
                                    p.includes('mensuel') && !p.includes('hebdo')
                                      ? 'month'
                                      : 'week',
                                  );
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
                                      ? 'Tout est à jour'
                                      : `Bilan ${p.join(' et ')} \xE0 r\xE9diger`}
                                  </div>
                                  <div className="text-[11px] sub mt-0.5">
                                    {reviewCadenceLabel(xe.cadence)}
                                  </div>
                                </div>
                                <ChevronRightIcon size={15} className="faint shrink-0" />
                              </button>
                            </div>
                          );
                        })()}
                      {xe && (
                        <div className="mt-4">
                          <div className="lbl mb-2">Messages</div>
                          <button
                            onClick={() => {
                              zzSetChat({
                                coach: xe.id,
                                athlete: user.id,
                                name: xe.username,
                                avatar: xe.avatar,
                              });
                              Hu(xe.id, user.id);
                              Ll(0);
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
            {toast && (
              <button
                onClick={() => {
                  let zq = toast.act;
                  setToast(null);
                  if (zq) {
                    zq();
                  }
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
                    {toast.name}
                  </div>
                  <div className="text-[11.5px] sub truncate">{toast.text}</div>
                </div>
                {toast.act ? (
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
                      zzSetChat(null);
                      Lk();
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
                      {zzUp ? 'Envoi de la photo…' : 'Conversation'}
                    </div>
                  </div>
                </div>
                <div
                  ref={zzScroll}
                  onScroll={(zo) => {
                    let zt = zo.currentTarget;
                    zzStick.current = zt.scrollHeight - zt.scrollTop - zt.clientHeight < 90;
                    if (zt.scrollTop < 70 && zzMore && !zzOlder) {
                      zzPrevH.current = zt.scrollHeight;
                      zzOld(zzChat.coach, zzChat.athlete);
                    }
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
                        let zu = zo.sender === user?.id;
                        let zp = zi > 0 ? Bu[zi - 1] : null;
                        let zd =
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
                          zo.target.value = '';
                          if (zt) {
                            zzPhoto(zzChat.coach, zzChat.athlete, zt);
                          }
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
                        Ef(zo.target.value);
                        zo.target.style.height = 'auto';
                        zo.target.style.height = Math.min(zo.target.scrollHeight, 120) + 'px';
                      }}
                    />
                    <button
                      onClick={() => {
                        zzStick.current = true;
                        wx(zzChat.coach, zzChat.athlete);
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
                    {zzMeal.note || 'Aucun détail pour ce repas.'}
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
                        Pr(null);
                        Tr(null);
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
                      let o = We.unit || 'kg';
                      let u = Date.now();
                      let c = {
                        '1m': 30,
                        '3m': 90,
                        '6m': 182,
                      };
                      let p = (v) => (Mf === 'all' ? true : u - v <= c[Mf] * 86400000);
                      let m = (We.workouts || [])
                        .filter((v) => p(v.date))
                        .sort((v, k) => k.date - v.date);
                      let x = (We.body || []).filter((v) => p(v.date));
                      let w = x
                        .filter((v) => v.weight != null)
                        .map((v) => ({
                          date: v.date,
                          weight: v.weight,
                        }))
                        .sort((v, k) => v.date - k.date);
                      let N = We.adherence?.goal || {
                        type: 'none',
                      };
                      let _ = N.type === 'count' ? N.target : null;
                      return (
                        <>
                          <div className="grid grid-cols-3 gap-1.5 mb-3">
                            {[
                              ['workouts', 'Séances'],
                              ['body', 'Corps'],
                              ['adherence', 'Assiduité'],
                              ['reviews', 'Bilans'],
                              ['progs', 'Progr.'],
                              ['msg', 'Messages'],
                              ['diet', 'Diète'],
                              ['settings', 'Réglages'],
                            ].map(([v, k]) => (
                              <button
                                key={v}
                                onClick={() => {
                                  Rf(v);
                                  if (v === 'msg') {
                                    Hu(user.id, Le.id);
                                    ju((P) => ({
                                      ...P,
                                      [Le.id]: 0,
                                    }));
                                  }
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
                                            {v.name || 'Séance'}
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
                                            ? ` \xB7 ${Math.round(v.duration / 60000)} min`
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
                                                    ? P.name + ' · ' + equipDisplay(P)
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
                                                            : `${R.weight ?? '–'} ${o} \xD7 ${R.reps ?? '–'}`}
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
                              let v = We.modules || {};
                              let k = v.bodyTracking !== false;
                              let P = v.bodyMode || 'day';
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
                                                  .join(' · ')}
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
                                    : 'Aucun objectif défini'}
                              </div>
                              <div className="lbl mb-2">12 dernières semaines</div>
                              <div className="space-y-1.5">
                                {(We.adherence?.weeks || []).map((v, k) => {
                                  let P = _ ? v.done >= _ : v.done > 0;
                                  let A = _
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
                              let v = !!(Je.find((H) => H.id === Le.id) || Le).manages?.diet;
                              let k = Rw || {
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
                              };
                              let P = (H) =>
                                Gg({
                                  ...k,
                                  ...H,
                                });
                              let A = (H, se) =>
                                P({
                                  tdee: {
                                    ...k.tdee,
                                    [H]: se,
                                  },
                                });
                              let R = (H, se) =>
                                P({
                                  meals: k.meals.map((Ce, Ne) =>
                                    Ne === H
                                      ? {
                                          ...Ce,
                                          ...se,
                                        }
                                      : Ce,
                                  ),
                                });
                              let q = parseFloat(String(k.tdee.weight ?? '').replace(',', '.'));
                              let F = parseFloat(k.tdee.age);
                              let re = parseFloat(k.tdee.height);
                              let we = parseFloat(String(k.tdee.bf ?? '').replace(',', '.'));
                              let fe = 0;
                              let Z = 0;
                              let $ = null;
                              if (q > 0 && F > 0 && re > 0) {
                                Z =
                                  we > 0 && we < 70
                                    ? 370 + q * 21.6 * (1 - we / 100)
                                    : k.tdee.gender === 'f'
                                      ? q * 10 + re * 6.25 - F * 5 - 161
                                      : q * 10 + re * 6.25 - F * 5 + 5;
                                let H = Math.round(
                                  Z *
                                    (ACTIVITY_LEVELS[k.tdee.activity ?? 1] || ACTIVITY_LEVELS[1]).m,
                                );
                                let se = k.tdee.scenario || 'maintain';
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
                              if (v) {
                                return (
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
                                          ['cut', 'Sèche'],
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
                                      {Cl ? '…' : 'Envoyer le plan alimentaire'}
                                    </button>
                                    <p className="text-[10.5px] faint mt-2 leading-relaxed">
                                      Il recevra un onglet Nutrition dans son carnet, avec ses
                                      besoins, ses macros et ses repas.
                                    </p>
                                  </>
                                );
                              } else {
                                return (
                                  <div className="card p-4">
                                    <div className="text-[13.5px] font-medium mb-1">
                                      Alimentation non prise en charge
                                    </div>
                                    <p className="text-[11.5px] sub mb-3 leading-relaxed">
                                      Active « Alimentation » dans l'onglet Réglages pour lui
                                      préparer ses besoins caloriques et son plan de repas.
                                    </p>
                                    <button
                                      onClick={() => Rf('settings')}
                                      className="btn-ac w-full py-2.5 text-[12.5px]"
                                    >
                                      Ouvrir les réglages
                                    </button>
                                  </div>
                                );
                              }
                            })()}
                          {La === 'settings' &&
                            (() => {
                              let v = Je.find((A) => A.id === Le.id) || Le;
                              let k = v.manages || {};
                              let P = We.modules || {};
                              return (
                                <>
                                  <div className="card p-4 mb-3">
                                    <div className="lbl mb-1.5">Ce que je prends en charge</div>
                                    <p className="text-[11px] faint mb-3 leading-relaxed">
                                      Ce que tu actives est verrouillé chez lui : il le voit mais ne
                                      peut plus le modifier. Le reste lui appartient.
                                    </p>
                                    {[
                                      ['reviews', 'Bilans', 'Bilans de séance, hebdo et mensuels'],
                                      ['body', 'Suivi du corps', 'Poids, mensurations, photos'],
                                      ['rpe', 'RPE', "Colonne d'intensité en séance"],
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
                                            {P.reviewsOn === false
                                              ? 'Désactivé chez lui'
                                              : 'Actif chez lui'}
                                          </div>
                                        </div>
                                        <Toggle
                                          value={P.reviewsOn !== false}
                                          onChange={(A) =>
                                            Kn(
                                              Le.id,
                                              {
                                                reviewsOn: A,
                                              },
                                              A ? 'Bilans activés' : 'Bilans désactivés',
                                            )
                                          }
                                        />
                                      </div>
                                      {P.reviewsOn !== false && (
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
                                            {P.bodyTracking === false
                                              ? 'Désactivé chez lui'
                                              : 'Actif chez lui'}
                                          </div>
                                        </div>
                                        <Toggle
                                          value={P.bodyTracking !== false}
                                          onChange={(A) =>
                                            Kn(
                                              Le.id,
                                              {
                                                bodyTracking: A,
                                              },
                                              A
                                                ? 'Suivi du corps activé'
                                                : 'Suivi du corps désactivé',
                                            )
                                          }
                                        />
                                      </div>
                                      {P.bodyTracking !== false && (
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
                                                  'Relevés au jour',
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
                                                  'Relevés en moyenne hebdo',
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
                                              A ? 'RPE activé' : 'RPE désactivé',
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
                                            {P.kcalOn === true
                                              ? 'Actif chez lui'
                                              : P.kcalOn === false
                                                ? 'Désactivé chez lui'
                                                : 'Lui faire noter ses calories chaque jour'}
                                          </div>
                                        </div>
                                        <Toggle
                                          value={P.kcalOn === true}
                                          onChange={(A) =>
                                            Kn(
                                              Le.id,
                                              A
                                                ? {
                                                    alimOn: true,
                                                    kcalOn: true,
                                                  }
                                                : {
                                                    kcalOn: false,
                                                  },
                                              A
                                                ? 'Suivi des calories activé'
                                                : 'Suivi des calories désactivé',
                                            )
                                          }
                                        />
                                      </div>
                                    </div>
                                  )}
                                  <ConfirmButton
                                    onConfirm={() => {
                                      Gu(v.linkId);
                                      Pr(null);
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
                                          {(v.routines || []).map((P) => P.name).join(' · ')}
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
                                          He(null);
                                          Pr(null);
                                          at({
                                            programId: v.id,
                                          });
                                          Za('programs');
                                          setSpace('carnet');
                                          setTab('programs');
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
                                          Cx(Le.id, v.id, v.name);
                                          setPrograms((k) => k.filter((P) => P.id !== v.id));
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
                                        setPrograms((P) => [...P, k]);
                                        tl(null);
                                        He(null);
                                        Pr(null);
                                        at({
                                          programId: k.id,
                                        });
                                        Za('programs');
                                        setSpace('carnet');
                                        setTab('programs');
                                      }
                                    }}
                                    placeholder="Nom du programme"
                                    className="tinput flex-1"
                                  />
                                  <button
                                    onClick={() => {
                                      if (!Nn.trim()) {
                                        return tl(null);
                                      }
                                      let v = {
                                        id: uid(),
                                        name: Nn.trim(),
                                        routines: [],
                                        forAthlete: Le.id,
                                      };
                                      setPrograms((k) => [...k, v]);
                                      tl(null);
                                      He(null);
                                      Pr(null);
                                      at({
                                        programId: v.id,
                                      });
                                      Za('programs');
                                      setSpace('carnet');
                                      setTab('programs');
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
                                  zzSetChat({
                                    coach: user.id,
                                    athlete: Le.id,
                                    name: Le.username,
                                    avatar: Le.avatar,
                                  });
                                  Hu(user.id, Le.id);
                                  ju((zo) => ({
                                    ...zo,
                                    [Le.id]: 0,
                                  }));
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
                              let v = We.modules ? We.modules.reviewsOn : true;
                              let k = (We.workouts || []).filter((F) => F.review).slice(0, 20);
                              let P = (We.reviews || [])
                                .slice()
                                .sort((F, re) => re.weekStart - F.weekStart);
                              let A = (We.monthReviews || [])
                                .slice()
                                .sort((F, re) => re.monthStart - F.monthStart);
                              let R = A.length > 0;
                              let q = R && J === 'month' ? A : P;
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
                                        let we = F.monthStart != null;
                                        let fe = we ? MONTH_REVIEW_FIELDS : WEEK_REVIEW_FIELDS;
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
                  He(null);
                  gr(null);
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
              space === 'coaching'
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
                  He(null);
                  An(null);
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
              if (o === 'month' || o === 'both') {
                return (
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
                );
              } else {
                return Gx;
              }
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
      {activeSession && Fa >= ux(activeSession) && Fa <= zf(activeSession) && (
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
              {activeSession.name}
              {' » tourne depuis '}
              {Math.floor((Date.now() - activeSession.startTime) / 3600000)}
              {' h'}
              {activeSession.lastSetAt
                ? ` \xB7 derni\xE8re s\xE9rie valid\xE9e il y a ${Math.max(1, Math.round((Date.now() - activeSession.lastSetAt) / 60000))} min`
                : ''}
              .
            </p>
            <p className="text-[11px] faint mb-4 leading-relaxed">
              {"Sans réponse d'ici "}
              {Math.max(1, Math.round((zf(activeSession) - Fa) / 60000))}
              {
                ' minutes, elle sera enregistrée automatiquement avec les séries déjà validées. Ton programme ne sera pas modifié.'
              }
            </p>
            <button onClick={uk} className="btn-ac w-full py-3.5 mb-2">
              Je m'entraîne encore
            </button>
            <button
              onClick={() => {
                Mt((o) => {
                  o.snoozeUntil = Date.now() + ix;
                  return o;
                });
                hr(false);
                setSpace('carnet');
                setTab('workout');
                pr(true);
                rf(false);
                af(true);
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
          onClick={() => wl(false)}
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
                await Ex();
                wl(false);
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
            <button onClick={() => wl(false)} className="w-full py-3 text-[13px] sub mt-2">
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
          onClick={() => ka(false)}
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
              <button onClick={() => ka(false)} className="p-1.5 sub shrink-0" aria-label="Fermer">
                <XIcon size={20} />
              </button>
            </div>
            <button
              onClick={() => {
                setSpace('carnet');
                setTab('workout');
                ka(false);
              }}
              className="w-full flex items-center gap-3.5 rounded-2xl p-4 mb-2.5 text-left active-dim"
              style={
                space === 'carnet'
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
                  color: space === 'carnet' ? 'var(--ac)' : 'var(--sub)',
                }}
              />
              <div className="min-w-0 flex-1">
                <div
                  className="data text-[20px] font-bold"
                  style={
                    space === 'carnet'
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
              {space === 'carnet' && <CheckIcon size={18} className="acc shrink-0" />}
            </button>
            <button
              onClick={() => {
                setSpace('coaching');
                setTab(Je.length > 0 ? 'athletes' : 'mycoach');
                ka(false);
              }}
              className="w-full flex items-center gap-3.5 rounded-2xl p-4 text-left active-dim"
              style={
                space === 'coaching'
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
                  color: space === 'coaching' ? 'var(--ac)' : 'var(--sub)',
                }}
              />
              <div className="min-w-0 flex-1">
                <div
                  className="data text-[20px] font-bold flex items-center gap-2"
                  style={
                    space === 'coaching'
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
                        : "Coacher quelqu'un ou être coaché"}
                </div>
              </div>
              {space === 'coaching' && <CheckIcon size={18} className="acc shrink-0" />}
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
                      if (c) {
                        He(null);
                        setTab('friends');
                        Fx(c);
                      }
                    }}
                    className="card w-full p-3 flex items-center gap-3 text-left active-dim"
                  >
                    <Avatar src={o.avatar} name={o.username} size={40} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13.5px] truncate">
                        <span className="font-semibold">@{o.username}</span>
                        <span className="sub">
                          {' · '}
                          {u.name || 'séance'}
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
              <button onClick={() => ku(false)} className="flex items-center gap-1 text-[13px] sub">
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
                        ? 'Sèche'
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
                }[o.id] || ['var(--ac)', IconProtein];
                let [c, P_] = u;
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
          onClick={() => uf(false)}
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
              <button onClick={() => uf(false)} className="p-1.5 sub" aria-label="Fermer">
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
              let x = !!te;
              let w = te?.bmr || 0;
              let N = te?.tdee || 0;
              let _ = te?.bmi || 0;
              let v = o.scenario || 'maintain';
              let k = MACRO_SPLITS.find((F) => F.id === (o.diet || 'moderate')) || MACRO_SPLITS[0];
              let P = te?.target || 0;
              let A = te?.prot ?? 0;
              let R = te?.fat ?? 0;
              let q = te?.carb ?? 0;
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
                            ? ' · formule ' + te.tdeeF.toLocaleString(locale()) + ' kcal'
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
                          setSettings((we) => ({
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
                                {F.type === 'over' ? '!' : F.type === 'low' ? '↓' : '↑'}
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
                                    v: te?.pct?.[ee] || 20,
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
                                Choisis le mode de chaque macro. « Reste » complète automatiquement
                                pour tomber pile sur tes calories.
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
                                let fe = te?.issues || [];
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
              {Math.max(1, Math.round(Gt.duration / 60000))}
              {' min'}
            </p>
            <div className="grid grid-cols-2 gap-2.5 mt-6">
              <div className="card py-3.5">
                <div className="data text-[24px]">{Gt.sets}</div>
                <div className="text-[11px] sub">série{Gt.sets > 1 ? 's' : ''}</div>
              </div>
              <div className="card py-3.5">
                <div className="data text-[24px]">
                  {Gt.volume > 0 ? Gt.volume.toLocaleString(locale()) : '—'}
                  {Gt.volume > 0 && (
                    <span className="text-[12px] sub font-normal"> {settings.unit || 'kg'}</span>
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
                                ? '1RM estimé :'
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
          let o = programs.find((v) => v.id === zzCopy.programId);
          let u = o && o.routines.find((v) => v.id === zzCopy.routineId);
          if (!o || !u) {
            return null;
          }
          let c = programs.filter((v) => !v.solo && !v.fromCoach);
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
                              {v.id === o.id ? ' · ce programme' : ''}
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
                  <FonteLogo
                    bg={settings.logoBg || '#0B0B0C'}
                    fg={settings.logoFg || '#FF4F33'}
                    size={84}
                  />
                </div>
                <h1 className="data text-[44px] mt-5 leading-none">FONTE</h1>
                <p className="text-[14.5px] sub mt-3 leading-relaxed">
                  Ton journal de muscu.
                  <br />
                  Simple, précis, à toi.
                </p>
                <div className="text-left mt-9">
                  <div className="lbl mb-2">Ton pays</div>
                  {zzCtySelect(settings.country || guessCountry(), (v) => zzSetCountry(v, true), {
                    width: '100%',
                  })}
                  <p className="text-[11px] faint mt-1.5 leading-relaxed">
                    Règle la langue et l'unité de poids. Modifiable ensuite dans Réglages.
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (!settings.country) {
                      zzSetCountry(guessCountry(), true);
                    }
                    fr(1);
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
                  {Rt ? '…' : 'Valider et me connecter'}
                </button>
                <button
                  onClick={() => {
                    hl(false);
                    gl('');
                    de(null);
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
                  placeholder={bf === 'signup' ? 'Mot de passe (6+ caractères)' : 'Mot de passe'}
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
                      {Rt ? '…' : 'Créer mon compte'}
                    </button>
                    <button
                      onClick={() => {
                        Pu('signin');
                        de(null);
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
                      {Rt ? '…' : 'Se connecter'}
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
                        Pu('signup');
                        de(null);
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
                        setSettings((u) => ({
                          ...u,
                          goal: {
                            type: 'count',
                            target: o,
                            programId: null,
                          },
                        }));
                        fr(3);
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
                    Uu();
                    at({});
                    Za('programs');
                    setTab('programs');
                  }}
                  className="btn-ac w-full py-3.5 mb-2"
                >
                  Créer mon programme
                </button>
                <button
                  onClick={() => {
                    Uu();
                    at({});
                    Za('programs');
                    setTab('programs');
                    Zo(true);
                    pu('');
                    ba(null);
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
            if (!Lr) {
              zzSetMod(null);
              zzSetRep(null);
            }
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
                  zzSetMod(null);
                  zzSetRep(null);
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
                    ['nom', 'Pseudo ou photo inappropriés'],
                    ['spam', 'Spam ou faux compte'],
                    ['harcelement', 'Harcèlement ou insultes'],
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
                  {Lr ? '…' : 'Envoyer le signalement'}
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
                    gt(null);
                    zzSetRep({
                      reason: null,
                      details: '',
                      block: true,
                    });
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
                    zzSetMod(null);
                    zzSetRep(null);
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
            Qc(null);
            el(null);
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
                  Qc(null);
                  el(null);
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
          onClick={() => Zo(false)}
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
              <button onClick={() => Zo(false)} className="sub p-1.5">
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
                pu(o.target.value);
                ba(null);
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
                exercises={exercises}
                muscles={oa}
                onAddMuscle={rs}
                equips={zzEqAll}
                onAddEquip={zzAddEq}
                showRpe={settings.showRpe}
                recent={zzRecOf(exercises)}
                onPick={(o, u, c, p) => ak(o, u, c, p)}
                onCancel={() => fu(null)}
              />
            </div>
          </div>
        </div>
      )}
      {Tn === 'workout' && activeSession && (
        <ReorderList
          title="Réorganiser"
          initial={activeSession.exercises.map((o) => ({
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
                      .join(' · ')}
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
      {tg && activeSession && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => pr(false)}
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
                  v: formatDuration(Fa - activeSession.startTime),
                  l: 'Durée',
                },
                {
                  v: String(Gn.sets),
                  l: 'Blocs ✓',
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
              let o = 0;
              let u = 0;
              activeSession.exercises.forEach((p) => {
                p.sets.forEach((m) => {
                  if (!m.done) {
                    if (Of(m, p.kind)) {
                      o++;
                    } else {
                      u++;
                    }
                  }
                });
              });
              let c = u > 0 && activeSession.routineId;
              if (o === 0 && !c) {
                return null;
              } else {
                return (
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
              }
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
                          {activeSession.name}
                          {' »'}
                          {activeSession.program ? ` dans ${activeSession.program}` : ''}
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
                              {u.t === 'add' ? '+' : u.t === 'del' ? '−' : '~'}
                            </span>
                            <span className="sub">{u.s}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            {settings.reviewsOn && (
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
              let o =
                tf &&
                activeSession.exercises.some((c) => c.sets.some((p) => !p.done && Of(p, c.kind)));
              let u = Gn.sets === 0 && !o;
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
              onClick={() => pr(false)}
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
              {activeSession?.name}
              {' » est en cours depuis '}
              {formatDuration(Fa - (activeSession?.startTime || Fa))}. La remplacer effacera sa
              saisie.
            </p>
            <button
              onClick={() => {
                hr(false);
                setSpace('carnet');
                setTab('workout');
                vu(null);
              }}
              className="btn-ac w-full py-3 text-[14px] mb-2"
            >
              Reprendre la séance en cours
            </button>
            <button
              onClick={() => {
                setActiveSession(ig);
                vu(null);
                hr(false);
                setSpace('carnet');
                setTab('workout');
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
      {activeSession && (sl || tab !== 'workout') && (
        <button
          onClick={() => {
            zzRet.current =
              space !== 'carnet' || tab !== 'workout'
                ? {
                    k: space,
                    t: tab,
                  }
                : null;
            setSpace('carnet');
            hr(false);
            setTab('workout');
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
              <div className="text-[13px] font-semibold truncate">{activeSession.name}</div>
              <div className="text-[10.5px] sub">Séance en cours — toucher pour reprendre</div>
            </div>
            <span className="data text-[17px] tabular-nums acc shrink-0">
              {formatDuration(Fa - activeSession.startTime)}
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
              let U_ = o.icon;
              let c = tab === o.id;
              return (
                <button
                  key={o.id}
                  onClick={() => {
                    setTab(o.id);
                    va(false);
                    ya(null);
                    cg(null);
                    gr(null);
                    vr(null);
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
                    {o.id === 'workout' && activeSession && !c && (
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
                      if (p <= 0) {
                        return null;
                      } else {
                        return (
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
                      }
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
