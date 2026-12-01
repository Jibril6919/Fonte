// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import { FonteLogo } from '../components/FonteLogo';
import { guessCountry } from '../data/countries';

export function OnboardingFlow({
  newPassword,
  saveNewPassword,
  setProgramNav,
  sendPasswordReset,
  setProgramToast,
  authMode,
  setAuthMessage,
  setOnboardingStep,
  setNewPassword,
  setPasswordRecovery,
  authEmail,
  authPassword,
  onboardingStep,
  setAuthPassword,
  setImportCode,
  setAuthMode,
  signUpWithEmail,
  authBusy,
  setSettings,
  setTab,
  settings,
  authMessage,
  signIn,
  finishOnboarding,
  setAuthEmail,
  passwordRecovery,
  setLibraryTab,
  setImportSheetOpen,
  zzCtySelect,
  zzSetCountry,
}) {
  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col safe-top"
      style={{
        background: 'var(--bg)',
      }}
    >
      <div className="flex-1 overflow-y-auto px-6 flex flex-col justify-center max-w-md mx-auto w-full">
        {onboardingStep === 0 && (
          <div className="text-center">
            <div className="flex justify-center">
              <FonteLogo
                bg={settings.logoBg || '#0B0B0C'}
                fg={settings.logoFg || '#FF4F33'}
                size={84}
              />
            </div>
            <h1 className="data text-[44px] mt-5 leading-none">FONTE</h1>
            <p className="text-[14.5px] sub mt-3 leading-relaxed">
              Ton journal de muscu.
              <br />
              Simple, précis, à toi.
            </p>
            <div className="text-left mt-9">
              <div className="lbl mb-2">Ton pays</div>
              {zzCtySelect(settings.country || guessCountry(), (v) => zzSetCountry(v, true), {
                width: '100%',
              })}
              <p className="text-[11px] faint mt-1.5 leading-relaxed">
                Règle la langue et l'unité de poids. Modifiable ensuite dans Réglages.
              </p>
            </div>
            <button
              onClick={() => {
                if (!settings.country) {
                  zzSetCountry(guessCountry(), true);
                }
                setOnboardingStep(1);
              }}
              className="btn-ac w-full py-3.5 mt-6"
            >
              Commencer
            </button>
          </div>
        )}
        {onboardingStep === 1 && passwordRecovery && (
          <div>
            <h2 className="text-[24px] font-bold tracking-tight mb-1.5">Nouveau mot de passe</h2>
            <p className="text-[13px] sub mb-6 leading-relaxed">
              Choisis un nouveau mot de passe pour ton compte, puis tu seras connecté.
            </p>
            <input
              type="password"
              value={newPassword}
              onChange={(o) => setNewPassword(o.target.value)}
              placeholder="Nouveau mot de passe (6+ caractères)"
              className="tinput w-full mb-2"
            />
            {authMessage && (
              <p
                className="text-[12px] mb-2 leading-snug"
                style={{
                  color: authMessage.ok ? 'var(--ac)' : '#E5484D',
                }}
              >
                {authMessage.text}
              </p>
            )}
            <button
              onClick={saveNewPassword}
              disabled={authBusy}
              className="btn-ac w-full py-3 disabled:opacity-50"
            >
              {authBusy ? '…' : 'Valider et me connecter'}
            </button>
            <button
              onClick={() => {
                setPasswordRecovery(false);
                setNewPassword('');
                setAuthMessage(null);
              }}
              className="w-full text-center text-[12.5px] sub py-2.5 mt-1"
            >
              Annuler
            </button>
          </div>
        )}
        {onboardingStep === 1 && !passwordRecovery && (
          <div>
            <h2 className="text-[24px] font-bold tracking-tight mb-1.5">
              Ne perds jamais tes données
            </h2>
            <p className="text-[13px] sub mb-6 leading-relaxed">
              Crée un compte pour sauvegarder tes séances dans le cloud et les retrouver sur tous
              tes appareils.
            </p>
            <input
              type="email"
              inputMode="email"
              autoCapitalize="none"
              autoCorrect="off"
              value={authEmail}
              onChange={(o) => setAuthEmail(o.target.value)}
              placeholder="Email"
              className="tinput w-full mb-2"
            />
            <input
              type="password"
              value={authPassword}
              onChange={(o) => setAuthPassword(o.target.value)}
              placeholder={authMode === 'signup' ? 'Mot de passe (6+ caractères)' : 'Mot de passe'}
              className="tinput w-full mb-2"
            />
            {authMessage && (
              <p
                className="text-[12px] mb-2 leading-snug"
                style={{
                  color: authMessage.ok ? 'var(--ac)' : '#E5484D',
                }}
              >
                {authMessage.text}
              </p>
            )}
            {authMode === 'signup' ? (
              <>
                <button
                  onClick={signUpWithEmail}
                  disabled={authBusy}
                  className="btn-ac w-full py-3 disabled:opacity-50"
                >
                  {authBusy ? '…' : 'Créer mon compte'}
                </button>
                <button
                  onClick={() => {
                    setAuthMode('signin');
                    setAuthMessage(null);
                  }}
                  className="w-full text-center text-[12.5px] sub py-2.5 mt-1"
                >
                  {'Déjà un compte ? '}
                  <span className="acc font-medium">Se connecter</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={signIn}
                  disabled={authBusy}
                  className="btn-ac w-full py-3 disabled:opacity-50"
                >
                  {authBusy ? '…' : 'Se connecter'}
                </button>
                <button
                  onClick={sendPasswordReset}
                  disabled={authBusy}
                  className="w-full text-center text-[12px] sub py-2 mt-1"
                >
                  Mot de passe oublié ?
                </button>
                <button
                  onClick={() => {
                    setAuthMode('signup');
                    setAuthMessage(null);
                  }}
                  className="w-full text-center text-[12.5px] sub py-2.5"
                >
                  {'Pas de compte ? '}
                  <span className="acc font-medium">En créer un</span>
                </button>
              </>
            )}
          </div>
        )}
        {onboardingStep === 2 && (
          <div>
            <h2 className="text-[24px] font-bold tracking-tight mb-1.5">Ton objectif hebdo</h2>
            <p className="text-[13px] sub mb-6 leading-relaxed">
              Combien de séances par semaine ? Ta régularité sera suivie avec une série 🔥 à
              maintenir.
            </p>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {[2, 3, 4, 5].map((o) => (
                <button
                  key={o}
                  onClick={() => {
                    setSettings((u) => ({
                      ...u,
                      goal: {
                        type: 'count',
                        target: o,
                        programId: null,
                      },
                    }));
                    setOnboardingStep(3);
                  }}
                  className="card py-4 text-center active-dim"
                >
                  <div className="data text-[26px]">{o}</div>
                  <div className="text-[11px] sub">séances / semaine</div>
                </button>
              ))}
            </div>
            <button
              onClick={() => setOnboardingStep(3)}
              className="w-full text-center text-[12px] faint py-2"
            >
              Pas d'objectif pour l'instant
            </button>
          </div>
        )}
        {onboardingStep === 3 && (
          <div>
            <h2 className="text-[24px] font-bold tracking-tight mb-1.5">Ton premier programme</h2>
            <p className="text-[13px] sub mb-6 leading-relaxed">
              Crée ton programme d'entraînement, ou récupère celui d'un pote avec un code de
              partage.
            </p>
            <button
              onClick={() => {
                finishOnboarding();
                setProgramNav({});
                setLibraryTab('programs');
                setTab('programs');
              }}
              className="btn-ac w-full py-3.5 mb-2"
            >
              Créer mon programme
            </button>
            <button
              onClick={() => {
                finishOnboarding();
                setProgramNav({});
                setLibraryTab('programs');
                setTab('programs');
                setImportSheetOpen(true);
                setImportCode('');
                setProgramToast(null);
              }}
              className="w-full py-3.5 rounded-xl text-[14px] font-medium mb-2"
              style={{
                background: 'var(--surface2)',
                color: 'var(--text)',
              }}
            >
              J'ai un code de partage
            </button>
            <button
              onClick={finishOnboarding}
              className="w-full text-center text-[12px] faint py-2"
            >
              Plus tard
            </button>
          </div>
        )}
      </div>
      {onboardingStep != null && onboardingStep > 0 && (
        <div className="pb-8 flex justify-center gap-1.5">
          {[1, 2, 3].map((o) => (
            <span
              key={o}
              className="w-1.5 h-1.5 rounded-full"
              style={{
                background: o <= onboardingStep ? 'var(--ac)' : 'var(--surface2)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
