-- Sécurité : amis et coaching (failles trouvées par l'audit du 1er décembre 2026)
--   Avant : n'importe qui pouvait se déclarer « ami accepté » de quelqu'un, ou accepter lui-même
--   sa propre proposition de coaching, et lire ensuite ses données (shared_data, coach_data).
--   Maintenant : seul le destinataire accepte une demande d'ami, seul l'athlète accepte un coach,
--   et sur un message on ne peut changer que « lu ».
-- + règles d'accès optimisées : (select auth.uid()) est calculé une fois par requête, pas par ligne
-- + index sur les liens entre tables.

-- =========================================================================
-- 1. Gardiens (déclencheurs) : ils voient l'ancienne ET la nouvelle ligne,
--    ce que les règles d'accès seules ne peuvent pas faire.
--    auth.uid() vide = la base elle-même ou le serveur (service_role) : laissé passer.
-- =========================================================================

create or replace function public.guard_friendship()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  me uuid := (select auth.uid());
begin
  if me is null then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if new.status is distinct from 'pending' then
      raise exception 'Une demande d''ami commence toujours en attente.' using errcode = '42501';
    end if;
    return new;
  end if;
  if new.requester is distinct from old.requester or new.addressee is distinct from old.addressee then
    raise exception 'On ne peut pas changer les personnes d''une amitié.' using errcode = '42501';
  end if;
  if new.status is distinct from old.status and me is distinct from old.addressee then
    raise exception 'Seule la personne qui reçoit la demande peut y répondre.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_friendship on public.friendships;
create trigger guard_friendship before insert or update on public.friendships
  for each row execute function public.guard_friendship();

create or replace function public.guard_coaching()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  me uuid := (select auth.uid());
begin
  if me is null then
    return new;
  end if;
  if new.coach_id is distinct from old.coach_id or new.athlete_id is distinct from old.athlete_id then
    raise exception 'On ne peut pas changer le coach ou l''athlète d''un coaching.' using errcode = '42501';
  end if;
  if new.status is distinct from old.status and me is distinct from old.athlete_id then
    raise exception 'Seul l''athlète peut accepter un coaching.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_coaching on public.coaching;
create trigger guard_coaching before update on public.coaching
  for each row execute function public.guard_coaching();

create or replace function public.guard_coach_message()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if (select auth.uid()) is null then
    return new;
  end if;
  if (to_jsonb(new) - 'read_at') is distinct from (to_jsonb(old) - 'read_at') then
    raise exception 'Un message envoyé ne peut plus être modifié (seulement marqué comme lu).'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_coach_message on public.coach_messages;
create trigger guard_coach_message before update on public.coach_messages
  for each row execute function public.guard_coach_message();

revoke execute on function public.guard_friendship() from public, anon, authenticated;
revoke execute on function public.guard_coaching() from public, anon, authenticated;
revoke execute on function public.guard_coach_message() from public, anon, authenticated;

-- =========================================================================
-- 2. Règles d'accès : auth.uid() calculé une fois par requête (audit Supabase)
--    + demande d'ami créée « pending » obligatoirement, aussi dans la règle.
-- =========================================================================

alter policy "own backup all" on public.backups
  using (((select auth.uid()) = user_id))
  with check (((select auth.uid()) = user_id));
alter policy blocks_delete_own on public.blocks
  using (((select auth.uid()) = blocker));
alter policy blocks_insert_own on public.blocks
  with check (((select auth.uid()) = blocker));
alter policy blocks_select_own on public.blocks
  using (((select auth.uid()) = blocker));
alter policy coach_assignments_delete on public.coach_assignments
  using ((((select auth.uid()) = coach_id) AND (applied_at IS NULL)));
alter policy coach_assignments_insert on public.coach_assignments
  with check ((((select auth.uid()) = coach_id) AND (EXISTS ( SELECT 1
   FROM coaching c
  WHERE ((c.coach_id = coach_assignments.coach_id) AND (c.athlete_id = coach_assignments.athlete_id) AND (c.status = 'accepted'::text))))));
alter policy coach_assignments_select on public.coach_assignments
  using ((((select auth.uid()) = coach_id) OR ((select auth.uid()) = athlete_id)));
alter policy coach_assignments_update on public.coach_assignments
  using (((select auth.uid()) = athlete_id))
  with check (((select auth.uid()) = athlete_id));
alter policy coach_data_delete on public.coach_data
  using (((select auth.uid()) = athlete_id));
alter policy coach_data_insert on public.coach_data
  with check (((select auth.uid()) = athlete_id));
alter policy coach_data_select on public.coach_data
  using ((((select auth.uid()) = athlete_id) OR (EXISTS ( SELECT 1
   FROM coaching c
  WHERE ((c.athlete_id = coach_data.athlete_id) AND (c.coach_id = (select auth.uid())) AND (c.status = 'accepted'::text))))));
alter policy coach_data_update on public.coach_data
  using (((select auth.uid()) = athlete_id))
  with check (((select auth.uid()) = athlete_id));
alter policy coach_messages_insert on public.coach_messages
  with check ((((select auth.uid()) = sender) AND (((select auth.uid()) = coach_id) OR ((select auth.uid()) = athlete_id)) AND (EXISTS ( SELECT 1
   FROM coaching c
  WHERE ((c.coach_id = coach_messages.coach_id) AND (c.athlete_id = coach_messages.athlete_id) AND (c.status = 'accepted'::text))))));
alter policy coach_messages_select on public.coach_messages
  using (((((select auth.uid()) = coach_id) OR ((select auth.uid()) = athlete_id)) AND (EXISTS ( SELECT 1
   FROM coaching c
  WHERE ((c.coach_id = coach_messages.coach_id) AND (c.athlete_id = coach_messages.athlete_id) AND (c.status = 'accepted'::text))))));
alter policy coach_messages_update on public.coach_messages
  using ((((select auth.uid()) = coach_id) OR ((select auth.uid()) = athlete_id)))
  with check ((((select auth.uid()) = coach_id) OR ((select auth.uid()) = athlete_id)));
alter policy coaching_delete on public.coaching
  using ((((select auth.uid()) = coach_id) OR ((select auth.uid()) = athlete_id)));
alter policy coaching_insert on public.coaching
  with check ((((select auth.uid()) = coach_id) AND (status = 'pending'::text)));
alter policy coaching_select on public.coaching
  using ((((select auth.uid()) = coach_id) OR ((select auth.uid()) = athlete_id)));
alter policy coaching_update on public.coaching
  using ((((select auth.uid()) = coach_id) OR ((select auth.uid()) = athlete_id)))
  with check ((((select auth.uid()) = coach_id) OR ((select auth.uid()) = athlete_id)));
alter policy "create friend request" on public.friendships
  with check ((((select auth.uid()) = requester) AND (status = 'pending'::text)));
alter policy "delete own friendships" on public.friendships
  using ((((select auth.uid()) = requester) OR ((select auth.uid()) = addressee)));
alter policy "see own friendships" on public.friendships
  using ((((select auth.uid()) = requester) OR ((select auth.uid()) = addressee)));
alter policy "update own friendships" on public.friendships
  using ((((select auth.uid()) = requester) OR ((select auth.uid()) = addressee)))
  with check ((((select auth.uid()) = requester) OR ((select auth.uid()) = addressee)));
alter policy "own profile insert" on public.profiles
  with check (((select auth.uid()) = id));
alter policy "own profile update" on public.profiles
  using (((select auth.uid()) = id));
alter policy "profiles readable" on public.profiles
  using (((select auth.role()) = 'authenticated'::text));
alter policy "push: ajouter les siens" on public.push_subscriptions
  with check (((select auth.uid()) = user_id));
alter policy "push: lire les siens" on public.push_subscriptions
  using (((select auth.uid()) = user_id));
alter policy "push: modifier les siens" on public.push_subscriptions
  using (((select auth.uid()) = user_id))
  with check (((select auth.uid()) = user_id));
alter policy "push: supprimer les siens" on public.push_subscriptions
  using (((select auth.uid()) = user_id));
alter policy reports_insert_own on public.reports
  with check ((((select auth.uid()) = reporter) AND (reports_last_hour((select auth.uid())) < 10)));
alter policy "own shared update" on public.shared_data
  using (((select auth.uid()) = user_id));
alter policy "own shared upsert" on public.shared_data
  with check (((select auth.uid()) = user_id));

-- shared_data : deux règles de lecture fusionnées en une (moins de travail par ligne)
drop policy if exists "own shared select" on public.shared_data;
drop policy if exists "friends shared select" on public.shared_data;
create policy "shared select" on public.shared_data for select to public
  using (
    ((select auth.uid()) = user_id)
    or exists (
      select 1 from friendships f
      where f.status = 'accepted'
        and ((f.requester = (select auth.uid()) and f.addressee = shared_data.user_id)
          or (f.addressee = (select auth.uid()) and f.requester = shared_data.user_id))
    )
  );

-- =========================================================================
-- 3. Index sur les liens entre tables (audit Supabase)
-- =========================================================================

create index if not exists blocks_blocked_idx on public.blocks (blocked);
create index if not exists coach_assignments_coach_idx on public.coach_assignments (coach_id);
create index if not exists coach_messages_athlete_idx on public.coach_messages (athlete_id);
create index if not exists coach_messages_sender_idx on public.coach_messages (sender);
create index if not exists friendships_addressee_idx on public.friendships (addressee);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);
create index if not exists reports_reporter_idx on public.reports (reporter);
