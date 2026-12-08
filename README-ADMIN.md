# Espace admin

Clique sur le **point** après « Germain » dans la page d'accueil, puis entre le mot de passe.

## Deux modes

**Mode local (par défaut)** — marche tout de suite, sans rien configurer. Les modifications sont
enregistrées dans le navigateur (localStorage) : elles ne sont visibles que sur *ton* appareil.
Le mot de passe est vérifié côté navigateur : c'est un simple verrou de confort, pas une vraie sécurité.

**Mode en ligne (recommandé)** — les modifications sont visibles par tous les visiteurs, et le mot de
passe est vérifié côté serveur. Il utilise le Worker Cloudflare du dossier `worker/` :

1. `npx wrangler kv namespace create PORTFOLIO` → copie l'`id` obtenu dans `wrangler.toml`.
2. `npx wrangler secret put ADMIN_PASSWORD` → saisis ton mot de passe (il n'apparaît dans aucun fichier).
3. `pnpm build` puis `npx wrangler deploy`.

Le site détecte automatiquement l'API : le badge de l'espace admin passe à « Synchronisé en ligne ».
