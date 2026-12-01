// Logique sortie de App.jsx par scripts/extract-logic.cjs : même comportement qu'avant.
// makeFriends(deps) recrée ces fonctions à chaque affichage de App, avec les valeurs du moment.
import { norm, remapExercise, uid } from '../data/catalog';

export function makeFriends(get) {
  let pushSharedData = async (o, u) => {
    const { connectSupabase, readLocalData } = get();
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
  let pushMySharedData = async (o) => {
    const { myProfile } = get();
    return pushSharedData(o, myProfile);
  };
  let loadMyProfile = async (o) => {
    const {
      applyCoachAssignments,
      connectSupabase,
      loadCoaching,
      setMyProfile,
      setProfileDraft,
      subscribeAssignments,
      subscribeCoaching,
    } = get();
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
    const { connectSupabase, setFriendsList, setIncomingRequests, setOutgoingRequests, zzLoadBl } =
      get();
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
    const { connectSupabase, friendshipsChannelRef, zzNotifR } = get();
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
    const { connectSupabase, friendshipsChannelRef } = get();
    if (friendshipsChannelRef.current) {
      try {
        (await connectSupabase()).removeChannel(friendshipsChannelRef.current);
      } catch {}
      friendshipsChannelRef.current = null;
    }
  };
  let saveProfile = async () => {
    const {
      connectSupabase,
      profileDraft,
      setFriendsMessage,
      setFriendsView,
      setMyProfile,
      setSocialBusy,
      setTab,
      user,
    } = get();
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
    const {
      connectSupabase,
      friendSearch,
      friendsList,
      incomingRequests,
      outgoingRequests,
      setFriendSearchResults,
      setSocialBusy,
      user,
      zzBlR,
    } = get();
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
    const { connectSupabase, setFriendSearchResults, setFriendsMessage, setSocialBusy, user } =
      get();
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
    const { connectSupabase, setFriendsMessage, setSocialBusy, user } = get();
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
    const { connectSupabase, setFriendsMessage, setSocialBusy, user } = get();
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
  let openFriend = async (o) => {
    const {
      connectSupabase,
      setExpandedFriendWorkoutId,
      setFriendData,
      setFriendDataLoading,
      setFriendDataTab,
      setFriendDateFilter,
      setFriendPeriod,
      setFriendsView,
      setSelectedFriend,
    } = get();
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
    const { connectSupabase, friendsList, setFriendActivity } = get();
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
    const {
      equipments,
      muscles,
      programs,
      setEquipments,
      setFriendsMessage,
      setMuscles,
      setPrograms,
    } = get();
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
  return {
    loadMyProfile,
    saveProfile,
    searchUsers,
    sendFriendRequest,
    acceptFriendRequest,
    removeFriendship,
    loadFriends,
    subscribeFriendships,
    unsubscribeFriendships,
    openFriend,
    loadFriendActivity,
    copyFriendProgram,
    pushSharedData,
    pushMySharedData,
  };
}
