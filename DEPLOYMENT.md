# Déploiement commercial KiliShop

## Vercel + Supabase ou Neon

1. Créez une base PostgreSQL dédiée à la production. Pour Supabase, copiez l’URL pooler dans `DATABASE_URL` et l’URL PostgreSQL directe dans `DIRECT_URL`. Neon fournit également une URL pooled et une URL directe. Ajoutez `?sslmode=require` si le fournisseur l’exige.
2. Dans **Vercel → Settings → Environment Variables**, définissez `DATABASE_URL`, `DIRECT_URL`, `SESSION_SECRET` et `NEXT_PUBLIC_APP_URL` pour Production, Preview et Development selon votre organisation.
3. Créez un secret avec `openssl rand -hex 64` (ou `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`) et mettez sa valeur dans `SESSION_SECRET`. Ne la commitez jamais.
4. Pour appliquer le schéma PostgreSQL au déploiement, choisissez `npm run vercel-build` comme Build Command dans Vercel. Cette commande exécute `prisma migrate deploy`, puis génère le client et construit Next.js. Le build local normal reste `npm run build`.
5. Pour les uploads, configurez `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` et `CLOUDINARY_API_SECRET`. Les URL HTTPS publiques restent acceptées si Cloudinary n’est pas configuré.

Le schéma PostgreSQL de production est `prisma/schema.prisma`. Le schéma `prisma/schema.sqlite.prisma` et les commandes `db:*` servent uniquement au développement local et au seed de démonstration. Les identifiants de démonstration de `prisma/seed.ts` sont destinés au développement : ne lancez pas ce seed sur une base contenant des données commerciales.

Pour initialiser la production, utilisez `npm run db:seed:production`. Ce seed est idempotent et ne supprime aucune donnée. Lors de la première exécution, définissez `KILISHOP_SUPER_ADMIN_PASSWORD` et `KILISHOP_DEMO_VENDOR_PASSWORD` dans l’environnement local à des valeurs uniques de 16 caractères minimum, puis retirez-les après l’initialisation. Le seed démo ne remplace pas les comptes, boutiques, produits ou tarifs déjà présents.

En local, `DATABASE_URL` est conservé pour les builds et `LOCAL_DATABASE_URL=file:./dev.db` alimente SQLite. Vercel n’a pas besoin de `LOCAL_DATABASE_URL` : le script de build lui donne une URL SQLite temporaire uniquement pour générer le client local, tandis que l’application sélectionne PostgreSQL à partir de `DATABASE_URL`.

## Variables d’environnement

| Variable | Usage |
| --- | --- |
| `DATABASE_URL` | URL PostgreSQL de l’application (pooler recommandé sur Vercel). |
| `DIRECT_URL` | URL PostgreSQL directe utilisée par Prisma Migrate. |
| `LOCAL_DATABASE_URL` | Chemin SQLite local ; facultatif sur Vercel. |
| `SESSION_SECRET` | Secret aléatoire d’au moins 32 octets pour signer les sessions. |
| `NEXT_PUBLIC_APP_URL` | URL publique de KiliShop, utilisée pour les liens partagés. |
| `CLOUDINARY_CLOUD_NAME` | Nom du cloud Cloudinary (facultatif). |
| `CLOUDINARY_API_KEY` | Clé Cloudinary (facultatif). |
| `CLOUDINARY_API_SECRET` | Secret Cloudinary, conservé côté serveur (facultatif). |
