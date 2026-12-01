// Logique sortie de App.jsx par scripts/extract-logic.cjs : même comportement qu'avant.
// makeAuth(deps) recrée ces fonctions à chaque affichage de App, avec les valeurs du moment.
import { isSamePasswordError } from './utils';
import { APP_URL } from '../config';
import { buildStarterExercises } from '../data/catalog';
import { DEFAULT_SETTINGS } from '../theme';

export function makeAuth(get) {
  let initAuth = async () => {
    const {
      connectSupabase,
      pullCloudData,
      setAuthMessage,
      setOnboardingStep,
      setPasswordRecovery,
      setTab,
      setUser,
    } = get();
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
    const {
      connectSupabase,
      newPassword,
      pullCloudData,
      setAuthBusy,
      setAuthMessage,
      setNewPassword,
      setPasswordRecovery,
      setUser,
    } = get();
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
  let signUpWithEmail = async () => {
    const {
      authEmail,
      authPassword,
      connectSupabase,
      lastSyncedHashRef,
      pushCloudData,
      setAuthBusy,
      setAuthMessage,
      setAuthPassword,
      setSyncReady,
      setSyncStatus,
      setUser,
      syncLoadedRef,
    } = get();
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
    const {
      authEmail,
      authPassword,
      connectSupabase,
      pullCloudData,
      setAuthBusy,
      setAuthMessage,
      setAuthPassword,
      setUser,
    } = get();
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
    const { authEmail, connectSupabase, setAuthBusy, setAuthMessage } = get();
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
    const { authEmail, connectSupabase, setAuthBusy, setAuthMessage } = get();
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
    const {
      connectSupabase,
      setAthleteData,
      setAthleteSearchResults,
      setAthletes,
      setAuthMessage,
      setChatMessages,
      setCoachingOffers,
      setFriendActivity,
      setFriendSearchResults,
      setFriendsList,
      setFriendsView,
      setIncomingRequests,
      setLastBackup,
      setMyCoach,
      setMyProfile,
      setOutgoingRequests,
      setSelectedAthlete,
      setSentCoachingOffers,
      setSpace,
      setSyncReady,
      setSyncStatus,
      setTab,
      setUnreadCoachMessages,
      setUser,
      syncLoadedRef,
      unsubscribeAssignments,
      unsubscribeChat,
      unsubscribeCoaching,
      unsubscribeFriendships,
    } = get();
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
    const {
      setActiveSession,
      setBody,
      setCoachLibrary,
      setEquipments,
      setExerciseNotes,
      setExercises,
      setHistory,
      setKcalLog,
      setMonthReviews,
      setMuscles,
      setPrograms,
      setReviews,
      setSeen,
      setSettings,
      setSignOutConfirmOpen,
    } = get();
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
  return {
    initAuth,
    saveNewPassword,
    signUpWithEmail,
    signIn,
    sendPasswordReset,
    resendConfirmation,
    signOutUser,
    resetLocalData,
  };
}
