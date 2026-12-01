-- Schéma de départ de FONTE : exporté depuis la base en ligne le 1er décembre 2026.
-- Cette migration décrit la base telle qu'elle existait AVANT le passage aux migrations.
-- Elle est déjà marquée comme appliquée sur le projet en ligne : elle ne sert qu'à
-- recréer la base à l'identique (nouveau projet, branche de test, base locale).

-- =========================================================================
-- 1. Tables
-- =========================================================================

-- Profil public (pseudo + avatar) d'un utilisateur
create table public.profiles (
  id uuid not null,
  username text not null,
  avatar text,
  updated_at timestamp with time zone default now(),
  constraint profiles_pkey primary key (id),
  constraint profiles_username_key unique (username),
  constraint profiles_id_fkey foreign key (id) references auth.users (id)
);

-- Sauvegarde complète des données de l'appli (une ligne par utilisateur)
create table public.backups (
  user_id uuid not null,
  data jsonb,
  updated_at timestamp with time zone default now(),
  constraint backups_pkey primary key (user_id),
  constraint backups_user_id_fkey foreign key (user_id) references auth.users (id)
);

-- Amis : demande (pending) puis acceptée (accepted)
create table public.friendships (
  id uuid not null default gen_random_uuid(),
  requester uuid not null,
  addressee uuid not null,
  status text not null default 'pending'::text,
  created_at timestamp with time zone default now(),
  constraint friendships_pkey primary key (id),
  constraint friendships_requester_addressee_key unique (requester, addressee),
  constraint friendships_requester_fkey foreign key (requester) references auth.users (id),
  constraint friendships_addressee_fkey foreign key (addressee) references auth.users (id)
);

-- Ce qu'un utilisateur partage avec ses amis (activité, stats)
create table public.shared_data (
  user_id uuid not null,
  username text,
  avatar text,
  payload jsonb,
  updated_at timestamp with time zone default now(),
  constraint shared_data_pkey primary key (user_id),
  constraint shared_data_user_id_fkey foreign key (user_id) references auth.users (id)
);

-- Relation coach / athlète
create table public.coaching (
  id uuid not null default gen_random_uuid(),
  coach_id uuid not null,
  athlete_id uuid not null,
  status text not null default 'pending'::text,
  cadence text not null default 'week'::text,
  created_at timestamp with time zone not null default now(),
  manages jsonb not null default '{}'::jsonb,
  constraint coaching_pkey primary key (id),
  constraint coaching_unique_pair unique (coach_id, athlete_id),
  constraint coaching_not_self check ((coach_id <> athlete_id)),
  constraint coaching_coach_id_fkey foreign key (coach_id) references auth.users (id) on delete cascade,
  constraint coaching_athlete_id_fkey foreign key (athlete_id) references auth.users (id) on delete cascade
);

-- un athlète = un seul coach accepté
create unique index coaching_one_coach_per_athlete on public.coaching using btree (athlete_id) where (status = 'accepted'::text);

-- Programmes envoyés par le coach à l'athlète
create table public.coach_assignments (
  id uuid not null default gen_random_uuid(),
  coach_id uuid not null,
  athlete_id uuid not null,
  action text not null default 'add'::text,
  program jsonb,
  program_ref text,
  created_at timestamp with time zone not null default now(),
  applied_at timestamp with time zone,
  constraint coach_assignments_pkey primary key (id),
  constraint coach_assignments_coach_id_fkey foreign key (coach_id) references auth.users (id) on delete cascade,
  constraint coach_assignments_athlete_id_fkey foreign key (athlete_id) references auth.users (id) on delete cascade
);

create index coach_assignments_pending on public.coach_assignments using btree (athlete_id, applied_at);

-- Messages entre coach et athlète
create table public.coach_messages (
  id uuid not null default gen_random_uuid(),
  coach_id uuid not null,
  athlete_id uuid not null,
  sender uuid not null,
  text text not null,
  created_at timestamp with time zone not null default now(),
  read_at timestamp with time zone,
  image_url text,
  constraint coach_messages_pkey primary key (id),
  constraint coach_messages_coach_id_fkey foreign key (coach_id) references auth.users (id) on delete cascade,
  constraint coach_messages_athlete_id_fkey foreign key (athlete_id) references auth.users (id) on delete cascade,
  constraint coach_messages_sender_fkey foreign key (sender) references auth.users (id) on delete cascade
);

create index coach_messages_thread on public.coach_messages using btree (coach_id, athlete_id, created_at);

-- Données de l'athlète visibles par son coach
create table public.coach_data (
  athlete_id uuid not null,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamp with time zone not null default now(),
  constraint coach_data_pkey primary key (athlete_id),
  constraint coach_data_athlete_id_fkey foreign key (athlete_id) references auth.users (id) on delete cascade
);

-- Utilisateurs bloqués
create table public.blocks (
  blocker uuid not null,
  blocked uuid not null,
  created_at timestamp with time zone not null default now(),
  constraint blocks_pkey primary key (blocker, blocked),
  constraint blocks_not_self check ((blocker <> blocked)),
  constraint blocks_blocker_fkey foreign key (blocker) references auth.users (id) on delete cascade,
  constraint blocks_blocked_fkey foreign key (blocked) references auth.users (id) on delete cascade
);

-- Signalements
create table public.reports (
  id bigint generated always as identity not null,
  reporter uuid not null,
  reported uuid not null,
  reason text not null,
  details text,
  status text not null default 'nouveau'::text,
  created_at timestamp with time zone not null default now(),
  constraint reports_pkey primary key (id),
  constraint reports_not_self check ((reporter <> reported)),
  constraint reports_reason_check check ((reason = any (array['nom'::text, 'spam'::text, 'harcelement'::text, 'autre'::text]))),
  constraint reports_status_check check ((status = any (array['nouveau'::text, 'traite'::text, 'rejete'::text]))),
  constraint reports_details_check check (((details is null) or (char_length(details) <= 500))),
  constraint reports_reporter_fkey foreign key (reporter) references auth.users (id) on delete cascade,
  constraint reports_reported_fkey foreign key (reported) references auth.users (id) on delete cascade
);

create index reports_reported_idx on public.reports using btree (reported);

-- =========================================================================
-- 2. Fonctions utilisées par les règles d'accès
-- =========================================================================

create or replace function public.is_blocked_between(a uuid, b uuid)
returns boolean
language sql
stable security definer
set search_path to 'public'
as $$
  select exists (
    select 1 from public.blocks
    where (blocker = a and blocked = b) or (blocker = b and blocked = a)
  );
$$;

create or replace function public.reports_last_hour(uid uuid)
returns integer
language sql
stable security definer
set search_path to 'public'
as $$
  select count(*)::int from public.reports
  where reporter = uid and created_at > now() - interval '1 hour';
$$;

revoke execute on function public.is_blocked_between(uuid, uuid) from public, anon;
revoke execute on function public.reports_last_hour(uuid) from public, anon;
grant execute on function public.is_blocked_between(uuid, uuid) to authenticated;
grant execute on function public.reports_last_hour(uuid) to authenticated;

-- Active automatiquement la RLS sur toute nouvelle table de public
create or replace function public.rls_auto_enable()
returns event_trigger
language plpgsql
security definer
set search_path to 'pg_catalog'
as $$
declare
  cmd record;
begin
  for cmd in
    select *
    from pg_event_trigger_ddl_commands()
    where command_tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      and object_type in ('table', 'partitioned table')
  loop
    if cmd.schema_name is not null and cmd.schema_name in ('public') then
      begin
        execute format('alter table if exists %s enable row level security', cmd.object_identity);
        raise log 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      exception
        when others then
          raise log 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      end;
    else
      raise log 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
    end if;
  end loop;
end;
$$;

drop event trigger if exists ensure_rls;
create event trigger ensure_rls on ddl_command_end
  when tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
  execute function public.rls_auto_enable();

-- =========================================================================
-- 3. Règles d'accès (RLS)
-- =========================================================================

alter table public.profiles enable row level security;
alter table public.backups enable row level security;
alter table public.friendships enable row level security;
alter table public.shared_data enable row level security;
alter table public.coaching enable row level security;
alter table public.coach_assignments enable row level security;
alter table public.coach_messages enable row level security;
alter table public.coach_data enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;

-- profiles
create policy "profiles readable" on public.profiles for select to public
  using ((auth.role() = 'authenticated'::text));
create policy "own profile insert" on public.profiles for insert to public
  with check ((auth.uid() = id));
create policy "own profile update" on public.profiles for update to public
  using ((auth.uid() = id));

-- backups
create policy "own backup all" on public.backups for all to public
  using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

-- friendships
create policy "see own friendships" on public.friendships for select to public
  using (((auth.uid() = requester) or (auth.uid() = addressee)));
create policy "create friend request" on public.friendships for insert to public
  with check ((auth.uid() = requester));
create policy "update own friendships" on public.friendships for update to public
  using (((auth.uid() = requester) or (auth.uid() = addressee)));
create policy "delete own friendships" on public.friendships for delete to public
  using (((auth.uid() = requester) or (auth.uid() = addressee)));
create policy friendships_not_blocked_insert on public.friendships as restrictive for insert to authenticated
  with check ((not is_blocked_between(requester, addressee)));
create policy friendships_not_blocked_update on public.friendships as restrictive for update to authenticated
  using ((not is_blocked_between(requester, addressee)));

-- shared_data
create policy "own shared select" on public.shared_data for select to public
  using ((auth.uid() = user_id));
create policy "friends shared select" on public.shared_data for select to public
  using ((exists (select 1 from friendships f
    where ((f.status = 'accepted'::text) and (((f.requester = auth.uid()) and (f.addressee = shared_data.user_id))
      or ((f.addressee = auth.uid()) and (f.requester = shared_data.user_id)))))));
create policy "own shared upsert" on public.shared_data for insert to public
  with check ((auth.uid() = user_id));
create policy "own shared update" on public.shared_data for update to public
  using ((auth.uid() = user_id));

-- coaching
create policy coaching_select on public.coaching for select to authenticated
  using (((auth.uid() = coach_id) or (auth.uid() = athlete_id)));
create policy coaching_insert on public.coaching for insert to authenticated
  with check (((auth.uid() = coach_id) and (status = 'pending'::text)));
create policy coaching_update on public.coaching for update to authenticated
  using (((auth.uid() = coach_id) or (auth.uid() = athlete_id)))
  with check (((auth.uid() = coach_id) or (auth.uid() = athlete_id)));
create policy coaching_delete on public.coaching for delete to authenticated
  using (((auth.uid() = coach_id) or (auth.uid() = athlete_id)));
create policy coaching_not_blocked_insert on public.coaching as restrictive for insert to authenticated
  with check ((not is_blocked_between(coach_id, athlete_id)));
create policy coaching_not_blocked_update on public.coaching as restrictive for update to authenticated
  using ((not is_blocked_between(coach_id, athlete_id)));

-- coach_assignments
create policy coach_assignments_select on public.coach_assignments for select to authenticated
  using (((auth.uid() = coach_id) or (auth.uid() = athlete_id)));
create policy coach_assignments_insert on public.coach_assignments for insert to authenticated
  with check (((auth.uid() = coach_id) and (exists (select 1 from coaching c
    where ((c.coach_id = coach_assignments.coach_id) and (c.athlete_id = coach_assignments.athlete_id) and (c.status = 'accepted'::text))))));
create policy coach_assignments_update on public.coach_assignments for update to authenticated
  using ((auth.uid() = athlete_id)) with check ((auth.uid() = athlete_id));
create policy coach_assignments_delete on public.coach_assignments for delete to authenticated
  using (((auth.uid() = coach_id) and (applied_at is null)));

-- coach_messages
create policy coach_messages_select on public.coach_messages for select to authenticated
  using ((((auth.uid() = coach_id) or (auth.uid() = athlete_id)) and (exists (select 1 from coaching c
    where ((c.coach_id = coach_messages.coach_id) and (c.athlete_id = coach_messages.athlete_id) and (c.status = 'accepted'::text))))));
create policy coach_messages_insert on public.coach_messages for insert to authenticated
  with check (((auth.uid() = sender) and ((auth.uid() = coach_id) or (auth.uid() = athlete_id)) and (exists (select 1 from coaching c
    where ((c.coach_id = coach_messages.coach_id) and (c.athlete_id = coach_messages.athlete_id) and (c.status = 'accepted'::text))))));
create policy coach_messages_update on public.coach_messages for update to authenticated
  using (((auth.uid() = coach_id) or (auth.uid() = athlete_id)))
  with check (((auth.uid() = coach_id) or (auth.uid() = athlete_id)));

-- coach_data
create policy coach_data_select on public.coach_data for select to authenticated
  using (((auth.uid() = athlete_id) or (exists (select 1 from coaching c
    where ((c.athlete_id = coach_data.athlete_id) and (c.coach_id = auth.uid()) and (c.status = 'accepted'::text))))));
create policy coach_data_insert on public.coach_data for insert to authenticated
  with check ((auth.uid() = athlete_id));
create policy coach_data_update on public.coach_data for update to authenticated
  using ((auth.uid() = athlete_id)) with check ((auth.uid() = athlete_id));
create policy coach_data_delete on public.coach_data for delete to authenticated
  using ((auth.uid() = athlete_id));

-- blocks
create policy blocks_select_own on public.blocks for select to authenticated
  using ((auth.uid() = blocker));
create policy blocks_insert_own on public.blocks for insert to authenticated
  with check ((auth.uid() = blocker));
create policy blocks_delete_own on public.blocks for delete to authenticated
  using ((auth.uid() = blocker));

-- reports (10 signalements max par heure)
create policy reports_insert_own on public.reports for insert to authenticated
  with check (((auth.uid() = reporter) and (reports_last_hour(auth.uid()) < 10)));

-- =========================================================================
-- 4. Vue d'administration : signalements à traiter
-- =========================================================================

create view public.reports_a_traiter with (security_invoker = true) as
  select r.id,
    r.created_at,
    rp.username as signale_par,
    rd.username as compte_signale,
    r.reported as compte_signale_id,
    r.reason,
    r.details
  from ((reports r
    left join profiles rp on ((rp.id = r.reporter)))
    left join profiles rd on ((rd.id = r.reported)))
  where (r.status = 'nouveau'::text)
  order by r.created_at desc;

revoke all on public.reports_a_traiter from anon, authenticated;

-- =========================================================================
-- 5. Temps réel (mises à jour en direct dans l'appli)
-- =========================================================================

alter publication supabase_realtime add table
  public.friendships, public.coaching, public.coach_assignments, public.coach_messages;

-- =========================================================================
-- 6. Stockage : photos envoyées dans les messages coach
-- =========================================================================

insert into storage.buckets (id, name, public)
values ('coach-photos', 'coach-photos', true)
on conflict (id) do nothing;

create policy "coach photos read" on storage.objects for select to public
  using ((bucket_id = 'coach-photos'::text));
create policy "coach photos insert" on storage.objects for insert to authenticated
  with check ((bucket_id = 'coach-photos'::text));
