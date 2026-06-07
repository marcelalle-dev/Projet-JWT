# Pocket Auth

Projet de démonstration `Pocket` avec authentification JWT, API NestJS et interface Next.js.

## Vue d'ensemble

Ce repository contient deux applications principales :

- `pokect-api` : backend NestJS avec authentification JWT, gestion des utilisateurs et base de données PostgreSQL via Prisma.
- `pokect-web` : frontend Next.js 16 + React 19 utilisant Tailwind CSS et DaisyUI pour l'interface.

Le projet est également conçu pour être exécuté avec Docker Compose, incluant une base PostgreSQL.

## Architecture

- Backend : NestJS, Passport JWT, bcrypt, Prisma, PostgreSQL.
- Frontend : Next.js, React, Tailwind CSS, DaisyUI.
- Base de données : PostgreSQL 15.
- Authentification : JWT signé avec `JWT_SECRET` et expiration de 7 jours.

## Arborescence principale

```text
.
├── docker-compose.yml
├── pokect-api/
│   ├── Dockerfile
│   ├── package.json
│   ├── prisma/
│   └── src/
└── pokect-web/
    ├── Dockerfile
    ├── package.json
    └── app/
```

## Prérequis

- Docker & Docker Compose
- Node.js 20+ pour le développement local
- npm ou pnpm pour installation locale

## Lancement rapide avec Docker

Depuis la racine du repository :

```bash
docker compose up -d --build
```

Puis ouvrir :

- Frontend : http://localhost:3000
- API : http://localhost:3001

### Arrêter les services

```bash
docker compose down
```

### Réinitialiser la base de données PostgreSQL

```bash
docker compose down -v
```

## Développement local

### Backend - `pokect-api`

```bash
cd pokect-api
npm install
npm run prisma:generate
npm run start:dev
```

- API locale disponible sur `http://localhost:3001`
- Build de production : `npm run build`
- Lancement production : `npm run start:prod`
- Tests : `npm test`

### Frontend - `pokect-web`

```bash
cd pokect-web
npm install
npm run dev
```

- Frontend local disponible sur `http://localhost:3000`
- Build production : `npm run build`
- Démarrage production : `npm run start`

## Variables d'environnement

Le fichier `docker-compose.yml` définit ces variables pour les conteneurs :

- `DATABASE_URL` : connexion PostgreSQL
- `JWT_SECRET` : secret JWT à personnaliser en production
- `JWT_EXPIRATION` : durée de vie du token JWT
- `PORT` : port de l'API
- `NEXT_PUBLIC_API_URL` : URL de l'API pour le frontend

Pour un déploiement local sans Docker, fournissez ces variables dans un fichier `.env` dans `pokect-api` et `pokect-web`.

## Points d'entrée

### API Auth

- `POST /auth/register` : création de compte
- `POST /auth/login` : authentification et génération de JWT
- `POST /auth/forgot-password` : demande de réinitialisation de mot de passe

### Frontend

- `http://localhost:3000/auth/login`
- `http://localhost:3000/auth/register`

## Documentation d'authentification

La documentation technique JWT du backend se trouve dans :

- `pokect-api/jwt_auth_documentation.md`

## Bonnes pratiques

- Changez `JWT_SECRET` avant mise en production.
- Ne conservez jamais de secrets dans le dépôt.
- Utilisez `docker compose down -v` seulement si vous souhaitez supprimer les données PostgreSQL.

## Contribution

1. Forker le repository
2. Créer une branche de fonctionnalité
3. Tester localement avec Docker ou `npm run dev`
4. Soumettre une Pull Request

## Contacts

Pour toute question sur le projet, utilisez le README spécifique de chaque sous-projet ou consultez les fichiers `package.json` et `Dockerfile`.


ALLE Marcel