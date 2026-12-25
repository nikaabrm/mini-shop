# Mini Shop

A small full-stack checkout: browse products, manage a cart and place orders.

**Stack:** Angular 22, NestJS 12, TypeORM, PostgreSQL 17 and TypeScript, in a pnpm monorepo.

## Run it locally

You need:

- [Node.js](https://nodejs.org/) 24.15 or newer
- pnpm 12: `npm install -g pnpm@12`
- [Docker](https://www.docker.com/products/docker-desktop/), running

```sh
pnpm install
pnpm db:setup
pnpm dev
```

`pnpm db:setup` starts PostgreSQL, runs the migrations and adds sample products. It is safe to run again: existing products and orders are kept.

- Shop: http://localhost:4200
- API documentation (Swagger): http://localhost:3000/api/docs

Ports 3000, 4200 and 5432 must be free. If 5432 is taken, copy `.env.example` to `.env` and change `DB_PORT`. No other configuration is needed.

## Tests

```sh
pnpm test       # unit tests of the API and the web app
pnpm test:e2e   # API tests against a real PostgreSQL, which must be running
```

The end-to-end tests rebuild their own `shop_test` database, so they never touch the development data. They cover the parts that are easiest to get wrong: many buyers competing for the last item, repeated checkouts, and paying and cancelling at the same moment.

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

### API

| Endpoint                      | Purpose                                        |
| ----------------------------- | ---------------------------------------------- |
| `GET /api/products`           | Lists products with price and stock            |
| `POST /api/cart/quote`        | Prices a cart; changes nothing                 |
| `POST /api/orders`            | Places an order                                |
| `GET /api/orders/:id`         | Returns an order                               |
| `POST /api/orders/:id/pay`    | Simulates a payment                            |
| `POST /api/orders/:id/cancel` | Cancels a pending order and restores its stock |
| `GET /api/health`             | Tells whether the API is up                    |

A `409` response has a `code` that the web app reacts to: `INSUFFICIENT_STOCK`, `PRICE_CHANGED` or `INVALID_ORDER_STATUS`.

## How placing an order works

Everything happens in one database transaction, so an order is either complete or leaves no trace.

1. Lock the ordered products with `SELECT … FOR UPDATE`, always in id order. Buyers of the same product wait for each other, and two carts cannot deadlock.
2. If an order with this `checkoutId` exists, return it.
3. If stock is short, refuse with the quantities that are left.
4. Calculate the total from database prices. If it is not the total the user saw, refuse.
5. Reduce the stock and save the order.

## Decisions

- **The server owns the prices.** The client sends only product ids and quantities. Requests with extra fields, such as a price, are rejected. `expectedTotalCents` is never used as a price; it only detects that the total changed after the user saw it.
- **A retry cannot create a second order.** The browser keeps one `checkoutId` per cart and sends it with every attempt. A unique constraint backs this up in the database.
- **Row locks instead of optimistic retries.** Under contention, a buyer waits briefly and gets a clear answer, and the code has no retry loop.
- **Money is stored as integer cents**, because decimal fractions are not exact in floating point.
- **Order items keep the name and price from the moment of purchase**, so later product changes do not rewrite old orders.
- **The cart lives in the browser.** Without accounts, a server-side cart would add tables and clean-up without helping the user.
- **Stock is checked at checkout and reserved when the order is placed.** Changing a quantity in the cart sends no request. Opening the checkout asks for current prices and stock, and returns the user to the cart if something ran out. Placing the order checks again under a lock.
- **The database enforces the rules too.** Constraints forbid negative stock, wrong totals and duplicate checkouts, even if the code has a bug.
- **Order ids are random UUIDs.** Orders can be opened without signing in, so the ids must not be guessable.

### Assumptions

The assignment does not define the difference between subtotal and total, so shipping costs $5 and is free from $100.

### Left out on purpose

- **Accounts.** Anyone who has the link to an order can open, pay or cancel it.
- **Real payments.** Paying only changes the status, and a paid order cannot be cancelled because there are no refunds.
- **Expiring reservations.** A pending order holds its stock until it is paid or cancelled. A real shop would release it after a while with a scheduled job.
- **Product administration and pagination.** The catalog is a small fixed set of sample products.

## Project structure

```
apps/api         NestJS API, migrations and sample products
apps/web         Angular app
packages/shared  Types, enums and constants used by both
```

## Commands

| Command         | What it does                                     |
| --------------- | ------------------------------------------------ |
| `pnpm dev`      | Starts the API and the web app, with live reload |
| `pnpm build`    | Builds everything                                |
| `pnpm lint`     | Runs ESLint                                      |
| `pnpm format`   | Formats the code with Prettier                   |
| `pnpm db:setup` | Starts, migrates and seeds PostgreSQL            |
| `pnpm db:down`  | Stops PostgreSQL and keeps the data              |

To start over with an empty database, run `docker compose down -v` and then `pnpm db:setup`.
