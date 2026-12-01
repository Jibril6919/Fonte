-- Notifications quand l'appli est fermée
-- 1. Table des abonnements (un par appareil)
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;

-- chacun ne voit et ne gère que ses propres appareils
create policy "push: lire les siens" on public.push_subscriptions
  for select using (auth.uid() = user_id);
create policy "push: ajouter les siens" on public.push_subscriptions
  for insert with check (auth.uid() = user_id);
create policy "push: modifier les siens" on public.push_subscriptions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "push: supprimer les siens" on public.push_subscriptions
  for delete using (auth.uid() = user_id);

-- 2. Déclencheurs : à chaque nouvel événement, on appelle l'Edge Function send-push.
--    L'adresse du projet et le secret partagé sont rangés dans Vault (voir supabase/README.md).
create extension if not exists pg_net;

create or replace function public.notify_push()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  fn_url text := (select decrypted_secret from vault.decrypted_secrets where name = 'push_function_url');
  secret text := (select decrypted_secret from vault.decrypted_secrets where name = 'push_webhook_secret');
begin
  if fn_url is null or secret is null then
    return new;
  end if;
  perform net.http_post(
    url := fn_url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-push-secret', secret),
    body := jsonb_build_object('table', tg_table_name, 'record', to_jsonb(new))
  );
  return new;
end;
$$;

create trigger push_on_coach_message after insert on public.coach_messages
  for each row execute function public.notify_push();
create trigger push_on_friend_request after insert on public.friendships
  for each row execute function public.notify_push();
create trigger push_on_coaching_offer after insert on public.coaching
  for each row execute function public.notify_push();
create trigger push_on_coach_program after insert on public.coach_assignments
  for each row execute function public.notify_push();
