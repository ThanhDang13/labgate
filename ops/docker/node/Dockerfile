ARG NODE_IMAGE=node:23-slim
ARG APP_NAME=api

# --- Stage 1: Base pnpm ---
FROM ${NODE_IMAGE} AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

# --- Stage 2: Fetch Store (Cached across ALL apps until pnpm-lock.yaml changes) ---
FROM base AS fetch
WORKDIR /app
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
RUN corepack prepare --activate
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm fetch --ignore-scripts

# --- Stage 3: Production Builder ---
FROM fetch AS builder
ARG APP_NAME
WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages ./packages
COPY apps/${APP_NAME}/package.json ./apps/${APP_NAME}/package.json

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --offline --frozen-lockfile --ignore-scripts

COPY nx.json tsconfig*.json ./
COPY apps/${APP_NAME} ./apps/${APP_NAME}

ENV NX_DAEMON=false

RUN --mount=type=cache,id=nx-cache,target=/app/.nx \
    pnpm nx build @labgate/${APP_NAME} --configuration=production

# --- Stage 4A: Node Production Runner ---
FROM builder AS node-builder
ARG APP_NAME
RUN pnpm --filter=./apps/${APP_NAME} --legacy --prod deploy /prod/app
RUN cp -r apps/${APP_NAME}/dist /prod/app/dist

FROM ${NODE_IMAGE} AS node-runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=node-builder /prod/app ./
USER node
CMD ["env", "NODE_ENV=production", "node", "dist/main.js"]

# --- Stage 4B: Web Production Runner (Nginx) ---
FROM nginx:alpine AS web-runner
ARG APP_NAME
COPY --from=builder /app/apps/${APP_NAME}/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
