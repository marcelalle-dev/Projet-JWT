# 🔐 Documentation Authentification JWT - Pocket API

## Table des matières
1. [Vue d'ensemble](#vue-densemble)
2. [Architecture JWT](#architecture-jwt)
3. [Endpoints disponibles](#endpoints-disponibles)
4. [Flux d'authentification détaillé](#flux-dauthentification-détaillé)
5. [Implémentation technique](#implémentation-technique)
6. [Configuration et variables d'environnement](#configuration-et-variables-denvironnement)
7. [Exemples de requêtes](#exemples-de-requêtes)
8. [Bonnes pratiques de sécurité](#bonnes-pratiques-de-sécurité)
9. [Dépannage](#dépannage)

---

## Vue d'ensemble

L'authentification Pocket API utilise **JWT (JSON Web Token)** avec Passport.js et NestJS. Le système garantit :

- ✅ Authentification sans état (stateless)
- ✅ Tokens expirables (durée de vie : 7 jours)
- ✅ Sécurité par signature cryptographique
- ✅ Protection contre énumération d'utilisateurs
- ✅ Hash des mots de passe avec bcrypt

---

## Architecture JWT

### 1. Structure du Token JWT

Un JWT se compose de 3 parties séparées par des points (`.`) :

```
header.payload.signature
```

**Exemple décodé :**
```json
{
  "header": {
    "alg": "HS256",
    "typ": "JWT"
  },
  "payload": {
    "id": "user-uuid-123",
    "email": "user@pocket.com",
    "role": "user",
    "iat": 1716663412,
    "exp": 1717268212
  },
  "signature": "HMACSHA256(header.payload, secret_key)"
}
```

### 2. Composants principaux

| Fichier | Rôle |
|---------|------|
| `auth.service.ts` | Logique métier : validation, création JWT |
| `auth.controller.ts` | Endpoints publics : /login, /register, /forgot-password |
| `jwt.strategy.ts` | Extraction et validation du token Bearer |
| `jwt.guard.ts` | Guard pour protéger les routes authentifiées |
| `auth.module.ts` | Configuration globale du module d'auth |

---

## Endpoints disponibles

### POST `/auth/register`

**Inscription + connexion automatique**

```http
POST /auth/register
Content-Type: application/json

{
  "fullName": "Jean Dupont",
  "email": "jean@pocket.com",
  "password": "SecurePass123!"
}
```

**Réponse (201 Created) :**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "fullName": "Jean Dupont",
    "email": "jean@pocket.com",
    "role": "user"
  }
}
```

**Erreurs possibles :**
- `400 Bad Request` : Données manquantes/invalides
- `401 Unauthorized` : Email déjà utilisé

---

### POST `/auth/login`

**Connexion utilisateur**

```http
POST /auth/login
Content-Type: application/json

{
  "email": "jean@pocket.com",
  "password": "SecurePass123!"
}
```

**Réponse (200 OK) :**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "fullName": "Jean Dupont",
    "email": "jean@pocket.com",
    "role": "user"
  }
}
```

**Erreurs possibles :**
- `400 Bad Request` : Email ou mot de passe vide
- `401 Unauthorized` : Email ou mot de passe incorrect

---

### POST `/auth/forgot-password`

**Demande de réinitialisation de mot de passe (fonctionnalité prévue)**

```http
POST /auth/forgot-password
Content-Type: application/json

{
  "email": "jean@pocket.com"
}
```

**Réponse (200 OK) - Neutre** :
```json
{
  "message": "Si un compte existe avec cet email, un lien de réinitialisation a été envoyé."
}
```

⚠️ **Important** : La réponse est volontairement neutre pour ne pas révéler si un email existe ou non (prévention d'énumération d'utilisateurs).

---

## Flux d'authentification détaillé

### 📋 Diagramme du cycle de vie

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         CLIENT (Front-end)                                   │
└─────────────────────────────────────────────────────────────────────────────┘
                                   ↓
                        1. POST /auth/login
                           (email, password)
                                   ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                          API BACKEND                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│ AuthController.login()                                                       │
│   ↓                                                                          │
│ AuthService.validateUser()                                                   │
│   ├─ Cherche l'utilisateur par email (UsersService.findByEmail)            │
│   └─ Valide le mot de passe hashé (bcrypt)                                 │
│   ↓                                                                          │
│ AuthService.login()                                                          │
│   ├─ Crée le payload JWT : {id, email, role}                               │
│   ├─ Signe le token avec JWT_SECRET (durée 7d)                            │
│   └─ Retourne {accessToken, user}                                          │
└─────────────────────────────────────────────────────────────────────────────┘
                                   ↓
                    2. Reçoit {accessToken, user}
                    Stocke le token en mémoire/localStorage
                                   ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                    CLIENT (Requête protégée)                                  │
└─────────────────────────────────────────────────────────────────────────────┘
                                   ↓
              3. GET /dashboard (avec Authorization header)
              Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
                                   ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                        API BACKEND                                            │
├─────────────────────────────────────────────────────────────────────────────┤
│ JwtGuard (middleware de protection)                                         │
│   ├─ Intercepte la requête                                                 │
│   ├─ Extrait le token du header Bearer (PassportStrategy)                 │
│   ├─ Vérifie la signature avec JWT_SECRET                                 │
│   ├─ Récupère le payload (id, email, role)                               │
│   └─ Si valide → req.user = {id, email, role}                            │
│   ↓                                                                        │
│ Si non valide → 401 Unauthorized                                         │
│ Si expiré      → 401 Unauthorized (exp <= now)                           │
└─────────────────────────────────────────────────────────────────────────────┘
                                   ↓
                    4. Route traitée (si validé)
                    Retourne data protégée
```

### 🔄 État des transitions

```
[Non authentifié] → POST /auth/login → [Authentifié + JWT obtenu]
                                               ↓
                            (Utilise token pour requêtes)
                                               ↓
                            (Token expire après 7 jours)
                                               ↓
                        [Session expirée = login requis]
```

---

## Implémentation technique

### 1. Module d'authentification (auth.module.ts)

```typescript
@Module({
  imports: [
    UsersModule,
    PrismaModule,
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '7d' },
    }),
  ],
  providers: [AuthService, JwtStrategy],
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule {}
```

**Points clés :**
- `JwtModule.register()` : Configure la clé secrète et la durée d'expiration
- `PassportModule` : Active les stratégies Passport
- `exports: [AuthService]` : Met AuthService disponible dans d'autres modules

### 2. Service d'authentification (auth.service.ts)

#### Méthode `validateUser()`

```typescript
async validateUser(email: string, password: string): Promise<User | null> {
  const user = await this.usersService.findByEmail(email);
  if (!user) return null;

  const isPasswordValid = await this.usersService.validatePassword(
    password,
    user.password,
  );
  return isPasswordValid ? user : null;
}
```

**Flux :**
1. Cherche l'utilisateur par email dans la DB
2. Valide le mot de passe fourni contre le hash stocké (bcrypt)
3. Retourne l'objet User si valide, sinon `null`

#### Méthode `login()`

```typescript
async login(user: User) {
  const payload = { id: user.id, email: user.email, role: user.role };
  return {
    accessToken: this.jwtService.sign(payload),
    user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role },
  };
}
```

**Actions :**
1. Crée un payload minimal (id, email, role)
2. Signe le JWT avec `JWT_SECRET` (délai d'expiration 7j)
3. Retourne le token + données publiques de l'utilisateur

### 3. Stratégie JWT (jwt.strategy.ts)

```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: any) {
    return { id: payload.id, email: payload.email, role: payload.role };
  }
}
```

**Configuration :**
- `fromAuthHeaderAsBearerToken()` : Extraie le token du header `Authorization: Bearer <token>`
- `ignoreExpiration: false` : Rejette les tokens expirés
- `validate()` : Appelée après décodage réussi du JWT

### 4. Guard JWT (jwt.guard.ts)

```typescript
@Injectable()
export class JwtGuard extends AuthGuard('jwt') {}
```

**Utilisation dans un contrôleur :**

```typescript
@UseGuards(JwtGuard)
@Get('dashboard')
getDashboard(@Request() req) {
  // req.user = { id, email, role }
  return { message: 'Données protégées' };
}
```

---

## Configuration et variables d'environnement

### Variables requises (.env)

```bash
# Clé secrète pour signer les JWT
JWT_SECRET=your_super_secure_secret_key_min_32_chars_recommended

# Base de données
DATABASE_URL=postgresql://user:password@localhost:5432/pocket

# Durée du token (défini dans auth.module.ts)
# signOptions: { expiresIn: '7d' }
```

### Recommandations de sécurité

| Paramètre | Valeur | Environnement |
|-----------|--------|---------------|
| `JWT_SECRET` | ≥32 caractères aléatoires | Production uniquement |
| `expiresIn` | `7d` | Ajustable selon besoin |
| `algorithm` | HS256 (HMAC) | Cryptographique sûr |
| Token transport | Header `Authorization: Bearer` | HTTPS obligatoire |

⚠️ **JAMAIS** commiter `JWT_SECRET` en clair dans le code !

---

## Exemples de requêtes

### 1. Enregistrement (cURL)

```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Alice Martin",
    "email": "alice@pocket.com",
    "password": "SecurePass123!"
  }'
```

**Réponse :**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImU1ZTc3OGE3LWExZjAtNDUzNC05YzA0LTcxNDMxZWI5ODEwOSIsImVtYWlsIjoiYWxpY2VAcG9ja2V0LmNvbSIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzE2NjYzNDEyLCJleHAiOjE3MTcyNjgyMTJ9.abc123...",
  "user": {
    "id": "e5e778a7-a1f0-4534-9c04-71431eb98109",
    "fullName": "Alice Martin",
    "email": "alice@pocket.com",
    "role": "user"
  }
}
```

### 2. Connexion (cURL)

```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@pocket.com",
    "password": "SecurePass123!"
  }'
```

### 3. Requête protégée (avec token)

```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X GET http://localhost:3001/protected-route \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Postman Collection (JSON)

```json
{
  "info": { "name": "Pocket Auth", "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" },
  "item": [
    {
      "name": "Register",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/auth/register",
        "header": [{ "key": "Content-Type", "value": "application/json" }],
        "body": {
          "mode": "raw",
          "raw": "{\"fullName\": \"Test\", \"email\": \"test@pocket.com\", \"password\": \"Pass123!\"}"
        }
      }
    },
    {
      "name": "Login",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/auth/login",
        "body": { "mode": "raw", "raw": "{\"email\": \"test@pocket.com\", \"password\": \"Pass123!\"}" }
      }
    }
  ]
}
```

---

## Bonnes pratiques de sécurité

### ✅ À FAIRE

| Pratique | Exemple |
|----------|---------|
| Toujours utiliser HTTPS en production | `https://api.pocket.com/auth/login` |
| Stocker JWT en sécurité (localStorage avec flag httpOnly) | `document.cookie = "token=..."; httpOnly; secure;` |
| Valider tokens expirés | `ignoreExpiration: false` ✓ |
| Hash passwords avant stockage | Utiliser bcrypt ✓ |
| Ajouter un UserAgent, Fingerprint pour revérifier | À implémenter |
| Logs d'authentification pour audit | À implémenter |
| Rotation de JWT_SECRET régulière | Tous les 3-6 mois |

### ❌ À ÉVITER

| Erreur | Risque |
|--------|--------|
| Stocker JWT en localStorage sans protection | Vol par XSS |
| Commiter JWT_SECRET dans le code | Compromission |
| Ignorer l'expiration (`ignoreExpiration: true`) | Sessions infinies |
| Mélanger tokens dans les params (`?token=...`) | Visible dans logs |
| Réutiliser JWT_SECRET pour plusieurs apps | Compromission globale |

### 🛡️ Améliorations futur recommandées

```typescript
// Refresh token (optionnel, pour durée longue)
async generateRefreshToken(user: User) {
  const payload = { id: user.id, type: 'refresh' };
  return this.jwtService.sign(payload, { expiresIn: '30d' });
}

// Révocation de tokens (blacklist)
private tokenBlacklist = new Set<string>();

revokeToken(token: string) {
  this.tokenBlacklist.add(token);
}

// Vérification dans validate()
isTokenBlacklisted(token: string): boolean {
  return this.tokenBlacklist.has(token);
}
```

---

## Dépannage

### 1. Erreur : "jwt must be provided"

**Cause :** Token absent ou malformé dans le header Authorization

**Solution :**
```bash
# Vérifier que le token est présent
curl -H "Authorization: Bearer YOUR_TOKEN" ...

# Format correct :
# Authorization: Bearer <token>
# NON : Authorization: <token>
# NON : Bearer <token> (sans "Bearer")
```

### 2. Erreur : "invalid token"

**Cause :** Token corrompu ou signé avec une autre clé

**Solution :**
- Vérifier `JWT_SECRET` matche entre création et validation
- Générer un nouveau token
- Vérifier que le token n'a pas été modifié en transit

### 3. Erreur : "jwt expired"

**Cause :** Token a dépassé son expiration (7 jours)

**Solution :**
```typescript
// Implémenter refresh token
@Post('refresh')
refreshToken(@Body() body: { refreshToken: string }) {
  const newAccessToken = this.validateAndRefresh(body.refreshToken);
  return { accessToken: newAccessToken };
}
```

### 4. Erreur : "401 Unauthorized" sur route protégée

**Cause :** Token manquant ou invalide

**Solution :**
1. Vérifier que le guard JwtGuard est appliqué
2. Vérifier que le token est fresh (non expiré)
3. Tester le token sur jwt.io (décodage)

### 5. Déboguer facilement

```typescript
// Dans auth.service.ts ou jwt.strategy.ts
console.log('Token payload:', payload);
console.log('Token expiration:', new Date(payload.exp * 1000));

// Afficher l'utilisateur extrait
console.log('User from JWT:', req.user);
```

```bash
# Vérifier le token en ligne
# https://jwt.io
# Copiez-collez votre token là-bas pour :
# - Voir le payload décodé
# - Vérifier signature
# - Vérifier expiration
```

---

## Récapitulatif

| Élément | Valeur |
|---------|--------|
| **Type d'auth** | JWT Stateless |
| **Algorithme** | HS256 (HMAC-SHA256) |
| **Durée de vie** | 7 jours |
| **Transport** | Header `Authorization: Bearer` |
| **Endpoints** | `/auth/login`, `/auth/register`, `/auth/forgot-password` |
| **Guard protection** | `@UseGuards(JwtGuard)` |
| **Librairies** | NestJS, Passport, JWT, bcrypt |

---

## Contacts et support

Pour des questions sur cette implémentation, consultez :
- Code source : `src/auth/`
- Tests : `test/app.e2e-spec.ts`
- Variables env : `.env` ou `docker-compose.yml`

---

**Dernière mise à jour :** 25 mai 2026  
**Version de l'API :** Pocket v1.0  
**Auteur :** Équipe Pocket