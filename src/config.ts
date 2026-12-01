// Réglages publics de l'app, lus dans le fichier .env (voir .env)
// La clé "anon" de Supabase est publique par nature : la sécurité vient des règles RLS côté Supabase.
export const SUPABASE_URL: string = import.meta.env.VITE_SUPABASE_URL;
export const SUPABASE_ANON_KEY: string = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const APP_URL: string = import.meta.env.VITE_APP_URL;
