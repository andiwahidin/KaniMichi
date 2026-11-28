# Dockerfile untuk Deploy Mandiri (Cloud Run, Railway, Render, Fly.io, VPS)
FROM node:22-alpine AS builder
WORKDIR /app

# Argumen build publik Supabase (aman disisipkan ke bundle Vite)
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_PUBLISHABLE_KEY
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_PUBLISHABLE_KEY=$VITE_SUPABASE_PUBLISHABLE_KEY

COPY package.json package-lock.json* ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev && npm install --no-save tsx

COPY --from=builder /app/dist ./dist
COPY server.ts ./server.ts
COPY scripts ./scripts
COPY supabase ./supabase

EXPOSE 3000
CMD ["npx", "tsx", "server.ts"]
