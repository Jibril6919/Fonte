// Edge Function "send-push" : reçoit un événement de la base (nouveau message, demande d'ami…)
// et envoie une notification aux appareils de la bonne personne.
// Clés : lues dans Vault (vapid_public_key, vapid_private_key, push_webhook_secret) via push_config().
// Si les secrets VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY / PUSH_WEBHOOK_SECRET existent dans
// Edge Functions → Secrets, ils passent en priorité. Voir supabase/README.md.
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

type Config = { pub: string; priv: string; hook: string };
let config: Config | null = null;

// charge les clés une seule fois (au premier appel)
async function getConfig(): Promise<Config> {
  if (config) return config;
  let pub = Deno.env.get('VAPID_PUBLIC_KEY');
  let priv = Deno.env.get('VAPID_PRIVATE_KEY');
  let hook = Deno.env.get('PUSH_WEBHOOK_SECRET');
  if (!pub || !priv || !hook) {
    let { data, error } = await supabase.rpc('push_config');
    if (error) throw error;
    if (!data?.vapid_private_key) {
      // premier lancement : on crée la paire de clés et on la range dans Vault
      const k = webpush.generateVAPIDKeys();
      const save = await supabase.rpc('push_save_vapid', { pub: k.publicKey, priv: k.privateKey });
      if (save.error) throw save.error;
      ({ data, error } = await supabase.rpc('push_config'));
      if (error) throw error;
    }
    pub ||= data?.vapid_public_key;
    priv ||= data?.vapid_private_key;
    hook ||= data?.push_webhook_secret;
  }
  if (!pub || !priv || !hook) throw new Error('clés de notification manquantes');
  webpush.setVapidDetails('mailto:fonteappli@gmail.com', pub, priv);
  config = { pub, priv, hook };
  return config;
}

type Rec = Record<string, any>;

async function username(id: string) {
  const { data } = await supabase.from('profiles').select('username').eq('id', id).maybeSingle();
  return data?.username ? '@' + data.username : "Quelqu'un";
}

// qui reçoit la notification, et quoi afficher
async function message(table: string, r: Rec): Promise<{ to: string; title: string; body: string; tag: string } | null> {
  switch (table) {
    case 'coach_messages': {
      const to = r.sender === r.coach_id ? r.athlete_id : r.coach_id;
      const from = await username(r.sender);
      return { to, title: from, body: r.text ? String(r.text).slice(0, 140) : '📷 Photo', tag: 'msg-' + r.coach_id + r.athlete_id };
    }
    case 'friendships':
      if (r.status !== 'pending') return null;
      return { to: r.addressee, title: "Demande d'ami", body: `${await username(r.requester)} veut t'ajouter en ami.`, tag: 'friend' };
    case 'coaching':
      if (r.status !== 'pending') return null;
      return { to: r.athlete_id, title: 'Proposition de coaching', body: `${await username(r.coach_id)} te propose de te coacher.`, tag: 'coaching' };
    case 'coach_assignments':
      if (r.action !== 'add') return null;
      return { to: r.athlete_id, title: 'Nouveau programme', body: `${await username(r.coach_id)} t'a envoyé « ${r.program?.name ?? 'un programme'} ».`, tag: 'program' };
  }
  return null;
}

Deno.serve(async (req) => {
  const cfg = await getConfig();
  if (req.headers.get('x-push-secret') !== cfg.hook) {
    return new Response('forbidden', { status: 403 });
  }
  const { table, record } = await req.json();
  const m = await message(table, record);
  if (!m || !m.to) return new Response('ignored');

  const { data: subs } = await supabase.from('push_subscriptions').select('*').eq('user_id', m.to);
  let sent = 0;
  for (const s of subs ?? []) {
    try {
      await webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify({ title: m.title, body: m.body, tag: m.tag, url: './' }),
      );
      sent++;
    } catch (e: any) {
      // abonnement expiré (appli désinstallée, notifications coupées) -> on le supprime
      if (e?.statusCode === 404 || e?.statusCode === 410) {
        await supabase.from('push_subscriptions').delete().eq('id', s.id);
      }
    }
  }
  return new Response(JSON.stringify({ sent }), { headers: { 'Content-Type': 'application/json' } });
});
