// Suivi des plantages avec Sentry : actif seulement si VITE_SENTRY_DSN est rempli dans .env.
// Sentry n'est chargé que s'il est activé (l'app reste légère sinon).
type SentryModule = typeof import('@sentry/react');

const dsn = import.meta.env.VITE_SENTRY_DSN;
let sentry: SentryModule | null = null;

if (dsn) {
  import('@sentry/react').then((S) => {
    S.init({ dsn, release: __APP_VERSION__, environment: import.meta.env.MODE });
    sentry = S;
  });
}

export function reportError(error: unknown, extra?: Record<string, unknown>) {
  if (sentry) sentry.captureException(error, { extra });
}
