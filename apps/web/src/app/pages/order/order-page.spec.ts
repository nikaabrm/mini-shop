import { ErrorCode, OrderStatus } from '@mini-shop/shared';
import { mugOrder } from '../../testing/fixtures';
import { render, setUpPageTest } from '../../testing/render';
import { OrderPage } from './order-page';

describe('OrderPage', () => {
  const { id } = mugOrder();
  const url = `/api/orders/${id}`;

  beforeEach(setUpPageTest);

  it('pays a pending order and then hides the actions', async () => {
    const page = render(OrderPage, { id });
    await page.respond(url, mugOrder());
    expect(page.text).toContain('$33.00');
    expect(page.text).toMatch(/Pay before \d+:15 [AP]M, or the order will be cancelled/);

    page.click('Simulate payment');
    await page.respond(`${url}/pay`, mugOrder(OrderStatus.Paid));

    expect(page.text).toContain('Your order is paid');
    expect(page.text).not.toContain('Pay before');
    expect(page.findButton('Simulate payment')).toBeUndefined();
    expect(page.findButton('Cancel order')).toBeUndefined();
  });

  it('cancels a pending order', async () => {
    const page = render(OrderPage, { id });
    await page.respond(url, mugOrder());

    page.click('Cancel order');
    expect(page.button('Simulate payment').disabled).toBe(true);
    await page.respond(`${url}/cancel`, mugOrder(OrderStatus.Cancelled));

    expect(page.text).toContain('Your order is cancelled');
    expect(page.findButton('Simulate payment')).toBeUndefined();
  });

  it('lets the user pay again after a failure', async () => {
    const page = render(OrderPage, { id });
    await page.respond(url, mugOrder());

    page.click('Simulate payment');
    await page.respond(`${url}/pay`, {}, 500);
    expect(page.text).toContain('We could not update the order');

    page.click('Simulate payment');
    await page.respond(`${url}/pay`, mugOrder(OrderStatus.Paid));

    expect(page.text).toContain('Your order is paid');
    expect(page.text).not.toContain('We could not update the order');
  });

  it('can load the order again after a failure', async () => {
    const page = render(OrderPage, { id });
    await page.respond(url, {}, 500);
    expect(page.text).toContain('We could not load the order');

    page.click('Try again');
    await page.respond(url, mugOrder());

    expect(page.text).toContain('Thank you for your order');
  });

  it('shows the current status when the order was already updated elsewhere', async () => {
    const page = render(OrderPage, { id });
    await page.respond(url, mugOrder());

    page.click('Cancel order');
    page
      .expectRequest(`${url}/cancel`)
      .flush({ code: ErrorCode.InvalidOrderStatus }, { status: 409, statusText: 'Conflict' });
    await page.respond(url, mugOrder(OrderStatus.Paid));

    expect(page.text).toContain('already updated');
    expect(page.text).toContain('Your order is paid');
  });

  it('says when the order does not exist', async () => {
    const page = render(OrderPage, { id });
    await page.respond(url, {}, 404);
    expect(page.text).toContain('Order not found');
  });
});
