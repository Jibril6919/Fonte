-- Rangement signalé par l'audit de sécurité Supabase
-- 1. pg_net doit vivre dans le schéma "extensions", pas dans "public"
--    (les fonctions net.http_post restent dans le schéma "net" : rien d'autre à changer)
drop extension if exists pg_net;
create extension pg_net with schema extensions;

-- 2. rls_auto_enable est un déclencheur interne : personne ne doit pouvoir l'appeler via l'API
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
