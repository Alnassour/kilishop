# KiliShop

**Créez une boutique en ligne et recevez vos commandes sur WhatsApp.**

KiliShop aide les commerçants du Burkina Faso à présenter leurs produits avec un lien partageable, à suivre les commandes et à échanger directement avec leurs clients. L’application est conçue pour fonctionner simplement sur mobile et propose une expérience d’installation PWA.

> Projet Next.js avec espace vendeur, vitrines publiques par boutique et configuration de déploiement sur Vercel avec PostgreSQL.

## Fonctionnalités

- **Vitrine publique** pour chaque boutique, accessible par une adresse comme `/faso-style`.
- **Catalogue** avec prix, stock, catégories et photos de produits.
- **Commande par WhatsApp** et contact direct entre vendeur et client.
- **Tableau de bord vendeur** avec indicateurs de ventes, commandes, stocks et produits les plus vendus.
- **Gestion des commandes** : recherche, filtres par statut, suivi et relance WhatsApp.
- **Personnalisation de la boutique** : logo, bannière, description et liens vers les réseaux sociaux.
- **Outils de partage** : lien de la boutique, QR code et affiches de produits.
- **Livraison par quartier** avec frais configurables.
- **Thème clair ou sombre** et aide à l’installation de l’application sur mobile.
- **Espace d’administration** et comptes avec rôles.

## Aperçu du projet

| Élément | Technologie |
| --- | --- |
| Application web | Next.js 14, React 18, TypeScript |
| Interface | Tailwind CSS, Lucide |
| Données locales | SQLite avec Prisma |
| Production | PostgreSQL avec Prisma (Neon ou Supabase) |
| Images | Cloudinary en option, ou URL d’image publique |
| Hébergement prévu | Vercel |

## Démarrer en local

Prérequis : Node.js et npm. Depuis le dossier du projet :

```bash
npm install
```

Créez le fichier local `.env` à partir du modèle :

```powershell
Copy-Item .env.example .env
```

Le modèle utilise SQLite pour le développement local. Initialisez la base et les données de démonstration, puis lancez l’application :

```bash
npm run db:setup
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000). Le seed local remplace les données de la base SQLite locale : utilisez-le uniquement pour le développement et les démonstrations.

Pour compiler l’application localement :

```bash
npm run build
```

## Configuration de la production

La configuration de production utilise PostgreSQL. Consultez [DEPLOYMENT.md](DEPLOYMENT.md) pour les étapes de création de la base, les détails Vercel et le bootstrap des comptes.

Variables principales :

| Variable | Requise | Description |
| --- | --- | --- |
| `DATABASE_URL` | Oui en production | URL PostgreSQL de l’application; une URL pooler est recommandée sur Vercel. |
| `DIRECT_URL` | Oui en production | URL directe PostgreSQL utilisée par Prisma Migrate. |
| `SESSION_SECRET` | Oui | Secret aléatoire pour signer les sessions. |
| `NEXT_PUBLIC_APP_URL` | Recommandée | URL publique de l’application, utilisée pour les liens partagés. |
| `CLOUDINARY_CLOUD_NAME` | Facultative | Nom du cloud pour le stockage d’images. |
| `CLOUDINARY_API_KEY` | Facultative | Clé API Cloudinary. |
| `CLOUDINARY_API_SECRET` | Facultative | Secret API Cloudinary; à conserver côté serveur. |
| `KILISHOP_SUPER_ADMIN_PASSWORD` | Bootstrap initial | Mot de passe unique du compte administrateur lors de sa création initiale. |
| `KILISHOP_DEMO_VENDOR_PASSWORD` | Bootstrap initial | Mot de passe unique du compte vendeur de démonstration lors de sa création initiale. |

Ne commitez jamais `.env` ni les secrets de production. Les deux variables de mot de passe de bootstrap ne sont requises que lors de la création initiale des comptes; consultez le guide de déploiement pour leur retrait après le premier déploiement réussi.

La commande de build Vercel configurée par le projet est :

```bash
npm run vercel-build
```

Elle génère le client Prisma, applique les migrations, exécute le seed de production idempotent, puis compile Next.js. Le seed de production préserve les données déjà présentes; il peut créer le compte super-administrateur, le compte de démonstration et les boutiques de démonstration lors de leur initialisation.

## Commandes utiles

| Commande | Action |
| --- | --- |
| `npm run dev` | Démarre Next.js en développement avec le client SQLite. |
| `npm run db:setup` | Crée la base SQLite locale et la remplit avec les données de démonstration. |
| `npm run db:migrate:deploy` | Applique les migrations Prisma de production. |
| `npm run db:seed:production` | Initialise les données de démonstration de production sans effacer les données existantes. |
| `npm run build` | Compile l’application localement. |
| `npm run vercel-build` | Prépare Prisma, applique les migrations, lance le seed de production et compile l’application. |

## Structure

```text
src/app/                 Pages Next.js, API et vitrines de boutiques
src/app/dashboard/       Tableau de bord et outils vendeur
prisma/schema.prisma     Schéma PostgreSQL de production
prisma/schema.sqlite.prisma
                         Schéma SQLite de développement
prisma/seed.ts           Seed local de démonstration
prisma/seed.production.ts Seed de production idempotent
public/                  Ressources statiques, manifeste et icônes PWA
DEPLOYMENT.md            Guide de configuration cloud et Vercel
```

## Sécurité et données

- Le fichier `.env` est exclu de Git.
- N’utilisez pas les identifiants ou données de démonstration pour des comptes commerciaux.
- Le seed SQLite local réinitialise sa base locale. Le seed de production est distinct et conçu pour conserver les données existantes.
- Stockez les secrets de production dans les variables d’environnement Vercel, jamais dans le code source.

## Licence

Aucune licence open source n’est définie dans ce dépôt pour le moment. Tous droits réservés tant qu’un fichier `LICENSE` n’a pas été ajouté.
