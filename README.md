# Marketplace artisanat feminin tunisien

Monorepo : `apps/web` (Next.js 16) et `apps/api` (NestJS 12 + Prisma 7 + PostgreSQL 18).

## Demarrage local

```bash
cp .env.example .env                 # changez POSTGRES_PASSWORD
docker compose up -d

cd apps/api
cp .env.example .env                 # meme mot de passe dans DATABASE_URL
npm install
npx prisma generate
npx prisma migrate deploy
npm run start:dev                    # http://localhost:3001/health

cd ../web
npm install
npm run dev                          # http://localhost:3000
```

## Etat actuel

- Inscription (`POST /auth/register`), connexion (`POST /auth/login`),
  `GET /auth/me`, deconnexion (`POST /auth/logout`) : sessions en cookie httpOnly.
- Tables : User, ArtisanProfile, Session.
- A faire : limitation des tentatives de connexion, roles (guards), produits, commandes.
