# Pinned Bun (runtime executes TS directly). Slim keeps the image small.
FROM oven/bun:1.4.5-slim

WORKDIR /app
ENV NODE_ENV=production

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

COPY openapi.yaml ./
COPY src ./src
COPY scripts ./scripts

RUN mkdir -p /app/cache /app/templates && chown -R bun:bun /app/cache /app/templates

USER bun
ENV HOST=0.0.0.0 \
    PORT=5001 \
    RESOURCES_ROOT=/app/resources/maimai \
    FRAMES_ROOT=/app/resources/frames \
    CACHE_ROOT=/app/cache \
    TEMPLATES_ROOT=/app/templates

EXPOSE 5001
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD bun -e "fetch('http://127.0.0.1:5001/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["bun", "run", "src/server.ts"]
