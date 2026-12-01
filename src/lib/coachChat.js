// Logique sortie de App.jsx par scripts/extract-logic.cjs : même comportement qu'avant.
// makeCoachChat(deps) recrée ces fonctions à chaque affichage de App, avec les valeurs du moment.

export function makeCoachChat(get) {
  let loadChatMessages = async (o, u) => {
    const { connectSupabase, setChatMessages, user, zzSetMore, zzStick } = get();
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
  let sendChatMessage = async (o, u) => {
    const { chatDraft, connectSupabase, setChatDraft, setChatSending, setCoachingMessage, user } =
      get();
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
    const { chatChannelRef, connectSupabase } = get();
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
    const { chatChannelRef, connectSupabase } = get();
    if (chatChannelRef.current) {
      try {
        (await connectSupabase()).removeChannel(chatChannelRef.current);
      } catch {}
      chatChannelRef.current = null;
    }
  };
  let loadUnreadCounts = async () => {
    const {
      athletes,
      connectSupabase,
      myCoach,
      setUnreadAthleteMessages,
      setUnreadCoachMessages,
      user,
    } = get();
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
  return { loadChatMessages, sendChatMessage, subscribeChat, unsubscribeChat, loadUnreadCounts };
}
