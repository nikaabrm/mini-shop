# Mini Shop

A small full-stack checkout: browse products, manage a cart and place orders.

**Stack:** Angular, NestJS, PostgreSQL and TypeScript in a pnpm monorepo.

> Work in progress. The project foundation is in place; as is the database; the shop features come next.

## Run it locally

You need Node.js 24.15 or newer, pnpm 12 and Docker.

```sh
pnpm install
pnpm db:setup
pnpm dev
```

`pnpm db:setup` starts PostgreSQL, creates the tables and adds sample products.

The defaults work as they are. To change a port or the database login, copy `.env.example` to `.env`.

- Web: http://localhost:4200
- API documentation (Swagger): http://localhost:3000/api/docs

## Commands

| Command         | What it does                                 |
| --------------- | -------------------------------------------- |
| `pnpm build`    | Builds the shared package and both apps      |
| `pnpm lint`     | Runs ESLint                                  |
| `pnpm test`     | Runs the unit tests                          |
| `pnpm test:e2e` | Runs the API tests against a real PostgreSQL |
| `pnpm db:setup` | Starts PostgreSQL, migrates and seeds it     |
| `pnpm db:down`  | Stops PostgreSQL and keeps the data          |

## Structure

```
apps/api         NestJS API
apps/web         Angular app
packages/shared  Types, enums and constants used by both
```
