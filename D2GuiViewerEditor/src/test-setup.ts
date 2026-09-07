// Test bootstrap for the Angular unit-test builder (Vitest runner).
// The app is zone-based (see src/main.ts), so the test environment needs
// Zone.js and its testing patch loaded before any spec runs.
import 'zone.js';
import 'zone.js/testing';

// jsdom nie implementuje przestarzałego `document.queryCommandState`, z którego korzysta
// `updateFormattingState()` edytora (w przeglądarce działa). Bez tej atrapy specy dotykające
// paska narzędzi wywalają się na TypeError — od Angulara 21 błąd nie jest już połykany przez
// TestBed, tylko przewraca test.
if (typeof (document as any).queryCommandState !== 'function') {
  (document as any).queryCommandState = () => false;
}
