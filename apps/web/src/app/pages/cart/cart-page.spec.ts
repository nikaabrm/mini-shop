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

  it('updates the subtotal without a request when a quantity changes', async () => {
    const page = render(CartPage);
    const sent = await page.respond(QUOTE_URL, mugQuote(2));
    expect(sent).toEqual({ items: [{ productId: mug.id, quantity: 2 }] });
    expect(page.text).toContain('Subtotal $28.00');

    page.click('Add one Ceramic mug');

    page.http.expectNone(QUOTE_URL);
    expect(page.text).toContain('Subtotal $42.00');
    expect(page.button('Go to checkout').disabled).toBe(false);
    expect(page.button('Add one Ceramic mug').disabled).toBe(true);
  });

  it('blocks checkout until the cart fits the stock', async () => {
    const page = render(CartPage);
    await page.respond(QUOTE_URL, mugQuote(2, 1));
    expect(page.text).toContain('Only 1 left');
    expect(page.button('Go to checkout').disabled).toBe(true);

    page.click('Remove one Ceramic mug');

    page.http.expectNone(QUOTE_URL);
    expect(page.button('Go to checkout').disabled).toBe(false);
  });

  it('can load the cart again after a failure', async () => {
    const page = render(CartPage);
    await page.respond(QUOTE_URL, {}, 500);
    expect(page.text).toContain('We could not load your cart');

    page.click('Try again');
    await page.respond(QUOTE_URL, mugQuote(2));

    expect(page.text).not.toContain('We could not load your cart');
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

    page.http.expectNone(QUOTE_URL);
    expect(cart.items()).toEqual([{ productId: mug.id, quantity: 2 }]);
    expect(page.text).toContain('no longer sold');
  });
});
