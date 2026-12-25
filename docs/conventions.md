# Conventions

## Rules that must stay true

Breaking one of these is a bug, even if every test passes. [`decisions.md`](decisions.md) explains the reasons.

1. **The server owns prices.** Requests carry product ids and quantities, never a price. `expectedTotalCents` is only compared with the server's total.
2. **Money is integer cents**, in names ending with `Cents`. Only `MoneyPipe` turns it into dollars.
3. **Stock changes only inside a transaction** in `orders.service.ts`: down when an order is placed, up when it is cancelled, by the customer or by `expired-orders.task.ts`. The cart and the checkout page reserve nothing.
4. **Lock products in ascending id order**, and check for an existing `checkoutId` after taking the lock. Another order of steps can deadlock or oversell.
5. **One `checkoutId` creates at most one order.** A retry sends the same id; a changed cart gets a new one.
6. **Order items keep the name and price from the moment of purchase.** Do not read them from the product later.
7. **Services keep no user data in fields.** NestJS shares one instance between all requests.
8. **Changing a quantity in the cart sends no request.** Prices and stock are loaded when the cart or the checkout opens.

## Structure

- Put new code next to similar code. [`architecture.md`](architecture.md#where-things-are) shows what belongs where.
- Do not add a new top-level folder or layer for one use.
- Do not add a dependency when the platform or an installed package already does the job.

## API

- **Relative imports** need the full file name with `.ts`: `import { Order } from './order.entity.ts'`. The compiler turns it into `.js`. The same applies to `packages/shared`.
- **DTO classes implement the interface** from `@mini-shop/shared`. Request fields need `class-validator` decorators; unknown fields are rejected with a 400.
- **Controllers only translate HTTP.** Logic belongs in services. Orders leave the API through `toOrderResponse`, not as entities.
- **Conflicts** are 409 responses with an `ErrorCode`, created in `order.errors.ts`.

## Web app

- Use signals, standalone components and the built-in control flow (`@if`, `@for`).
- Relative imports have no file extension.

## Text

Code, comments and documents are in English. Comments explain why, not what.
