# Auth System Frontend

The Next.js app for the Auth System (F1001). Its backend is in `apps/auth-backend`.

## Run

From the repo root:

```bash
pnpm install
pnpm --filter auth-system-frontend dev
```

Open http://localhost:3002. The home page opens Sign in.

## Structure

| Folder | What goes in it |
|---|---|
| `app/` | Page addresses only |
| `modules/auth/` | All code for the auth feature |
| `shared/` | Code that two or more features use |
| `providers/` | App-wide wrappers |
| `contracts/` | Request rules, matching the backend |

Each layer calls only the next one:

- **Submit or click:** component → handler → service → api → backend
- **Page load:** component → hook → service → api → backend
