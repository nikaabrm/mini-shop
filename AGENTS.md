# Guide for coding agents

A small shop: Angular web app, NestJS API and PostgreSQL, in a pnpm monorepo. Read the document that fits the task before changing code.

| Read                                           | When                                                        |
| ---------------------------------------------- | ----------------------------------------------------------- |
| [`docs/conventions.md`](docs/conventions.md)   | Before every code change: rules that must stay true         |
| [`docs/architecture.md`](docs/architecture.md) | To find where code belongs and how an order is placed       |
| [`docs/development.md`](docs/development.md)   | For commands, migrations, tests and checks before finishing |
| [`docs/decisions.md`](docs/decisions.md)       | Before replacing an approach that looks odd                 |

## Do not guess

- **The code is the truth.** If a document disagrees with it, trust the code and fix the document.
- **Look before you use.** Open the file that defines a function, type, endpoint or column before relying on it. If a search does not find it, it does not exist.
- **Check versions.** Angular 22, NestJS 12, TypeORM 1 and Vitest 5 differ from older releases that most examples describe. Read the installed types in `node_modules` or the official documentation for that version.
- **Ask when a requirement is unclear** instead of inventing a business rule. Ask before adding a dependency.
- **Never claim a check passed without running it.** If something could not be checked, say so.

## Running it

- **To change code:** `pnpm install`, `pnpm db:setup`, `pnpm dev`. Only the database runs in Docker.
- **To see the finished shop:** `docker compose up --build` runs everything in Docker. It does not pick up code changes until it is built again.
- Both use port 4200 and the same database. Check whether one is already running before starting the other.
- `docker compose down -v` deletes the user's orders. Ask before running it.
