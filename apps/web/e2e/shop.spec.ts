import { expect, type Page, test } from '@playwright/test';

/**
 * The whole shop in a real browser: web app, API and database together.
 * The database is new for every run, and each test buys a different product,
 * so the tests do not affect each other.
 */

const product = (page: Page, name: string) => page.getByRole('listitem').filter({ hasText: name });

async function addToCart(page: Page, name: string): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: `Add ${name} to cart` }).click();
}

async function openCheckout(page: Page): Promise<void> {
  await page.getByRole('link', { name: 'Cart' }).click();
  await page.getByRole('button', { name: 'Go to checkout' }).click();
  await page.getByLabel('Name').fill('Anna Smith');
  await page.getByLabel('Email').fill('anna@example.com');
  await page.getByLabel('Address').fill('12 Main Street');
}

const placeOrder = (page: Page) => page.getByRole('button', { name: 'Place order' }).click();

test('a customer buys a product and pays', async ({ page }) => {
  await addToCart(page, 'Notebook');
  await page.getByRole('link', { name: 'Cart (1)' }).click();
  await page.getByRole('button', { name: 'Add one Notebook' }).click();
  await expect(page.getByText('Subtotal $18.00')).toBeVisible();

  await openCheckout(page);
  await expect(page.getByText('$23.00')).toBeVisible();
  await placeOrder(page);

  await expect(page.getByRole('heading', { name: 'Thank you for your order' })).toBeVisible();
  await expect(page.getByText('Anna Smith, 12 Main Street')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cart (0)' })).toBeVisible();

  await page.getByRole('button', { name: 'Simulate payment' }).click();
  await expect(page.getByRole('heading', { name: 'Your order is paid' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your order is paid' })).toBeVisible();
  await page.goto('/');
  await expect(product(page, 'Notebook')).toContainText('18 in stock');
});

test('only one of two customers gets the last item', async ({ browser }) => {
  const [first, second] = await Promise.all(
    [1, 2].map(async () => (await browser.newContext()).newPage()),
  );
  for (const page of [first, second]) {
    await addToCart(page, 'Water bottle');
    await openCheckout(page);
  }

  await placeOrder(first);
  await expect(first.getByRole('heading', { name: 'Thank you for your order' })).toBeVisible();

  await placeOrder(second);
  await expect(second.getByRole('heading', { name: 'Cart' })).toBeVisible();
  await expect(second.getByText('Out of stock')).toBeVisible();
  await expect(second.getByRole('button', { name: 'Go to checkout' })).toBeDisabled();
});

test('cancelling an order puts the product back in stock', async ({ page }) => {
  await addToCart(page, 'Backpack');
  await openCheckout(page);
  await placeOrder(page);
  await expect(page.getByRole('heading', { name: 'Thank you for your order' })).toBeVisible();
  const orderUrl = page.url();

  await page.goto('/');
  await expect(product(page, 'Backpack')).toContainText('4 in stock');

  await page.goto(orderUrl);
  await page.getByRole('button', { name: 'Cancel order' }).click();
  await expect(page.getByRole('heading', { name: 'Your order is cancelled' })).toBeVisible();

  await page.goto('/');
  await expect(product(page, 'Backpack')).toContainText('5 in stock');
});
