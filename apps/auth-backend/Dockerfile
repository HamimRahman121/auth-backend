# Build from the repo root, because the backend uses packages/schemas-types:
#   docker build -f apps/auth-backend/Dockerfile .

# -------- base --------
FROM node:24-alpine AS base
WORKDIR /repo
RUN npm install -g pnpm@11.25.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/typescript-config packages/typescript-config
COPY packages/schemas-types/package.json packages/schemas-types/
COPY apps/auth-backend/package.json apps/auth-backend/

# -------- builder --------
FROM base AS builder
RUN pnpm install --frozen-lockfile --filter "auth-system-backend..."
COPY packages/schemas-types packages/schemas-types
COPY apps/auth-backend apps/auth-backend
RUN pnpm --filter "auth-system-backend..." build

# -------- dev: live reload, src is mounted by docker compose --------
FROM builder AS dev
WORKDIR /repo/apps/auth-backend
ENV NODE_ENV=development
EXPOSE 8000
CMD ["pnpm", "run", "dev"]

# -------- runtime (default target) --------
FROM base AS runtime
ENV NODE_ENV=production
RUN pnpm install --frozen-lockfile --prod --filter "auth-system-backend..."
COPY --from=builder /repo/packages/schemas-types/dist packages/schemas-types/dist
COPY --from=builder /repo/apps/auth-backend/dist apps/auth-backend/dist
WORKDIR /repo/apps/auth-backend
USER node
EXPOSE 8000
CMD ["node", "dist/server.js"]
