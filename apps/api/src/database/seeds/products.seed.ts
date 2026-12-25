import type { Product } from '../../products/product.entity.js';

/** Includes a sold-out product and a last-one-left product to show the stock rules. */
export const productSeeds: Omit<Product, 'id'>[] = [
  {
    slug: 'desk-lamp',
    name: 'Desk lamp',
    description: 'Adjustable lamp with a warm light.',
    priceCents: 3900,
    stock: 8,
  },
  {
    slug: 'ceramic-mug',
    name: 'Ceramic mug',
    description: 'Hand-glazed mug, 350 ml.',
    priceCents: 1400,
    stock: 3,
  },
  {
    slug: 'backpack',
    name: 'Backpack',
    description: 'Water-resistant, with a laptop sleeve.',
    priceCents: 6800,
    stock: 5,
  },
  {
    slug: 'headphones',
    name: 'Headphones',
    description: 'Wireless, with noise cancelling.',
    priceCents: 8900,
    stock: 0,
  },
  {
    slug: 'notebook',
    name: 'Notebook',
    description: 'A5, 160 dotted pages.',
    priceCents: 900,
    stock: 20,
  },
  {
    slug: 'water-bottle',
    name: 'Water bottle',
    description: 'Insulated steel, 500 ml.',
    priceCents: 2400,
    stock: 1,
  },
];
