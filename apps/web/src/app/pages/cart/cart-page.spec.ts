import { TestBed } from '@angular/core/testing';
import { CartStore } from '../../cart/cart-store';
import { mug, mugQuote } from '../../testing/fixtures';
import { render, setUpPageTest } from '../../testing/render';
import { CartPage } from './cart-page';

const QUOTE_URL = '/api/cart/quote';

describe('CartPage', () => {
  let cart: CartStore;

  beforeEach(() => {
    setUpPageTest();
    cart = TestBed.inject(CartStore);
    cart.setQuantity(mug.id, 2);
  });

  it('shows the server total and asks for a new one when a quantity changes', async () => {
    const page = render(CartPage);
    const sent = await page.respond(QUOTE_URL, mugQuote(2));
    expect(sent).toEqual({ items: [{ productId: mug.id, quantity: 2 }] });
    expect(page.text).toContain('$33.00');

    page.click('Add one Ceramic mug');
    expect(page.button('Go to checkout').disabled).toBe(true);
    await page.respond(QUOTE_URL, mugQuote(3));

    expect(page.text).toContain('$47.00');
    expect(page.button('Go to checkout').disabled).toBe(false);
    expect(page.button('Add one Ceramic mug').disabled).toBe(true);
  });

  it('blocks checkout until the cart fits the stock', async () => {
    const page = render(CartPage);
    await page.respond(QUOTE_URL, mugQuote(2, 1));
    expect(page.text).toContain('Only 1 left');
    expect(page.button('Go to checkout').disabled).toBe(true);

    page.click('Remove one Ceramic mug');
    await page.respond(QUOTE_URL, mugQuote(1, 1));

    expect(page.button('Go to checkout').disabled).toBe(false);
  });

  it('removes a product', async () => {
    const page = render(CartPage);
    await page.respond(QUOTE_URL, mugQuote(2));
    page.click('Remove Ceramic mug');
    expect(page.text).toContain('Your cart is empty');
  });

  it('drops products that no longer exist and says so', async () => {
    cart.add(99);
    const page = render(CartPage);
    await page.respond(QUOTE_URL, { ...mugQuote(2), missingProductIds: [99] });
    const sent = await page.respond(QUOTE_URL, mugQuote(2));

    expect(sent).toEqual({ items: [{ productId: mug.id, quantity: 2 }] });
    expect(page.text).toContain('no longer sold');
  });
});
