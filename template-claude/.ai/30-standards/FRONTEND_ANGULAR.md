# Standardy frontendu (Angular / TypeScript)

> Egzekwuje `angular-standards-reviewer`. Najpierw sprawdź `package.json`, `angular.json`, `app.config.ts` i styl sąsiednich plików — lokalna konwencja wygrywa. Nie migruj stylu Angulara bez zadania.

## TypeScript

| ID | Reguła |
|---|---|
| FE-01 | `strict` włączony. `any` zabronione; gdy nieuniknione — wąski zakres i komentarz z powodem. Preferuj `unknown` + zawężanie. |
| FE-02 | Non-null assertion `!` nie służy do ukrywania problemu z typami. |
| FE-03 | Odpowiedzi API mają jawne typy zgodne z DTO backendu (`API-10`); typ formularza jest oddzielny od typu DTO, gdy różnią się kształtem. |
| FE-04 | Stany i warianty jako unie literałów / unie dyskryminowane, nie magiczne stringi ani flagi boolean w zestawach. |

## Komponenty

| ID | Reguła |
|---|---|
| FE-10 | Komponenty standalone, `ChangeDetectionStrategy.OnPush`. Komponent renderowany wielokrotnie (wiersz, karta, strona) **musi** być OnPush. |
| FE-11 | Jedna odpowiedzialność: komponent prezentuje i deleguje. Logika biznesowa i HTTP w serwisach (`ARCH-07`). |
| FE-12 | API komponentu przez `input()` / `output()` / `model()` ({{lub dekoratory — zgodnie z projektem}}); wejścia nie są mutowane. |
| FE-13 | Template bez złożonych wyrażeń i wywołań metod liczących w każdym cyklu — użyj `computed()` lub pipe. |
| FE-14 | Składnia sterowania `@if` / `@for` / `@switch`; `@for` zawsze z `track` po stabilnym kluczu. |
| FE-15 | Każdy widok danych obsługuje stany: loading, empty, error, success. |
| FE-16 | Jedno źródło obsługi zdarzenia hosta na komponent — nie deklaruj dwóch handlerów tego samego zdarzenia. |

## Stan, Signals, RxJS

| ID | Reguła |
|---|---|
| FE-20 | Stan lokalny i pochodny przez `signal()` / `computed()`; `effect()` tylko do efektów ubocznych, nie do kopiowania stanu. |
| FE-21 | RxJS do strumieni i HTTP. Subskrypcja ręczna tylko z `takeUntilDestroyed()`; preferuj `toSignal()` / `async` pipe. |
| FE-22 | Bez zagnieżdżonych `subscribe`; kompozycja operatorami (`switchMap`, `concatMap`, `exhaustMap` dobrane do intencji). |
| FE-23 | Stan współdzielony w serwisie funkcji, nie w przypadkowym singletonie; globalny store wymaga ADR (`ARCH-09`). |

## Dostęp do danych i routing

| ID | Reguła |
|---|---|
| FE-30 | `HttpClient` tylko w serwisach data-access; URL bazowy z konfiguracji, nie sklejany w wielu miejscach. |
| FE-31 | Błędy HTTP obsługuje wspólny interceptor + świadoma reakcja w miejscu wywołania; błąd nie znika po cichu. |
| FE-32 | Guardy, resolvery i interceptory funkcyjne; funkcje ładowane leniwie (`loadComponent` / `loadChildren`). |
| FE-33 | Wstrzykiwanie przez `inject()` ({{lub konstruktor — zgodnie z projektem}}), spójnie w całym pliku. |
| FE-34 | Sekrety i reguły autoryzacji nie istnieją we froncie; `environment` trafia do bundla (`SEC-10`). |

## Formularze i UI

| ID | Reguła |
|---|---|
| FE-40 | Reactive Forms typowane; walidacja UX-owa we froncie, reguły biznesowe w backendzie — bez duplikowania złożonych reguł. |
| FE-41 | Komunikaty błędów konkretne i w jednym miejscu (mapowanie kodu błędu z `API-04` → tekst). |
| FE-42 | Dostępność: etykiety pól, semantyczny HTML, obsługa klawiatury, zarządzanie fokusem w dialogach, kontrast. |
| FE-43 | Bez nowej biblioteki UI ani własnego odpowiednika istniejącego komponentu bez decyzji. |
| FE-44 | Bez bezpośredniej manipulacji DOM i `innerHTML` z danymi użytkownika; `bypassSecurityTrust*` wymaga przeglądu security (`SEC-11`). |
| FE-45 | Style w zakresie komponentu; bez `::ng-deep` i `!important` bez komentarza z powodem. |
