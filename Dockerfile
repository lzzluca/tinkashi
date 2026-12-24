# The image of a self-hosted Tinkashi (issue #573): the API, which also serves
# the built web, and runs the migrations before it starts. Postgres runs beside
# it: selfhost/compose.yml. The public instance is not built from this file
# (deploy/deploy.sh).
#
#   docker build -t ghcr.io/lzzluca/tinkashi:latest .

# The same versions as CI and the public instance (.github/workflows/ci.yml).
# By digest too: a tag can be moved.
FROM node:22.23.5-slim@sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb AS build
RUN npm install --global pnpm@10.34.9
WORKDIR /src
# The manifests first: the install is cached until one of them changes.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile
COPY . .
# The API with its production dependencies alone, in /out.
RUN pnpm build && pnpm --filter @ink/api deploy --prod --legacy /out

FROM node:22.23.5-slim@sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=4000 \
    WEB_DIST=/app/web
WORKDIR /app/api
# What runs, and nothing else: no source, no env file, no dev dependency.
COPY --from=build /out/package.json ./
COPY --from=build /out/node_modules ./node_modules
COPY --from=build /out/dist ./dist
COPY --from=build /out/drizzle ./drizzle
COPY --from=build /src/apps/web/dist /app/web
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s \
  CMD ["node", "-e", "fetch('http://127.0.0.1:4000/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["sh", "-c", "node dist/migrate.js && exec node dist/index.js"]
