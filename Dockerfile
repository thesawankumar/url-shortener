# syntax=docker/dockerfile:1
#
# Multi-stage build: 3 stages, final image mein sirf wahi jo chalane ke liye chahiye.
#   deps    -> saari dependencies (dev bhi) install
#   build   -> TypeScript compile (dist/)  |  isi stage se migrations bhi chalti hain
#   runtime -> sirf prod dependencies + dist  (chhoti, safe image)

ARG NODE_VERSION=24-alpine

# ---------- Stage 1: deps ----------
FROM node:${NODE_VERSION} AS deps
WORKDIR /app
# corepack: Node ke saath aata hai, package.json ka "packageManager" wala pnpm version laata hai
RUN corepack enable

# Pehle SIRF dependency files copy (layer caching: code badla to ye layer reuse hogi)
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# postinstall "prisma generate" chalta hai, isliye schema bhi chahiye
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN pnpm install --frozen-lockfile

# ---------- Stage 2: build ----------
FROM deps AS build
COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src ./src
RUN pnpm build

# ---------- Stage 3: runtime ----------
FROM node:${NODE_VERSION} AS runtime
ENV NODE_ENV=production
WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# --prod: devDependencies (typescript, vitest, nest cli...) nahi
# --ignore-scripts: postinstall (prisma generate) nahi chahiye, client dist mein compiled hai
RUN pnpm install --frozen-lockfile --prod --ignore-scripts \
  && pnpm store prune \
  && rm -rf /root/.cache /root/.local/share/pnpm

COPY --from=build /app/dist ./dist

# root nahi: container hack hua to bhi attacker ke paas kam power ho
USER node

EXPOSE 3000
ENV PORT=3000

# Docker khud har 30s app ka health check karega
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://localhost:'+process.env.PORT+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# Exec form (JSON array): node seedha PID 1 banta hai aur "docker stop" ka
# SIGTERM pakad ke shutdown hooks chala sakta hai. "pnpm start" signal aage nahi bhejta.
CMD ["node", "dist/main.js"]
