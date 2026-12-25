# Architecture

```
Browser ── Angular app ── /api ── NestJS API ── TypeORM ── PostgreSQL
           keeps the cart         owns prices,             keeps products
                                  stock and orders         and orders
```

The browser only talks to one address. Whatever serves the web app passes `/api` on to the API.

## Where things are

| Path                                     | Holds                                                                  |
| ---------------------------------------- | ---------------------------------------------------------------------- |
| `packages/shared/src`                    | API types, enums and limits used by both apps. No logic                |
| `apps/api/src/<feature>`                 | Controller, service, module and entity of one feature; DTOs in `dto/`  |
| `apps/api/src/pricing`                   | Shipping and order totals. The web app only adds up a subtotal to show |
| `apps/api/src/database`                  | Migrations, seeds, and the lists that register entities and migrations |
| `apps/api/src/config/database.config.ts` | Database connection for the app, the TypeORM CLI and the tests         |
| `apps/api/test`                          | End-to-end tests against a real PostgreSQL                             |
| `apps/web/e2e`                           | Tests of the whole shop in a real browser                              |
| `apps/web/src/app/pages/<page>`          | One folder per page: component, template, styles and test              |
| `apps/web/src/app/cart`                  | Cart state, its storage in the browser, and the request for a quote    |
| `apps/web/src/app/api`                   | Endpoint URLs and order requests                                       |
| `apps/web/src/app/shared`                | Small pieces used by several pages                                     |

## API

| Endpoint                      | Purpose                                        |
| ----------------------------- | ---------------------------------------------- |
| `GET /api/products`           | Lists products with price and stock            |
| `POST /api/cart/quote`        | Prices a cart; changes nothing                 |
| `POST /api/orders`            | Places an order                                |
| `GET /api/orders/:id`         | Returns an order                               |
| `POST /api/orders/:id/pay`    | Simulates a payment                            |
| `POST /api/orders/:id/cancel` | Cancels a pending order and restores its stock |
| `GET /api/health`             | Tells whether the API is up                    |

A `409` response has a `code` that the web app reacts to: `INSUFFICIENT_STOCK`, `PRICE_CHANGED` or `INVALID_ORDER_STATUS`. Swagger, at `/api/docs`, shows every request and response.

## From cart to order

1. **Cart.** Quantities change in the browser, without requests.
2. **Checkout opens.** The web app asks for current prices, stock and totals. If something ran out, the user returns to the cart.
3. **The order is placed.** The API checks everything again and reserves the stock.
4. **The order is paid or cancelled.** An order that is still unpaid after 15 minutes is cancelled by a job that runs every minute. Cancelling restores the stock.

### Placing an order

Everything happens in one database transaction, so an order is either complete or leaves no trace.

1. Lock the ordered products with `SELECT … FOR UPDATE`, always in id order. Buyers of the same product wait for each other, and two carts cannot deadlock.
2. If an order with this `checkoutId` exists, return it.
3. If stock is short, refuse with the quantities that are left.
4. Calculate the total from database prices. If it is not the total the user saw, refuse.
5. Reduce the stock and save the order.

## How it runs

|                     | Everything in Docker            | Development                |
| ------------------- | ------------------------------- | -------------------------- |
| Started by          | `docker compose up --build`     | `pnpm db:up`, `pnpm dev`   |
| Web app             | `web`: built files behind nginx | Angular dev server         |
| API                 | `api`                           | `nest start --watch`       |
| Database            | `db`                            | `db`, the same data        |
| Tables              | `setup`, runs once and exits    | `pnpm db:setup`            |
| `/api` goes through | `apps/web/nginx.conf`           | `apps/web/proxy.conf.json` |

The containers start in the order `db`, `setup`, `api`, `web`; each waits until the one before it is ready.
