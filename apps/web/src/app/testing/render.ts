import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { type Type } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

/** Wraps a rendered page with the few helpers that the page tests need. */
export class RenderedPage<T> {
  readonly http = TestBed.inject(HttpTestingController);
  readonly element: HTMLElement;

  constructor(fixture: ComponentFixture<T>) {
    this.element = fixture.nativeElement as HTMLElement;
    TestBed.tick();
  }

  get text(): string {
    return this.element.textContent!.replace(/\s+/g, ' ');
  }

  /** Answers the one open request to this URL and returns the body that was sent. */
  async respond(url: string, body: object, status = 200): Promise<unknown> {
    const { request, flush } = this.expectRequest(url);
    flush(body, { status, statusText: String(status) });
    // Not whenStable(), because an answer can make the page send its next request.
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
    return request.body;
  }

  expectRequest(url: string) {
    TestBed.tick();
    const testRequest = this.http.expectOne(url);
    return { request: testRequest.request, flush: testRequest.flush.bind(testRequest) };
  }

  /** Finds a button by its accessible name. */
  button(name: string): HTMLButtonElement {
    const button = this.findButton(name);
    if (!button) {
      throw new Error(`There is no "${name}" button in: ${this.text}`);
    }
    return button;
  }

  findButton(name: string): HTMLButtonElement | undefined {
    return [...this.element.querySelectorAll('button')].find(
      (button) => (button.getAttribute('aria-label') ?? button.textContent!.trim()) === name,
    );
  }

  click(name: string): void {
    this.button(name).click();
    TestBed.tick();
  }

  type(selector: string, value: string): void {
    const input = this.element.querySelector<HTMLInputElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }
}

export function setUpPageTest(): void {
  localStorage.clear();
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
  });
}

export function render<T>(page: Type<T>, inputs: Record<string, unknown> = {}): RenderedPage<T> {
  const fixture = TestBed.createComponent(page);
  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }
  return new RenderedPage(fixture);
}
