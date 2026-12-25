# Development

The [README](../README.md#work-on-the-code) shows how to start. In short: only the database runs in Docker; the API and the web app run on your computer and reload when the code changes.

## Commands

| Command             | What it does                                                      |
| ------------------- | ----------------------------------------------------------------- |
| `pnpm dev`          | Starts the API and the web app, with live reload                  |
| `pnpm build`        | Builds everything                                                 |
| `pnpm lint`         | Runs ESLint                                                       |
| `pnpm format`       | Formats the code with Prettier                                    |
| `pnpm format:check` | Checks the format without changing files                          |
| `pnpm test`         | Runs the unit tests                                               |
| `pnpm test:e2e`     | Runs the API tests; needs the database                            |
| `pnpm test:browser` | Runs the browser tests; needs the database                        |
| `pnpm db:setup`     | Starts the database, runs migrations and adds the sample products |
| `pnpm db:up`        | Only starts the database                                          |
| `pnpm db:down`      | Stops the containers and keeps the data                           |

`pnpm db:setup` is safe to repeat: existing products and orders are kept. To start over with an empty database, run `docker compose down -v`, which **deletes all orders**, and then `pnpm db:setup`.

## Which test to write

| Test       | Where                         | Use it for                                                    |
| ---------- | ----------------------------- | ------------------------------------------------------------- |
| Web app    | `*.spec.ts` next to the code  | What a page shows and sends; the server's answers are made up |
| API        | `apps/api/test/*.e2e-spec.ts` | Rules, stock, locking and errors, against a real PostgreSQL   |
| Whole shop | `apps/web/e2e`                | Only the main path, because these tests are the slowest       |

`pnpm test:browser` starts its own API (port 3100), web app (port 4300) and database, so `pnpm dev` can keep running. To watch it, run `pnpm test:browser --headed`. After a failure, `apps/web/test-results` holds a screenshot and a trace.

## Common changes

### Add a field to an API response

Interface in `packages/shared` → DTO → mapper or service → the page that shows it → tests.

### Change `packages/shared`

Run `pnpm --filter @mini-shop/shared build`, because the apps use its compiled output.

`angular.json` excludes it from prebundling. Otherwise `ng serve` keeps a cached copy and goes on using the old version after a rebuild.

### Change the database

1. Edit the entity. A new entity must also be added to `database/entities.ts`.
2. With the database running and migrated, generate the migration:

   ```sh
   pnpm --filter api build
   pnpm --filter api exec typeorm migration:generate -d dist/database/data-source.js src/database/migrations/AddProductColor
   ```

3. Read the generated SQL, because a rename can appear as a drop that loses data. Then add the class to `database/migrations/index.ts`.
4. Run `pnpm db:migrate`.

Never edit a migration that others may have run, and never turn on `synchronize`.

### Change how it runs in Docker

`Dockerfile`, `docker-compose.yml` and `apps/web/nginx.conf` are used only when everything runs in Docker. A new workspace package also needs a `COPY` of its `package.json` in the `Dockerfile`. Try the result with `docker compose up --build`, after stopping `pnpm dev`.

## Before you finish

Run these from the root. CI runs the same checks, and also starts everything in Docker.

```sh
pnpm build
pnpm lint
pnpm format:check
pnpm test
pnpm test:e2e
pnpm test:browser
```

- `pnpm build` replaces the output that a running `pnpm dev` uses. Stop it first.
- New behaviour needs a test. A change to stock, locking or order status needs an end-to-end test in `orders.e2e-spec.ts`.
- Do not weaken or delete a test to make it pass.
- If behaviour changed, update the document that describes it.
