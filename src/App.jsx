import { PushSettings } from './components/PushSettings';
import { adaptiveMaintenance, dateKey, estimate1RM, exerciseStats } from './lib/stats';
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
import { compressForUpload, cropSquareImage, resizeImage } from './lib/images';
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
import { APP_ROOT, START_ROUTE, pathForTab, routeFromPath } from './lib/routes';
import { Tick } from './lib/clock';
import { SettingsScreen } from './screens/SettingsScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { FriendsScreen } from './screens/FriendsScreen';
import { WorkoutScreen } from './screens/WorkoutScreen';
import { ExerciseDetailScreen } from './screens/ExerciseDetailScreen';
import { RoutineScreen } from './screens/RoutineScreen';
import { ProgramScreen } from './screens/ProgramScreen';
import { ProgramsListScreen } from './screens/ProgramsListScreen';
import { FinishSessionSheet } from './screens/FinishSessionSheet';
import { UserActionsSheet } from './screens/UserActionsSheet';
import { OnboardingFlow } from './screens/OnboardingFlow';
import { SessionDoneScreen } from './screens/SessionDoneScreen';
import { CaloriesSheet } from './screens/CaloriesSheet';
import { SpaceSwitcherSheet } from './screens/SpaceSwitcherSheet';
import { CoachingSpace } from './screens/CoachingSpace';
import { NutritionScreen } from './screens/NutritionScreen';

export function App() {
  let [isLoaded, setIsLoaded] = useState(false);
  let [tab, setTab] = useState(START_ROUTE ? START_ROUTE.tab : 'workout');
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
    // (une ancienne valeur « es » retombe sur l'anglais : seul en.json existe)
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
  let [coachReviewView, setCoachReviewView] = useState('week');
  let [monthReviewDraft, setMonthReviewDraft] = useState({});
  let [exercises, setExercises] = useState([]);
  let [muscles, setMuscles] = useState([]);
  let [equipments, setEquipments] = useState([]);
  let [coachLibrary, setCoachLibrary] = useState({});
  let [zzEqAdd, zzSetEqAdd] = useState(false);
  let [zzEqTxt, zzSetEqTxt] = useState('');
  let [muscleInputOpen, setMuscleInputOpen] = useState(false);
  let [newMuscleName, setNewMuscleName] = useState('');
  let [programNav, setProgramNav] = useState({});
  let [expandedProgramId, setExpandedProgramId] = useState(null);
  // heure au moment du rendu (les chronos qui défilent utilisent <Tick>, voir lib/clock.js)
  let renderNow = Date.now();
  let [addExerciseOpen, setAddExerciseOpen] = useState(false);
  let [swapTarget, setSwapTarget] = useState(null);
  let [newProgramName, setNewProgramName] = useState(null);
  let [newSoloSessionName, setNewSoloSessionName] = useState(null);
  let [shareCode, setShareCode] = useState(null);
  let [shareCodeProgramName, setShareCodeProgramName] = useState('');
  let [importSheetOpen, setImportSheetOpen] = useState(false);
  let [onboardingStep, setOnboardingStep] = useState(null);
  let [finishedSession, setFinishedSession] = useState(null);
  let [importCode, setImportCode] = useState('');
  let [copyFeedback, setCopyFeedback] = useState(null);
  let [newRoutineName, setNewRoutineName] = useState(null);
  let [newAthleteProgramName, setNewAthleteProgramName] = useState(null);
  let [programNameDraft, setProgramNameDraft] = useState(null);
  let [zzRtEd, zzSetRtEd] = useState(null);
  let [programsView, setProgramsView] = useState('week');
  let [newRoutineDay, setNewRoutineDay] = useState(null);
  let [finishSheetOpen, setFinishSheetOpen] = useState(false);
  let [autoClosedSession, setAutoClosedSession] = useState(null);
  let [sessionMinimized, setSessionMinimized] = useState(false);
  let [keepUnvalidatedSets, setKeepUnvalidatedSets] = useState(true);
  let [sessionReviewDraft, setSessionReviewDraft] = useState('');
  let [saveToProgram, setSaveToProgram] = useState(false);
  let [restMinutesDraft, setRestMinutesDraft] = useState('1');
  let [restSecondsDraft, setRestSecondsDraft] = useState('30');
  let [exRestMinDraft, setExRestMinDraft] = useState('');
  let [exRestSecDraft, setExRestSecDraft] = useState('');
  let [sessionConflict, setSessionConflict] = useState(null);
  let [openedHistoryId, setOpenedHistoryId] = useState(null);
  let [editingHistoryReviewId, setEditingHistoryReviewId] = useState(null);
  let [historyReviewDraft, setHistoryReviewDraft] = useState('');
  let [exerciseSheet, setExerciseSheet] = useState(null);
  let [reorderMode, setReorderMode] = useState(null);
  let [openSwipeRow, setOpenSwipeRow] = useState(null);
  let [unusedSessionsTab, setUnusedSessionsTab] = useState('sessions');
  let [editingWeekReview, setEditingWeekReview] = useState(null);
  let [weekReviewDraft, setWeekReviewDraft] = useState({});
  let [historyFilterOpen, setHistoryFilterOpen] = useState(false);
  let [calendarMonth, setCalendarMonth] = useState(() => {
    let o = new Date();
    return new Date(o.getFullYear(), o.getMonth(), 1);
  });
  let [historyDayFilter, setHistoryDayFilter] = useState(null);
  let [historyWeekFilter, setHistoryWeekFilter] = useState(null);
  let [bodyCalendarOpen, setBodyCalendarOpen] = useState(false);
  let [caloriesSheetOpen, setCaloriesSheetOpen] = useState(false);
  let [nutritionPageOpen, setNutritionPageOpen] = useState(false);
  let [profilePage, setProfilePage] = useState(null);
  let calorieTarget = useMemo(() => {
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
  let applyCalorieTarget = () => {
    let o = calorieTarget;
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
  let openCaloriesSheet = () => {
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
    setCaloriesSheetOpen(true);
  };
  let [bodyCalendarMonth, setBodyCalendarMonth] = useState(() => {
    let o = new Date();
    return new Date(o.getFullYear(), o.getMonth(), 1);
  });
  let [bodySelectedDay, setBodySelectedDay] = useState(null);
  let [libraryTab, setLibraryTab] = useState('programs');
  let [exerciseSearch, setExerciseSearch] = useState('');
  let [lastOpenedExerciseId, setLastOpenedExerciseId] = useState(null);
  let [exerciseDraft, setExerciseDraft] = useState(null);
  let [exerciseNoteDraft, setExerciseNoteDraft] = useState('');
  let [exerciseDirty, setExerciseDirty] = useState(false);
  let [unsavedChangesOpen, setUnsavedChangesOpen] = useState(false);
  let [exerciseHistoryFilter, setExerciseHistoryFilter] = useState('all');
  let [exerciseHistoryLimit, setExerciseHistoryLimit] = useState(10);
  let noteFocusHandled = useRef(false);
  let sessionScrollY = useRef(0);
  let scrollToFirstExerciseRef = useRef(false);
  let [newExerciseFormOpen, setNewExerciseFormOpen] = useState(false);
  let [rotationEditorOpen, setRotationEditorOpen] = useState(false);
  let [photoCache, setPhotoCache] = useState({});
  let [photoToDelete, setPhotoToDelete] = useState(null);
  let [bodyFormOpen, setBodyFormOpen] = useState(false);
  let [bodyEntryDraft, setBodyEntryDraft] = useState(null);
  let [photosToDelete, setPhotosToDelete] = useState([]);
  let [newPhotoKeys, setNewPhotoKeys] = useState([]);
  let [photoUploading, setPhotoUploading] = useState(false);
  let [programToast, setProgramToast] = useState(null);
  let [user, setUser] = useState(null);
  let [authBusy, setAuthBusy] = useState(false);
  let [authMessage, setAuthMessage] = useState(null);
  let [lastBackup, setLastBackup] = useState(null);
  let [syncReady, setSyncReady] = useState(false);
  let [syncStatus, setSyncStatus] = useState('idle');
  let syncLoadedRef = useRef(false);
  let lastSyncedHashRef = useRef('');
  let syncTimerRef = useRef(null);
  let [authEmail, setAuthEmail] = useState('');
  let [authPassword, setAuthPassword] = useState('');
  let [passwordRecovery, setPasswordRecovery] = useState(false);
  let [newPassword, setNewPassword] = useState('');
  let [authMode, setAuthMode] = useState('signin');
  let supabaseRef = useRef(null);
  let [myProfile, setMyProfile] = useState(null);
  let [profileDraft, setProfileDraft] = useState({
    username: '',
    avatar: '',
  });
  let [friendsList, setFriendsList] = useState([]);
  let [incomingRequests, setIncomingRequests] = useState([]);
  let [outgoingRequests, setOutgoingRequests] = useState([]);
  let [friendSearch, setFriendSearch] = useState('');
  let [friendSearchResults, setFriendSearchResults] = useState([]);
  let [socialBusy, setSocialBusy] = useState(false);
  let [friendsMessage, setFriendsMessage] = useState(null);
  let [friendsView, setFriendsView] = useState('list');
  let [selectedFriend, setSelectedFriend] = useState(null);
  let [friendData, setFriendData] = useState(null);
  let [friendDataLoading, setFriendDataLoading] = useState(false);
  let [friendDataTab, setFriendDataTab] = useState('workouts');
  let [friendPeriod, setFriendPeriod] = useState('all');
  let [friendDateFilter, setFriendDateFilter] = useState('');
  let [expandedFriendWorkoutId, setExpandedFriendWorkoutId] = useState(null);
  let [friendActivity, setFriendActivity] = useState([]);
  let friendshipsChannelRef = useRef(null);
  let [athletes, setAthletes] = useState([]);
  let [myCoach, setMyCoach] = useState(null);
  let [coachingOffers, setCoachingOffers] = useState([]);
  let [sentCoachingOffers, setSentCoachingOffers] = useState([]);
  let [athleteSearch, setAthleteSearch] = useState('');
  let [athleteSearchResults, setAthleteSearchResults] = useState([]);
  let [coachingMessage, setCoachingMessage] = useState(null);
  let [coachingBusy, setCoachingBusy] = useState(false);
  let [coachingTab, setCoachingTab] = useState('athletes');
  let [coachOfferSheet, setCoachOfferSheet] = useState(null);
  let coachingChannelRef = useRef(null);
  let [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  let [spaceSwitcherOpen, setSpaceSwitcherOpen] = useState(false);
  let [space, setSpace] = useState(START_ROUTE ? START_ROUTE.space : 'carnet');
  let [seen, setSeen] = useState({});
  let [chatMessages, setChatMessages] = useState([]);
  let [chatDraft, setChatDraft] = useState('');
  let [chatSending, setChatSending] = useState(false);
  let [unreadCoachMessages, setUnreadCoachMessages] = useState(0);
  let [unreadAthleteMessages, setUnreadAthleteMessages] = useState({});
  let [dietPlanSending, setDietPlanSending] = useState(false);
  let [dietPlanDraft, setDietPlanDraft] = useState(null);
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
  let chatChannelRef = useRef(null);
  let assignmentsChannelRef = useRef(null);
  let [selectedAthlete, setSelectedAthlete] = useState(null);
  let [athleteData, setAthleteData] = useState(null);
  let [athleteDataUpdatedAt, setAthleteDataUpdatedAt] = useState(null);
  let [athleteDataLoading, setAthleteDataLoading] = useState(false);
  let [athleteTab, setAthleteTab] = useState('workouts');
  let [athletePeriod, setAthletePeriod] = useState('all');
  let [expandedAthleteWorkoutId, setExpandedAthleteWorkoutId] = useState(null);
  let longPressTimerRef = useRef(null);
  let longPressFiredRef = useRef(false);
  let longPressProps = (o) => ({
    onTouchStart: () => {
      longPressFiredRef.current = false;
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = setTimeout(() => {
        if (!longPressFiredRef.current) {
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
      longPressFiredRef.current = true;
      clearTimeout(longPressTimerRef.current);
    },
    onTouchEnd: () => clearTimeout(longPressTimerRef.current),
    onMouseDown: () => {
      longPressFiredRef.current = false;
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = setTimeout(() => {
        if (!longPressFiredRef.current) {
          o();
        }
      }, 450);
    },
    onMouseUp: () => clearTimeout(longPressTimerRef.current),
    onMouseLeave: () => clearTimeout(longPressTimerRef.current),
    onContextMenu: (u) => u.preventDefault(),
  });
  let swipeProps = (o) => ({
    open: openSwipeRow === o,
    onOpenChange: (u) => setOpenSwipeRow(u ? o : null),
  });
  useEffect(() => {
    if (tab === 'workout' && activeSession) {
      return;
    }
    let zk = `${space}|${tab}|${exerciseDraft?.id || ''}|${programNav?.programId || ''}|${programNav?.routineId || ''}`;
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
  }, [space, tab, exerciseDraft?.id, programNav?.programId, programNav?.routineId]);
  useEffect(() => {
    if (tab === 'workout' && space !== 'carnet') {
      setSpace('carnet');
    }
  }, [tab, space]);
  // adresse propre : l'onglet ouvert s'affiche dans la barre d'adresse (/profil, /programmes…)
  useEffect(() => {
    let want = pathForTab(APP_ROOT, tab);
    if (window.location.pathname !== want) {
      window.history.pushState(null, '', want + window.location.search + window.location.hash);
    }
  }, [tab]);
  // bouton « retour » du navigateur / geste retour : on revient à l'onglet précédent
  useEffect(() => {
    let onPop = () => {
      let r = routeFromPath(window.location.pathname) || {
        tab: 'workout',
        space: 'carnet',
      };
      setSpace(r.space);
      setTab(r.tab);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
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
        await loadChatMessages(zo.coach_id, zo.athlete_id);
        loadUnreadCounts();
        return;
      }
      loadUnreadCounts();
      let zn =
        zo.athlete_id === user.id
          ? myCoach
            ? '@' + myCoach.username
            : 'Ton coach'
          : (() => {
              let zp = athletes.find((zq) => zq.id === zo.athlete_id);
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
          loadChatMessages(zo.coach_id, zo.athlete_id);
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
          let zc = await connectSupabase();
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
      let zc = await connectSupabase();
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
            (await connectSupabase()).removeChannel(zc);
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
  }, [chatMessages, zzChat]);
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
      setRestMinutesDraft(String(Math.floor(m / 60)));
      setRestSecondsDraft(String(m % 60));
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
      initAuth();
      try {
        if (!(await loadStored('gymlog-onboarded', false))) {
          if ((u || []).length === 0 && (o || []).length === 0) {
            setOnboardingStep(0);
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
    if (isLoaded && onboardingStep === 0 && !settings.country) {
      zzSetCountry(guessCountry(), true);
    }
  }, [isLoaded, onboardingStep, settings.country]);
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
      if (!o || !o.adaptOn || !(settings.adaptMod ?? true) || coachManages.kcal) {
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
    if (
      !!syncReady &&
      !!syncLoadedRef.current &&
      !!user &&
      dataHash() !== lastSyncedHashRef.current
    ) {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
      setSyncStatus('syncing');
      syncTimerRef.current = setTimeout(() => {
        syncTimerRef.current = null;
        lastSyncedHashRef.current = dataHash();
        pushCloudData();
      }, 3000);
      return () => {
        if (syncTimerRef.current) {
          clearTimeout(syncTimerRef.current);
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
    syncReady,
    user,
  ]);
  let zzRtIds = useMemo(() => {
    let o = new Set();
    programs.forEach((u) => (u.routines || []).forEach((c) => o.add(c.id)));
    return o;
  }, [programs]);
  let muscleOptions = useMemo(() => {
    let o = DEFAULT_MUSCLES.filter((p) => p.id !== 'autre');
    let u = muscles.map((p) => ({
      id: p.id,
      l: p.l,
    }));
    let c = DEFAULT_MUSCLES.find((p) => p.id === 'autre');
    return [...o, ...u, c];
  }, [muscles]);
  let muscleLabel = (o) => {
    if (!o || o === 'autre') {
      return 'Autre';
    }
    let u = muscleOptions.find((m) => m.id === o);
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
  let addMuscle = (o) => {
    let u = o.trim();
    if (!u) {
      return null;
    }
    let c = muscleOptions.find((m) => norm(m.l) === norm(u));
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
      return muscleOptions;
    }
    let c = zzBk(u);
    return [
      ...muscleOptions.filter((p) => p.id !== 'autre'),
      ...c.mu,
      DEFAULT_MUSCLES[DEFAULT_MUSCLES.length - 1],
    ];
  };
  let zzAddMuFor = (o, u) => {
    let c = zzCA(u);
    if (!c) {
      return addMuscle(o);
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
      if (q && q.d && q.d.id === activeSession.id && Date.now() > autoCloseAt(q.d)) {
        q.dx();
      }
    };
    o();
    let u = setInterval(o, 20000);
    return () => clearInterval(u);
  }, [activeSession?.id, activeSession?.snoozeUntil]);
  useEffect(() => {
    if (tab !== 'workout' || !activeSession || !!sessionMinimized) {
      return;
    }
    let u = setTimeout(() => {
      if (scrollToFirstExerciseRef.current) {
        scrollToFirstExerciseRef.current = false;
        let c = document.getElementById('ex-0');
        if (c) {
          c.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }
      } else if (sessionScrollY.current > 0) {
        window.scrollTo(0, sessionScrollY.current);
      }
    }, 60);
    return () => {
      clearTimeout(u);
      if (tab === 'workout' && activeSession) {
        sessionScrollY.current = window.scrollY;
      }
    };
  }, [tab, sessionMinimized, activeSession?.id]);
  useEffect(() => {
    if (tab === 'workout' && !!activeSession) {
      if (exerciseSheet) {
        sessionScrollY.current = window.scrollY;
        return;
      }
      if (sessionScrollY.current > 0) {
        let o = setTimeout(() => window.scrollTo(0, sessionScrollY.current), 40);
        return () => clearTimeout(o);
      }
    }
  }, [exerciseSheet]);
  useEffect(() => {
    if (!exerciseSheet) {
      setExRestMinDraft('');
      setExRestSecDraft('');
      return;
    }
    let o = null;
    if (exerciseSheet.type === 'workout') {
      o = activeSession?.exercises[exerciseSheet.index];
    } else {
      o = programs
        .find((p) => p.id === programNav.programId)
        ?.routines.find((p) => p.id === programNav.routineId)?.exercises[exerciseSheet.index];
    }
    if (o && typeof o.rest == 'number' && o.rest > 0) {
      setExRestMinDraft(String(Math.floor(o.rest / 60)));
      setExRestSecDraft(String(o.rest % 60));
    } else {
      setExRestMinDraft('');
      setExRestSecDraft('');
    }
  }, [exerciseSheet]);
  let drawIcon = (o, u, c, p) => {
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
  let updateAppIcons = () => {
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
        drawIcon(x, c, o, u);
        let w = document.createElement('a');
        w.href = x.toDataURL('image/png');
        w.download = p;
        w.click();
      }, m * 400);
    });
  };
  let themeColors = THEMES[settings.theme] || THEMES.dark;
  let accentHex = accentColor(settings);
  let accentText = accentTextColor(settings);
  let weightUnit = settings.unit;
  // temps de récup restant (ms) à l'instant « now »
  let restLeft = (now) =>
    activeSession?.rest
      ? activeSession.rest.duration * 1000 - (now - activeSession.rest.startedAt)
      : null;
  // fin de la récup : vibration au bon moment (minuterie, plus besoin d'un tic chaque seconde)
  let zzRestEnd =
    activeSession?.rest && !activeSession.rest.buzzed
      ? activeSession.rest.startedAt + activeSession.rest.duration * 1000
      : null;
  useEffect(() => {
    if (zzRestEnd == null) {
      return;
    }
    let buzz = () => {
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
    };
    let o = setTimeout(buzz, Math.max(0, zzRestEnd - Date.now()));
    return () => clearTimeout(o);
  }, [zzRestEnd]);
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
      setExerciseNoteByName(String((o && o.name) || ''), String(val ?? ''));
    }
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
    setProgramToast({
      ok: false,
      warn: true,
      text: t,
    });
    setTimeout(() => setProgramToast((c) => (c && c.warn && c.text === t ? null : c)), 4000);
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
  let zzKBody = useMemo(() => {
    let m = {};
    (body.entries || []).forEach((x) => {
      if (!x || (Array.isArray(x.weighins) && x.weighins.length) || !x.nutrition) {
        return;
      }
      let v = parseFloat(x.nutrition.kcal);
      if (v > 0) {
        m[dateKey(x.date)] = Math.round(v);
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
        ref: v.ref || (calorieTarget ? calorieTarget.target : null),
        act: zzKAct(k),
        src: 'log',
      };
    }
    let b2 = zzKBody[k];
    if (b2 > 0) {
      return {
        kcal: b2,
        ref: (v && v.ref) || (calorieTarget ? calorieTarget.target : null),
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
      let k = dateKey(ts);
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
    let rW = refN ? refS / refN : calorieTarget ? calorieTarget.target : 0;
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
    if (!calorieTarget) {
      return null;
    }
    let now = Date.now();
    let td = startOfDay(now);
    let w = zzKWeek(startOfWeek(now));
    let dow = (new Date(td).getDay() + 6) % 7;
    let rem = 7 - dow;
    let ref = calorieTarget.target;
    let raw = ref - w.balB / rem;
    let lo = Math.min(ref, Math.max(Math.round(calorieTarget.bmr || 0), ref - 500));
    let hi = ref + 500;
    let t = Math.round(Math.min(hi, Math.max(lo, raw)));
    let act = zzKAct(dateKey(td));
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
      if (!e.ref && calorieTarget) {
        e.refSc = calorieTarget.scenario;
        e.refGap = calorieTarget.gap || 0;
      }
      e.ref = e.ref || (calorieTarget ? calorieTarget.target : null);
      if (e.kcal > 0 || e.act > 0) {
        m[k] = e;
      } else {
        delete m[k];
      }
      return m;
    });
  };
  let zzKPhase = () =>
    calorieTarget
      ? calorieTarget.scenario === 'cut'
        ? 'sèche'
        : calorieTarget.scenario === 'bulk'
          ? 'prise de masse'
          : 'maintien'
      : '';
  let zzKFmt = (n) =>
    (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(Math.round(n)).toLocaleString(locale()) + ' kcal';
  let zzAlimOn = settings.alimOn ?? (!!calorieTarget || settings.kcalOn === true);
  let zzKOn = () => zzAlimOn && (settings.kcalOn ?? true);
  let zzAlimShow = zzAlimOn;
  let zzAlimSub = () => {
    if (!calorieTarget) {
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
    return (
      'Réf. ' + zzKPhase() + ' · ' + calorieTarget.target.toLocaleString(locale()) + ' kcal / j'
    );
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
    let T = calorieTarget ? calorieTarget.target : null;
    let tdy = zzKToday();
    let fmt = zzKFmt;
    let lab = (n) => (Math.abs(n) < 100 ? 'Dans la cible' : n > 0 ? 'Surplus' : 'Déficit');
    let col = (n) => {
      if (!calorieTarget) {
        return 'var(--text)';
      }
      let g = calorieTarget.scenario;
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
                      let sc = ce.refSc || (calorieTarget ? calorieTarget.scenario : null);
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
              let pk = dateKey(
                new Date(pd.getFullYear(), pd.getMonth(), pd.getDate() - 1).getTime(),
              );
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
  let zzAdapt = () =>
    adaptiveMaintenance({
      now: Date.now(),
      scAt: (settings.tdee || {}).scAt || 0,
      unit: settings.unit,
      entries: body.entries || [],
      getDay: zzKDay,
      getActivity: zzKAct,
      formula: calorieTarget ? calorieTarget.tdeeF : null,
    });
  let zzAdaptCard = () => {
    if (!calorieTarget || !(settings.adaptMod ?? true) || !zzKOn()) {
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
      coachManages.kcal ? (
        <p className="text-[11.5px] acc mt-3">
          Tes calories sont gérées par @{myCoach && myCoach.username}.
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
    let sc = calorieTarget.scenario || 'maintain';
    let gp = calorieTarget.gap || 0;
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
            fk(nt2) +
              ' kcal / j' +
              (nt2 !== calorieTarget.target ? ' (actuelle ' + fk(calorieTarget.target) + ')' : ''),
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
    let lg = fresh && (pl === 'fr' || i18n.has(pl)) ? pl : x[2] === 'fr' ? 'fr' : 'en';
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
    // deux langues seulement : français, sinon anglais
    lp = lp === 'fr' ? 'fr' : 'en';
    return 'Langue : ' + languageName(lp) + ' · poids en ' + (settings.unit || x[3]);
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
      value={['fr', 'en'].includes(settings.langPick) ? settings.langPick : currentLang}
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
        ['fr', 'Français'],
        ['en', 'English'],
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
        done: !!calorieTarget,
        go: () => openCaloriesSheet(),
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
          setProfilePage('body');
          openNewBodyEntry();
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
          onClick={() => setNutritionPageOpen(true)}
          className="card w-full p-4 mb-4 text-left active-dim flex items-center gap-3"
          aria-label="Besoin calorique"
        >
          <div className="flex-1 min-w-0">
            <div className="text-[11px] sub mb-0.5">
              {calorieTarget
                ? 'Calories de référence · ' +
                  capitalize(zzKPhase()) +
                  (calorieTarget.adapt ? ' · adaptatif' : '')
                : 'Besoin calorique'}
            </div>
            {calorieTarget ? (
              <div className="data text-[34px] leading-none">
                {calorieTarget.target.toLocaleString(locale())}{' '}
                <span className="text-[13px] sub font-normal">kcal / j</span>
              </div>
            ) : (
              <div className="text-[14px] font-medium acc">Calcule ton besoin calorique</div>
            )}
            {calorieTarget && calorieTarget.scenario !== 'maintain' && (
              <div className="text-[11px] faint mt-2">
                {'Maintien ' +
                  calorieTarget.tdee.toLocaleString(locale()) +
                  ' kcal' +
                  (calorieTarget.adapt ? ' (adaptatif)' : '')}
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
      ref: calorieTarget
        ? {
            target: calorieTarget.target,
            tdee: calorieTarget.tdee,
            tdeeF: calorieTarget.tdeeF,
            adapt: !!calorieTarget.adapt,
            scenario: calorieTarget.scenario,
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
  let exerciseUseCount = useMemo(() => {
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
  let routineHistory = () => {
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
  let prevSetsOf = (o) => {
    let u = zzM(o);
    let c = [];
    let p = routineHistory();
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
  let lastNoteOf = (o) => {
    let u = zzM(o);
    let c = [];
    let p = routineHistory();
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
  let libraryExerciseOf = (o) => zzLibR(o);
  let rotationItem = (o, u) => {
    if (!o || o.kind !== 'rotation' || !o.items || o.items.length === 0) {
      return null;
    }
    let c = (u ?? (o.rotIndex || 0)) % o.items.length;
    return o.items[c];
  };
  let muscleGroupOf = (o) => {
    if (o.kind === 'rotation') {
      let p = zzLibR(o);
      return (p && p.muscle) || o.muscle || 'autre';
    }
    let u = libraryExerciseOf(o);
    if (o.kind === 'cardio' || (u && u.kind === 'cardio')) {
      return 'cardio';
    } else {
      return (u && u.muscle) || o.muscle || 'autre';
    }
  };
  let muscleBreakdownOf = (o) => {
    let u = new Map();
    let c = 0;
    let p = 0;
    o.forEach((x) => {
      let w = muscleGroupOf(x) || 'autre';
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
        name: x.kind === 'rotation' ? x.name : zzDn(x.name, (libraryExerciseOf(x) || x).equip),
        sets: N,
      });
    });
    return {
      rows: [...u.entries()]
        .map(([x, w]) => ({
          id: x,
          label: x === 'cardio' ? 'Cardio' : x === 'autre' ? 'Autre' : muscleLabel(x),
          exos: w.exos,
          sets: w.sets,
          items: w.items,
        }))
        .sort((x, w) => w.sets - x.sets),
      totalEx: c,
      totalSets: p,
    };
  };
  let exerciseInfoByName = (o) => {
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
  let thisWeekStats = useMemo(() => {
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
  let lastWorkout = history[0] || null;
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
      count: thisWeekStats.count + (lv ? 1 : 0),
      live: !!lv,
      sets: thisWeekStats.sets + ls,
      dur: thisWeekStats.dur + (lv ? Math.max(0, Date.now() - lv.startTime) : 0),
    };
  })();
  let statsForWeek = (o) => {
    let u = o + 604800000;
    let c = history.filter((p) => p.date >= o && p.date < u);
    return {
      count: c.length,
      vol: c.reduce((p, m) => p + sessionVolume(m), 0),
      dur: c.reduce((p, m) => p + m.duration, 0),
    };
  };
  let weeklyGoal = settings.goal || {
    type: 'none',
  };
  let goalProgram =
    weeklyGoal.type === 'program' ? programs.find((o) => o.id === weeklyGoal.programId) : null;
  useEffect(() => {
    if (
      weeklyGoal.type === 'program' &&
      settings.followedProgramId &&
      weeklyGoal.programId !== settings.followedProgramId
    ) {
      setSettings((o) => ({
        ...o,
        goal: {
          ...o.goal,
          programId: settings.followedProgramId,
        },
      }));
    }
  }, [settings.followedProgramId, weeklyGoal.type]);
  let goalDoneForWeek = (o) => {
    let u = o + 604800000;
    let c = history.filter((p) => p.date >= o && p.date < u);
    if (weeklyGoal.type === 'count') {
      let p = Math.max(1, weeklyGoal.target || 4);
      return {
        done: c.length,
        target: p,
        met: c.length >= p,
      };
    }
    if (weeklyGoal.type === 'program' && goalProgram) {
      let p = new Set(goalProgram.routines.map((N) => N.id));
      let m = new Map(goalProgram.routines.map((N) => [norm(N.name), 'r:' + N.id]));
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
      let w = goalProgram.routines.length || 1;
      return {
        done: x.size,
        target: w,
        met: x.size >= w,
      };
    }
    return null;
  };
  let weekProgress = useMemo(
    () => (weeklyGoal.type === 'none' ? null : goalDoneForWeek(startOfWeek(Date.now()))),
    [history, settings.goal, programs],
  );
  let goalStreak = useMemo(() => {
    if (weeklyGoal.type === 'none') {
      return 0;
    }
    let o = startOfWeek(Date.now());
    let u = 0;
    let c = o;
    let p = goalDoneForWeek(o);
    if (!p || !p.met) {
      c = o - 604800000;
    }
    for (let m = 0; m < 260; m++) {
      let x = goalDoneForWeek(c);
      if (x && x.met) {
        u++;
        c -= 604800000;
      } else {
        break;
      }
    }
    return u;
  }, [history, settings.goal, programs]);
  let exerciseRanking = useMemo(() => {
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
  let emptySet = (o) =>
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
  let setHasData = (o, u) =>
    o
      ? u === 'cardio'
        ? [o.min, o.sec, o.speed].some((c) => c !== '' && c != null)
        : u === 'timed'
          ? [o.min, o.sec].some((c) => c !== '' && c != null)
          : o.weight !== '' && o.weight != null && o.reps !== '' && o.reps != null
      : false;
  let buildSession = (o, u) => ({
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
            let _ = rotationItem(p);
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
                      : emptySet('strength'),
              ),
            };
          }
          let m = exerciseInfoByName(c.name);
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
                    : emptySet('strength'),
            ),
          };
        })
      : [],
  });
  let startSession = (o, u) => {
    let c = buildSession(o, u);
    if (activeSession) {
      setSessionConflict(c);
    } else {
      scrollToFirstExerciseRef.current = true;
      sessionScrollY.current = 0;
      setActiveSession(c);
      setSessionMinimized(false);
      setSpace('carnet');
      setTab('workout');
    }
  };
  let createSoloSession = () => {
    let o = (newSoloSessionName || '').trim();
    if (!o) {
      setNewSoloSessionName(null);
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
    setNewSoloSessionName(null);
    setLibraryTab('programs');
    setProgramNav({
      programId: u,
      routineId: c,
    });
    setTab('programs');
  };
  let shareProgram = (o) => {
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
      setShareCodeProgramName(o.name);
      setShareCode(x);
    }
  };
  let importSharedProgram = () => {
    let o = decodeShareCode(importCode);
    if (!o || o.t !== 'program' || !o.program) {
      setProgramToast({
        ok: false,
        text: 'Code invalide. Vérifie que tu as bien collé tout le code.',
      });
      return;
    }
    let u = {};
    let c = [];
    (o.muscles || []).forEach((P) => {
      let A = muscleOptions.find((R) => norm(R.l) === norm(P.l));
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
    setImportCode('');
    setImportSheetOpen(false);
    setProgramToast({
      ok: true,
      text: `\xAB ${w} \xBB import\xE9${v > 1 ? ` \xB7 ${v} s\xE9ances` : ''}${k > 0 ? ` \xB7 ${k} nouvel${k > 1 ? 's' : ''} exercice${k > 1 ? 's' : ''}` : ''}.`,
    });
  };
  let copyShareCode = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareCode);
        setCopyFeedback('Copié !');
      } else {
        throw new Error();
      }
    } catch {
      setCopyFeedback('Sélectionne le code puis copie-le.');
    }
    setTimeout(() => setCopyFeedback(null), 2000);
  };
  let removeStarterExercises = () => {
    zzFreeze(exercises.filter(isStarterExercise).map((u) => u.id));
    setExercises((o) => o.filter((u) => !isStarterExercise(u)));
  };
  let restoreStarterExercises = () => {
    setExercises((o) => {
      let c = buildStarterExercises().filter((p) => !zzClash(p, o));
      return [...o, ...c];
    });
  };
  let starterExerciseCount = exercises.filter((o) => isStarterExercise(o)).length;
  let updateActiveSession = (o) => setActiveSession((u) => u && o(structuredClone(u)));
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
  let updateSet = (o, u, c) =>
    updateActiveSession((p) => {
      Object.assign(p.exercises[o].sets[u], c);
      return p;
    });
  let updateSessionExercise = (o, u) =>
    updateActiveSession((c) => {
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
  let toggleSetDone = (o, u) => {
    zzRg(o, u);
    return updateActiveSession((c) => {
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
  let adjustRest = (o) =>
    updateActiveSession((u) => {
      if (u.rest) {
        u.rest.duration = Math.max(5, u.rest.duration + o);
        u.rest.buzzed = false;
      }
      return u;
    });
  let stopRest = () =>
    updateActiveSession((o) => {
      o.rest = null;
      return o;
    });
  let addSet = (o) =>
    updateActiveSession((u) => {
      let c = u.exercises[o];
      let p = exerciseInfoByName(c.name).kind;
      let m = c.sets[c.sets.length - 1];
      let x = emptySet(p);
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
  let removeLastSet = (o) =>
    updateActiveSession((u) => {
      if (u.exercises[o].sets.length > 1) {
        u.exercises[o].sets.pop();
      }
      return u;
    });
  let removeSessionExercise = (o) => {
    updateActiveSession((u) => {
      u.exercises.splice(o, 1);
      return u;
    });
    setExerciseSheet(null);
  };
  let addPickedExercise = (o, u, c, p) => {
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
      let x = rotationItem(o);
      let w = x.kind === 'cardio' ? 'cardio' : x.kind === 'timed' ? 'timed' : 'strength';
      let N = zzLib(x);
      updateActiveSession((_) => {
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
            () => emptySet(w),
          ),
        });
        return _;
      });
      setAddExerciseOpen(false);
      return;
    }
    updateActiveSession((x) => {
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
          () => emptySet(o.kind),
        ),
      });
      return x;
    });
    setAddExerciseOpen(false);
  };
  let swapExercise = (o, u, c, p) => {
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
    if (swapTarget) {
      if (swapTarget.type === 'workout') {
        updateActiveSession((x) => {
          let w = x.exercises[swapTarget.index];
          if (w) {
            x.exercises[swapTarget.index] = {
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
                () => emptySet(o.kind),
              ),
            };
          }
          return x;
        });
      } else if (swapTarget.type === 'routine' && currentProgram && currentRoutine) {
        updateRoutine(currentProgram.id, currentRoutine.id, (x) => ({
          ...x,
          exercises: x.exercises.map((w, N) =>
            N === swapTarget.index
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
      setSwapTarget(null);
    }
  };
  let applyReorder = (o) => {
    if (reorderMode === 'workout') {
      updateActiveSession((u) => {
        u.exercises = o.map((c) => u.exercises[c]);
        return u;
      });
    } else if (reorderMode === 'routine' && currentProgram && currentRoutine) {
      updateRoutine(currentProgram.id, currentRoutine.id, (u) => ({
        ...u,
        exercises: o.map((c) => u.exercises[c]),
      }));
    } else if (reorderMode === 'routines' && currentProgram) {
      updateProgram(currentProgram.id, (u) => ({
        ...u,
        routines: o.map((c) => u.routines[c]),
      }));
    }
  };
  let sessionStats = useMemo(() => {
    if (!activeSession) {
      return null;
    }
    let o = 0;
    let u = 0;
    let c = 0;
    activeSession.exercises.forEach((p) => {
      let m = exerciseInfoByName(p.name).kind;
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
  let sessionSourceRoutine = () => {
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
  let sessionExercisesSnapshot = () =>
    activeSession.exercises.map((o) => {
      let u = exerciseInfoByName(o.name);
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
  let routineSignature = (o) =>
    JSON.stringify(
      o.map((u) => [
        zzRk(u),
        Math.max(1, parseInt(u.sets) || 1),
        !!u.linked,
        u.tempo || '',
        u.rest === undefined ? 'def' : u.rest,
      ]),
    );
  let sessionProgramDiff =
    finishSheetOpen && activeSession
      ? (() => {
          let o = sessionSourceRoutine();
          if (!o) {
            return null;
          }
          let u = sessionExercisesSnapshot();
          if (routineSignature(u) !== routineSignature(o.routine.exercises)) {
            return {
              src: o,
              shape: u,
            };
          } else {
            return null;
          }
        })()
      : null;
  let programChangesList = () => {
    if (!sessionProgramDiff) {
      return [];
    }
    let o = sessionProgramDiff.src.routine.exercises || [];
    let u = sessionProgramDiff.shape || [];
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
  let finishSession = () => {
    if (saveToProgram && sessionProgramDiff) {
      updateRoutine(sessionProgramDiff.src.program.id, sessionProgramDiff.src.routine.id, (x) => ({
        ...x,
        exercises: sessionProgramDiff.shape,
      }));
    }
    let o = activeSession.exercises
      .map((x) => {
        let w = libraryExerciseOf(x);
        let N = w
          ? {
              kind: w.kind === 'cardio' ? 'cardio' : w.kind === 'timed' ? 'timed' : 'strength',
              cardioType: w.kind === 'cardio' ? w.cardioType || 'tapis' : null,
            }
          : exerciseInfoByName(x.name);
        return {
          name: x.name,
          exId: w ? (w.kind !== 'rotation' ? w.id : null) : x.exId || null,
          equip: (w && w.equip) || x.equip || null,
          sessionNote: x.sessionNote || null,
          sets: x.sets
            .filter((_) => _.done || (keepUnvalidatedSets && setHasData(_, N.kind)))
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
          let k = estimate1RM(v.weight, v.reps);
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
    setFinishedSession({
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
        review: sessionReviewDraft.trim() || null,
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
    setFinishSheetOpen(false);
    setSessionReviewDraft('');
    setSessionMinimized(false);
  };
  let staleAfterMs = 10800000;
  let staleGraceMs = 1800000;
  let snoozeMs = 7200000;
  let staleSince = (o) => (o?.snoozeUntil ? o.snoozeUntil : (o?.startTime || 0) + staleAfterMs);
  let autoCloseAt = (o) => staleSince(o) + staleGraceMs;
  let autoCloseSession = () => {
    if (!activeSession) {
      return;
    }
    let o = activeSession.exercises
      .map((c) => {
        let p = libraryExerciseOf(c);
        let m = p
          ? {
              kind: p.kind === 'cardio' ? 'cardio' : p.kind === 'timed' ? 'timed' : 'strength',
              cardioType: p.kind === 'cardio' ? p.cardioType || 'tapis' : null,
            }
          : exerciseInfoByName(c.name);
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
      setAutoClosedSession({
        name: activeSession.name,
        saved: false,
      });
      setActiveSession(null);
      setSessionMinimized(false);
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
    setAutoClosedSession({
      name: activeSession.name,
      saved: true,
      sets: o.reduce((c, p) => c + p.sets.length, 0),
    });
    setActiveSession(null);
    setSessionMinimized(false);
    setFinishSheetOpen(false);
  };
  let keepTraining = () => {
    updateActiveSession((o) => {
      o.snoozeUntil = Date.now() + snoozeMs;
      return o;
    });
  };
  let cancelSession = () => {
    setActiveSession(null);
    setFinishSheetOpen(false);
    setSessionReviewDraft('');
    setSessionMinimized(false);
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
    dx: autoCloseSession,
    sync: (q) => {
      if (!syncReady || !syncLoadedRef.current || !user) {
        return;
      }
      if (q) {
        if (syncTimerRef.current) {
          clearTimeout(syncTimerRef.current);
        }
        syncTimerRef.current = null;
      } else if (syncTimerRef.current) {
        return;
      }
      if (dataHash() !== lastSyncedHashRef.current) {
        lastSyncedHashRef.current = dataHash();
        pushCloudData();
      }
    },
  });
  let zzLiveSet = 0;
  let updateProgram = (o, u) =>
    setPrograms((c) => c.map((p) => (p.id === o ? u(structuredClone(p)) : p)));
  let updateRoutine = (o, u, c) =>
    updateProgram(o, (p) => {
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
    updateProgram(c, (N) => {
      N.routines.push(w);
      return N;
    });
    zzSetCopy(null);
    setProgramToast({
      ok: true,
      text: `\xAB ${m} \xBB copi\xE9e dans \xAB ${p.name} \xBB.`,
    });
    setTimeout(() => setProgramToast(null), 3500);
  };
  let setExerciseNoteByName = (o, u) =>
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
  let supersetBlocks = (o) => {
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
  let reviewWeeks = useMemo(() => {
    let o = new Set([startOfWeek(Date.now())]);
    reviews.forEach((u) => o.add(u.weekStart));
    return [...o].sort((u, c) => c - u);
  }, [reviews]);
  let openWeekReview = (o) => {
    let u = reviews.find((c) => c.weekStart === o);
    setWeekReviewDraft(
      u
        ? {
            ...u.fields,
          }
        : {},
    );
    setEditingWeekReview(o);
  };
  let saveWeekReview = () => {
    let o = {};
    WEEK_REVIEW_FIELDS.forEach((u) => {
      let c = (weekReviewDraft[u.id] || '').trim();
      if (c) {
        o[u.id] = c;
      }
    });
    setReviews((u) => {
      let c = u.filter((p) => p.weekStart !== editingWeekReview);
      if (Object.keys(o).length) {
        return [
          ...c,
          {
            id: uid(),
            weekStart: editingWeekReview,
            fields: o,
          },
        ];
      } else {
        return c;
      }
    });
    setEditingWeekReview(null);
    setWeekReviewDraft({});
  };
  useEffect(() => {
    if (tab === 'body' && !!settings.bodyTracking) {
      body.entries.forEach((o) => {
        (o.photoKeys || []).forEach((u) => {
          if (!photoCache[u]) {
            window.storage
              .get(u)
              .then((c) => {
                if (c?.value) {
                  setPhotoCache((p) => ({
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
    noteFocusHandled.current = false;
  }, [exerciseSheet?.index, exerciseSheet?.type, exerciseSheet == null]);
  let sentProgramsRef = useRef({});
  useEffect(() => {
    if (!user || !athletePrograms.length) {
      return;
    }
    let o = setTimeout(() => {
      athletePrograms.forEach((u) => {
        let c = JSON.stringify([u.name, u.routines]);
        if (sentProgramsRef.current[u.id] !== c) {
          sentProgramsRef.current[u.id] = c;
          syncAthleteProgram(u);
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
        applyCoachAssignments(user.id);
        loadCoaching(user.id);
        loadUnreadCounts();
      }
    };
    document.addEventListener('visibilitychange', o);
    window.addEventListener('focus', o);
    return () => {
      document.removeEventListener('visibilitychange', o);
      window.removeEventListener('focus', o);
    };
  }, [user?.id, myCoach?.id]);
  useEffect(() => {
    if (user) {
      loadUnreadCounts();
      applyCoachAssignments(user.id);
    }
  }, [myCoach?.id, user?.id]);
  // Images d'exercices retirées (déc. 2026) : on efface une fois celles encore rangées sur le téléphone
  useEffect(() => {
    window.storage
      .list('gymlog-photo-exo-')
      .then((r) => (r?.keys || []).forEach((k) => window.storage.delete(k).catch(() => {})))
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (tab === 'friends' && user && friendsView === 'list') {
      loadFriends(user.id);
    }
    if (tab === 'profile' && user && friendsList.length > 0) {
      loadFriendActivity(friendsList);
    }
  }, [tab]);
  let finishOnboarding = () => {
    setOnboardingStep(null);
    window.storage.set('gymlog-onboarded', JSON.stringify(true)).catch(() => {});
  };
  useEffect(() => {
    if (onboardingStep === 1 && user) {
      setOnboardingStep(2);
    }
  }, [user]);
  useEffect(() => {
    if (
      onboardingStep != null &&
      onboardingStep >= 2 &&
      (history.length > 0 || programs.length > 0)
    ) {
      finishOnboarding();
    }
  }, [history, programs]);
  let openNewBodyEntry = () => {
    if (settings.bodyMode === 'week') {
      let o = startOfWeek(Date.now());
      let u = body.entries.find(
        (c) => Array.isArray(c.weighins) && c.weighins.length > 0 && startOfWeek(c.date) === o,
      );
      if (u) {
        openBodyEntry(u);
        return;
      }
    }
    openBodyEntry(null);
  };
  let openBodyEntry = (o) => {
    if (o) {
      let u = Array.isArray(o.weighins) && o.weighins.length > 0;
      setBodyEntryDraft({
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
      setBodyEntryDraft({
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
    setPhotosToDelete([]);
    setNewPhotoKeys([]);
    setBodyFormOpen(true);
  };
  let addBodyPhoto = async (o) => {
    if (o) {
      setPhotoUploading(true);
      try {
        let u = await resizeImage(o);
        let c = `gymlog-photo-${uid()}`;
        await window.storage.set(c, u);
        setPhotoCache((p) => ({
          ...p,
          [c]: u,
        }));
        setBodyEntryDraft((p) => ({
          ...p,
          photoKeys: [...p.photoKeys, c],
        }));
        setPhotosToDelete((p) => [...p, c]);
      } catch {}
      setPhotoUploading(false);
    }
  };
  let removeDraftPhoto = (o) => {
    setBodyEntryDraft((u) => ({
      ...u,
      photoKeys: u.photoKeys.filter((c) => c !== o),
    }));
    if (photosToDelete.includes(o)) {
      window.storage.delete(o).catch(() => {});
      setPhotosToDelete((u) => u.filter((c) => c !== o));
    } else {
      setNewPhotoKeys((u) => [...u, o]);
    }
  };
  let cancelBodyEntry = () => {
    photosToDelete.forEach((o) => window.storage.delete(o).catch(() => {}));
    setBodyFormOpen(false);
    setBodyEntryDraft(null);
  };
  let saveBodyEntry = () => {
    let o = {};
    BODY_MEASURES.forEach((A) => {
      let R = parseFloat(bodyEntryDraft.vals[A.id]);
      if (R > 0) {
        o[A.id] = R;
      }
    });
    let u = null;
    let c = null;
    let p = parseISODate(bodyEntryDraft.date);
    if (bodyEntryDraft.weekly) {
      let A = (bodyEntryDraft.weighins || [])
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
      u = parseFloat(String(bodyEntryDraft.weight).replace(',', '.')) || null;
    }
    let m = {};
    let x = parseFloat(bodyEntryDraft.nutrition?.kcal);
    if (x > 0) {
      m.kcal = x;
    }
    let w = parseFloat(bodyEntryDraft.nutrition?.prot);
    if (w > 0) {
      m.prot = w;
    }
    let N = parseFloat(bodyEntryDraft.nutrition?.carb);
    if (N > 0) {
      m.carb = N;
    }
    let _ = parseFloat(bodyEntryDraft.nutrition?.fat);
    if (_ > 0) {
      m.fat = _;
    }
    let v = Object.keys(m).length > 0;
    let k = (bodyEntryDraft.note || '').trim();
    if (u == null && !Object.keys(o).length && !bodyEntryDraft.photoKeys.length && !v && !k) {
      cancelBodyEntry();
      return;
    }
    newPhotoKeys.forEach((A) => window.storage.delete(A).catch(() => {}));
    let P = {
      id: bodyEntryDraft.editId || uid(),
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
      photoKeys: bodyEntryDraft.photoKeys,
    };
    setBody((A) => ({
      entries: [...A.entries.filter((R) => R.id !== P.id), P].sort((R, q) => q.date - R.date),
    }));
    setBodyFormOpen(false);
    setBodyEntryDraft(null);
  };
  let deleteEditedBodyEntry = (o) => {
    if (o) {
      (o.photoKeys || []).forEach((u) => window.storage.delete(u).catch(() => {}));
      setBody((u) => ({
        entries: u.entries.filter((c) => c.id !== o.id),
      }));
      setBodyFormOpen(false);
      setBodyEntryDraft(null);
    }
  };
  let measureHistory = useMemo(() => {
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
  let weightEntries = useMemo(() => body.entries.filter((o) => o.weight != null), [body.entries]);
  let bodyEntryOfPhoto = (o) => body.entries.find((u) => (u.photoKeys || []).includes(o));
  let deleteBodyPhoto = (o) => {
    window.storage.delete(o).catch(() => {});
    setBody((u) => ({
      entries: u.entries.map((c) => ({
        ...c,
        photoKeys: (c.photoKeys || []).filter((p) => p !== o),
      })),
    }));
    setPhotoToDelete(null);
  };
  let xx = (o) => {
    let u = zzM(o);
    let c = 0;
    for (let p of history) {
      let m = p.exercises.find((x) => u(x));
      if (m) {
        m.sets.forEach((x) => {
          if (x.reps > 0 && x.weight > 0) {
            let w = estimate1RM(x.weight, x.reps);
            if (w > c) {
              c = w;
            }
          }
        });
      }
    }
    return c;
  };
  let prInfoOf = (o) => {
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
    let _ = routineHistory();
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
      d =
        followedProgram && m.some((z) => z.id === followedProgram.id)
          ? followedProgram.id
          : p[0]
            ? p[0].pid
            : null;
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
  let exerciseStatsOf = (o) => exerciseStats(history, zzM(o));
  let connectSupabase = async () => {
    supabaseRef.current ||= createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'fonte-auth',
      },
    });
    return supabaseRef.current;
  };
  let buildBackup = async () => {
    let o = {};
    for (let u of body.entries) {
      for (let c of u.photoKeys || []) {
        let p = photoCache[c];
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
  let readLocalData = async () => {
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
  let coachDataMonths = 6;
  let coachDataMaxWorkouts = 40;
  let buildCoachPayload = async () => {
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
    let we = Date.now() - coachDataMonths * 30.5 * 86400000;
    for (let $ of R) {
      if (($.date || 0) < we) {
        break;
      }
      for (let ee of $.photoKeys || []) {
        if (re >= coachDataMaxWorkouts) {
          break;
        }
        let H = photoCache[ee];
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
      if (re >= coachDataMaxWorkouts) {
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
  let pushCoachData = async (o) => {
    if (!!o && !!myCoach) {
      try {
        let u = await connectSupabase();
        let c = await buildCoachPayload();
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
  let loadChatMessages = async (o, u) => {
    try {
      let c = await connectSupabase();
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
      setChatMessages((data || []).slice().reverse());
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
      setChatMessages([]);
    }
  };
  let zzOld = async (o, u) => {
    if (zzOlder || !zzMore) {
      return;
    }
    zzSetOlder(true);
    try {
      let c = await connectSupabase();
      let p = chatMessages[0]?.created_at;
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
        setChatMessages((k) => [...w, ...k]);
      }
      zzSetMore((data || []).length === 30);
    } catch {}
    zzSetOlder(false);
  };
  let zzPhoto = async (o, u, c) => {
    if (!!c && !!user) {
      zzSetUp(true);
      try {
        let p = await connectSupabase();
        // photo réduite avant l'envoi (comme l'optimisation d'images de Next.js)
        c = await compressForUpload(c);
        let m =
          c.type === 'image/jpeg'
            ? 'jpg'
            : (c.name || 'jpg')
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
        await loadChatMessages(o, u);
      } catch (p) {
        setCoachingMessage({
          ok: false,
          text: 'Photo non envoyée : ' + (p?.message || 'réessaie.'),
        });
      }
      zzSetUp(false);
    }
  };
  let sendChatMessage = async (o, u) => {
    let c = chatDraft.trim();
    if (!!c && !!user) {
      setChatSending(true);
      try {
        let p = await connectSupabase();
        let { error } = await p.from('coach_messages').insert({
          coach_id: o,
          athlete_id: u,
          sender: user.id,
          text: c,
        });
        if (error) {
          throw error;
        }
        setChatDraft('');
        await loadChatMessages(o, u);
      } catch (p) {
        setCoachingMessage({
          ok: false,
          text: 'Message non envoyé : ' + (p?.message || 'réessaie.'),
        });
      }
      setChatSending(false);
    }
  };
  let subscribeChat = async (o, u) => {
    try {
      let c = await connectSupabase();
      if (chatChannelRef.current) {
        try {
          c.removeChannel(chatChannelRef.current);
        } catch {}
        chatChannelRef.current = null;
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
          () => loadChatMessages(o, u),
        )
        .subscribe();
      chatChannelRef.current = p;
    } catch {}
  };
  let unsubscribeChat = async () => {
    if (chatChannelRef.current) {
      try {
        (await connectSupabase()).removeChannel(chatChannelRef.current);
      } catch {}
      chatChannelRef.current = null;
    }
  };
  let loadUnreadCounts = async () => {
    if (!user) {
      setUnreadCoachMessages(0);
      setUnreadAthleteMessages({});
      return;
    }
    try {
      let o = await connectSupabase();
      if (myCoach) {
        let { data } = await o
          .from('coach_messages')
          .select('id')
          .eq('coach_id', myCoach.id)
          .eq('athlete_id', user.id)
          .neq('sender', user.id)
          .is('read_at', null);
        setUnreadCoachMessages((data || []).length);
      } else {
        setUnreadCoachMessages(0);
      }
      if (athletes.length) {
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
        setUnreadAthleteMessages(c);
      } else {
        setUnreadAthleteMessages({});
      }
    } catch {}
  };
  let sendProgramToAthlete = async (o, u) => {
    if (user) {
      setDietPlanSending(true);
      setCoachingMessage(null);
      try {
        let c = await connectSupabase();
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
        setCoachingMessage({
          ok: true,
          text: `\xAB ${u.name} \xBB envoy\xE9. Il l'aura \xE0 sa prochaine ouverture.`,
        });
      } catch (c) {
        setCoachingMessage({
          ok: false,
          text: 'Envoi impossible : ' + (c?.message || 'réessaie.'),
        });
      }
      setDietPlanSending(false);
    }
  };
  let removeProgramFromAthlete = async (o, u, c) => {
    if (user) {
      setDietPlanSending(true);
      setCoachingMessage(null);
      try {
        let p = await connectSupabase();
        let { error } = await p.from('coach_assignments').insert({
          coach_id: user.id,
          athlete_id: o,
          action: 'remove',
          program_ref: u || c,
        });
        if (error) {
          throw error;
        }
        setCoachingMessage({
          ok: true,
          text: `Retrait de \xAB ${c} \xBB demand\xE9.`,
        });
      } catch (p) {
        setCoachingMessage({
          ok: false,
          text: 'Retrait impossible : ' + (p?.message || 'réessaie.'),
        });
      }
      setDietPlanSending(false);
    }
  };
  let syncAthleteProgram = async (o) => {
    if (!!user && !!o?.forAthlete) {
      try {
        let u = await connectSupabase();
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
  let sendSettingsToAthlete = async (o, u, c) => {
    if (user) {
      setDietPlanSending(true);
      setCoachingMessage(null);
      try {
        let p = await connectSupabase();
        let { error } = await p.from('coach_assignments').insert({
          coach_id: user.id,
          athlete_id: o,
          action: 'settings',
          program: u,
        });
        if (error) {
          throw error;
        }
        setCoachingMessage({
          ok: true,
          text: `${c} \u2014 appliqu\xE9 \xE0 sa prochaine ouverture.`,
        });
        setAthleteData(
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
        setCoachingMessage({
          ok: false,
          text: 'Impossible : ' + (p?.message || 'réessaie.'),
        });
      }
      setDietPlanSending(false);
    }
  };
  let enableAthleteModule = (o, u) =>
    sendSettingsToAthlete(
      o,
      {
        [u]: true,
      },
      u === 'reviewsOn' ? 'Bilans activés' : 'Suivi du corps activé',
    );
  let subscribeAssignments = async (o) => {
    try {
      let u = await connectSupabase();
      if (assignmentsChannelRef.current) {
        try {
          u.removeChannel(assignmentsChannelRef.current);
        } catch {}
        assignmentsChannelRef.current = null;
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
            applyCoachAssignments(o);
            if (zzNotifR.current) {
              zzNotifR.current('assign', zp);
            }
          },
        )
        .subscribe();
      assignmentsChannelRef.current = c;
    } catch {}
  };
  let unsubscribeAssignments = async () => {
    if (assignmentsChannelRef.current) {
      try {
        (await connectSupabase()).removeChannel(assignmentsChannelRef.current);
      } catch {}
      assignmentsChannelRef.current = null;
    }
  };
  let sendDietPlan = async (o, u) => {
    if (user) {
      setDietPlanSending(true);
      setCoachingMessage(null);
      try {
        let c = await connectSupabase();
        let { error } = await c.from('coach_assignments').insert({
          coach_id: user.id,
          athlete_id: o,
          action: 'diet',
          program: u,
        });
        if (error) {
          throw error;
        }
        setCoachingMessage({
          ok: true,
          text: 'Plan alimentaire envoyé.',
        });
        setAthleteData(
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
        setCoachingMessage({
          ok: false,
          text: 'Envoi impossible : ' + (c?.message || 'réessaie.'),
        });
      }
      setDietPlanSending(false);
    }
  };
  let applyCoachAssignments = async (o) => {
    if (o && syncBusy) {
      setSyncAgain(o);
      return;
    }
    if (o) {
      setSyncBusy(true);
      try {
        let u = await connectSupabase();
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
          applyCoachAssignments(a);
        }
      }
    }
  };
  let openAthlete = async (o) => {
    setDietPlanDraft(null);
    setSelectedAthlete(o);
    setAthleteData(null);
    setAthleteDataLoading(true);
    setAthleteTab('workouts');
    setAthletePeriod('all');
    setExpandedAthleteWorkoutId(null);
    try {
      let u = await connectSupabase();
      let { data } = await u
        .from('coach_data')
        .select('payload, updated_at')
        .eq('athlete_id', o.id)
        .maybeSingle();
      setAthleteData(data?.payload || {});
      setAthleteDataUpdatedAt(data?.updated_at || null);
    } catch {
      setAthleteData({});
    }
    setAthleteDataLoading(false);
  };
  let pushSharedData = async (o, u) => {
    try {
      let c = await connectSupabase();
      let p = await readLocalData();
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
  let pushMySharedData = async (o) => pushSharedData(o, myProfile);
  let restoreFromData = async (o) => {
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
      setPhotoCache((u) => ({
        ...u,
        ...o.photosData,
      }));
    }
    return true;
  };
  let initAuth = async () => {
    try {
      let o = await connectSupabase();
      let u = typeof location !== 'undefined' && location.hash ? location.hash : '';
      let c = typeof location !== 'undefined' && location.search ? location.search : '';
      let p = u + c;
      let m = p.includes('type=recovery');
      if (m) {
        setOnboardingStep((v) => (v != null ? 1 : v));
      }
      let x = p.includes('error=') || p.includes('error_code=');
      let w = p.includes('access_token') || p.includes('code=');
      o.auth.onAuthStateChange((v, k) => {
        if (v === 'PASSWORD_RECOVERY') {
          setPasswordRecovery(true);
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
        setAuthMessage({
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
        setPasswordRecovery(true);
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
        pullCloudData(_.id);
      }
    } catch {}
  };
  let saveNewPassword = async () => {
    if (newPassword.length < 6) {
      setAuthMessage({
        ok: false,
        text: 'Mot de passe : 6 caractères minimum.',
      });
      return;
    }
    setAuthBusy(true);
    setAuthMessage(null);
    try {
      let o = await connectSupabase();
      let { error } = await o.auth.updateUser({
        password: newPassword,
      });
      if (error) {
        throw error;
      }
      setNewPassword('');
      setPasswordRecovery(false);
      setAuthMessage({
        ok: true,
        text: 'Mot de passe modifié. Tu es connecté.',
      });
      let { data } = await o.auth.getSession();
      if (data?.session?.user) {
        setUser({
          id: data.session.user.id,
          email: data.session.user.email,
        });
        pullCloudData(data.session.user.id);
      }
    } catch (o) {
      setAuthMessage({
        ok: false,
        text: isSamePasswordError(o),
      });
    }
    setAuthBusy(false);
  };
  let loadLastBackupInfo = async (o, u) => {
    try {
      let { data } = await o.from('backups').select('updated_at').eq('user_id', u).maybeSingle();
      if (data) {
        setLastBackup({
          updated_at: data.updated_at,
        });
      }
    } catch {}
  };
  let signUpWithEmail = async () => {
    let o = authEmail.trim();
    let u = authPassword;
    if (!o || !u) {
      setAuthMessage({
        ok: false,
        text: 'Renseigne un email et un mot de passe.',
      });
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o)) {
      setAuthMessage({
        ok: false,
        text: 'Adresse email invalide.',
      });
      return;
    }
    if (u.length < 6) {
      setAuthMessage({
        ok: false,
        text: 'Mot de passe : 6 caractères minimum.',
      });
      return;
    }
    setAuthBusy(true);
    setAuthMessage(null);
    try {
      let c = await connectSupabase();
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
        setAuthMessage({
          ok: false,
          text: 'Cet email a déjà un compte. Connecte-toi, ou utilise « Mot de passe oublié ».',
        });
        setAuthBusy(false);
        return;
      }
      if (data.session && data.user) {
        setUser({
          id: data.user.id,
          email: data.user.email,
        });
        setAuthPassword('');
        syncLoadedRef.current = true;
        lastSyncedHashRef.current = '';
        setSyncReady(true);
        setSyncStatus('syncing');
        pushCloudData();
        setAuthMessage({
          ok: true,
          text: 'Compte créé. Tes données se synchronisent automatiquement.',
        });
      } else {
        setAuthPassword('');
        setAuthMessage({
          ok: true,
          text: `Compte cr\xE9\xE9. Un email de confirmation a \xE9t\xE9 envoy\xE9 \xE0 ${o}. Clique le lien, puis connecte-toi ici.`,
        });
      }
    } catch (c) {
      setAuthMessage({
        ok: false,
        text: isSamePasswordError(c),
      });
    }
    setAuthBusy(false);
  };
  let signIn = async () => {
    let o = authEmail.trim();
    let u = authPassword;
    if (!o || !u) {
      setAuthMessage({
        ok: false,
        text: 'Renseigne un email et un mot de passe.',
      });
      return;
    }
    setAuthBusy(true);
    setAuthMessage(null);
    try {
      let c = await connectSupabase();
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
      setAuthPassword('');
      pullCloudData(data.user.id);
      setAuthMessage({
        ok: true,
        text: 'Connecté.',
      });
    } catch (c) {
      setAuthMessage({
        ok: false,
        text: isSamePasswordError(c),
      });
    }
    setAuthBusy(false);
  };
  let sendPasswordReset = async () => {
    let o = authEmail.trim();
    if (!o) {
      setAuthMessage({
        ok: false,
        text: "Saisis ton email d'abord, puis retape « Mot de passe oublié ».",
      });
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o)) {
      setAuthMessage({
        ok: false,
        text: 'Adresse email invalide.',
      });
      return;
    }
    setAuthBusy(true);
    setAuthMessage(null);
    try {
      let u = await connectSupabase();
      let { error } = await u.auth.resetPasswordForEmail(o, {
        redirectTo: APP_URL,
      });
      if (error) {
        throw error;
      }
      setAuthMessage({
        ok: true,
        text: `Si un compte existe pour ${o}, un email de r\xE9initialisation vient d'\xEAtre envoy\xE9.`,
      });
    } catch (u) {
      setAuthMessage({
        ok: false,
        text: isSamePasswordError(u),
      });
    }
    setAuthBusy(false);
  };
  let resendConfirmation = async () => {
    let o = authEmail.trim();
    if (!o) {
      setAuthMessage({
        ok: false,
        text: "Saisis ton email d'abord.",
      });
      return;
    }
    setAuthBusy(true);
    setAuthMessage(null);
    try {
      let u = await connectSupabase();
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
      setAuthMessage({
        ok: true,
        text: `Nouvel email de confirmation envoy\xE9 \xE0 ${o}.`,
      });
    } catch (u) {
      setAuthMessage({
        ok: false,
        text: isSamePasswordError(u),
      });
    }
    setAuthBusy(false);
  };
  let signOutUser = async () => {
    try {
      await (await connectSupabase()).auth.signOut();
    } catch {}
    setUser(null);
    setLastBackup(null);
    setAuthMessage(null);
    setSyncReady(false);
    setSyncStatus('idle');
    syncLoadedRef.current = false;
    window.storage.delete('gymlog-synced-at').catch(() => {});
    window.storage.delete('gymlog-sync-fp').catch(() => {});
    setMyProfile(null);
    setFriendsList([]);
    setIncomingRequests([]);
    setOutgoingRequests([]);
    setFriendSearchResults([]);
    setFriendsView('list');
    setAthletes([]);
    setMyCoach(null);
    setCoachingOffers([]);
    setSentCoachingOffers([]);
    setAthleteSearchResults([]);
    setChatMessages([]);
    setUnreadCoachMessages(0);
    setSelectedAthlete(null);
    setAthleteData(null);
    setSpace('carnet');
    setTab('workout');
    setFriendActivity([]);
    unsubscribeFriendships();
    unsubscribeCoaching();
    unsubscribeChat();
    unsubscribeAssignments();
  };
  let resetLocalData = async () => {
    await signOutUser();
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
    setSignOutConfirmOpen(false);
  };
  let backupNow = async () => {
    if (user) {
      setAuthBusy(true);
      setAuthMessage(null);
      try {
        let o = await connectSupabase();
        let { data } = await o.auth.getSession();
        let c = data?.session?.user?.id;
        if (!c) {
          setAuthMessage({
            ok: false,
            text: 'Session expirée. Reconnecte-toi (Déconnexion puis Se connecter).',
          });
          setAuthBusy(false);
          return;
        }
        let p = await buildBackup();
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
        setLastBackup({
          updated_at: new Date().toISOString(),
        });
        setAuthMessage({
          ok: true,
          text: 'Sauvegarde envoyée dans le cloud.',
        });
      } catch (o) {
        setAuthMessage({
          ok: false,
          text: 'Échec de la sauvegarde : ' + (o?.message || 'réessaie.'),
        });
      }
      setAuthBusy(false);
    }
  };
  let restoreBackup = async () => {
    if (user) {
      setAuthBusy(true);
      setAuthMessage(null);
      try {
        let o = await connectSupabase();
        let { data, error } = await o
          .from('backups')
          .select('data, updated_at')
          .eq('user_id', user.id)
          .maybeSingle();
        if (error) {
          throw error;
        }
        if (!data || !data.data) {
          setAuthMessage({
            ok: false,
            text: 'Aucune sauvegarde trouvée dans le cloud.',
          });
          setAuthBusy(false);
          return;
        }
        await restoreFromData(data.data);
        setLastBackup({
          updated_at: data.updated_at,
        });
        setAuthMessage({
          ok: true,
          text: 'Données restaurées depuis le cloud.',
        });
      } catch (o) {
        setAuthMessage({
          ok: false,
          text: 'Échec de la restauration : ' + (o?.message || 'réessaie.'),
        });
      }
      setAuthBusy(false);
    }
  };
  let dataHash = () => {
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
  let pullCloudData = async (o) => {
    let zzPulled = false;
    try {
      setSyncStatus('syncing');
      let u = await connectSupabase();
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
          await restoreFromData(data.data);
          await window.storage.set('gymlog-synced-at', JSON.stringify(x)).catch(() => {});
          setLastBackup({
            updated_at: x,
          });
          zzPulled = true;
        }
      }
      let zzFp = zzPulled ? null : await loadStored('gymlog-sync-fp', null);
      syncLoadedRef.current = true;
      lastSyncedHashRef.current = zzFp;
      setSyncReady(true);
      setSyncStatus('synced');
      loadMyProfile(o);
    } catch {
      let zzFp = await loadStored('gymlog-sync-fp', null);
      syncLoadedRef.current = true;
      lastSyncedHashRef.current = zzFp ?? dataHash();
      setSyncReady(true);
      setSyncStatus('offline');
    }
  };
  let pushCloudData = async () => {
    if (user) {
      try {
        setSyncStatus('syncing');
        let zfp = dataHash();
        let o = await connectSupabase();
        let { data } = await o.auth.getSession();
        let c = data?.session?.user?.id;
        if (!c) {
          lastSyncedHashRef.current = null;
          setSyncStatus('offline');
          return;
        }
        let p = await buildBackup();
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
        setLastBackup({
          updated_at: m,
        });
        if (myProfile) {
          pushMySharedData(c);
        }
        if (myCoach) {
          pushCoachData(c);
        }
        setSyncStatus('synced');
      } catch {
        lastSyncedHashRef.current = null;
        setSyncStatus('offline');
      }
    }
  };
  let loadMyProfile = async (o) => {
    try {
      let u = await connectSupabase();
      let { data } = await u.from('profiles').select('username, avatar').eq('id', o).maybeSingle();
      if (data) {
        setMyProfile(data);
        setProfileDraft({
          username: data.username || '',
          avatar: data.avatar || '',
        });
        setTimeout(() => pushSharedData(o, data), 2500);
      } else {
        setMyProfile(null);
      }
      await loadFriends(o);
      subscribeFriendships(o);
      loadCoaching(o);
      subscribeCoaching(o);
      subscribeAssignments(o);
      applyCoachAssignments(o);
    } catch {}
  };
  let loadFriends = async (o) => {
    try {
      let u = await connectSupabase();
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
      setFriendsList(x);
      setIncomingRequests(w);
      setOutgoingRequests(N);
      loadFriendActivity(x);
    } catch {}
  };
  let subscribeFriendships = async (o) => {
    try {
      let u = await connectSupabase();
      if (friendshipsChannelRef.current) {
        try {
          u.removeChannel(friendshipsChannelRef.current);
        } catch {}
        friendshipsChannelRef.current = null;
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
            loadFriends(o);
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
            loadFriends(o);
            if (zzNotifR.current) {
              zzNotifR.current('friend', zp);
            }
          },
        )
        .subscribe();
      friendshipsChannelRef.current = c;
    } catch {}
  };
  let unsubscribeFriendships = async () => {
    if (friendshipsChannelRef.current) {
      try {
        (await connectSupabase()).removeChannel(friendshipsChannelRef.current);
      } catch {}
      friendshipsChannelRef.current = null;
    }
  };
  let saveProfile = async () => {
    if (!user) {
      return;
    }
    let o = (profileDraft.username || '').trim().toLowerCase().replace(/^@/, '');
    if (!/^[a-z0-9_.]{3,20}$/.test(o)) {
      setFriendsMessage({
        ok: false,
        text: 'Pseudo : 3 à 20 caractères (lettres, chiffres, _ ou .).',
      });
      return;
    }
    setSocialBusy(true);
    setFriendsMessage(null);
    try {
      let u = await connectSupabase();
      let { error } = await u.from('profiles').upsert(
        {
          id: user.id,
          username: o,
          avatar: profileDraft.avatar || null,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'id',
        },
      );
      if (error) {
        if ((error.message || '').toLowerCase().includes('duplicate') || error.code === '23505') {
          setFriendsMessage({
            ok: false,
            text: 'Ce pseudo est déjà pris, choisis-en un autre.',
          });
        } else {
          throw error;
        }
        setSocialBusy(false);
        return;
      }
      setMyProfile({
        username: o,
        avatar: profileDraft.avatar || null,
      });
      setFriendsMessage({
        ok: true,
        text: 'Profil enregistré.',
      });
      setFriendsView('list');
      setTab('profile');
      pushMySharedData(user.id);
    } catch (u) {
      setFriendsMessage({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
    }
    setSocialBusy(false);
  };
  let searchUsers = async () => {
    let o = friendSearch.trim().toLowerCase().replace(/^@/, '');
    if (o.length < 2) {
      setFriendSearchResults([]);
      return;
    }
    setSocialBusy(true);
    try {
      let u = await connectSupabase();
      let { data } = await u
        .from('profiles')
        .select('id, username, avatar')
        .ilike('username', `%${o}%`)
        .limit(15);
      let p = user?.id;
      let m = new Set([...friendsList, ...incomingRequests, ...outgoingRequests].map((x) => x.id));
      setFriendSearchResults(
        (data || [])
          .filter((x) => x.id !== p && !zzBlR.current.has(x.id))
          .map((x) => ({
            ...x,
            relation: m.has(x.id) ? 'known' : 'none',
          })),
      );
    } catch {}
    setSocialBusy(false);
  };
  let sendFriendRequest = async (o) => {
    if (user) {
      setSocialBusy(true);
      setFriendsMessage(null);
      try {
        let u = await connectSupabase();
        let { error } = await u.from('friendships').insert({
          requester: user.id,
          addressee: o,
          status: 'pending',
        });
        if (error) {
          if (error.code === '42501') {
            setFriendsMessage({
              ok: false,
              text: "Impossible d'envoyer la demande à cet utilisateur.",
            });
            setSocialBusy(false);
            return;
          }
          throw error;
        }
        setFriendsMessage({
          ok: true,
          text: 'Demande envoyée.',
        });
        await loadFriends(user.id);
        setFriendSearchResults((p) =>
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
        setFriendsMessage({
          ok: false,
          text: 'Erreur : ' + (u?.message || 'réessaie.'),
        });
      }
      setSocialBusy(false);
    }
  };
  let acceptFriendRequest = async (o) => {
    setSocialBusy(true);
    setFriendsMessage(null);
    try {
      let u = await connectSupabase();
      let { error } = await u
        .from('friendships')
        .update({
          status: 'accepted',
        })
        .eq('id', o);
      if (error) {
        throw error;
      }
      await loadFriends(user.id);
    } catch (u) {
      setFriendsMessage({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
    }
    setSocialBusy(false);
  };
  let removeFriendship = async (o) => {
    setSocialBusy(true);
    setFriendsMessage(null);
    try {
      let u = await connectSupabase();
      let { error } = await u.from('friendships').delete().eq('id', o);
      if (error) {
        throw error;
      }
      await loadFriends(user.id);
    } catch (u) {
      setFriendsMessage({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
    }
    setSocialBusy(false);
  };
  let zzLoadBl = async (o) => {
    try {
      let u = await connectSupabase();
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
    setSocialBusy(true);
    setFriendsMessage(null);
    try {
      let u = await connectSupabase();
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
      if (selectedFriend && selectedFriend.id === o.id) {
        setFriendsView('list');
        setSelectedFriend(null);
        setFriendData(null);
      }
      setFriendSearchResults((p) => p.filter((m) => m.id !== o.id));
      setAthleteSearchResults((p) => p.filter((m) => m.id !== o.id));
      setFriendsMessage({
        ok: true,
        text: 'Utilisateur bloqué.',
      });
      await loadFriends(user.id);
      await loadCoaching(user.id);
      setSocialBusy(false);
      return true;
    } catch (u) {
      setFriendsMessage({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
      setSocialBusy(false);
      return false;
    }
  };
  let zzUnblock = async (id) => {
    if (!user) {
      return;
    }
    setSocialBusy(true);
    setFriendsMessage(null);
    try {
      let u = await connectSupabase();
      let { error } = await u.from('blocks').delete().eq('blocker', user.id).eq('blocked', id);
      if (error) {
        throw error;
      }
      let n2 = new Set(zzBlR.current);
      n2.delete(id);
      zzBlR.current = n2;
      await zzLoadBl(user.id);
      setFriendsMessage({
        ok: true,
        text: 'Utilisateur débloqué.',
      });
    } catch (u) {
      setFriendsMessage({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
    }
    setSocialBusy(false);
  };
  let zzReport = async () => {
    let o = zzMod;
    let R = zzRep;
    if (!user || !o || !R || !R.reason) {
      return;
    }
    setSocialBusy(true);
    setFriendsMessage(null);
    try {
      let u = await connectSupabase();
      let { error } = await u.from('reports').insert({
        reporter: user.id,
        reported: o.id,
        reason: R.reason,
        details: (R.details || '').trim().slice(0, 500) || null,
      });
      if (error) {
        throw error;
      }
      setSocialBusy(false);
      if (R.block) {
        if (await zzBlock(o)) {
          setFriendsMessage({
            ok: true,
            text: 'Signalement envoyé, utilisateur bloqué.',
          });
        }
      } else {
        zzSetRep(null);
        zzSetMod(null);
        setFriendsMessage({
          ok: true,
          text: 'Signalement envoyé. Merci.',
        });
      }
    } catch (u) {
      setFriendsMessage({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
      setSocialBusy(false);
    }
  };
  let loadCoaching = async (o) => {
    try {
      let u = await connectSupabase();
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
      setAthletes(x);
      setMyCoach(_);
      setCoachingOffers(w);
      setSentCoachingOffers(N);
    } catch {}
  };
  let subscribeCoaching = async (o) => {
    try {
      let u = await connectSupabase();
      if (coachingChannelRef.current) {
        try {
          u.removeChannel(coachingChannelRef.current);
        } catch {}
        coachingChannelRef.current = null;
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
            loadCoaching(o);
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
            loadCoaching(o);
            if (zzNotifR.current) {
              zzNotifR.current('coaching', zp);
            }
          },
        )
        .subscribe();
      coachingChannelRef.current = c;
    } catch {}
  };
  let unsubscribeCoaching = async () => {
    if (coachingChannelRef.current) {
      try {
        (await connectSupabase()).removeChannel(coachingChannelRef.current);
      } catch {}
      coachingChannelRef.current = null;
    }
  };
  let searchAthletes = async () => {
    let o = athleteSearch.trim().toLowerCase().replace(/^@/, '');
    if (o.length < 2) {
      setAthleteSearchResults([]);
      return;
    }
    setCoachingBusy(true);
    try {
      let u = await connectSupabase();
      let { data } = await u
        .from('profiles')
        .select('id, username, avatar')
        .ilike('username', `%${o}%`)
        .limit(15);
      let p = user?.id;
      let m = new Set([...athletes, ...sentCoachingOffers].map((x) => x.id));
      setAthleteSearchResults(
        (data || [])
          .filter((x) => x.id !== p && !zzBlR.current.has(x.id))
          .map((x) => ({
            ...x,
            known: m.has(x.id),
          })),
      );
    } catch {}
    setCoachingBusy(false);
  };
  let proposeCoaching = async (o) => {
    if (user) {
      setCoachingBusy(true);
      setCoachingMessage(null);
      try {
        let u = await connectSupabase();
        let { error } = await u.from('coaching').insert({
          coach_id: user.id,
          athlete_id: o,
          status: 'pending',
          cadence: 'week',
        });
        if (error) {
          throw error;
        }
        setCoachingMessage({
          ok: true,
          text: 'Proposition envoyée. En attente de son accord.',
        });
        await loadCoaching(user.id);
        setAthleteSearchResults((p) =>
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
        setCoachingMessage({
          ok: false,
          text: 'Erreur : ' + (u?.message || 'réessaie.'),
        });
      }
      setCoachingBusy(false);
    }
  };
  let acceptCoaching = async (o) => {
    setCoachingBusy(true);
    setCoachingMessage(null);
    try {
      let u = await connectSupabase();
      let { error } = await u
        .from('coaching')
        .update({
          status: 'accepted',
        })
        .eq('id', o);
      if (error) {
        throw error;
      }
      setCoachOfferSheet(null);
      await loadCoaching(user.id);
      setTimeout(() => pushCoachData(user.id), 800);
    } catch (u) {
      setCoachingMessage({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
    }
    setCoachingBusy(false);
  };
  let declineCoaching = async (o) => {
    setCoachingBusy(true);
    setCoachingMessage(null);
    try {
      let u = await connectSupabase();
      let { error } = await u.from('coaching').delete().eq('id', o);
      if (error) {
        throw error;
      }
      setCoachOfferSheet(null);
      await loadCoaching(user.id);
    } catch (u) {
      setCoachingMessage({
        ok: false,
        text: 'Erreur : ' + (u?.message || 'réessaie.'),
      });
    }
    setCoachingBusy(false);
  };
  let updateCoachManages = async (o, u, c) => {
    try {
      let p = await connectSupabase();
      let x = {
        ...(athletes.find((w) => w.linkId === o)?.manages || {}),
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
          athlete_id: (athletes.find((w) => w.linkId === o) || {}).id,
          action: 'settings',
          program: {
            dietOn: c,
          },
        });
        if (error) {
          throw error;
        }
      }
      await loadCoaching(user.id);
    } catch {}
  };
  let updateCoachingCadence = async (o, u) => {
    try {
      await (
        await connectSupabase()
      )
        .from('coaching')
        .update({
          cadence: u,
        })
        .eq('id', o);
      await loadCoaching(user.id);
    } catch {}
  };
  let openFriend = async (o) => {
    setSelectedFriend(o);
    setFriendData(null);
    setFriendDataLoading(true);
    setFriendDataTab('workouts');
    setFriendPeriod('all');
    setFriendDateFilter('');
    setExpandedFriendWorkoutId(null);
    setFriendsView('friend');
    try {
      let u = await connectSupabase();
      let { data } = await u
        .from('shared_data')
        .select('payload, username, avatar, updated_at')
        .eq('user_id', o.id)
        .maybeSingle();
      if (data && data.payload) {
        setFriendData({
          ...data.payload,
          updated_at: data.updated_at,
        });
      } else {
        setFriendData({
          empty: true,
        });
      }
    } catch {
      setFriendData({
        error: true,
      });
    }
    setFriendDataLoading(false);
  };
  let loadFriendActivity = async (o) => {
    try {
      let u = o || friendsList;
      if (!u.length) {
        setFriendActivity([]);
        return;
      }
      let c = await connectSupabase();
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
      setFriendActivity(x);
    } catch {}
  };
  let copyFriendProgram = (o) => {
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
    setFriendsMessage({
      ok: true,
      text: `Programme \xAB ${o.name} \xBB copi\xE9 dans tes programmes.${zzNE.length ? ` Mat\xE9riel ajout\xE9 : ${zzNE.map((p) => p.l).join(', ')}.` : ''}`,
    });
  };
  let exportData = async () => {
    try {
      let o = {};
      for (let m of body.entries) {
        for (let x of m.photoKeys || []) {
          let w = photoCache[x];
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
  let importDataFile = (o) => {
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
          setPhotoCache((p) => ({
            ...p,
            ...c.photosData,
          }));
        }
        setProgramToast('ok');
      } catch {
        setProgramToast('err');
      }
      setTimeout(() => setProgramToast(null), 3500);
    };
    u.onerror = () => {
      setProgramToast('err');
      setTimeout(() => setProgramToast(null), 3500);
    };
    u.readAsText(o);
  };
  let clearAllData = () => {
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
    setPhotoCache({});
    setProgramNav({});
    setOpenedHistoryId(null);
    setEditingWeekReview(null);
    setLastOpenedExerciseId(null);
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
  let currentProgram = programs.find((o) => o.id === programNav.programId);
  let currentRoutine = currentProgram?.routines.find((o) => o.id === programNav.routineId);
  let coachingView =
    space === 'coaching' ? (tab === 'mycoach' ? 'coach' : 'athletes') : coachingTab;
  let coachManages = myCoach?.manages || {};
  let updatedCoachPrograms = programs.filter(
    (o) => o.fromCoach && o.coachUpdatedAt && o.coachUpdatedAt > ((seen.progs || {})[o.id] || 0),
  );
  let unreadAthleteTotal = Object.values(unreadAthleteMessages).reduce((o, u) => o + u, 0);
  let badges = {
    msgs: unreadCoachMessages,
    athMsgs: unreadAthleteTotal,
    progs: updatedCoachPrograms.length,
    requests: coachingOffers.length,
    friends: incomingRequests.length,
  };
  badges.coaching = badges.msgs + badges.athMsgs + badges.requests;
  badges.profile = badges.friends;
  badges.total = badges.coaching + badges.progs + badges.friends;
  let markSeen = (o) =>
    setSeen((u) => ({
      ...u,
      progs: {
        ...(u.progs || {}),
        [o]: Date.now(),
      },
    }));
  let myPrograms = programs.filter((o) => !o.solo && !o.forAthlete);
  let athletePrograms = programs.filter((o) => !o.solo && o.forAthlete);
  let followedProgram = myPrograms.find((o) => o.id === settings.followedProgramId) || null;
  let homePrograms = followedProgram ? [followedProgram] : myPrograms;
  let nextRoutine = (() => {
    let o = followedProgram;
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
  let soloSessions = programs
    .filter((o) => o.solo && o.routines[0])
    .map((o) => ({
      prog: o,
      routine: o.routines[0],
    }));
  let unusedFlag = false;
  let restLabelOf = (o) => {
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
  let renderExerciseCard = ({ ex: o, i: u }) => {
    let c = libraryExerciseOf(o);
    let p = c
      ? {
          kind: c.kind === 'cardio' ? 'cardio' : c.kind === 'timed' ? 'timed' : 'strength',
          cardioType: c.cardioType,
        }
      : exerciseInfoByName(o.name);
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
        prevSets={prevSetsOf(o)}
        unit={weightUnit}
        showRpe={settings.showRpe}
        restLabel={restLabelOf(o)}
        permNote={zzNoteGet(o)}
        lastNote={lastNoteOf(o)}
        prBest={p.kind === 'strength' ? xx(o) : 0}
        prInfo={p.kind === 'strength' ? prInfoOf(o) : null}
        lpProps={
          activeSession.exercises.length > 1 ? longPressProps(() => setReorderMode('workout')) : {}
        }
        onOpenMenu={() =>
          setExerciseSheet({
            type: 'workout',
            index: u,
          })
        }
        onOpenNote={() =>
          setExerciseSheet({
            type: 'workout',
            index: u,
            focus: 'note',
          })
        }
        onUpdateSet={(x, w) => updateSet(u, x, w)}
        onToggleSet={(x) => toggleSetDone(u, x)}
        onAddSet={() => addSet(u)}
        onRemoveLastSet={() => removeLastSet(u)}
      />
    );
  };

  let programsScreen;
  let exerciseView = exerciseDraft;
  let openExercise = (o) => {
    let u = exercises.find((c) => c.id === o);
    if (u) {
      setExerciseDraft({
        ...u,
      });
      setExerciseNoteDraft(zzNoteGet(u));
      setExerciseDirty(false);
      setExerciseHistoryFilter('all');
      setExerciseHistoryLimit(10);
      setLastOpenedExerciseId(o);
    }
  };
  let updateExerciseDraft = (o) => {
    setExerciseDraft((u) => ({
      ...u,
      ...(typeof o == 'function' ? o(u) : o),
    }));
    setExerciseDirty(true);
  };
  let saveExerciseDraft = () => {
    if (exerciseDraft) {
      if (
        zzRelink(exerciseDraft.id, {
          ...exerciseDraft,
          name: cleanName(exerciseDraft.name),
        })
      ) {
        zzNoteSet(exerciseDraft.id, exerciseNoteDraft);
        setExerciseDirty(false);
        setLastOpenedExerciseId(null);
        setExerciseDraft(null);
      } else {
        zzWarn(
          zzIsS(exerciseDraft)
            ? 'Un autre exercice porte déjà ce nom avec ce matériel.'
            : 'Un autre exercice porte déjà ce nom.',
        );
      }
    }
  };
  let closeExercise = () => {
    if (exerciseDirty) {
      setUnsavedChangesOpen(true);
      return;
    }
    setLastOpenedExerciseId(null);
    setExerciseDraft(null);
  };
  if (exerciseView) {
    let o = exerciseStatsOf(
      exercises.some((zq) => zq.id === exerciseView.id) ? '#' + exerciseView.id : exerciseView,
    );
    let u = exerciseView.kind === 'cardio';
    let c = exerciseView.kind === 'timed';
    let zzDup =
      !String(exerciseView.name || '').trim() ||
      (() => {
        let zo = exercises.find((zq) => zq.id === exerciseView.id);
        return (
          (!zo ||
            norm(String(zo.name || '')) !== norm(String(exerciseView.name || '')) ||
            (zo.equip || null) !== (exerciseView.equip || null) ||
            (zo.kind || 'strength') !== (exerciseView.kind || 'strength')) &&
          !!zzClash(exerciseView)
        );
      })();
    programsScreen = (
      <ExerciseDetailScreen
        c={c}
        exerciseDirty={exerciseDirty}
        exerciseHistoryLimit={exerciseHistoryLimit}
        exerciseDraft={exerciseDraft}
        exercises={exercises}
        history={history}
        unsavedChangesOpen={unsavedChangesOpen}
        setUnsavedChangesOpen={setUnsavedChangesOpen}
        updateExerciseDraft={updateExerciseDraft}
        setExerciseHistoryFilter={setExerciseHistoryFilter}
        weightUnit={weightUnit}
        setExerciseDirty={setExerciseDirty}
        exerciseView={exerciseView}
        o={o}
        muscleOptions={muscleOptions}
        setExerciseDraft={setExerciseDraft}
        addMuscle={addMuscle}
        setExercises={setExercises}
        exerciseHistoryFilter={exerciseHistoryFilter}
        u={u}
        exerciseNoteDraft={exerciseNoteDraft}
        setLastOpenedExerciseId={setLastOpenedExerciseId}
        setExerciseHistoryLimit={setExerciseHistoryLimit}
        setExerciseNoteDraft={setExerciseNoteDraft}
        closeExercise={closeExercise}
        saveExerciseDraft={saveExerciseDraft}
        zzAddEq={zzAddEq}
        zzChart={zzChart}
        zzClash={zzClash}
        zzDup={zzDup}
        zzEqAll={zzEqAll}
        zzFreeze={zzFreeze}
        zzIsS={zzIsS}
        zzM={zzM}
        zzSel={zzSel}
        zzSetSel={zzSetSel}
      />
    );
  } else if (currentRoutine && currentProgram) {
    programsScreen = (
      <RoutineScreen
        updateProgram={updateProgram}
        setProgramNav={setProgramNav}
        setReorderMode={setReorderMode}
        updateRoutine={updateRoutine}
        swipeProps={swipeProps}
        currentProgram={currentProgram}
        exerciseInfoByName={exerciseInfoByName}
        addExerciseOpen={addExerciseOpen}
        setExercises={setExercises}
        settings={settings}
        shareProgram={shareProgram}
        muscleBreakdownOf={muscleBreakdownOf}
        setAddExerciseOpen={setAddExerciseOpen}
        currentRoutine={currentRoutine}
        startSession={startSession}
        setExerciseSheet={setExerciseSheet}
        longPressProps={longPressProps}
        zzAddEqFor={zzAddEqFor}
        zzAddExFor={zzAddExFor}
        zzAddMuFor={zzAddMuFor}
        zzEqFor={zzEqFor}
        zzExFor={zzExFor}
        zzLibR={zzLibR}
        zzMuFor={zzMuFor}
        zzNoteGet={zzNoteGet}
        zzRecOf={zzRecOf}
        zzRtEd={zzRtEd}
        zzSetCopy={zzSetCopy}
        zzSetRtEd={zzSetRtEd}
      />
    );
  } else if (currentProgram) {
    programsScreen = (
      <ProgramScreen
        setNewRoutineDay={setNewRoutineDay}
        updateProgram={updateProgram}
        setProgramNav={setProgramNav}
        newRoutineName={newRoutineName}
        setReorderMode={setReorderMode}
        programsView={programsView}
        setProgramsView={setProgramsView}
        setCoachingTab={setCoachingTab}
        newRoutineDay={newRoutineDay}
        athletes={athletes}
        setProgramNameDraft={setProgramNameDraft}
        swipeProps={swipeProps}
        openAthlete={openAthlete}
        currentProgram={currentProgram}
        setPrograms={setPrograms}
        setSettings={setSettings}
        setSpace={setSpace}
        setTab={setTab}
        settings={settings}
        setNewRoutineName={setNewRoutineName}
        shareProgram={shareProgram}
        muscleBreakdownOf={muscleBreakdownOf}
        longPressProps={longPressProps}
        setLibraryTab={setLibraryTab}
        programNameDraft={programNameDraft}
      />
    );
  } else {
    let o = norm(exerciseSearch);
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
      muscleOptions.forEach((x) => {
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
      let x = exerciseUseCount.get(zzKeyOf(m)) || 0;
      return (
        <SwipeToDelete
          key={m.id}
          {...swipeProps('exo-' + m.id)}
          onDelete={() => {
            zzFreeze([m.id]);
            setExercises((w) => w.filter((N) => N.id !== m.id));
          }}
        >
          <button
            onClick={() => openExercise(m.id)}
            className="w-full flex items-center justify-between py-3 hl-b text-left active-dim"
          >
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
                    ? `Dur\xE9e${m.muscle && m.muscle !== 'autre' ? ` \xB7 ${muscleLabel(m.muscle)}` : ''}`
                    : m.kind === 'rotation'
                      ? `Roulement \xB7 ${muscleLabel(m.muscle)} \xB7 ${(m.items || []).length} exos`
                      : `${muscleLabel(m.muscle)} \xB7 ${equipLabel(m.equip)}`}
                {x > 0 ? ` \xB7 ${x} s\xE9ance${x > 1 ? 's' : ''}` : ''}
              </div>
            </div>
            <ChevronRightIcon size={16} className="faint shrink-0" />
          </button>
        </SwipeToDelete>
      );
    };
    programsScreen = (
      <ProgramsListScreen
        setProgramNav={setProgramNav}
        createSoloSession={createSoloSession}
        setProgramToast={setProgramToast}
        c={c}
        libraryTab={libraryTab}
        exercises={exercises}
        myPrograms={myPrograms}
        openExercise={openExercise}
        setSpaceSwitcherOpen={setSpaceSwitcherOpen}
        newExerciseFormOpen={newExerciseFormOpen}
        markSeen={markSeen}
        newProgramName={newProgramName}
        rotationEditorOpen={rotationEditorOpen}
        setRotationEditorOpen={setRotationEditorOpen}
        swipeProps={swipeProps}
        muscleOptions={muscleOptions}
        p={p}
        setImportCode={setImportCode}
        setNewProgramName={setNewProgramName}
        soloSessions={soloSessions}
        addMuscle={addMuscle}
        badges={badges}
        seen={seen}
        setExercises={setExercises}
        setPrograms={setPrograms}
        settings={settings}
        u={u}
        setNewExerciseFormOpen={setNewExerciseFormOpen}
        user={user}
        setExerciseSearch={setExerciseSearch}
        newSoloSessionName={newSoloSessionName}
        exerciseSearch={exerciseSearch}
        setNewSoloSessionName={setNewSoloSessionName}
        setLibraryTab={setLibraryTab}
        setImportSheetOpen={setImportSheetOpen}
        zzAddEq={zzAddEq}
        zzEqAll={zzEqAll}
        zzExoMus={zzExoMus}
        zzFlt={zzFlt}
        zzSetExoMus={zzSetExoMus}
      />
    );
  }
  let lastWeightEntry = weightEntries[0];
  let previousWeightEntry = weightEntries[1];
  let weightChange =
    lastWeightEntry && previousWeightEntry
      ? lastWeightEntry.weight - previousWeightEntry.weight
      : null;
  let bodyEntryDays = new Set(body.entries.map((o) => startOfDay(o.date)));
  let visibleBodyEntries = bodySelectedDay
    ? body.entries.filter((o) => startOfDay(o.date) === bodySelectedDay)
    : body.entries;
  let bodyPage = (
    <div className="pb-32">
      <ScreenHeader
        title="Mesures"
        right={
          <button
            onClick={() => setBodyCalendarOpen(!bodyCalendarOpen)}
            className={`p-2 active-dim ${bodyCalendarOpen || bodySelectedDay ? 'acc' : 'sub'}`}
            aria-label="Calendrier"
          >
            <CalendarDaysIcon size={19} />
          </button>
        }
      />
      <div className="px-5">
        {bodyCalendarOpen && (
          <MonthCalendar
            month={bodyCalendarMonth}
            onMonth={setBodyCalendarMonth}
            selected={bodySelectedDay}
            onSelect={setBodySelectedDay}
            marks={bodyEntryDays}
          />
        )}
        <div className="card p-4 mb-5">
          {lastWeightEntry ? (
            <div className="flex items-end justify-between mb-1">
              <div>
                <span className="data text-4xl leading-none">{lastWeightEntry.weight}</span>
                <span className="data text-lg sub ml-1">{weightUnit}</span>
                {weightChange != null && weightChange !== 0 && (
                  <span className={`text-xs ml-2 ${weightChange > 0 ? 'sub' : 'acc'}`}>
                    {weightChange > 0 ? '+' : ''}
                    {Math.round(weightChange * 10) / 10}
                  </span>
                )}
              </div>
              <span className="text-[11px] faint">{formatShortDate(lastWeightEntry.date)}</span>
            </div>
          ) : (
            <p className="text-[13px] sub">Aucun relevé pour l'instant.</p>
          )}
          <Sparkline
            values={[...weightEntries]
              .slice(0, 24)
              .reverse()
              .map((o) => o.weight)}
          />
          {Object.keys(measureHistory).length > 0 && (
            <div className="grid grid-cols-3 gap-x-3 gap-y-2 mt-3 hl-t pt-3">
              {BODY_MEASURES.filter((o) => measureHistory[o.id] != null).map((o) => (
                <div key={o.id}>
                  <div className="text-[10px] sub">{o.l}</div>
                  <div className="data text-base">
                    {measureHistory[o.id]}
                    <span className="text-[10px] sub ml-0.5">cm</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {!bodyFormOpen && (
          <button
            onClick={() => openNewBodyEntry()}
            className="card w-full py-3.5 text-[14px] font-medium acc active-dim mb-5"
          >
            + Nouveau relevé
          </button>
        )}
        {bodyFormOpen && bodyEntryDraft && (
          <div className="card p-4 mb-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold tracking-tight">
                {bodyEntryDraft.editId
                  ? 'Modifier le relevé'
                  : bodyEntryDraft.weekly
                    ? 'Relevé de la semaine'
                    : 'Nouveau relevé'}
              </h2>
              {!bodyEntryDraft.weekly && (
                <input
                  type="date"
                  value={bodyEntryDraft.date}
                  onChange={(o) =>
                    setBodyEntryDraft((u) => ({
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
            {bodyEntryDraft.weekly ? (
              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <span className="lbl">Pesées de la semaine</span>
                  {(() => {
                    let o = (bodyEntryDraft.weighins || [])
                      .map((c) => parseFloat(String(c.weight).replace(',', '.')))
                      .filter((c) => c > 0);
                    if (o.length < 1) {
                      return <span className="text-[10px] faint">min. 2 pesées</span>;
                    }
                    let u = Math.round((o.reduce((c, p) => c + p, 0) / o.length) * 10) / 10;
                    return (
                      <span className="text-[11px] sub">
                        {'Moyenne '}
                        <span className="data text-[15px] acc">{u}</span> {weightUnit}
                      </span>
                    );
                  })()}
                </div>
                <div className="space-y-1.5">
                  {(bodyEntryDraft.weighins || []).map((o, u) => (
                    <div key={u} className="flex items-center gap-2">
                      <input
                        type="date"
                        value={o.date}
                        onChange={(c) =>
                          setBodyEntryDraft((p) => ({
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
                          setBodyEntryDraft((p) => ({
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
                        placeholder={weightUnit}
                        className="w-20 shrink-0"
                      />
                      {bodyEntryDraft.weighins.length > 2 && (
                        <button
                          onClick={() =>
                            setBodyEntryDraft((c) => ({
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
                    setBodyEntryDraft((o) => ({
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
                  value={bodyEntryDraft.weight}
                  onChange={(o) =>
                    setBodyEntryDraft((u) => ({
                      ...u,
                      weight: o,
                    }))
                  }
                  placeholder={weightUnit}
                  className="w-24"
                />
                <span className="text-xs sub">{weightUnit}</span>
              </div>
            )}
            <div>
              <div className="lbl mb-1.5">Nutrition (optionnel)</div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="text-[10px] sub mb-1">Calories (kcal)</div>
                  <NumberInput
                    value={bodyEntryDraft.nutrition?.kcal ?? ''}
                    onChange={(o) =>
                      setBodyEntryDraft((u) => ({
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
                    value={bodyEntryDraft.nutrition?.prot ?? ''}
                    onChange={(o) =>
                      setBodyEntryDraft((u) => ({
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
                    value={bodyEntryDraft.nutrition?.carb ?? ''}
                    onChange={(o) =>
                      setBodyEntryDraft((u) => ({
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
                    value={bodyEntryDraft.nutrition?.fat ?? ''}
                    onChange={(o) =>
                      setBodyEntryDraft((u) => ({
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
                      value={bodyEntryDraft.vals[o.id] ?? ''}
                      onChange={(u) =>
                        setBodyEntryDraft((c) => ({
                          ...c,
                          vals: {
                            ...c.vals,
                            [o.id]: u,
                          },
                        }))
                      }
                      placeholder={
                        measureHistory[o.id] != null ? String(measureHistory[o.id]) : '—'
                      }
                      className="w-full"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="lbl mb-1.5">Note (optionnel)</div>
              <textarea
                value={bodyEntryDraft.note ?? ''}
                onChange={(o) =>
                  setBodyEntryDraft((u) => ({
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
                  <span className="text-[9px] sub">{photoUploading ? '…' : 'Ajouter'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(o) => {
                      addBodyPhoto(o.target.files?.[0]);
                      o.target.value = '';
                    }}
                  />
                </label>
                {bodyEntryDraft.photoKeys.map((o) => (
                  <div
                    key={o}
                    className="relative w-16 h-16 rounded-xl overflow-hidden"
                    style={{
                      background: 'var(--surface2)',
                    }}
                  >
                    {photoCache[o] && (
                      <img src={photoCache[o]} alt="" className="w-full h-full object-cover" />
                    )}
                    <button
                      onClick={() => removeDraftPhoto(o)}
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
              {bodyEntryDraft.editId && (
                <ConfirmButton
                  onConfirm={() =>
                    deleteEditedBodyEntry(body.entries.find((o) => o.id === bodyEntryDraft.editId))
                  }
                  className="text-[12px] faint px-2 py-2 mr-auto"
                  label="Supprimer ce relevé ?"
                >
                  Supprimer
                </ConfirmButton>
              )}
              <button onClick={cancelBodyEntry} className="text-[13px] sub px-3 py-2">
                Annuler
              </button>
              <button onClick={saveBodyEntry} className="btn-ac px-5 py-2.5">
                Enregistrer
              </button>
            </div>
          </div>
        )}
        {bodySelectedDay && (
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-[12px] sub">{formatLongDate(bodySelectedDay)}</span>
            <button
              onClick={() => setBodySelectedDay(null)}
              className="text-[12px] acc font-medium"
            >
              Tout afficher
            </button>
          </div>
        )}
        <div className="space-y-3">
          {visibleBodyEntries.length === 0 && (
            <p className="text-[13px] faint text-center py-6">
              {bodySelectedDay
                ? 'Aucun relevé ce jour-là.'
                : 'Tes relevés (poids, photos, mensurations) apparaîtront ici, groupés par date.'}
            </p>
          )}
          {visibleBodyEntries.map((o) => (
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
                        {weightUnit}
                        {o.weighins ? ' · moy.' : ''}
                      </span>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => openBodyEntry(o)}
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
                      onClick={() => setPhotoToDelete(u)}
                      className="w-16 h-16 rounded-xl overflow-hidden"
                      style={{
                        background: 'var(--surface2)',
                      }}
                    >
                      {photoCache[u] ? (
                        <img src={photoCache[u]} alt="" className="w-full h-full object-cover" />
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
  let workoutDays = new Set(history.map((o) => startOfDay(o.date)));
  let reviewedWeeks = new Set(reviews.map((o) => o.weekStart));
  let filteredHistory = historyDayFilter
    ? history.filter((o) => startOfDay(o.date) === historyDayFilter)
    : historyWeekFilter != null
      ? history.filter((o) => startOfWeek(o.date) === historyWeekFilter)
      : history;
  let visibleReviewWeeks = historyDayFilter
    ? reviewWeeks.filter((o) => o === startOfWeek(historyDayFilter))
    : reviewWeeks;
  let historyList = (
    <div>
      {filteredHistory.length === 0 && (
        <p className="text-[13px] faint text-center mt-10 leading-relaxed">
          {historyDayFilter
            ? 'Aucune séance ce jour-là.'
            : "Aucune séance enregistrée pour l'instant."}
        </p>
      )}
      {filteredHistory.map((o) => {
        let u = o.exercises.reduce((p, m) => p + m.sets.length, 0);
        let c = sessionVolume(o);
        return (
          <div key={o.id} className="hl-b">
            <button
              onClick={() => setOpenedHistoryId(o.id)}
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
                      {Math.round(c).toLocaleString(locale())} {weightUnit}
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
  let openedHistorySession = openedHistoryId ? history.find((o) => o.id === openedHistoryId) : null;
  let historySessionPage =
    openedHistorySession &&
    (() => {
      let o = openedHistorySession;
      let u = o.exercises.reduce((m, x) => m + x.sets.length, 0);
      let c = sessionVolume(o);
      let p = editingHistoryReviewId === o.id;
      return (
        <div className="px-5 pt-5 pb-32">
          <button
            onClick={() => {
              setOpenedHistoryId(null);
              setEditingHistoryReviewId(null);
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
                l: c > 0 ? `Volume ${weightUnit}` : 'Volume',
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
              <HistoryExerciseRow key={x} ex={m} unit={weightUnit} />
            ))}
          </div>
          {settings.reviewsOn && (
            <div className="mb-5">
              {p ? (
                <div className="card p-4">
                  <div className="lbl mb-1.5">Bilan de séance</div>
                  <textarea
                    value={historyReviewDraft}
                    onChange={(m) => setHistoryReviewDraft(m.target.value)}
                    rows={4}
                    className="tinput w-full resize-none"
                    placeholder="Ressenti, points à retravailler…"
                  />
                  <div className="flex justify-end gap-2 mt-2">
                    <button
                      onClick={() => setEditingHistoryReviewId(null)}
                      className="text-[13px] sub px-3 py-2"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={() => {
                        setHistory((m) =>
                          m.map((x) =>
                            x.id === o.id
                              ? {
                                  ...x,
                                  review: historyReviewDraft.trim() || null,
                                }
                              : x,
                          ),
                        );
                        setEditingHistoryReviewId(null);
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
                        setEditingHistoryReviewId(o.id);
                        setHistoryReviewDraft(o.review);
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
                    setEditingHistoryReviewId(o.id);
                    setHistoryReviewDraft('');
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
                setOpenedHistoryId(null);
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
  let saveMonthReview = () => {
    let o = {};
    MONTH_REVIEW_FIELDS.forEach((u) => {
      let c = (monthReviewDraft[u.id] || '').trim();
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
    setMonthReviewDraft({});
  };
  let openMonthReview = (o) => {
    let u = monthReviews.find((c) => c.monthStart === o);
    setMonthReviewDraft(
      u
        ? {
            ...u.fields,
          }
        : {},
    );
    z(o);
  };
  let reviewMonths = (() => {
    let o = new Set([startOfMonth(Date.now())]);
    monthReviews.forEach((u) => o.add(u.monthStart));
    return [...o].sort((u, c) => c - u);
  })();
  let monthReviewPage = (
    <div className="space-y-3">
      {reviewMonths.map((o) => {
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
                  {N != null && _ != null && N !== _ ? ` \xB7 ${N} \u2192 ${_} ${weightUnit}` : ''}
                </div>
              </div>
              {!c && (u || p) && (
                <button
                  onClick={() => openMonthReview(o)}
                  className="text-[13px] font-medium acc shrink-0 py-1"
                >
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
                      value={monthReviewDraft[v.id] || ''}
                      onChange={(k) =>
                        setMonthReviewDraft((P) => ({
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
                  <button onClick={saveMonthReview} className="btn-ac flex-1 py-2.5">
                    Enregistrer
                  </button>
                  <button
                    onClick={() => {
                      z(null);
                      setMonthReviewDraft({});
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
  let weekReviewsPage = (
    <div className="space-y-3">
      {visibleReviewWeeks.length === 0 && (
        <p className="text-[13px] faint text-center py-6">Aucun bilan pour cette période.</p>
      )}
      {visibleReviewWeeks.map((o) => {
        let u = reviews.find((x) => x.weekStart === o);
        let c = statsForWeek(o);
        let p = editingWeekReview === o;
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
                      {Math.round(c.vol).toLocaleString(locale())} {weightUnit}
                      <span className="faint">{' · '}</span>
                      {formatDuration(c.dur)}
                    </>
                  )}
                </div>
              </div>
              {!p && (u || m) && (
                <button
                  onClick={() => openWeekReview(o)}
                  className="text-[13px] font-medium acc shrink-0 py-1"
                >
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
                      value={weekReviewDraft[x.id] || ''}
                      onChange={(w) =>
                        setWeekReviewDraft((N) => ({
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
                        setEditingWeekReview(null);
                      }}
                      className="text-[12px] faint px-2 py-2 mr-auto"
                      label="Supprimer ce bilan ?"
                    >
                      Supprimer
                    </ConfirmButton>
                  )}
                  <button
                    onClick={() => {
                      setEditingWeekReview(null);
                      setWeekReviewDraft({});
                    }}
                    className="text-[13px] sub px-3 py-2"
                  >
                    Annuler
                  </button>
                  <button onClick={saveWeekReview} className="btn-ac px-5 py-2.5">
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
  let historyPage = historySessionPage || (
    <div className="pb-32">
      <ScreenHeader
        title="Historique"
        right={
          <>
            <button
              onClick={() => {
                if (!historyFilterOpen) {
                  setHistoryWeekFilter(null);
                }
                setHistoryFilterOpen(!historyFilterOpen);
              }}
              className={`p-2 active-dim ${historyFilterOpen || historyDayFilter || historyWeekFilter != null ? 'acc' : 'sub'}`}
              aria-label="Calendrier"
            >
              <CalendarDaysIcon size={19} />
            </button>
          </>
        }
      />
      <div className="px-5">
        {historyFilterOpen && (
          <MonthCalendar
            month={calendarMonth}
            onMonth={setCalendarMonth}
            selected={historyDayFilter}
            onSelect={(o) => {
              setHistoryDayFilter(o);
              if (o != null) {
                setHistoryWeekFilter(null);
              }
            }}
            marks={workoutDays}
          />
        )}
        {historyDayFilter && (
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-[12px] sub">{formatLongDate(historyDayFilter)}</span>
            <button
              onClick={() => setHistoryDayFilter(null)}
              className="text-[12px] acc font-medium"
            >
              Tout afficher
            </button>
          </div>
        )}
        {!historyDayFilter && historyWeekFilter != null && (
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-[12px] sub">
              {weekLabel(historyWeekFilter)}
              {historyWeekFilter === startOfWeek(Date.now()) ? ' · en cours' : ''}
            </span>
            <button
              onClick={() => setHistoryWeekFilter(null)}
              className="text-[12px] acc font-medium"
            >
              Tout afficher
            </button>
          </div>
        )}
        {historyList}
      </div>
    </div>
  );
  let pickAvatar = async (o) => {
    if (o) {
      try {
        let u = await cropSquareImage(o);
        setProfileDraft((c) => ({
          ...c,
          avatar: u,
        }));
      } catch {}
    }
  };

  let accountPage = (
    <>
      <div className="lbl mb-2 flex items-center gap-1.5">
        <CloudIcon size={13} className="acc" />
        {' Cloud'}
      </div>
      <div className="card p-4 mb-7">
        {passwordRecovery ? (
          <>
            <p className="text-[11.5px] sub mb-3 leading-relaxed">
              Choisis ton nouveau mot de passe.
            </p>
            <input
              type="password"
              value={newPassword}
              onChange={(o) => setNewPassword(o.target.value)}
              placeholder="Nouveau mot de passe (6+ caractères)"
              className="tinput w-full mb-3"
            />
            {authMessage && (
              <p
                className="text-[12px] mb-2"
                style={{
                  color: authMessage.ok ? 'var(--ac)' : '#E5484D',
                }}
              >
                {authMessage.text}
              </p>
            )}
            <div className="flex gap-2">
              <button
                onClick={saveNewPassword}
                disabled={authBusy}
                className="btn-ac flex-1 py-2.5 disabled:opacity-50"
              >
                {authBusy ? '…' : 'Valider le nouveau mot de passe'}
              </button>
              <button
                onClick={() => {
                  setPasswordRecovery(false);
                  setNewPassword('');
                  setAuthMessage(null);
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
                onClick={() => setSignOutConfirmOpen(true)}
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
              {syncStatus === 'syncing' ? (
                <>
                  <CloudIcon size={14} className="acc" />
                  <span className="text-[12px] sub">Synchronisation…</span>
                </>
              ) : syncStatus === 'offline' || syncStatus === 'error' ? (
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
            {lastBackup && lastBackup.updated_at && (
              <p className="text-[11px] faint mb-1">
                {'Dernière synchro : '}
                {new Date(lastBackup.updated_at).toLocaleString(locale(), {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            )}
            {authMessage && (
              <p
                className="text-[12px]"
                style={{
                  color: authMessage.ok ? 'var(--ac)' : '#E5484D',
                }}
              >
                {authMessage.text}
              </p>
            )}
          </>
        ) : authMode === 'signin' ? (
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
              value={authEmail}
              onChange={(o) => setAuthEmail(o.target.value)}
              placeholder="Email"
              className="tinput w-full mb-2"
            />
            <input
              type="password"
              value={authPassword}
              onChange={(o) => setAuthPassword(o.target.value)}
              placeholder="Mot de passe"
              className="tinput w-full mb-1"
            />
            <button
              onClick={sendPasswordReset}
              disabled={authBusy}
              className="text-[12px] sub active-dim py-1 mb-2"
            >
              Mot de passe oublié ?
            </button>
            {authMessage && (
              <p
                className="text-[12px] mb-2 leading-snug"
                style={{
                  color: authMessage.ok ? 'var(--ac)' : '#E5484D',
                }}
              >
                {authMessage.text}
              </p>
            )}
            <button
              onClick={signIn}
              disabled={authBusy}
              className="btn-ac w-full py-3 disabled:opacity-50 mb-3"
            >
              {authBusy ? '…' : 'Se connecter'}
            </button>
            <div className="text-center text-[12.5px] sub">
              Pas encore de compte ?{' '}
              <button
                onClick={() => {
                  setAuthMode('signup');
                  setAuthMessage(null);
                  setAuthPassword('');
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
              value={authEmail}
              onChange={(o) => setAuthEmail(o.target.value)}
              placeholder="Email"
              className="tinput w-full mb-2"
            />
            <input
              type="password"
              value={authPassword}
              onChange={(o) => setAuthPassword(o.target.value)}
              placeholder="Mot de passe (6+ caractères)"
              className="tinput w-full mb-2"
            />
            {authMessage && (
              <p
                className="text-[12px] mb-2 leading-snug"
                style={{
                  color: authMessage.ok ? 'var(--ac)' : '#E5484D',
                }}
              >
                {authMessage.text}
              </p>
            )}
            <button
              onClick={signUpWithEmail}
              disabled={authBusy}
              className="btn-ac w-full py-3 disabled:opacity-50 mb-3"
            >
              {authBusy ? '…' : 'Créer mon compte'}
            </button>
            <div className="text-center text-[12.5px] sub">
              Déjà un compte ?{' '}
              <button
                onClick={() => {
                  setAuthMode('signin');
                  setAuthMessage(null);
                  setAuthPassword('');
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
  let thisWeekStart = startOfWeek(Date.now());
  let thisWeekReview = reviews.find((o) => o.weekStart === thisWeekStart);
  let latestSession = history[0];

  let exerciseSheetView = null;
  if (exerciseSheet) {
    let o = exerciseSheet.type === 'workout';
    let u = o
      ? activeSession?.exercises[exerciseSheet.index]
      : currentRoutine?.exercises[exerciseSheet.index];
    if (u) {
      let c = exerciseInfoByName(u.name).kind === 'cardio';
      let p = exerciseInfoByName(u.name).kind === 'timed';
      let m = (N) => {
        if (o) {
          updateSessionExercise(exerciseSheet.index, N);
        } else {
          updateRoutine(currentProgram.id, currentRoutine.id, (_) => ({
            ..._,
            exercises: _.exercises.map((v, k) =>
              k === exerciseSheet.index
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
          removeSessionExercise(exerciseSheet.index);
        } else {
          updateRoutine(currentProgram.id, currentRoutine.id, (N) => ({
            ...N,
            exercises: N.exercises.filter((_, v) => v !== exerciseSheet.index),
          }));
          setExerciseSheet(null);
        }
      };
      let w = o ? activeSession.exercises.length : currentRoutine.exercises.length;
      exerciseSheetView = (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => setExerciseSheet(null)}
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
                onClick={() => setExerciseSheet(null)}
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
                          muscles={muscleOptions}
                          value={N.muscle}
                          onChange={(k) =>
                            _({
                              muscle: k,
                            })
                          }
                          onAddMuscle={addMuscle}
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
                  setExerciseSheet(null);
                  setReorderMode(o ? 'workout' : 'routine');
                }}
                className="w-full flex items-center gap-2 py-3 hl-b text-[14px] text-left active-dim"
              >
                <ArrowUpDownIcon size={15} className="faint" />
                {' Réorganiser les exercices'}
              </button>
            )}
            {exerciseSheet.index > 0 && (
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
                          setExRestMinDraft('');
                          setExRestSecDraft('');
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
                          setExRestMinDraft('');
                          setExRestSecDraft('');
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
                        value={exRestMinDraft}
                        placeholder="0"
                        onChange={(v) => {
                          setExRestMinDraft(v.target.value);
                          N(v.target.value, exRestSecDraft);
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
                        value={exRestSecDraft}
                        placeholder="0"
                        onChange={(v) => {
                          setExRestSecDraft(v.target.value);
                          N(exRestMinDraft, v.target.value);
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
                    if (!!N && exerciseSheet?.focus === 'note' && !noteFocusHandled.current) {
                      noteFocusHandled.current = true;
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
                  let N = lastNoteOf(u);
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
            <button onClick={() => setExerciseSheet(null)} className="btn-ac w-full py-3.5 mt-5">
              Confirmer
            </button>
            <div className="pt-3 flex items-center justify-center gap-2">
              <button
                onClick={() => {
                  let N = {
                    type: o ? 'workout' : 'routine',
                    index: exerciseSheet.index,
                  };
                  setExerciseSheet(null);
                  setSwapTarget(N);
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
  let navItems =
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
  let bodyEntryForPhoto = photoToDelete ? bodyEntryOfPhoto(photoToDelete) : null;
  let settingsScreen = (
    <SettingsScreen
      starterExerciseCount={starterExerciseCount}
      equipments={equipments}
      myPrograms={myPrograms}
      setRestMinutesDraft={setRestMinutesDraft}
      muscleInputOpen={muscleInputOpen}
      newMuscleName={newMuscleName}
      setSpaceSwitcherOpen={setSpaceSwitcherOpen}
      removeStarterExercises={removeStarterExercises}
      muscles={muscles}
      restSecondsDraft={restSecondsDraft}
      connectSupabase={connectSupabase}
      coachManages={coachManages}
      restMinutesDraft={restMinutesDraft}
      addMuscle={addMuscle}
      restoreStarterExercises={restoreStarterExercises}
      badges={badges}
      setEquipments={setEquipments}
      setExercises={setExercises}
      setMuscles={setMuscles}
      setSettings={setSettings}
      settings={settings}
      setNewMuscleName={setNewMuscleName}
      user={user}
      weeklyGoal={weeklyGoal}
      myCoach={myCoach}
      setRestSecondsDraft={setRestSecondsDraft}
      setMuscleInputOpen={setMuscleInputOpen}
      followedProgram={followedProgram}
      zzAddEq={zzAddEq}
      zzAlimOn={zzAlimOn}
      zzCtySelect={zzCtySelect}
      zzEqAdd={zzEqAdd}
      zzEqTxt={zzEqTxt}
      zzKOn={zzKOn}
      zzLangNote={zzLangNote}
      zzLangSelect={zzLangSelect}
      zzSetCountry={zzSetCountry}
      zzSetEqAdd={zzSetEqAdd}
      zzSetEqTxt={zzSetEqTxt}
      zzSetTour={zzSetTour}
      zzUnitTo={zzUnitTo}
    />
  );
  let profileScreen = (
    <ProfileScreen
      body={body}
      setFriendsView={setFriendsView}
      setFriendsMessage={setFriendsMessage}
      setProfilePage={setProfilePage}
      history={history}
      setProfileDraft={setProfileDraft}
      thisWeekReview={thisWeekReview}
      setSpaceSwitcherOpen={setSpaceSwitcherOpen}
      setNutritionPageOpen={setNutritionPageOpen}
      thisWeekStart={thisWeekStart}
      weightUnit={weightUnit}
      openWeekReview={openWeekReview}
      latestSession={latestSession}
      myProfile={myProfile}
      badges={badges}
      setTab={setTab}
      settings={settings}
      calorieTarget={calorieTarget}
      friendsList={friendsList}
      user={user}
      friendActivity={friendActivity}
    />
  );
  let friendsScreen = (
    <FriendsScreen
      friendDataTab={friendDataTab}
      expandedFriendWorkoutId={expandedFriendWorkoutId}
      friendSearch={friendSearch}
      friendsMessage={friendsMessage}
      blockedUsers={blockedUsers}
      setFriendsView={setFriendsView}
      setFriendPeriod={setFriendPeriod}
      saveProfile={saveProfile}
      selectedFriend={selectedFriend}
      friendSearchResults={friendSearchResults}
      incomingRequests={incomingRequests}
      setFriendDateFilter={setFriendDateFilter}
      sendFriendRequest={sendFriendRequest}
      setFriendDataTab={setFriendDataTab}
      openFriend={openFriend}
      setFriendsMessage={setFriendsMessage}
      copyFriendProgram={copyFriendProgram}
      pickAvatar={pickAvatar}
      profileDraft={profileDraft}
      friendDataLoading={friendDataLoading}
      setProfileDraft={setProfileDraft}
      setSpaceSwitcherOpen={setSpaceSwitcherOpen}
      friendDateFilter={friendDateFilter}
      socialBusy={socialBusy}
      friendsView={friendsView}
      searchUsers={searchUsers}
      setFriendSearch={setFriendSearch}
      setExpandedFriendWorkoutId={setExpandedFriendWorkoutId}
      acceptFriendRequest={acceptFriendRequest}
      setSelectedFriend={setSelectedFriend}
      myProfile={myProfile}
      badges={badges}
      settings={settings}
      friendsList={friendsList}
      user={user}
      removeFriendship={removeFriendship}
      friendPeriod={friendPeriod}
      outgoingRequests={outgoingRequests}
      setFriendData={setFriendData}
      friendData={friendData}
      zzSetMod={zzSetMod}
      zzUnblock={zzUnblock}
    />
  );
  let workoutScreen = (
    <WorkoutScreen
      goalStreak={goalStreak}
      activeSession={activeSession}
      setKeepUnvalidatedSets={setKeepUnvalidatedSets}
      setProgramNav={setProgramNav}
      renderExerciseCard={renderExerciseCard}
      cancelSession={cancelSession}
      supersetBlocks={supersetBlocks}
      weekProgress={weekProgress}
      exercises={exercises}
      myPrograms={myPrograms}
      setOpenedHistoryId={setOpenedHistoryId}
      setProfilePage={setProfilePage}
      history={history}
      exerciseRanking={exerciseRanking}
      setSessionMinimized={setSessionMinimized}
      statsForWeek={statsForWeek}
      openNewBodyEntry={openNewBodyEntry}
      setSpaceSwitcherOpen={setSpaceSwitcherOpen}
      setNutritionPageOpen={setNutritionPageOpen}
      setExpandedProgramId={setExpandedProgramId}
      weightUnit={weightUnit}
      setHistoryWeekFilter={setHistoryWeekFilter}
      adjustRest={adjustRest}
      muscleOptions={muscleOptions}
      expandedProgramId={expandedProgramId}
      addPickedExercise={addPickedExercise}
      setHistoryFilterOpen={setHistoryFilterOpen}
      setFinishSheetOpen={setFinishSheetOpen}
      openWeekReview={openWeekReview}
      addExerciseOpen={addExerciseOpen}
      restLeft={restLeft}
      reviews={reviews}
      setSaveToProgram={setSaveToProgram}
      soloSessions={soloSessions}
      addMuscle={addMuscle}
      lastWorkout={lastWorkout}
      badges={badges}
      setExercises={setExercises}
      setSpace={setSpace}
      setTab={setTab}
      settings={settings}
      sessionMinimized={sessionMinimized}
      calorieTarget={calorieTarget}
      goalProgram={goalProgram}
      user={user}
      setAddExerciseOpen={setAddExerciseOpen}
      weeklyGoal={weeklyGoal}
      startSession={startSession}
      setHistoryDayFilter={setHistoryDayFilter}
      homePrograms={homePrograms}
      nextRoutine={nextRoutine}
      followedProgram={followedProgram}
      stopRest={stopRest}
      setLibraryTab={setLibraryTab}
      zzAddEq={zzAddEq}
      zzAlimShow={zzAlimShow}
      zzAlimSub={zzAlimSub}
      zzEqAll={zzEqAll}
      zzFsCard={zzFsCard}
      zzRecOf={zzRecOf}
      zzRet={zzRet}
      zzSetAlim={zzSetAlim}
      zzWk={zzWk}
    />
  );
  return (
    <div
      className="app min-h-screen"
      style={{
        '--bg': themeColors.bg,
        '--bgT': themeColors.bgT,
        '--surface': themeColors.surface,
        '--surface2': themeColors.surface2,
        '--raise': themeColors.raise,
        '--text': themeColors.text,
        '--sub': themeColors.sub,
        '--faint': themeColors.faint,
        '--hairline': themeColors.hairline,
        '--hairline2': themeColors.hairline2,
        '--overlay': themeColors.overlay,
        '--cardline': themeColors.cardline,
        '--plaqueHi': themeColors.plaqueHi,
        '--shadow': themeColors.shadow,
        '--shadowLg': themeColors.shadowLg,
        '--scheme': themeColors.scheme,
        '--ac': accentHex,
        '--onac': accentText,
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
        .nav-brand { display: none; }
        @media (min-width: 640px) and (max-width: 999.98px) { .main-col { max-width: 600px; } .fonte-nav > div, .session-bar > div { max-width: 600px; } }
        @media (min-width: 1000px) {
          .app { --side: 248px; }
          .main-col { --gut: max(16px, calc((100vw - var(--side) - 1040px) / 2)); max-width: none; margin: 0; box-sizing: border-box; padding-left: calc(var(--side) + var(--gut)); padding-right: var(--gut); }
          .main-col .max-w-md { max-width: 760px; }
          .main-col > * { max-width: 780px; margin-left: auto; margin-right: auto; }
          .main-col > .wide-cols { max-width: none; }
          .wide-cols { columns: 2; column-gap: 4px; }
          .wide-cols > * { break-inside: avoid; }
          .wide-cols > :first-child { column-span: all; }
          .app .fixed.left-0.right-0:not(.fonte-nav) { left: var(--side); }
          .session-bar { bottom: 20px !important; }
          .fonte-nav { top: 0; right: auto !important; width: var(--side); padding: 16px 0 16px 16px !important; }
          .fonte-nav > div { max-width: none; height: 100%; padding: 0; }
          .fonte-nav .navbar { height: 100%; flex-direction: column; align-items: stretch; justify-content: flex-start; gap: 4px; padding: 20px 12px; border-radius: 24px; }
          .fonte-nav .nav-brand { display: block; font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 30px; letter-spacing: -0.01em; color: var(--ac); padding: 0 10px 18px; }
          .fonte-nav .nav-item { flex: 0 0 auto; flex-direction: row; justify-content: flex-start; gap: 12px; padding: 7px 8px; border-radius: 14px; }
          .fonte-nav .nav-item:hover { background: color-mix(in srgb, var(--text) 5%, transparent); }
          .fonte-nav .nav-label { font-size: 14.5px; letter-spacing: 0; font-weight: 600; }
        }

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
        className="max-w-md mx-auto app-scroll main-col"
        style={
          activeSession && (sessionMinimized || tab !== 'workout')
            ? {
                paddingBottom: 56,
              }
            : undefined
        }
      >
        {zzTourView()}
        {tab === 'workout' && workoutScreen}
        {tab === 'programs' && programsScreen}
        {tab === 'profile' && profileScreen}
        {tab === 'friends' && friendsScreen}
        {tab === 'settings' && settingsScreen}
        {tab === 'nutrition' && (
          <NutritionScreen
            setSpaceSwitcherOpen={setSpaceSwitcherOpen}
            setNutritionPageOpen={setNutritionPageOpen}
            badges={badges}
            settings={settings}
            calorieTarget={calorieTarget}
            user={user}
            myCoach={myCoach}
            zzAllMeals={zzAllMeals}
            zzSetAllMeals={zzSetAllMeals}
            zzSetMeal={zzSetMeal}
          />
        )}
        {space === 'coaching' && (
          <CoachingSpace
            sendDietPlan={sendDietPlan}
            athleteSearchResults={athleteSearchResults}
            updateCoachingCadence={updateCoachingCadence}
            setProgramNav={setProgramNav}
            setCoachOfferSheet={setCoachOfferSheet}
            chatMessages={chatMessages}
            sentCoachingOffers={sentCoachingOffers}
            sendProgramToAthlete={sendProgramToAthlete}
            dietPlanSending={dietPlanSending}
            removeProgramFromAthlete={removeProgramFromAthlete}
            athleteDataLoading={athleteDataLoading}
            searchAthletes={searchAthletes}
            setChatDraft={setChatDraft}
            unreadCoachMessages={unreadCoachMessages}
            myPrograms={myPrograms}
            expandedAthleteWorkoutId={expandedAthleteWorkoutId}
            setDietPlanDraft={setDietPlanDraft}
            declineCoaching={declineCoaching}
            setProfilePage={setProfilePage}
            setCoachingTab={setCoachingTab}
            loadChatMessages={loadChatMessages}
            coachingTab={coachingTab}
            coachReviewView={coachReviewView}
            athletes={athletes}
            setAthletePeriod={setAthletePeriod}
            setUnreadAthleteMessages={setUnreadAthleteMessages}
            setSpaceSwitcherOpen={setSpaceSwitcherOpen}
            athleteDataUpdatedAt={athleteDataUpdatedAt}
            chatDraft={chatDraft}
            sendSettingsToAthlete={sendSettingsToAthlete}
            athletePrograms={athletePrograms}
            athleteTab={athleteTab}
            selectedAthlete={selectedAthlete}
            unsubscribeChat={unsubscribeChat}
            setUnreadCoachMessages={setUnreadCoachMessages}
            athletePeriod={athletePeriod}
            monthReviews={monthReviews}
            setCoachReviewView={setCoachReviewView}
            coachingBusy={coachingBusy}
            newAthleteProgramName={newAthleteProgramName}
            coachManages={coachManages}
            openAthlete={openAthlete}
            setSelectedAthlete={setSelectedAthlete}
            setAthleteSearch={setAthleteSearch}
            setExpandedAthleteWorkoutId={setExpandedAthleteWorkoutId}
            acceptCoaching={acceptCoaching}
            coachOfferSheet={coachOfferSheet}
            reviews={reviews}
            setAthleteTab={setAthleteTab}
            myProfile={myProfile}
            dietPlanDraft={dietPlanDraft}
            badges={badges}
            setPrograms={setPrograms}
            setSpace={setSpace}
            setTab={setTab}
            setToast={setToast}
            coachingMessage={coachingMessage}
            space={space}
            unreadAthleteMessages={unreadAthleteMessages}
            tab={tab}
            setNewAthleteProgramName={setNewAthleteProgramName}
            toast={toast}
            setAthleteData={setAthleteData}
            athleteSearch={athleteSearch}
            updateCoachManages={updateCoachManages}
            user={user}
            chatSending={chatSending}
            coachingView={coachingView}
            W={W}
            athleteData={athleteData}
            sendChatMessage={sendChatMessage}
            myCoach={myCoach}
            setLibraryTab={setLibraryTab}
            proposeCoaching={proposeCoaching}
            coachingOffers={coachingOffers}
            zzBk={zzBk}
            zzChat={zzChat}
            zzCoachKcal={zzCoachKcal}
            zzDelLib={zzDelLib}
            zzLb={zzLb}
            zzMeal={zzMeal}
            zzMore={zzMore}
            zzOld={zzOld}
            zzOlder={zzOlder}
            zzPhoto={zzPhoto}
            zzPrevH={zzPrevH}
            zzScroll={zzScroll}
            zzSetChat={zzSetChat}
            zzSetLb={zzSetLb}
            zzSetMeal={zzSetMeal}
            zzStick={zzStick}
            zzUp={zzUp}
          />
        )}
      </div>
      {exerciseSheetView}
      {profilePage === 'history' && (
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
                  setProfilePage(null);
                  setOpenedHistoryId(null);
                }}
                className="flex items-center gap-1 text-[13px] sub"
              >
                <ChevronLeftIcon size={15} />
                {' Profil'}
              </button>
            </div>
            {historyPage}
          </div>
        </div>
      )}
      {profilePage === 'body' && (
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
                onClick={() => setProfilePage(null)}
                className="flex items-center gap-1 text-[13px] sub"
              >
                <ChevronLeftIcon size={15} />
                {' Profil'}
              </button>
            </div>
            {bodyPage}
          </div>
        </div>
      )}
      {profilePage === 'reviews' && (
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
                  setProfilePage(null);
                  setEditingWeekReview(null);
                }}
                className="flex items-center gap-1 text-[13px] sub"
              >
                <ChevronLeftIcon size={15} />
                {' Profil'}
              </button>
            </div>
            <h1 className="data text-[34px] leading-none font-bold mt-2 mb-4">BILANS</h1>
            {(() => {
              let o = myCoach?.cadence || 'week';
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
                    {V === 'month' ? monthReviewPage : weekReviewsPage}
                  </>
                );
              } else {
                return weekReviewsPage;
              }
            })()}
          </div>
        </div>
      )}
      {autoClosedSession && (
        <div
          className="fixed inset-0 z-[64] flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => setAutoClosedSession(null)}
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
              {autoClosedSession.saved
                ? `\xAB ${autoClosedSession.name} \xBB \xE9tait rest\xE9e ouverte trop longtemps. Elle a \xE9t\xE9 enregistr\xE9e avec ses ${autoClosedSession.sets} s\xE9rie${autoClosedSession.sets > 1 ? 's' : ''} valid\xE9e${autoClosedSession.sets > 1 ? 's' : ''}, sans modifier ton programme.`
                : `\xAB ${autoClosedSession.name} \xBB \xE9tait rest\xE9e ouverte trop longtemps sans aucune s\xE9rie valid\xE9e. Elle a \xE9t\xE9 abandonn\xE9e.`}
            </p>
            <button onClick={() => setAutoClosedSession(null)} className="btn-ac w-full py-3.5">
              Compris
            </button>
          </div>
        </div>
      )}
      {activeSession && (
        <Tick>
          {(Fa) =>
            Fa >= staleSince(activeSession) &&
            Fa <= autoCloseAt(activeSession) && (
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
                    {Math.max(1, Math.round((autoCloseAt(activeSession) - Fa) / 60000))}
                    {
                      ' minutes, elle sera enregistrée automatiquement avec les séries déjà validées. Ton programme ne sera pas modifié.'
                    }
                  </p>
                  <button onClick={keepTraining} className="btn-ac w-full py-3.5 mb-2">
                    Je m'entraîne encore
                  </button>
                  <button
                    onClick={() => {
                      updateActiveSession((o) => {
                        o.snoozeUntil = Date.now() + snoozeMs;
                        return o;
                      });
                      setSessionMinimized(false);
                      setSpace('carnet');
                      setTab('workout');
                      setFinishSheetOpen(true);
                      setSaveToProgram(false);
                      setKeepUnvalidatedSets(true);
                    }}
                    className="w-full py-3 rounded-xl text-[14px] font-medium mb-2"
                    style={{
                      background: 'var(--surface2)',
                    }}
                  >
                    Terminer maintenant
                  </button>
                  <button onClick={autoCloseSession} className="w-full py-2.5 text-[12.5px] sub">
                    Enregistrer avec la durée réelle
                  </button>
                </div>
              </div>
            )
          }
        </Tick>
      )}
      {signOutConfirmOpen && (
        <div
          className="fixed inset-0 z-[62] flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => setSignOutConfirmOpen(false)}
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
                await signOutUser();
                setSignOutConfirmOpen(false);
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
              onConfirm={resetLocalData}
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
            <button
              onClick={() => setSignOutConfirmOpen(false)}
              className="w-full py-3 text-[13px] sub mt-2"
            >
              Annuler
            </button>
          </div>
        </div>
      )}
      {spaceSwitcherOpen && (
        <SpaceSwitcherSheet
          athletes={athletes}
          setSpaceSwitcherOpen={setSpaceSwitcherOpen}
          myProfile={myProfile}
          badges={badges}
          setSpace={setSpace}
          setTab={setTab}
          space={space}
          myCoach={myCoach}
        />
      )}
      {profilePage === 'feed' && (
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
              <button
                onClick={() => setProfilePage(null)}
                className="flex items-center gap-1 text-[13px] sub"
              >
                <ChevronLeftIcon size={15} />
                {' Profil'}
              </button>
            </div>
            <h1 className="data text-[34px] leading-none font-bold mt-2 mb-4">ACTIVITÉ</h1>
            <div className="space-y-2">
              {friendActivity.map((o) => {
                let u = o.workout;
                return (
                  <button
                    key={o.userId + u.id}
                    onClick={() => {
                      let c = friendsList.find((p) => p.id === o.userId);
                      if (c) {
                        setProfilePage(null);
                        setTab('friends');
                        openFriend(c);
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
      {profilePage === 'account' && (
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
              <button
                onClick={() => setProfilePage(null)}
                className="flex items-center gap-1 text-[13px] sub"
              >
                <ChevronLeftIcon size={15} />
                {' Profil'}
              </button>
            </div>
            <h1 className="data text-[34px] leading-none font-bold mt-2 mb-4">COMPTE</h1>
            {accountPage}
          </div>
        </div>
      )}
      {zzAlim && zzAlimOn && zzAlimPage()}
      {nutritionPageOpen && (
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
              <button
                onClick={() => setNutritionPageOpen(false)}
                className="flex items-center gap-1 text-[13px] sub"
              >
                <ChevronLeftIcon size={15} />
                {zzAlim ? ' Alimentation' : ' Accueil'}
              </button>
            </div>
            <h1 className="data text-[34px] leading-none font-bold mt-2 mb-4">NUTRITION</h1>
            {calorieTarget ? (
              <div className="card p-4 mb-2.5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-[11px] sub mb-0.5">
                      {calorieTarget.scenario === 'cut'
                        ? 'Sèche'
                        : calorieTarget.scenario === 'bulk'
                          ? 'Prise de masse'
                          : 'Maintien'}
                      {' · '}
                      {calorieTarget.diet.l}
                    </div>
                    <div className="data text-[34px] leading-none">
                      {calorieTarget.target.toLocaleString(locale())}{' '}
                      <span className="text-[13px] sub font-normal">kcal / j</span>
                    </div>
                    <div className="text-[11px] faint mt-2">
                      {'Métabolisme de base '}
                      {Math.round(calorieTarget.bmr).toLocaleString(locale())}
                      {' kcal · IMC '}
                      {Math.round(calorieTarget.bmi * 10) / 10}
                    </div>
                  </div>
                  <button
                    onClick={openCaloriesSheet}
                    className="text-[12px] acc font-medium py-1 shrink-0"
                  >
                    Modifier
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={openCaloriesSheet}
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
                          {calorieTarget && (
                            <span
                              className="data text-[18px] shrink-0"
                              style={{
                                color: c,
                              }}
                            >
                              {calorieTarget[o.id]}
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
            {!calorieTarget && (
              <p className="text-[11px] faint mt-3 leading-relaxed">
                Calcule tes besoins pour voir tes quantités personnalisées en grammes par jour.
              </p>
            )}
          </div>
        </div>
      )}
      {caloriesSheetOpen && (
        <CaloriesSheet
          weightUnit={weightUnit}
          applyCalorieTarget={applyCalorieTarget}
          setSettings={setSettings}
          settings={settings}
          calorieTarget={calorieTarget}
          setCaloriesSheetOpen={setCaloriesSheetOpen}
        />
      )}
      {finishedSession && (
        <SessionDoneScreen
          goalStreak={goalStreak}
          weekProgress={weekProgress}
          finishedSession={finishedSession}
          settings={settings}
          setFinishedSession={setFinishedSession}
          zzPrF={zzPrF}
        />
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
                        ? (athletes.find((P) => P.id === v.forAthlete) || {}).username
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
      {onboardingStep != null && (
        <OnboardingFlow
          newPassword={newPassword}
          saveNewPassword={saveNewPassword}
          setProgramNav={setProgramNav}
          sendPasswordReset={sendPasswordReset}
          setProgramToast={setProgramToast}
          authMode={authMode}
          setAuthMessage={setAuthMessage}
          setOnboardingStep={setOnboardingStep}
          setNewPassword={setNewPassword}
          setPasswordRecovery={setPasswordRecovery}
          authEmail={authEmail}
          authPassword={authPassword}
          onboardingStep={onboardingStep}
          setAuthPassword={setAuthPassword}
          setImportCode={setImportCode}
          setAuthMode={setAuthMode}
          signUpWithEmail={signUpWithEmail}
          authBusy={authBusy}
          setSettings={setSettings}
          setTab={setTab}
          settings={settings}
          authMessage={authMessage}
          signIn={signIn}
          finishOnboarding={finishOnboarding}
          setAuthEmail={setAuthEmail}
          passwordRecovery={passwordRecovery}
          setLibraryTab={setLibraryTab}
          setImportSheetOpen={setImportSheetOpen}
          zzCtySelect={zzCtySelect}
          zzSetCountry={zzSetCountry}
        />
      )}
      {zzMod && (
        <UserActionsSheet
          friendsMessage={friendsMessage}
          setFriendsMessage={setFriendsMessage}
          socialBusy={socialBusy}
          zzBlock={zzBlock}
          zzMod={zzMod}
          zzRep={zzRep}
          zzReport={zzReport}
          zzSetMod={zzSetMod}
          zzSetRep={zzSetRep}
        />
      )}
      {shareCode && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => {
            setShareCode(null);
            setCopyFeedback(null);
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
                  setShareCode(null);
                  setCopyFeedback(null);
                }}
                className="sub p-1.5"
              >
                <XIcon size={18} />
              </button>
            </div>
            <p className="text-[12.5px] sub mb-3 leading-relaxed">
              {'Voici le code de « '}
              <span className="text-[var(--text)] font-medium">{shareCodeProgramName}</span>
              {
                ' ». Envoie-le à ton pote (SMS, WhatsApp…). Il le colle dans son app via Programmes → Importer, et il récupère le programme avec tous les exercices.'
              }
            </p>
            <textarea
              readOnly
              value={shareCode}
              onClick={(o) => o.target.select()}
              rows={5}
              className="tinput w-full resize-none text-[11px] leading-snug"
              style={{
                fontFamily: 'monospace',
                wordBreak: 'break-all',
              }}
            />
            <button
              onClick={copyShareCode}
              className="btn-ac w-full py-3 mt-3 flex items-center justify-center gap-2"
            >
              <ClipboardListIcon size={15} /> {copyFeedback || 'Copier le code'}
            </button>
          </div>
        </div>
      )}
      {importSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          style={{
            background: 'var(--overlay)',
          }}
          onClick={() => setImportSheetOpen(false)}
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
              <button onClick={() => setImportSheetOpen(false)} className="sub p-1.5">
                <XIcon size={18} />
              </button>
            </div>
            <p className="text-[12.5px] sub mb-3 leading-relaxed">
              Colle ici le code que ton pote t'a envoyé. Le programme, ses exercices et ses muscles
              s'ajouteront à ton app sans rien écraser.
            </p>
            <textarea
              autoFocus
              value={importCode}
              onChange={(o) => {
                setImportCode(o.target.value);
                setProgramToast(null);
              }}
              rows={5}
              placeholder="Colle le code FONTE1:… ici"
              className="tinput w-full resize-none text-[12px] leading-snug"
              style={{
                fontFamily: 'monospace',
                wordBreak: 'break-all',
              }}
            />
            {programToast && (
              <p
                className="text-[12px] mt-2"
                style={{
                  color: programToast.ok ? 'var(--ac)' : '#E5484D',
                }}
              >
                {programToast.text}
              </p>
            )}
            <button
              onClick={importSharedProgram}
              disabled={!importCode.trim()}
              className="btn-ac w-full py-3 mt-3 disabled:opacity-40"
            >
              Importer
            </button>
          </div>
        </div>
      )}
      {!importSheetOpen && programToast && (programToast.ok || programToast.warn) && (
        <div
          className="fixed left-0 right-0 z-[70] flex justify-center px-5"
          style={{
            bottom: 'calc(env(safe-area-inset-bottom, 0px) + 72px)',
          }}
          onClick={() => setProgramToast(null)}
        >
          <div
            className="max-w-md w-full rounded-xl px-4 py-3 text-[13px] text-center"
            style={
              programToast.warn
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
            {programToast.text}
          </div>
        </div>
      )}
      {swapTarget && (
        <div
          className="fixed inset-0 z-40 flex flex-col"
          style={{
            background: 'var(--bg)',
          }}
        >
          <div className="app-scroll flex-1 overflow-y-auto">
            <div className="max-w-md mx-auto px-5 pt-5 pb-32">
              <button
                onClick={() => setSwapTarget(null)}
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
                muscles={muscleOptions}
                onAddMuscle={addMuscle}
                equips={zzEqAll}
                onAddEquip={zzAddEq}
                showRpe={settings.showRpe}
                recent={zzRecOf(exercises)}
                onPick={(o, u, c, p) => swapExercise(o, u, c, p)}
                onCancel={() => setSwapTarget(null)}
              />
            </div>
          </div>
        </div>
      )}
      {reorderMode === 'workout' && activeSession && (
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
          onApply={applyReorder}
          onClose={() => setReorderMode(null)}
        />
      )}
      {reorderMode === 'routine' && currentRoutine && currentProgram && (
        <ReorderList
          title="Réorganiser"
          initial={currentRoutine.exercises.map((o, u) => ({
            id: 'r' + u,
            name: o.name,
            sub:
              o.kind === 'cardio'
                ? cardioTypeLabel(o.cardioType)
                : o.kind !== 'timed' && o.kind !== 'rotation'
                  ? zzEqL((zzLibR(o) || o).equip)
                  : null,
          }))}
          onApply={applyReorder}
          onClose={() => setReorderMode(null)}
        />
      )}
      {reorderMode === 'routines' && currentProgram && (
        <ReorderList
          title="Ordre des séances"
          initial={currentProgram.routines.map((o, u) => ({
            id: 'rt' + u,
            name: o.name,
            sub: `${o.exercises.length} exo${o.exercises.length > 1 ? 's' : ''}`,
          }))}
          onApply={applyReorder}
          onClose={() => setReorderMode(null)}
        />
      )}
      {photoToDelete && (
        <div
          className="fixed inset-0 z-50 flex flex-col"
          style={{
            background: 'rgba(0,0,0,0.93)',
          }}
          onClick={() => setPhotoToDelete(null)}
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
              {bodyEntryForPhoto ? formatLongDate(bodyEntryForPhoto.date) : ''}
            </span>
            <button
              onClick={() => setPhotoToDelete(null)}
              style={{
                color: '#fff',
              }}
            >
              <XIcon size={20} />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center px-3 min-h-0">
            {photoCache[photoToDelete] && (
              <img
                src={photoCache[photoToDelete]}
                alt=""
                className="max-w-full max-h-full object-contain rounded-xl"
                onClick={(o) => o.stopPropagation()}
              />
            )}
          </div>
          <div className="py-4 px-5 text-center" onClick={(o) => o.stopPropagation()}>
            {bodyEntryForPhoto && (
              <div className="mb-3">
                {bodyEntryForPhoto.weight != null && (
                  <div
                    className="data text-2xl"
                    style={{
                      color: '#fff',
                    }}
                  >
                    {bodyEntryForPhoto.weight}{' '}
                    <span
                      className="text-sm"
                      style={{
                        color: '#bbb',
                      }}
                    >
                      {weightUnit}
                    </span>
                  </div>
                )}
                {Object.keys(bodyEntryForPhoto.vals || {}).length > 0 && (
                  <div
                    className="text-[12px] mt-1"
                    style={{
                      color: '#bbb',
                    }}
                  >
                    {BODY_MEASURES.filter((o) => bodyEntryForPhoto.vals[o.id] != null)
                      .map((o) => `${o.l} ${bodyEntryForPhoto.vals[o.id]}`)
                      .join(' · ')}
                  </div>
                )}
              </div>
            )}
            <ConfirmButton
              onConfirm={() => deleteBodyPhoto(photoToDelete)}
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
      {finishSheetOpen && activeSession && (
        <FinishSessionSheet
          activeSession={activeSession}
          setKeepUnvalidatedSets={setKeepUnvalidatedSets}
          sessionReviewDraft={sessionReviewDraft}
          cancelSession={cancelSession}
          renderNow={renderNow}
          sessionStats={sessionStats}
          weightUnit={weightUnit}
          sessionProgramDiff={sessionProgramDiff}
          programChangesList={programChangesList}
          setHasData={setHasData}
          finishSession={finishSession}
          setFinishSheetOpen={setFinishSheetOpen}
          setSaveToProgram={setSaveToProgram}
          settings={settings}
          setSessionReviewDraft={setSessionReviewDraft}
          saveToProgram={saveToProgram}
          keepUnvalidatedSets={keepUnvalidatedSets}
        />
      )}
      {sessionConflict && (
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
              {formatDuration(renderNow - (activeSession?.startTime || renderNow))}. La remplacer
              effacera sa saisie.
            </p>
            <button
              onClick={() => {
                setSessionMinimized(false);
                setSpace('carnet');
                setTab('workout');
                setSessionConflict(null);
              }}
              className="btn-ac w-full py-3 text-[14px] mb-2"
            >
              Reprendre la séance en cours
            </button>
            <button
              onClick={() => {
                setActiveSession(sessionConflict);
                setSessionConflict(null);
                setSessionMinimized(false);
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
            <button
              onClick={() => setSessionConflict(null)}
              className="w-full py-2.5 text-[13px] sub"
            >
              Annuler
            </button>
          </div>
        </div>
      )}
      {activeSession && (sessionMinimized || tab !== 'workout') && (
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
            setSessionMinimized(false);
            setTab('workout');
          }}
          className="fixed left-0 right-0 z-30 px-4 active-dim session-bar"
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
              <Tick>{(now) => formatDuration(now - activeSession.startTime)}</Tick>
            </span>
          </div>
        </button>
      )}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none fonte-nav"
        style={{
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 10px)',
        }}
      >
        <div className="max-w-md mx-auto px-4">
          <div className="navbar pointer-events-auto flex items-stretch px-1">
            <div className="nav-brand" aria-hidden="true">
              FONTE
            </div>
            {navItems.map((o) => {
              let U_ = o.icon;
              let c = tab === o.id;
              return (
                <button
                  key={o.id}
                  onClick={() => {
                    setTab(o.id);
                    setAddExerciseOpen(false);
                    setExerciseSheet(null);
                    setOpenSwipeRow(null);
                    setOpenedHistoryId(null);
                    setLastOpenedExerciseId(null);
                  }}
                  className="relative flex-1 flex flex-col items-center gap-[3px] pt-2 pb-2 nav-item"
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
                          ? badges.friends
                          : o.id === 'programs'
                            ? badges.progs
                            : o.id === 'athletes'
                              ? badges.athMsgs
                              : o.id === 'mycoach'
                                ? badges.msgs + badges.requests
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
                  <span className="text-[9px] font-semibold tracking-wide nav-label">
                    {o.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
