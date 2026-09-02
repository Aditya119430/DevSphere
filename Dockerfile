# ─── Stage 1: Build Frontend ───
FROM node:20-alpine AS client-builder
WORKDIR /app/client

COPY client/package*.json ./
RUN npm install

COPY client/ ./
RUN npm run build

# ─── Stage 2: Production Server ───
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

# Install server dependencies
COPY server/package*.json ./server/
WORKDIR /app/server
RUN npm install --omit=dev

# Copy server code
COPY server/ ./

# Copy built frontend assets
COPY --from=client-builder /app/client/dist /app/client/dist

EXPOSE 5000

CMD ["node", "index.js"]
