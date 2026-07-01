FROM node:20-bookworm-slim AS frontend-build

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY index.html admin.html vite.config.js ./
COPY public ./public
COPY src ./src
RUN npm run build

FROM node:20-bookworm-slim AS server-deps

WORKDIR /app/server
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

COPY server/package*.json ./
RUN npm ci --omit=dev

FROM node:20-bookworm-slim AS runner

ENV NODE_ENV=production
ENV PORT=4150
ENV DATABASE_SSL=false
ENV DB_PATH=/data/maisonvela.db

WORKDIR /app

COPY --from=frontend-build /app/dist ./dist
COPY --from=server-deps /app/server/node_modules ./server/node_modules
COPY server ./server

RUN mkdir -p /data \
  && chown -R node:node /data /app/server

USER node

EXPOSE 4150

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 4150) + '/api/health').then((res) => process.exit(res.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server/index.js"]
