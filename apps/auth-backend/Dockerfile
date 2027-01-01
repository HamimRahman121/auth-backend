# Build context is the repo root: the image needs packages/ and the lockfile.

# -------- base: workspace and dependencies --------
FROM node:24-alpine AS base
WORKDIR /usr/src/app
RUN npm install -g pnpm@11.25.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY packages ./packages
COPY apps/auth-backend ./apps/auth-backend
RUN pnpm install --frozen-lockfile --filter "auth-system-backend..."

# -------- dev: live reload, source is mounted by docker compose --------
FROM base AS dev
RUN pnpm --filter "auth-system-backend^..." run build
WORKDIR /usr/src/app/apps/auth-backend
ENV NODE_ENV=development
EXPOSE 8000
CMD ["node_modules/.bin/nodemon"]

# -------- builder --------
FROM base AS builder
RUN pnpm --filter "auth-system-backend..." run build

# -------- runtime (default target) --------
FROM node:24-alpine AS runtime
WORKDIR /usr/src/app
RUN npm install -g pnpm@11.25.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages ./packages
COPY apps/auth-backend/package.json ./apps/auth-backend/
RUN pnpm install --prod --frozen-lockfile --filter "auth-system-backend..."
COPY --from=builder /usr/src/app/packages/auth/dist ./packages/auth/dist
COPY --from=builder /usr/src/app/packages/db/dist ./packages/db/dist
COPY --from=builder /usr/src/app/packages/email/dist ./packages/email/dist
COPY --from=builder /usr/src/app/packages/errors/dist ./packages/errors/dist
COPY --from=builder /usr/src/app/packages/express-core/dist ./packages/express-core/dist
COPY --from=builder /usr/src/app/packages/logger/dist ./packages/logger/dist
COPY --from=builder /usr/src/app/packages/redis/dist ./packages/redis/dist
COPY --from=builder /usr/src/app/packages/schemas-types/dist ./packages/schemas-types/dist
COPY --from=builder /usr/src/app/apps/auth-backend/dist ./apps/auth-backend/dist
WORKDIR /usr/src/app/apps/auth-backend
ENV NODE_ENV=production
# The packages take express, zod, drizzle-orm and pg as peer dependencies. A
# --prod install leaves their own copies out, so point them at the backend's.
ENV NODE_PATH=/usr/src/app/apps/auth-backend/node_modules
USER node
EXPOSE 8000
CMD ["node", "dist/server.js"]
