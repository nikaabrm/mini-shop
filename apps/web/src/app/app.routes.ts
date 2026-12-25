import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Products | Mini Shop',
    loadComponent: () => import('./pages/products/products-page').then((m) => m.ProductsPage),
  },
  {
    path: 'cart',
    title: 'Cart | Mini Shop',
    loadComponent: () => import('./pages/cart/cart-page').then((m) => m.CartPage),
  },
  {
    path: 'checkout',
    title: 'Checkout | Mini Shop',
    loadComponent: () => import('./pages/checkout/checkout-page').then((m) => m.CheckoutPage),
  },
  {
    path: 'orders/:id',
    title: 'Your order | Mini Shop',
    loadComponent: () => import('./pages/order/order-page').then((m) => m.OrderPage),
  },
  { path: '**', redirectTo: '' },
];
