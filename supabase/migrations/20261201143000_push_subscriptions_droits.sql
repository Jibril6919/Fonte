-- Les utilisateurs connectés doivent pouvoir enregistrer leurs appareils.
-- (Les nouvelles tables ne reçoivent plus ces droits automatiquement ;
--  les règles RLS limitent toujours chacun à ses propres lignes.)
grant select, insert, update, delete on table public.push_subscriptions to authenticated;
grant all on table public.push_subscriptions to service_role;
