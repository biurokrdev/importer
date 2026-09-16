// Test bootstrap for the Angular unit-test builder (Vitest runner).
// The app is zone-based (see src/main.ts), so the test environment needs
// Zone.js and its testing patch loaded before any spec runs.
import 'zone.js';
import 'zone.js/testing';
import { installPromiseTry } from './app/core/polyfills/promise-try';

// Jawne wywołanie, nie sam import z efektem ubocznym: builder `@angular/build:unit-test` może zewaluować
// moduł polyfillu razem z chunkiem speca ZANIM zone.js podmieni globalny Promise (import ESM jest
// deduplikowany, więc efekt uboczny nie powtórzy się po zone.js). Wywołanie zawsze trafia w aktualny Promise.
installPromiseTry();

// jsdom nie implementuje przestarzałego `document.queryCommandState`, z którego korzysta
// `updateFormattingState()` edytora (w przeglądarce działa). Bez tej atrapy specy dotykające
// paska narzędzi wywalają się na TypeError — od Angulara 21 błąd nie jest już połykany przez
// TestBed, tylko przewraca test.
if (typeof (document as any).queryCommandState !== 'function') {
  (document as any).queryCommandState = () => false;
}
