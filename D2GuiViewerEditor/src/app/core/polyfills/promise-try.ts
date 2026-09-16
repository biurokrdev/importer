/**
 * Polyfill `Promise.try` (ES2025) na GLOBALNYM konstruktorze `Promise`.
 *
 * Dlaczego to jest potrzebne mimo nowoczesnych przeglądarek: Zone.js podmienia `window.Promise`
 * na `ZoneAwarePromise`, który kopiuje tylko wybrane metody statyczne (resolve/reject/all/race/
 * allSettled/any/withResolvers) — `try` nie ma (zone.js 0.15.x). pdf.js ≥ 5 woła `Promise.try`
 * w `MessageHandler` wątku głównego przy KAŻDYM żądaniu workera oczekującym odpowiedzi
 * (FetchStandardFontData / FetchWasm / FetchIcc — fonty, obrazy JPX/JBIG2, profile ICC).
 * Bez tej metody handler rzuca `TypeError: Promise.try is not a function`, worker nigdy nie dostaje
 * odpowiedzi i render strony wisi aż do watchdoga (60 s) — objaw: „Nie udało się wyrenderować strony N".
 *
 * Musi być zaimportowany PO `zone.js` (main.ts, test-setup.ts), bo Zone tworzy nowy obiekt `Promise`.
 * Semantyka wg spec: `fn` wołane synchronicznie; wyjątek → odrzucenie, wynik → rozstrzygnięcie
 * (thenable spłaszczany przez `resolve`).
 */
export function installPromiseTry(ctor: PromiseConstructor = Promise): void {
  if (typeof (ctor as { try?: unknown }).try === 'function') {
    return;
  }
  Object.defineProperty(ctor, 'try', {
    configurable: true,
    writable: true,
    enumerable: false,
    value: function promiseTry<T, A extends unknown[]>(
      this: PromiseConstructor,
      fn: (...args: A) => T | PromiseLike<T>,
      ...args: A
    ): Promise<Awaited<T>> {
      const C = typeof this === 'function' ? this : ctor;
      return new C<Awaited<T>>((resolve) => {
        // Wyjątek z `fn` łapie executor `new Promise` i odrzuca obietnicę — dokładnie jak w spec.
        resolve(fn(...args) as Awaited<T>);
      });
    },
  });
}

installPromiseTry();
