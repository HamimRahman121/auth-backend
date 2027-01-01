# Auth System Frontend

The Next.js app for the Auth System (F1001). Its backend is in `apps/auth-backend`.

## Run

From the repo root:

```bash
pnpm install
pnpm --filter auth-system-frontend dev
```

Open http://localhost:3002. The home page opens Sign in.

The backend must run too. Its address is `http://localhost:8000`; set `NEXT_PUBLIC_API_URL` to change it.

## Structure

| Folder | What goes in it |
|---|---|
| `app/` | Page addresses only |
| `modules/auth/` | All code for the auth feature |
| `shared/` | Code that two or more features use |
| `providers/` | App-wide wrappers |
| `e2e/` | Browser tests and their Page Objects ([how to run](../../README.md#tests)) |

The request and response rules come from `packages/schemas-types`, which the backend uses too.

Each layer calls only the next one:

- **Submit or click:** component → handler → service → api → backend
- **Page load:** component → hook → service → api → backend
