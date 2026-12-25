# Mini Shop

A small full-stack checkout: browse products, manage a cart and place orders.

**Stack:** Angular 22, NestJS 12, TypeORM, PostgreSQL 17 and TypeScript, in a pnpm monorepo.

There are two ways to run it. Pick one:

|                | [Just look at it](#just-look-at-it) | [Work on the code](#work-on-the-code) |
| -------------- | ----------------------------------- | ------------------------------------- |
| You need       | Docker                              | Docker, Node.js and pnpm              |
| Runs in Docker | Everything                          | Only the database                     |
| Code changes   | Need a new build                    | Appear at once                        |

## Just look at it

Install [Docker](https://www.docker.com/products/docker-desktop/), start it, and run this in the project folder:

```sh
docker compose up --build
```

The first run takes a few minutes. Then open:

- Shop: http://localhost:4200
- API documentation (Swagger): http://localhost:4200/api/docs

The tables and sample products are created for you. Press `Ctrl+C` to stop; `docker compose down` also removes the containers. Orders are kept until you run `docker compose down -v`, which deletes the data.

## Work on the code

You need [Docker](https://www.docker.com/products/docker-desktop/), running, [Node.js](https://nodejs.org/) 24.15 or newer, and pnpm 12 (`npm install -g pnpm@12`).

```sh
pnpm install    # once
pnpm db:setup   # starts only the database, creates the tables and sample products
pnpm dev        # starts the API and the web app, and reloads them when the code changes
```

The addresses are the same as above. Before you change something, read [`docs/development.md`](docs/development.md) and [`docs/conventions.md`](docs/conventions.md).

## If a port is taken

Both ways use port 4200, so stop one before starting the other. They also share the database and its data.

Copy `.env.example` to `.env` to change a port: `DB_PORT` is the database (5432), and `WEB_PORT` is the shop when everything runs in Docker (4200). `pnpm dev` also needs port 3000. No other configuration is needed.

## Tests

```sh
pnpm test           # unit tests of the API and the web app
pnpm test:e2e       # API tests against a real PostgreSQL
pnpm test:browser   # the whole shop in a real browser
```

The last two need the database (`pnpm db:up`). They rebuild their own databases, so they never touch the development data. The browser tests also need a test browser, installed once with `pnpm test:browser:install`.

The API tests cover the parts that are easiest to get wrong: many buyers competing for the last item, repeated checkouts, and paying and cancelling at the same moment. The browser tests cover the main path: buying, losing the last item to someone else, and cancelling.

## What it does

All the mandatory requirements and all the optional ones are implemented.

| Requirement                                 | Where                                                             |
| ------------------------------------------- | ----------------------------------------------------------------- |
| Product catalog                             | [`apps/api/src/products`](apps/api/src/products)                  |
| Cart: add, remove, change quantities        | [`cart-store.ts`](apps/web/src/app/cart/cart-store.ts)            |
| Subtotal, shipping and total                | [`calculate-totals.ts`](apps/api/src/pricing/calculate-totals.ts) |
| Orders and order items in a database        | [`apps/api/src/orders`](apps/api/src/orders)                      |
| Stock limits, concurrency, transactions     | [`orders.service.ts`](apps/api/src/orders/orders.service.ts)      |
| Order statuses: pending, paid, cancelled    | [`orders.service.ts`](apps/api/src/orders/orders.service.ts)      |
| Prices calculated and checked by the server | [`cart.service.ts`](apps/api/src/cart/cart.service.ts)            |

## Documentation

- [Architecture](docs/architecture.md): the parts, the API, and how an order is placed
- [Decisions](docs/decisions.md): why it is built this way, assumptions, and what was left out on purpose
- [Conventions](docs/conventions.md): rules that must stay true, and code style
- [Development](docs/development.md): commands, database changes, and checks before you finish
