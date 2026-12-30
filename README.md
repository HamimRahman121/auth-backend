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
