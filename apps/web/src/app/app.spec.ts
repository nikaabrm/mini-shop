import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { CartStore } from './cart/cart-store';
import { render, setUpPageTest } from './testing/render';

describe('App', () => {
  beforeEach(setUpPageTest);

  it('shows how many products are in the cart', () => {
    TestBed.inject(CartStore).setQuantity(2, 3);
    expect(render(App).text).toContain('Cart (3)');
  });
});
