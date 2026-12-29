# -------- base --------
FROM node:24-alpine AS base
WORKDIR /usr/src/app
RUN npm install -g pnpm@9.0.0
COPY package.json ./
COPY pnpm-lock.yaml* ./

# -------- dev: live reload, source is mounted by docker compose --------
FROM base AS dev
RUN pnpm install
COPY . .
ENV NODE_ENV=development
EXPOSE 8000
CMD ["pnpm", "run", "dev"]

# -------- builder --------
FROM base AS builder
RUN pnpm install
COPY . .
RUN pnpm run build

# -------- runtime (default target) --------
FROM base AS runtime
ENV NODE_ENV=production
RUN pnpm install --prod
COPY --from=builder /usr/src/app/dist ./dist
USER node
EXPOSE 8000
CMD ["node", "dist/server.js"]
