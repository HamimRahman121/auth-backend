# Auth System (F1001)

Sign up, confirm the email, sign in, see your own profile, sign out.

| Folder | What it is |
| --- | --- |
| `apps/auth-backend` | Express API ([how to run](apps/auth-backend/README.md)) |
| `apps/auth-frontend` | Next.js app ([how to run](apps/auth-frontend/README.md)) |
| `packages/*` | Backend building blocks and shared ESLint and TypeScript settings |

## Commands

Node 24 or newer and pnpm.

```bash
pnpm install
pnpm dev:backend    # API on http://localhost:8000
pnpm dev:frontend   # site on http://localhost:3002
pnpm build
pnpm check-types
```

## Tests

All tests use Playwright. They need Docker and Google Chrome, and run beside `pnpm dev`: they have their own ports, database and mailbox (`.env.test`, `docker-compose.test.yml`).

```bash
pnpm test:setup                  # start the test services, migrate, build; again after every code change
pnpm test                        # everything
pnpm test --project=integration  # or api, or e2e
pnpm test:down                   # stop the test services
```

| Type | Where |
| --- | --- |
| Integration, API | `tests/` of each backend feature |
| E2E | `apps/auth-frontend/e2e/` |
| Shared fixtures, factories and helpers | `tests/` |

`pnpm test:setup` builds the site for the test backend. Run `pnpm build` before you use `pnpm start` in `apps/auth-frontend` again.
