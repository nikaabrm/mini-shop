import { TestBed } from '@angular/core/testing';
import { CART_STORAGE_KEY } from './cart-storage';
import { CartStore } from './cart-store';

describe('CartStore', () => {
  beforeEach(() => localStorage.clear());

  const createStore = () => TestBed.inject(CartStore);

  function reopenPage(): CartStore {
    TestBed.resetTestingModule();
    return createStore();
  }

  it('adds, changes and removes products', () => {
    const cart = createStore();
    cart.add(1);
    cart.add(1);
    cart.add(2);
    expect(cart.count()).toBe(3);

    cart.setQuantity(1, 5);
    expect(cart.items()).toEqual([
      { productId: 1, quantity: 5 },
      { productId: 2, quantity: 1 },
    ]);

    cart.setQuantity(1, 0);
    cart.remove([2]);
    expect(cart.isEmpty()).toBe(true);
  });

  it('keeps the cart and its checkoutId when the page is opened again', () => {
    const cart = createStore();
    cart.add(1);
    const checkoutId = cart.checkoutId();

    const reopened = reopenPage();

    expect(reopened.items()).toEqual([{ productId: 1, quantity: 1 }]);
    expect(reopened.checkoutId()).toBe(checkoutId);
  });

  it('starts a new checkout when the cart changes', () => {
    const cart = createStore();
    cart.add(1);
    const checkoutId = cart.checkoutId();
    cart.add(1);
    expect(cart.checkoutId()).not.toBe(checkoutId);
  });

  it.each(['not json', '{}', '{"checkoutId":"a","items":[{"productId":1,"quantity":-1}]}'])(
    'starts empty when the saved cart is %s',
    (saved) => {
      localStorage.setItem(CART_STORAGE_KEY, saved);
      expect(createStore().isEmpty()).toBe(true);
    },
  );
});
