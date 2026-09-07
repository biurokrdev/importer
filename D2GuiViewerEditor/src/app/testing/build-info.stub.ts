import { signal } from '@angular/core';

/**
 * Stub `BuildInfoService` dla testów, które renderują pasek statusu edytora.
 *
 * Szablon woła `buildInfo.environment()` / `buildNumber()` / `buildDate()` (sygnały), więc pusty
 * obiekt `{}` wywala detekcję zmian. Do Angulara 20 taki błąd był połykany przez TestBed; od
 * Angulara 21 jest rzucany dalej (`provideZoneChangeDetection` rethrow) i przewraca test.
 */
export const buildInfoStub = () => ({
  environment: signal('DEV'),
  buildNumber: signal('0.0.0-test'),
  buildDate: signal('2026-01-01'),
  isApiData: signal(false),
});
