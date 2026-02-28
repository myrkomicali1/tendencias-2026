# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json ./
RUN npm install

COPY tsconfig.json ./
COPY server/ ./server/
COPY agents/ ./agents/
COPY plugins/ ./plugins/
COPY skills/ ./skills/

RUN npx tsc

# Production stage
FROM node:20-alpine

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

COPY --from=builder /app/dist/ ./dist/

# Copy runtime config files (JSON)
COPY agents/specialists/ ./agents/specialists/
COPY plugins/plugin-registry.json ./plugins/plugin-registry.json
COPY plugins/servers/ ./plugins/servers/
COPY skills/definitions/ ./skills/definitions/

# Copy frontend (no build step needed)
COPY frontend/ ./frontend/

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000

CMD ["node", "dist/server/index.js"]
