# Pocket Web

Interface Next.js du projet Pocket.

## Commandes à taper (copier/coller)

```bash
cd pocket-web
```

## Installation

```bash
npm install
```

## Commandes

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Démarrage avec Docker (recommandé testeurs)

Depuis la racine du projet:

```bash
cd ..
docker compose up -d --build
```

Arrêter:

```bash
docker compose down
```

## Test rapide du parcours auth

1. Ouvrir `http://localhost:3000/auth/login`
2. Se connecter avec les identifiants suivants : email `test@pocket.com`, mot de passe `Password123!`
3. Vérifier la redirection vers `/dashboard/apercu`

## Git (push sur la branche actuelle)

```bash
git status
git add .
git commit -m "feat: frontend auth integration and docker support"
git push
```

## Accès

- Front : [http://localhost:3000](http://localhost:3000)

## Etapes pour lancer le projet

Après installation de Docker, ils tapent simplement :

```bash
git clone https://github.com/votre-repo.git
cd pocket
docker compose up -d --build
```

Puis ouvrir :

- Front : [http://localhost:3000](http://localhost:3000)
- API : [http://localhost:3001](http://localhost:3001)

Pour arrêter :

```bash
docker compose down
```

Pour repartir de zéro (base incluse) :

```bash
docker compose down -v
```
