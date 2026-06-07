# Pocket API

API NestJS avec PostgreSQL et Prisma.

## Installation

```bash
npm install
```

## Commandes

```bash
npm run start:dev
npm run start
npm run build
npm run lint
npm run test
npm run test:e2e
npm run test:cov
npm run prisma:generate
npm run prisma:push
```

## Base de données

Démarrer PostgreSQL depuis la racine du projet :

```bash
docker compose up -d postgres
```

Ouvrir Prisma Studio :

```bash
DATABASE_URL="postgresql://postgres:VALEUR_RETIREE@localhost:5432/pocket?schema=public" 
npx prisma studio --port 5555
```

## Variables d'environnement

```bash
DATABASE_URL="postgresql://postgres:VALEUR_RETIREE@localhost:5432/pocket?schema=public"
JWT_SECRET=VALEUR_RETIREE
JWT_EXPIRATION=7d
PORT=3001
``