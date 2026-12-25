# Mini Shop

A small full-stack checkout: browse products, manage a cart and place orders.

**Stack:** Angular, NestJS, PostgreSQL and TypeScript in a pnpm monorepo.

> Work in progress. The project foundation is in place; the shop features come next.

## Run it locally

You need Node.js 24.15 or newer and pnpm 12.

```sh
pnpm install
pnpm dev
```

- Web: http://localhost:4200
- API: http://localhost:3000/api/health

## Commands

| Command         | What it does                               |
| --------------- | ------------------------------------------ |
| `pnpm build`    | Builds the shared package and both apps    |
| `pnpm lint`     | Runs ESLint                                |
| `pnpm test`     | Runs the unit tests                        |
| `pnpm test:e2e` | Runs the API end-to-end tests              |
| `pnpm db:up`    | Starts PostgreSQL in Docker (not used yet) |

## Structure

```
apps/api         NestJS API
apps/web         Angular app
packages/shared  Types, enums and constants used by both
```
