import { calculateTotals } from './calculate-totals.ts';

describe('calculateTotals', () => {
  it('adds up the lines and the shipping fee', () => {
    const totals = calculateTotals([
      { unitPriceCents: 3900, quantity: 1 },
      { unitPriceCents: 1400, quantity: 2 },
    ]);
    expect(totals).toEqual({ subtotalCents: 6700, shippingCents: 500, totalCents: 7200 });
  });

  it.each([
    { subtotal: 9_999, shipping: 500 },
    { subtotal: 10_000, shipping: 0 },
  ])('charges $shipping cents for shipping at $subtotal cents', ({ subtotal, shipping }) => {
    const totals = calculateTotals([{ unitPriceCents: subtotal, quantity: 1 }]);
    expect(totals.shippingCents).toBe(shipping);
  });

  it('charges nothing for an empty cart', () => {
    expect(calculateTotals([])).toEqual({ subtotalCents: 0, shippingCents: 0, totalCents: 0 });
  });
});
