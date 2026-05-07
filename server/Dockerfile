# ── Stage 1: deps ─────────────────────────────────────────────────────────────
FROM node:20-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ── Stage 2: production image ──────────────────────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app

# Install minimal runtime tooling needed for healthchecks and runtime probes
RUN apk add --no-cache curl

# Security: run as non-root
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy only production deps + source
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Create logs directory with correct ownership
RUN mkdir -p logs && chown -R appuser:appgroup /app

USER appuser

EXPOSE 5000

# Run migrations then start server
CMD ["sh", "-c", "npx sequelize-cli db:migrate && node server.js"]
