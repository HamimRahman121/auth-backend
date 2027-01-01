# Auth System Backend

A practice backend for the Auth System feature (F1001). It uses Express 5, TypeScript, Drizzle, Postgres and Zod 4.

The structure, the database tables and the shared packages are in place. The endpoints for sign-up and email confirmation are built (US-1).

## Run it

```bash
cp .env.example .env
docker compose -f docker-compose.dev.yml up -d postgres redis mailpit
pnpm install
pnpm db:migrate
pnpm -w dev:backend
```

The server runs at `http://localhost:8000`. If `pnpm install` reports ignored build scripts, run `pnpm approve-builds`.

To run everything in Docker instead: `docker compose -f docker-compose.dev.yml up --build`. Source changes reload; after changing a package or a dependency, run it with `--build` again.

| Service | Address |
| --- | --- |
| API | `http://localhost:8000` |
| Postgres | `localhost:5433` (user, password and database are all `auth`) |
| Redis (rate limit counters) | `localhost:6380` |
| Mailpit (test inbox) | `http://localhost:8025`, SMTP on port `1025` |

### Send real emails

Locally Mailpit catches every email, so nothing reaches a real inbox. To send real ones through Gmail, make an [app password](https://myaccount.google.com/apppasswords) and change these lines in `.env`:

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=you@gmail.com
SMTP_PASSWORD=your-app-password
EMAIL_FROM=you@gmail.com
```

## Commands

| Command | What it does |
| --- | --- |
| `pnpm -w dev:backend` | Builds the packages, then starts the server and restarts it on changes |
| `pnpm dev` | The server only; the packages must be built already |
| `pnpm build` | Checks types and builds into `dist/` |
| `pnpm start` | Runs the built server |
| `pnpm db:generate` | Creates a migration from the schema |
| `pnpm db:migrate` | Applies migrations to your local database |

## Folders

```
src/
  server.ts            starts the server
  routes.ts            mounts every module's routes
  app/                 builds the Express app
  config/              settings
  db/schema/<owner>/   tables, all exported from schema/index.ts
  domain/<table>/      database code shared by features: *.queries.ts reads, *.commands.ts writes
  infrastructure/      email sender, logger
  middleware/          checks that run before a controller
  utils/               app-wide helpers, such as session cookies
  modules/<module>/features/<FeatureID>-<name>/
    routes/            paths with their middleware and controller
    controllers/       request and response
    services/          business rules
    repositories/      database reads and writes
    utils/             small helpers of the feature, such as links and emails
    tests/             integration/ and api/
    docs/              specs/, adrs/, supporting-docs/, release-notes/
drizzle/               migrations
```

Create a folder only when it gets its first file.

## Shared packages

Code with no feature rules in it lives in `packages/`, as in the main monorepo.

| Package (`@algonyx-platform/…`) | Holds |
| --- | --- |
| `auth` | Password hashing, random tokens and their hashes, origin check |
| `db` | Database pool, transaction types, Postgres error helpers |
| `email` | SMTP sender and an in-memory sender for tests |
| `errors` | `createError` and error classification |
| `express-core` | Base app, `asyncHandler`, `validateZodSchema`, error and 404 handlers, server shutdown |
| `logger` | Logger |
| `schemas-types` | Zod schemas and types of the database tables (`/tables`) and the endpoints (`/types`) |

`hashPassword` and `verifyPassword` also take a pepper: a secret key kept outside the database, in `PASSWORD_PEPPER`. Make one with `openssl rand -base64 32`. Never change it once passwords are saved.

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

1. Add or change the table in `src/db/schema/`, export it, make the same change in `packages/schemas-types/src/tables/`, then run `pnpm db:generate` and `pnpm db:migrate`.
2. Add the database functions: in `src/domain/<table>/` when features share them, otherwise in the feature's `repositories/`.
3. Add the endpoint's Zod schemas and types in `packages/schemas-types/src/types/`.
4. Write one service and one controller for the endpoint.
5. Add the route to the feature's route file, and mount it from `src/routes.ts`. A POST route starts with `csrfProtection`; a GET route does not need it.
6. Write tests in `tests/`, then run `pnpm -w test:setup` and `pnpm -w test`.

## Naming

| Thing | Rule | Example |
| --- | --- | --- |
| Files | kebab-case, action first, then the role | `sign-up.service.ts` |
| Functions | camelCase, verb first | `signUpService`, `signUpController` |
| Constants | SCREAMING_SNAKE_CASE | `SESSION_IDLE_MINUTES` |
| Tables | `al_` prefix, snake_case | `al_users` |
| Tests | Test case ID, then the AC | `F1001-TC-1101 (F1001-AC-3): ...` |

## Safety rules

- Never commit `.env`.
- Store passwords, link tokens and session tokens only as hashes.
- Never log a password, a token or a link.
- Run migrations only against your local database.
