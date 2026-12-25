# Working on this project

Rules for anyone, human or AI, who changes this code. [`README.md`](README.md) explains what the project does and why; this file explains how to change it safely.

## Do not guess

- **The code is the truth.** If this file or the README disagrees with it, trust the code and fix the document.
- **Look before you use.** Open the file that defines a function, type, endpoint or column before relying on it. If a search does not find it, it does not exist.
- **Check versions.** Angular 22, NestJS 12, TypeORM 1 and Vitest 5 differ from older releases that most examples describe. Read the installed types in `node_modules` or the official documentation for that version.
- **Do not add a dependency** when the platform or an installed package already does the job. Ask first if you think one is needed.
- **Never claim a check passed without running it.** If something could not be checked, say so.
- **Ask when a requirement is unclear** instead of inventing a business rule.

## Where things are

| Path                                     | Holds                                                                  |
| ---------------------------------------- | ---------------------------------------------------------------------- |
| `packages/shared/src`                    | API types, enums and limits used by both apps. No logic                |
| `apps/api/src/<feature>`                 | Controller, service, module and entity of one feature; DTOs in `dto/`  |
| `apps/api/src/pricing`                   | Shipping and order totals. The web app only adds up a subtotal to show |
| `apps/api/src/database`                  | Migrations, seeds, and the lists that register entities and migrations |
| `apps/api/src/config/database.config.ts` | Database connection for the app, the TypeORM CLI and the tests         |
| `apps/api/test`                          | End-to-end tests against a real PostgreSQL                             |
| `apps/web/src/app/pages/<page>`          | One folder per page: component, template, styles and test              |
| `apps/web/src/app/cart`                  | Cart state, its storage in the browser, and the request for a quote    |
| `apps/web/src/app/api`                   | Endpoint URLs and order requests                                       |
| `apps/web/src/app/shared`                | Small pieces used by several pages                                     |

Put new code next to similar code. Do not add a new top-level folder or layer for one use.

## Rules that must stay true

Breaking one of these is a bug, even if every test passes.

1. **The server owns prices.** Requests carry product ids and quantities, never a price. `expectedTotalCents` is only compared with the server's total.
2. **Money is integer cents**, in names ending with `Cents`. Only `MoneyPipe` turns it into dollars.
3. **Stock changes only inside a transaction** in `orders.service.ts`: down when an order is placed, up when it is cancelled. The cart and the checkout page reserve nothing.
4. **Lock products in ascending id order**, and check for an existing `checkoutId` after taking the lock. Another order of steps can deadlock or oversell.
5. **One `checkoutId` creates at most one order.** A retry sends the same id; a changed cart gets a new one.
6. **Order items keep the name and price from the moment of purchase.** Do not read them from the product later.
7. **Services keep no user data in fields.** NestJS shares one instance between all requests.
8. **Changing a quantity in the cart sends no request.** Prices and stock are loaded when the cart or the checkout opens.

## Conventions

- **Relative imports in `apps/api`** need the full file name with `.ts`: `import { Order } from './order.entity.ts'`. The compiler turns it into `.js`. The same applies to `packages/shared`. In `apps/web`, leave the extension out.
- **DTO classes implement the interface** from `@mini-shop/shared`. Request fields need `class-validator` decorators; unknown fields are rejected with a 400.
- **Controllers only translate HTTP.** Logic belongs in services. Orders leave the API through `toOrderResponse`, not as entities.
- **Conflicts** are 409 responses with an `ErrorCode`, created in `order.errors.ts`.
- **Angular code** uses signals, standalone components and the built-in control flow (`@if`, `@for`).
- **Comments** explain why, not what. Code, comments and documents are in English.

## Common changes

**Add a field to an API response:** interface in `packages/shared` → DTO → mapper or service → the page that shows it → tests.

**Change the database:**

1. Edit the entity. A new entity must also be added to `database/entities.ts`.
2. With PostgreSQL running and migrated, generate the migration:

   ```sh
   pnpm --filter api build
   pnpm --filter api exec typeorm migration:generate -d dist/database/data-source.js src/database/migrations/AddProductColor
   ```

3. Read the generated SQL, because a rename can appear as a drop that loses data. Then add the class to `database/migrations/index.ts`.
4. Never edit a migration that others may have run. Never turn on `synchronize`.

**Change `packages/shared`:** run `pnpm --filter @mini-shop/shared build`, because the apps use its compiled output.

## Before you finish

Run all of these from the root. CI runs the same checks.

```sh
pnpm build
pnpm lint
pnpm format:check
pnpm test
pnpm test:e2e   # needs PostgreSQL: pnpm db:up
```

- `pnpm build` replaces the output that a running `pnpm dev` uses. Stop it first.
- New behaviour needs a test. A change to stock, locking or order status needs an end-to-end test in `orders.e2e-spec.ts`.
- Do not weaken or delete a test to make it pass.
- End-to-end tests use their own `shop_test` database. `docker compose down -v` deletes the development data, so ask before running it.
- If behaviour changed, update the README.
