import { mug } from '../../testing/fixtures';
import { render, setUpPageTest } from '../../testing/render';
import { ProductsPage } from './products-page';

describe('ProductsPage', () => {
  beforeEach(setUpPageTest);

  it('stops adding once the whole stock is in the cart', async () => {
    const page = render(ProductsPage);
    await page.respond('/api/products', [{ ...mug, stock: 2 }]);
    expect(page.text).toContain('$14.00');

    page.click('Add Ceramic mug to cart');
    expect(page.button('Add Ceramic mug to cart').disabled).toBe(false);
    page.click('Add Ceramic mug to cart');

    expect(page.button('Add Ceramic mug to cart').disabled).toBe(true);
    expect(page.text).toContain('2 in cart');
  });

  it('does not offer a sold-out product', async () => {
    const page = render(ProductsPage);
    await page.respond('/api/products', [{ ...mug, stock: 0 }]);
    expect(page.button('Add Ceramic mug to cart').disabled).toBe(true);
  });

  it('offers to try again when loading fails', async () => {
    const page = render(ProductsPage);
    await page.respond('/api/products', {}, 500);

    page.click('Try again');
    await page.respond('/api/products', [mug]);

    expect(page.text).toContain('Ceramic mug');
  });
});
