// Logique sortie de App.jsx par scripts/extract-logic.cjs : même comportement qu'avant.
// makeCoaching(deps) recrée ces fonctions à chaque affichage de App, avec les valeurs du moment.
import { equipLabelFromId, muscleLabelFromId, norm, remapExercise, uid } from '../data/catalog';
import { keepRoutineIds, sameProgram } from './coachProgram';
import { startOfWeek } from './dates';
import { setSyncAgain, setSyncBusy, syncAgain, syncBusy } from './sync';

export function makeCoaching(get) {
  let buildCoachPayload = async () => {
    const {
      body,
      coachDataMaxWorkouts,
      coachDataMonths,
      history,
      monthReviews,
      photoCache,
      programs,
      reviews,
      settings,
      zzAlimOn,
      zzKOn,
      zzKPayload,
    } = get();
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
    const { connectSupabase, myCoach } = get();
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
  let sendProgramToAthlete = async (o, u) => {
    const { connectSupabase, setCoachingMessage, setDietPlanSending, user } = get();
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
    const { connectSupabase, setCoachingMessage, setDietPlanSending, user } = get();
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
  /**
   * Envoie au coaché un programme que je lui construis, seulement si son contenu a changé depuis
   * le dernier envoi (la base fait foi : même réponse sur le téléphone et sur le PC).
   * @returns true si le coaché a la bonne version, false si l'envoi a raté (à retenter)
   */
  let syncAthleteProgram = async (o) => {
    const { connectSupabase, exercises, user, zzBk } = get();
    if (!!user && !!o?.forAthlete) {
      try {
        let u = await connectSupabase();
        let c = {};
        let zzAll = [...exercises, ...zzBk(o.forAthlete).ex];
        let zzRot = (x) => {
          if (x.kind !== 'rotation') {
            return null;
          }
          let r =
            (x.exId && zzAll.find((N) => N.id === x.exId && N.kind === 'rotation')) ||
            zzAll.find((N) => N.kind === 'rotation' && norm(N.name) === norm(x.name));
          let its = (r && r.items && r.items.length ? r.items : x.items) || [];
          return its.map((q) => {
            let d =
              (q.exId && zzAll.find((N) => N.id === q.exId)) ||
              zzAll.find(
                (N) =>
                  N.kind !== 'rotation' &&
                  norm(N.name) === norm(q.name) &&
                  (!q.equip || (N.equip || 'autre') === q.equip),
              ) ||
              zzAll.find((N) => N.kind !== 'rotation' && norm(N.name) === norm(q.name));
            let mu = d?.muscle ?? q.muscle ?? x.muscle ?? null;
            let eq = q.equip ?? d?.equip ?? null;
            return {
              name: q.name,
              kind: q.kind || d?.kind || 'strength',
              muscle: mu,
              equip: eq,
              muscleL: muscleLabelFromId(mu),
              equipL: equipLabelFromId(eq),
              cardioType: q.cardioType ?? d?.cardioType ?? null,
            };
          });
        };
        (o.routines || []).forEach((m) =>
          (m.exercises || []).forEach((x) => {
            let zzIt = zzRot(x);
            if (zzIt) {
              zzIt.forEach((q) => {
                c[norm(q.name) + '|' + (q.equip ?? '')] = q;
              });
              c['@rot|' + norm(x.name)] = {
                name: x.name,
                kind: 'rotation',
                muscle: x.muscle ?? null,
                equip: null,
                muscleL: muscleLabelFromId(x.muscle ?? null),
                equipL: null,
                cardioType: null,
                items: zzIt,
              };
              return;
            }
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
            id: m.id,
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
              items: zzRot(x),
            })),
          })),
          exDefs: c,
        };
        let mine = (q) =>
          q
            .eq('coach_id', user.id)
            .eq('athlete_id', o.forAthlete)
            .eq('action', 'upsert')
            .eq('program_ref', o.id);
        let last = await mine(u.from('coach_assignments').select('id, program'))
          .order('created_at', { ascending: false })
          .limit(1);
        if (last.error) {
          return false;
        }
        let keep = last.data?.[0];
        if (!sameProgram(keep?.program, p)) {
          let sent = await u
            .from('coach_assignments')
            .insert({
              coach_id: user.id,
              athlete_id: o.forAthlete,
              action: 'upsert',
              program: p,
              program_ref: o.id,
            })
            .select('id')
            .single();
          if (sent.error) {
            return false;
          }
          keep = sent.data;
        }
        // versions plus anciennes que le coaché n'a pas encore reçues : seule la dernière compte
        await mine(u.from('coach_assignments').delete()).is('applied_at', null).neq('id', keep.id);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  };
  let sendSettingsToAthlete = async (o, u, c) => {
    const { connectSupabase, setAthleteData, setCoachingMessage, setDietPlanSending, user } = get();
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
    const { assignmentsChannelRef, connectSupabase, zzNotifR } = get();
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
    const { assignmentsChannelRef, connectSupabase } = get();
    if (assignmentsChannelRef.current) {
      try {
        (await connectSupabase()).removeChannel(assignmentsChannelRef.current);
      } catch {}
      assignmentsChannelRef.current = null;
    }
  };
  let sendDietPlan = async (o, u) => {
    const { connectSupabase, setAthleteData, setCoachingMessage, setDietPlanSending, user } = get();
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
    const {
      connectSupabase,
      equipments,
      muscles,
      setEquipments,
      setExercises,
      setMuscles,
      setPrograms,
      setSettings,
    } = get();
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
            let zzR0 = (P) => remapExercise(P, equipments, muscles, zzNE, zzNM, zzCE, zzCM);
            let zzR = (P) => {
              let r = zzR0(P);
              if (Array.isArray(r.items)) {
                r.items = r.items.map((q) => {
                  let i = zzR0(q);
                  delete i.exId;
                  return i;
                });
              }
              return r;
            };
            let zzD = Object.values(x).map((P) => zzR(P));
            setExercises((N0) => {
              let zzLk = (L, q) =>
                L.find(
                  (y) =>
                    y.kind !== 'rotation' &&
                    norm(y.name) === norm(q.name) &&
                    ((q.kind || 'strength') !== 'strength' ||
                      (y.equip || 'autre') === (q.equip || 'autre')),
                ) || L.find((y) => y.kind !== 'rotation' && norm(y.name) === norm(q.name));
              let zzIt = (L, its) =>
                its.map((q) => {
                  let f = zzLk(L, q);
                  return {
                    name: q.name,
                    exId: f ? f.id : null,
                    kind: q.kind || 'strength',
                    equip: q.equip || null,
                  };
                });
              let N = N0;
              let zzRU = zzD.filter((k) => k.kind === 'rotation' && Array.isArray(k.items));
              zzRU.forEach((k) => {
                let i = N.findIndex(
                  (y) => y.kind === 'rotation' && y.fromCoach && norm(y.name) === norm(k.name),
                );
                if (i !== -1) {
                  N = [...N];
                  N[i] = {
                    ...N[i],
                    muscle: k.muscle || N[i].muscle || null,
                    zzItems: k.items,
                  };
                }
              });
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
                  ...(k.kind === 'rotation'
                    ? {
                        zzItems: Array.isArray(k.items) ? k.items : [],
                        rotIndex: 0,
                      }
                    : {}),
                }));
              let L = v.length ? [...N, ...v] : N;
              if (!L.some((y) => y.zzItems)) {
                return L;
              }
              return L.map((y) => {
                if (!y.zzItems) {
                  return y;
                }
                let { zzItems, ...r } = y;
                let its = zzIt(L, zzItems);
                return {
                  ...r,
                  items: its,
                  rotIndex: its.length ? (r.rotIndex || 0) % its.length : 0,
                };
              });
            });
            let w = {
              name: m.program.name || 'Programme du coach',
              fromCoach: m.coach_id,
              coachProgId: m.program_ref,
              coachUpdatedAt: Date.now(),
            };
            let zzRo = (old) =>
              keepRoutineIds(old, m.program.routines).map((N) => ({
                id: N.id,
                ...(N.coachRoutineId ? { coachRoutineId: N.coachRoutineId } : {}),
                name: N.name,
                days: N.days || [],
                exercises: (N.exercises || []).map((_) => zzR(_)),
              }));
            let zzFirst = zzRo([]); // remplit aussi la liste du matériel et des muscles à créer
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
                    routines: zzFirst,
                  },
                ];
              }
              let v = [...N];
              v[_] = {
                ...v[_],
                ...w,
                routines: zzRo(v[_].routines),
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
    const {
      connectSupabase,
      setAthleteData,
      setAthleteDataLoading,
      setAthleteDataUpdatedAt,
      setAthletePeriod,
      setAthleteTab,
      setDietPlanDraft,
      setExpandedAthleteWorkoutId,
      setSelectedAthlete,
    } = get();
    setDietPlanDraft(null);
    setSelectedAthlete(o);
    setAthleteData(null);
    setAthleteDataLoading(true);
    setAthleteTab('home');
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
  let loadCoaching = async (o) => {
    const {
      connectSupabase,
      setAthletes,
      setCoachingOffers,
      setMyCoach,
      setSentCoachingOffers,
      zzBlR,
    } = get();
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
  // Résumé de chaque coaché pour la liste (sans ses photos ni le détail de ses séances)
  let loadAthleteInfos = async (ids) => {
    const { connectSupabase, setAthleteInfos } = get();
    if (!ids.length) {
      return;
    }
    try {
      let { data, error } = await (
        await connectSupabase()
      )
        .from('coach_data')
        .select(
          'athlete_id, adherence:payload->adherence, reviews:payload->reviews, monthReviews:payload->monthReviews, lastName:payload->workouts->0->>name, lastDate:payload->workouts->0->>date',
        )
        .in('athlete_id', ids);
      if (error || !data) {
        return;
      }
      setAthleteInfos(
        Object.fromEntries(
          data.map((r) => [
            r.athlete_id,
            {
              adherence: r.adherence,
              reviews: r.reviews,
              monthReviews: r.monthReviews,
              last: r.lastDate ? { name: r.lastName, date: Number(r.lastDate) } : null,
            },
          ]),
        ),
      );
    } catch {}
  };
  let subscribeCoaching = async (o) => {
    const { coachingChannelRef, connectSupabase, zzNotifR } = get();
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
    const { coachingChannelRef, connectSupabase } = get();
    if (coachingChannelRef.current) {
      try {
        (await connectSupabase()).removeChannel(coachingChannelRef.current);
      } catch {}
      coachingChannelRef.current = null;
    }
  };
  let searchAthletes = async () => {
    const {
      athleteSearch,
      athletes,
      connectSupabase,
      sentCoachingOffers,
      setAthleteSearchResults,
      setCoachingBusy,
      user,
      zzBlR,
    } = get();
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
    const { connectSupabase, setAthleteSearchResults, setCoachingBusy, setCoachingMessage, user } =
      get();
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
    const { connectSupabase, setCoachOfferSheet, setCoachingBusy, setCoachingMessage, user } =
      get();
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
    const { connectSupabase, setCoachOfferSheet, setCoachingBusy, setCoachingMessage, user } =
      get();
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
    const { athletes, connectSupabase, user } = get();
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
    const { connectSupabase, user } = get();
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
  return {
    loadCoaching,
    loadAthleteInfos,
    subscribeCoaching,
    unsubscribeCoaching,
    searchAthletes,
    proposeCoaching,
    acceptCoaching,
    declineCoaching,
    updateCoachManages,
    updateCoachingCadence,
    openAthlete,
    pushCoachData,
    buildCoachPayload,
    sendProgramToAthlete,
    removeProgramFromAthlete,
    sendSettingsToAthlete,
    enableAthleteModule,
    sendDietPlan,
    syncAthleteProgram,
    subscribeAssignments,
    unsubscribeAssignments,
    applyCoachAssignments,
  };
}
