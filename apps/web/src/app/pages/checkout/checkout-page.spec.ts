import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { type CreateOrderRequest, ErrorCode } from '@mini-shop/shared';
import { CartStore } from '../../cart/cart-store';
import { mug, mugOrder, mugQuote } from '../../testing/fixtures';
import { render, type RenderedPage, setUpPageTest } from '../../testing/render';
import { CheckoutPage } from './checkout-page';

describe('CheckoutPage', () => {
  let cart: CartStore;
  let page: RenderedPage<CheckoutPage>;
  const navigate = () => vi.mocked(TestBed.inject(Router).navigate);

  beforeEach(async () => {
    setUpPageTest();
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    cart = TestBed.inject(CartStore);
    cart.setQuantity(mug.id, 2);
    page = render(CheckoutPage);
    await page.respond('/api/cart/quote', mugQuote(2));
  });

  function fillIn(): void {
    page.type('#name', 'Anna Smith');
    page.type('#email', 'anna@example.com');
    page.type('#address', '12 Main Street');
  }

  it('sends the order, empties the cart and opens the order', async () => {
    const checkoutId = cart.checkoutId();
    fillIn();
    page.click('Place order');
    expect(page.button('Placing order…').disabled).toBe(true);

    const sent = await page.respond('/api/orders', mugOrder(), 201);

    expect(sent).toEqual({
      checkoutId,
      customerName: 'Anna Smith',
      customerEmail: 'anna@example.com',
      shippingAddress: '12 Main Street',
      items: [{ productId: mug.id, quantity: 2 }],
      expectedTotalCents: 3300,
    } satisfies CreateOrderRequest);
    expect(navigate()).toHaveBeenCalledWith(['/orders', mugOrder().id], { replaceUrl: true });
    expect(cart.isEmpty()).toBe(true);
  });

  it('sends nothing until the form is valid', () => {
    page.type('#email', 'anna@example');
    page.click('Place order');

    page.http.expectNone('/api/orders');
    expect(page.text).toContain('Enter your name');
    expect(page.text).toContain('Enter a valid email');
  });

  it('returns to the cart when the stock ran out', async () => {
    fillIn();
    page.click('Place order');
    await page.respond('/api/orders', { code: ErrorCode.InsufficientStock }, 409);

    expect(navigate()).toHaveBeenCalledWith(['/cart'], { replaceUrl: true });
    expect(cart.count()).toBe(2);
  });

  it('does not take an order while the total is unknown', async () => {
    const newPage = render(CheckoutPage);
    expect(newPage.button('Place order').disabled).toBe(true);
    await newPage.respond('/api/cart/quote', {}, 500);
    expect(newPage.button('Place order').disabled).toBe(true);

    newPage.click('Try again');
    await newPage.respond('/api/cart/quote', mugQuote(2));

    expect(newPage.button('Place order').disabled).toBe(false);
  });

  it('says when a product was removed because it is no longer sold', async () => {
    cart.add(99);
    const newPage = render(CheckoutPage);
    await newPage.respond('/api/cart/quote', { ...mugQuote(2), missingProductIds: [99] });

    expect(newPage.text).toContain('no longer sold');
    expect(cart.items()).toEqual([{ productId: mug.id, quantity: 2 }]);
  });

  it('returns to the cart at once when the stock is already short', async () => {
    const latePage = render(CheckoutPage);
    expect(navigate()).not.toHaveBeenCalled();
    await latePage.respond('/api/cart/quote', mugQuote(2, 1));

    expect(navigate()).toHaveBeenCalledWith(['/cart'], { replaceUrl: true });
  });

  it('shows the new total when the price changed', async () => {
    fillIn();
    page.click('Place order');
    page
      .expectRequest('/api/orders')
      .flush({ code: ErrorCode.PriceChanged }, { status: 409, statusText: 'Conflict' });
    await page.respond('/api/cart/quote', { ...mugQuote(2), totalCents: 3500 });

    expect(page.text).toContain('The total has changed');
    expect(page.text).toContain('$35.00');
    expect(page.button('Place order').disabled).toBe(false);
  });

  it('retries with the same checkoutId after a failure', async () => {
    fillIn();
    page.click('Place order');
    const first = (await page.respond('/api/orders', {}, 500)) as CreateOrderRequest;
    expect(page.text).toContain('You can safely try again');

    page.click('Place order');
    const second = (await page.respond('/api/orders', mugOrder(), 201)) as CreateOrderRequest;

    expect(second.checkoutId).toBe(first.checkoutId);
  });
});
