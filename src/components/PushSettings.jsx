import { useEffect, useState } from 'react';
import { Toggle } from './ui';
import {
  currentSubscription,
  disablePush,
  enablePush,
  isPushConfigured,
  isPushSupported,
  isStandalone,
} from '../lib/push';

// Carte "Notifications" dans Réglages (affichée seulement si les notifications sont configurées)
export function PushSettings({ user, getSupabase }) {
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (!isPushConfigured() || !isPushSupported()) return;
    currentSubscription()
      .then((s) => setOn(!!s && Notification.permission === 'granted'))
      .catch(() => {});
  }, []);

  if (!isPushConfigured() || !user) return null;

  const toggle = async (value) => {
    setBusy(true);
    setMsg(null);
    try {
      const sb = await getSupabase();
      if (value) await enablePush(sb, user.id);
      else await disablePush(sb);
      setOn(value);
    } catch (e) {
      setMsg(e?.message || 'Réessaie.');
    }
    setBusy(false);
  };

  const supported = isPushSupported();
  return (
    <>
      <div className="lbl mb-2">Notifications</div>
      <div className="card mb-7">
        <div className="flex items-center justify-between px-4 py-3.5">
          <div className="pr-3">
            <div className="text-[14px]">Notifications</div>
            <div className="text-xs sub mt-0.5">
              Messages, demandes d'ami, propositions de coaching et programmes reçus, même quand
              FONTE est fermée.
            </div>
            {!supported && (
              <div className="text-xs faint mt-1">
                {isStandalone()
                  ? 'Ton téléphone ne gère pas les notifications web (iOS 16.4 minimum).'
                  : "Sur iPhone : installe d'abord FONTE sur l'écran d'accueil (Partager → Sur l'écran d'accueil)."}
              </div>
            )}
            {msg && (
              <div className="text-xs mt-1" style={{ color: 'var(--ac)' }}>
                {msg}
              </div>
            )}
          </div>
          {supported && <Toggle value={on} onChange={(v) => !busy && toggle(v)} />}
        </div>
      </div>
    </>
  );
}
