// Logique sortie de App.jsx par scripts/extract-logic.cjs : même comportement qu'avant.
// makeCloudSync(deps) recrée ces fonctions à chaque affichage de App, avec les valeurs du moment.
import { equipLabelFromId, muscleLabelFromId } from '../data/catalog';
import { DEFAULT_SETTINGS } from '../theme';
import { normalizeBodyData } from './utils';
import { hashString } from './sync';
import { loadStored } from './persist';

export function makeCloudSync(get) {
  let buildBackup = async () => {
    const {
      body,
      coachLibrary,
      equipments,
      exerciseNotes,
      exercises,
      history,
      kcalLog,
      monthReviews,
      muscles,
      photoCache,
      programs,
      reviews,
      settings,
    } = get();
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
    const { body, history, programs } = get();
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
  let restoreFromData = async (o) => {
    const {
      setBody,
      setCoachLibrary,
      setEquipments,
      setExerciseNotes,
      setExercises,
      setHistory,
      setKcalLog,
      setMonthReviews,
      setMuscles,
      setPhotoCache,
      setPrograms,
      setReviews,
      setSettings,
    } = get();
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
  let loadLastBackupInfo = async (o, u) => {
    const { setLastBackup } = get();
    try {
      let { data } = await o.from('backups').select('updated_at').eq('user_id', u).maybeSingle();
      if (data) {
        setLastBackup({
          updated_at: data.updated_at,
        });
      }
    } catch {}
  };
  let backupNow = async () => {
    const { connectSupabase, setAuthBusy, setAuthMessage, setLastBackup, user } = get();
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
    const { connectSupabase, setAuthBusy, setAuthMessage, setLastBackup, user } = get();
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
    const {
      body,
      coachLibrary,
      equipments,
      exerciseNotes,
      exercises,
      history,
      kcalLog,
      monthReviews,
      muscles,
      programs,
      reviews,
      settings,
    } = get();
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
    const {
      connectSupabase,
      lastSyncedHashRef,
      loadMyProfile,
      setLastBackup,
      setSyncReady,
      setSyncStatus,
      syncLoadedRef,
    } = get();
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
    const {
      connectSupabase,
      lastSyncedHashRef,
      myCoach,
      myProfile,
      pushCoachData,
      pushMySharedData,
      setLastBackup,
      setSyncStatus,
      user,
    } = get();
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
  return {
    buildBackup,
    readLocalData,
    dataHash,
    pullCloudData,
    pushCloudData,
    backupNow,
    restoreBackup,
    loadLastBackupInfo,
    restoreFromData,
  };
}
