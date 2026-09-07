import { provideZoneChangeDetection } from '@angular/core';

/**
 * Providery środowiska testowego (opcja `providersFile` buildera `@angular/build:unit-test`).
 *
 * Angular 21 przestał dostarczać zone-based change detection domyślnie — bez tego TestBed
 * uruchamiał specy w trybie zoneless, w którym `autoDetectChanges` jest domyślnie WŁĄCZONE.
 * Automatyczna detekcja przebudowywała widok komponentu i nadpisywała atrapy `@ViewChildren`
 * podstawiane w testach (m.in. `pageEditorRefs` edytora), a to wywracało testy karetki undo/redo.
 * Aplikacja jest zone-based (patrz `src/main.ts`), więc testy muszą działać w tym samym trybie.
 */
export default [provideZoneChangeDetection()];
