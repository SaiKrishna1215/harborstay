# syntax=docker/dockerfile:1

FROM node:22-alpine AS deps
WORKDIR /src
RUN --mount=type=bind,source=package.json,target=package.json \
    --mount=type=bind,source=package-lock.json,target=package-lock.json \
    --mount=type=secret,id=npmrc,target=/root/.npmrc,required=false \
    --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev

FROM node:22-alpine AS runtime
WORKDIR /app

RUN addgroup --system --gid 1001 appgroup && \
    adduser --system --uid 1001 --ingroup appgroup appuser

COPY --from=deps --chown=1001:1001 /src/node_modules ./node_modules
COPY --chown=1001:1001 package.json ./
COPY --chown=1001:1001 src ./src

USER appuser
EXPOSE 4000

ENV NODE_ENV=production
ENV PORT=4000

LABEL org.opencontainers.image.title="harborstay-api"

CMD ["node", "src/index.js"]
