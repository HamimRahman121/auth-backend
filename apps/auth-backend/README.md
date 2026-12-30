# Auth System Backend

A practice backend for the Auth System feature (F1001). It uses Express 5, TypeScript, Drizzle, Postgres and Zod 4.

The folders and entry files are in place. The feature itself is not built yet.

## Run it

```bash
cp .env.example .env
docker compose -f docker-compose.dev.yml up -d postgres mailpit
pnpm install
pnpm dev
```

The server runs at `http://localhost:8000`. If `pnpm install` reports ignored build scripts, run `pnpm approve-builds`.

To run everything in Docker instead: `docker compose -f docker-compose.dev.yml up --build`.

| Service | Address |
| --- | --- |
| API | `http://localhost:8000` |
| Postgres | `localhost:5433` (user, password and database are all `auth`) |
| Mailpit (test inbox) | `http://localhost:8025`, SMTP on port `1025` |

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts the server and restarts it on changes |
| `pnpm build` | Checks types and builds into `dist/` |
| `pnpm start` | Runs the built server |
| `pnpm db:generate` | Creates a migration from the schema |
| `pnpm db:migrate` | Applies migrations to your local database |

## Shared package

Schemas and types that the frontend also needs live in `packages/schemas-types` and are imported from `@repo/schemas-types`. Build it once after cloning, and again after each change to it:

```bash
pnpm --filter @repo/schemas-types build
```

From the repo root, `pnpm dev` and `pnpm build` do this for you.

## Folders

```
src/
  server.ts            starts and stops the server
  routes.ts            mounts every module's routes
  app/                 builds the Express app
  config/              settings
  constants/           fixed values and messages
  db/schema/           tables, all exported from index.ts
  errors/              the AppError class and safe error logging
  middleware/          checks that run before a controller, and the error handler
  utils/               small shared helpers
  modules/<module>/features/<FeatureID>-<name>/
    controllers/       request and response
    services/          business rules
    validations/       Zod schemas
    tests/             integration/ and unit/
    docs/              specs/, adrs/, supporting-docs/, release-notes/
drizzle/               migrations
```

Empty folders hold a `.gitkeep` file so that Git saves them. Delete it once the folder has a real file.

Database reads and writes go in a `repositories/` folder inside the feature. Add it with the first query.

## Request flow

```
route -> middleware -> controller -> service -> repository -> database
```

| Layer | Does | Does not |
| --- | --- | --- |
| Route | Connects a path to middleware and a controller | Hold any logic |
| Controller | Validates input, calls one service, sends the response, sets cookies | Query the database or decide business rules |
| Service | Applies business rules, sends email | Read `req` or `res`, or call another service |
| Repository | Reads and writes the database | Throw user-facing errors or send email |

## Adding an endpoint

1. Add or change the table in `src/db/schema/`, export it, then run `pnpm db:generate` and `pnpm db:migrate`.
2. Add the database functions in the feature's `repositories/`.
3. Add the Zod schema in the feature's `validations/`.
4. Write one service and one controller for the endpoint.
5. Add the route to the feature's route file, and mount it from `src/routes.ts`.
6. Write tests in `tests/`, then run `pnpm build`.

## Naming

| Thing | Rule | Example |
| --- | --- | --- |
| Files | kebab-case, action first, then the role | `sign-up.service.ts` |
| Functions | camelCase, verb first | `signUpService`, `signUpController` |
| Constants | SCREAMING_SNAKE_CASE | `SESSION_IDLE_MINUTES` |
| Tables | `al_` prefix, snake_case | `al_users` |
| Acceptance tests | Name starts with the check's ID | `F1001-AC-1 ...` |

## Safety rules

- Never commit `.env`.
- Store passwords, link tokens and session tokens only as hashes.
- Never log a password, a token or a link.
- Run migrations only against your local database.
