# Base de données Supabase

Chaque changement de la base est un fichier SQL daté dans `migrations/`, rangé dans Git.
Plus de SQL collé à la main dans le site Supabase.

| Dossier | Contenu |
|---|---|
| `migrations/` | les changements de la base, dans l'ordre |
| `functions/send-push/` | Edge Function qui envoie les notifications |

## État actuel

- [ ] **Schéma de départ** : les tables existantes (`profiles`, `backups`, `friendships`, `coaching`,
      `coach_assignments`, `coach_messages`, `coach_data`, `shared_data`, `blocks`, `reports`)
      sont à exporter dans une première migration (à faire avec le connecteur Supabase).
- [ ] **Notifications** : migration `20261201120000_push_notifications.sql` + fonction `send-push` écrites,
      pas encore appliquées.

## Activer les notifications (une fois)

1. Générer une paire de clés VAPID : `npx web-push generate-vapid-keys`
2. Secrets de la fonction (Supabase → Edge Functions → Secrets) :
   `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `PUSH_WEBHOOK_SECRET` (un long mot au hasard)
3. Déployer la fonction `send-push` (sans vérification JWT : elle vérifie `x-push-secret`)
4. Dans Vault, créer `push_function_url` (= `https://<projet>.supabase.co/functions/v1/send-push`)
   et `push_webhook_secret` (= la même valeur que `PUSH_WEBHOOK_SECRET`)
5. Appliquer la migration
6. Mettre la clé publique dans `.env` : `VITE_VAPID_PUBLIC_KEY=…` puis mettre en ligne
