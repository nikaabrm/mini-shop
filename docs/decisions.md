# Decisions

What was chosen, and why.

- **The server owns the prices.** The client sends only product ids and quantities. Requests with extra fields, such as a price, are rejected. `expectedTotalCents` is never used as a price; it only detects that the total changed after the user saw it.
- **A retry cannot create a second order.** The browser keeps one `checkoutId` per cart and sends it with every attempt. A unique constraint backs this up in the database.
- **Row locks instead of optimistic retries.** Under contention, a buyer waits briefly and gets a clear answer, and the code has no retry loop.
- **Money is stored as integer cents**, because decimal fractions are not exact in floating point.
- **Order items keep the name and price from the moment of purchase**, so later product changes do not rewrite old orders.
- **The cart lives in the browser.** Without accounts, a server-side cart would add tables and clean-up without helping the user.
- **Stock is checked at checkout and reserved when the order is placed.** Changing a quantity in the cart sends no request. Opening the checkout asks for current prices and stock, and returns the user to the cart if something ran out. Placing the order checks again under a lock.
- **Unpaid orders expire.** A pending order holds its stock for 15 minutes. A job that runs every minute then cancels it and restores the stock. The deadline follows from the stored order time, so a restart loses nothing, and the job takes the same lock as paying, so an order cannot end up both paid and cancelled.
- **The database enforces the rules too.** Constraints forbid negative stock, wrong totals and duplicate checkouts, even if the code has a bug.
- **Order ids are random UUIDs.** Orders can be opened without signing in, so the ids must not be guessable.

## Assumptions

The assignment does not define the difference between subtotal and total, so shipping costs $5 and is free from $100. It does not mention a payment deadline either; 15 minutes is a choice.

## Left out on purpose

- **Accounts.** Anyone who has the link to an order can open, pay or cancel it.
- **Real payments.** Paying only changes the status, and a paid order cannot be cancelled because there are no refunds.
- **Product administration and pagination.** The catalog is a small fixed set of sample products.
