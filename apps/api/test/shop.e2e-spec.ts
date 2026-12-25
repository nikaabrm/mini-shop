import type { CartQuoteResponse, ProductResponse } from '@mini-shop/shared';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { createTestApp } from './support/create-test-app.ts';
import { resetDatabase } from './support/reset-database.ts';

describe('products and cart', () => {
  let app: INestApplication<App>;
  let lamp: ProductResponse;
  let mug: ProductResponse;

  beforeAll(async () => {
    app = await createTestApp();
  });

  beforeEach(async () => {
    await resetDatabase(app.get(DataSource));
    const products = await getProducts();
    lamp = products.find(({ slug }) => slug === 'desk-lamp')!;
    mug = products.find(({ slug }) => slug === 'ceramic-mug')!;
  });

  afterAll(() => app.close());

  async function getProducts(): Promise<ProductResponse[]> {
    const response = await request(app.getHttpServer()).get('/api/products').expect(200);
    return response.body as ProductResponse[];
  }

  function postQuote(items: unknown) {
    return request(app.getHttpServer()).post('/api/cart/quote').send({ items });
  }

  describe('GET /api/products', () => {
    it('lists every product with its price and stock, including sold-out ones', async () => {
      const products = await getProducts();

      expect(products).toHaveLength(6);
      expect(mug).toEqual({
        id: expect.any(Number) as number,
        slug: 'ceramic-mug',
        name: 'Ceramic mug',
        description: 'Hand-glazed mug, 350 ml.',
        priceCents: 1400,
        stock: 3,
      });
      expect(products.some(({ stock }) => stock === 0)).toBe(true);
    });
  });

  describe('POST /api/cart/quote', () => {
    it('prices the cart from the database', async () => {
      const response = await postQuote([
        { productId: lamp.id, quantity: 1 },
        { productId: mug.id, quantity: 2 },
      ]).expect(200);

      expect(response.body).toEqual({
        lines: [
          {
            productId: lamp.id,
            name: 'Desk lamp',
            unitPriceCents: 3900,
            quantity: 1,
            lineTotalCents: 3900,
            availableStock: 8,
          },
          {
            productId: mug.id,
            name: 'Ceramic mug',
            unitPriceCents: 1400,
            quantity: 2,
            lineTotalCents: 2800,
            availableStock: 3,
          },
        ],
        missingProductIds: [],
        subtotalCents: 6700,
        shippingCents: 500,
        totalCents: 7200,
      } satisfies CartQuoteResponse);
    });

    it('reports the available stock when the cart asks for more', async () => {
      const response = await postQuote([{ productId: mug.id, quantity: 10 }]).expect(200);

      expect((response.body as CartQuoteResponse).lines[0]).toMatchObject({
        quantity: 10,
        availableStock: 3,
      });
    });

    it('reports products that no longer exist and leaves them out of the total', async () => {
      const response = await postQuote([
        { productId: 9999, quantity: 1 },
        { productId: mug.id, quantity: 1 },
      ]).expect(200);

      expect(response.body).toMatchObject({ missingProductIds: [9999], subtotalCents: 1400 });
    });

    it('refuses a price sent by the client', async () => {
      const response = await postQuote([
        { productId: mug.id, quantity: 1, unitPriceCents: 1 },
      ]).expect(400);

      expect(JSON.stringify(response.body)).toContain('unitPriceCents should not exist');
    });

    it.each([
      ['an empty cart', []],
      ['a missing cart', undefined],
      ['an empty line', [null]],
      ['a zero quantity', [{ productId: 1, quantity: 0 }]],
      ['a fractional quantity', [{ productId: 1, quantity: 1.5 }]],
      ['a quantity over the limit', [{ productId: 1, quantity: 100 }]],
      [
        'too many lines',
        Array.from({ length: 51 }, (_, index) => ({ productId: index + 1, quantity: 1 })),
      ],
      ['an id too large for the database', [{ productId: 2_147_483_648, quantity: 1 }]],
      [
        'the same product twice',
        [
          { productId: 1, quantity: 1 },
          { productId: 1, quantity: 2 },
        ],
      ],
    ])('refuses %s', async (_case, items) => {
      await postQuote(items).expect(400);
    });
  });
});
