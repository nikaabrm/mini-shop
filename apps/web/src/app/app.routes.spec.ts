import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from './app.config';

describe('routes', () => {
  beforeEach(() => {
    localStorage.clear();
    // The real configuration, so this also covers what app.config.ts provides.
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });
  });

  it.each([
    ['/', 'Products'],
    ['/cart', 'Cart'],
    ['/checkout', 'Checkout'],
  ])('opens %s', async (url, heading) => {
    const harness = await RouterTestingHarness.create(url);
    expect(harness.routeNativeElement!.querySelector('h1')!.textContent).toBe(heading);
  });

  it('loads the order named in the address', async () => {
    await RouterTestingHarness.create('/orders/123');
    TestBed.inject(HttpTestingController).expectOne('/api/orders/123');
  });

  it('sends an unknown address to the products', async () => {
    await RouterTestingHarness.create('/nothing-here');
    expect(TestBed.inject(Router).url).toBe('/');
  });
});
