# Espace admin

Clique sur le **point** après « Germain » dans la page d'accueil, puis entre le mot de passe.

## Deux modes

**Mode local (par défaut)** — marche tout de suite, sans rien configurer. Les modifications sont
enregistrées dans le navigateur (localStorage) : elles ne sont visibles que sur *ton* appareil.
Le mot de passe est vérifié côté navigateur : c'est un simple verrou de confort, pas une vraie sécurité.

**Mode en ligne (recommandé)** — les modifications sont visibles par tous les visiteurs, et le mot de
passe est vérifié côté serveur. Il utilise le Worker Cloudflare du dossier `worker/` :

1. Déploie normalement : `wrangler.toml` ne contient pas d'`id` pour le KV, Wrangler le crée tout seul au premier déploiement.
   (Si ton compte refuse la création automatique : crée un KV nommé PORTFOLIO dans Cloudflare → Storage & Databases → KV, puis ajoute sa ligne `id = "..."` sous `binding = "PORTFOLIO"`.)
2. Ajoute le mot de passe comme **secret** : Cloudflare → Workers & Pages → ton Worker → Settings → Variables and Secrets → Add → type *Secret*, nom `ADMIN_PASSWORD`.
   (ou en ligne de commande : `npx wrangler secret put ADMIN_PASSWORD`)

Tant que le secret n'existe pas, la connexion à l'espace admin est refusée.

Le site détecte automatiquement l'API : le badge de l'espace admin passe à « Synchronisé en ligne ».
