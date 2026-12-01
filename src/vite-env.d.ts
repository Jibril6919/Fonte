/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_APP_URL: string;
  readonly VITE_SENTRY_DSN?: string;
}

declare const __APP_VERSION__: string;
interface ImportMetaEnv { readonly VITE_VAPID_PUBLIC_KEY?: string }
