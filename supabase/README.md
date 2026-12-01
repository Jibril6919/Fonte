# Base de données Supabase

Chaque changement de la base est un fichier SQL daté dans `migrations/`, rangé dans Git.
Plus de SQL collé à la main dans le site Supabase.

| Dossier | Contenu |
|---|---|
| `migrations/` | les changements de la base, dans l'ordre |
| `functions/send-push/` | Edge Function qui envoie les notifications |

## État actuel

- [x] **Schéma de départ** : `20261130000000_schema_initial.sql` (tables `profiles`, `backups`, `friendships`,
      `shared_data`, `coaching`, `coach_assignments`, `coach_messages`, `coach_data`, `blocks`, `reports`,
      leurs règles d'accès, la vue `reports_a_traiter`, le temps réel et le stockage `coach-photos`).
      Exporté depuis la base en ligne et marqué comme déjà appliqué : il ne sert qu'à recréer la base ailleurs.
- [x] **Notifications** : `20261201120000_push_notifications.sql` appliquée, fonction `send-push` déployée.
- [x] **Sécurité amis et coaching** : `20261201160000_securite_amis_coaching.sql` appliquée (seul le destinataire
      accepte un ami, seul l'athlète accepte un coach, messages non modifiables ; règles optimisées ; 7 index).
- [x] **Droits push_subscriptions** : `20261201143000_push_subscriptions_droits.sql` appliquée (les nouvelles tables
      ne reçoivent plus les droits automatiquement : penser au `grant ... to authenticated` à chaque nouvelle table).
- [x] **Rangement sécurité** : `20261201130000_securite_rangement.sql` appliquée (`pg_net` dans le schéma
      `extensions`, `rls_auto_enable` fermée à l'API).

## Ajouter un changement à la base

1. Créer `migrations/AAAAMMJJHHMMSS_ce_que_ca_fait.sql` (date du jour, plus récente que la dernière)
2. L'appliquer avec le connecteur Supabase (`apply_migration`, même nom sans la date)
3. Vérifier que la version dans Supabase (`list_migrations`) = la date du fichier ; sinon la corriger dans
   `supabase_migrations.schema_migrations`
4. Commit du fichier dans Git

## Comment marchent les notifications

```
nouvelle ligne (message, demande d'ami, proposition de coaching, programme)
  → déclencheur notify_push() dans la base
  → appel de la fonction send-push (avec le secret partagé)
  → send-push trouve les appareils de la bonne personne (push_subscriptions) et envoie la notification
```

Tout est rangé dans **Vault** (Supabase → Project Settings → Vault), rien n'est à coller à la main :

| Secret Vault | Rôle | Créé par |
|---|---|---|
| `push_function_url` | adresse de `send-push` | à la main (une fois) |
| `push_webhook_secret` | secret partagé base → fonction | la migration (tiré au hasard) |
| `vapid_public_key` / `vapid_private_key` | clés Web Push | `send-push` à son premier lancement |

- La fonction lit ses clés via `push_config()` (appelable seulement par `service_role`).
- Si les secrets `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `PUSH_WEBHOOK_SECRET` existent dans
  Edge Functions → Secrets, ils passent en priorité sur Vault.
- La fonction est déployée **sans vérification JWT** : elle vérifie elle-même l'en-tête `x-push-secret`.
- La clé **publique** est dans `.env` (`VITE_VAPID_PUBLIC_KEY`). Si un jour tu changes les clés,
  il faut mettre la nouvelle clé publique dans `.env` et chaque appareil doit réactiver les notifications.

## Côté téléphone

Réglages → **Notifications** → activer. Sur iPhone : iOS 16.4 minimum et FONTE installée sur l'écran
d'accueil (Partager → Sur l'écran d'accueil).
