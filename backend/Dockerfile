FROM node:24-alpine AS base
WORKDIR /usr/src/app
RUN apk add --no-cache openssl

FROM base AS builder
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build
RUN npm prune --omit=dev

FROM base AS runner
COPY package*.json prisma.config.ts ./
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/prisma ./prisma

ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "dist/main.js"]
