# Builds the images that `docker compose up` runs. Development does not use this file.

FROM node:24-alpine AS base
WORKDIR /repo
# Corepack installs the pnpm version named in package.json.
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/

FROM base AS build
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY . .
RUN pnpm build

FROM base AS api-dependencies
RUN pnpm install --frozen-lockfile --ignore-scripts --prod --filter api...

# A fresh image, so that pnpm and its cache stay out of it.
FROM node:24-alpine AS api
ENV NODE_ENV=production
WORKDIR /repo
COPY --from=api-dependencies /repo ./
COPY --from=build /repo/packages/shared/dist packages/shared/dist
COPY --from=build /repo/apps/api/dist apps/api/dist
WORKDIR /repo/apps/api
USER node
CMD ["node", "dist/main.js"]

FROM nginx:1-alpine AS web
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/web/dist/web/browser /usr/share/nginx/html
