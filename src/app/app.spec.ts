import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    // TestBed creates a small Angular test app around the component.
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes),
      ],
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('should create the app', () => {
    // Smoke test: Angular can construct the component.
    const fixture = TestBed.createComponent(App);
    flushApiRequests();
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    // Render test: logged-out users are routed to the login screen.
    const fixture = TestBed.createComponent(App);
    flushApiRequests();
    await fixture.whenStable();
    fixture.detectChanges();
    flushApiRequests();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Welcome back');
  });
});

function flushApiRequests() {
  const http = TestBed.inject(HttpTestingController);

  for (const request of http.match((request) => request.url.startsWith('http://localhost:5050/api/'))) {
    if (request.request.url.endsWith('/api/auth/me')) {
      request.flush(null, { status: 401, statusText: 'Unauthorized' });
    } else {
      request.flush([]);
    }
  }
}
