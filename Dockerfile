FROM oven/bun:1

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

COPY tsconfig.json openapi.yaml ./
COPY src ./src

RUN mkdir -p /app/cache && chown -R bun:bun /app/cache

USER bun
ENV HOST=0.0.0.0 \\
    PORT=5001 \\
    RESOURCES_ROOT=/app/resources/maimai \\
    FRAMES_ROOT=/app/resources/frames \\
    CACHE_ROOT=/app/cache

EXPOSE 5001
CMD ["bun", "run", "src/server.ts"]
