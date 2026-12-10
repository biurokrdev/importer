# Standardy backendu (.NET / ASP.NET Core)

> Egzekwuje `dotnet-standards-reviewer`. Najpierw sprawdź styl istniejącego kodu — lokalna konwencja wygrywa z domyślną.

## C#

| ID | Reguła |
|---|---|
| BE-01 | Nullable reference types włączone; `!` (null-forgiving) tylko z komentarzem z powodem. |
| BE-02 | I/O wyłącznie asynchronicznie. Żadnego `.Result`, `.Wait()`, `GetAwaiter().GetResult()`, `async void` (poza handlerami zdarzeń). |
| BE-03 | `CancellationToken` przyjmowany przez endpoint i przekazywany do każdego wywołania I/O. |
| BE-04 | Bez `dynamic`; refleksja tylko z uzasadnieniem. |
| BE-05 | DTO, command i query jako `record` / typy niemutowalne; kolekcje w kontraktach jako `IReadOnlyList<T>`. |
| BE-06 | Czas przez `TimeProvider` (lub abstrakcję projektu), nigdy `DateTime.Now`. Zawsze UTC. |
| BE-07 | `IDisposable` / `IAsyncDisposable` zwalniane przez `using` / `await using`; strumienie nie są buforowane w całości w pamięci bez limitu. |

## ASP.NET Core

| ID | Reguła |
|---|---|
| BE-10 | Endpoint jest cienki (`ARCH-02`): bez logiki biznesowej, bez `DbContext`, bez `try/catch` na błędy ogólne. |
| BE-11 | Błędy nieoczekiwane obsługuje jedno miejsce (middleware / `IExceptionHandler`) i mapuje na format z `API-04`. |
| BE-12 | Błędy oczekiwane (walidacja, brak zasobu, konflikt) wracają jako wynik (`Result<T>` lub wzorzec projektu), nie jako wyjątek sterujący przepływem. |
| BE-13 | Walidacja requestu jest jawna i testowalna ({{FluentValidation / wzorzec projektu}}); każdy command zmieniający stan ma walidator. |
| BE-14 | Konfiguracja przez `IOptions<T>` z walidacją na starcie (`ValidateOnStart`). Żadnego `IConfiguration["klucz"]` w logice. |
| BE-15 | HTTP wychodzący przez `IHttpClientFactory` / typed client, z timeoutem i polityką ponowień. Nigdy `new HttpClient()`. |
| BE-16 | Endpointy zdrowia: liveness bez zależności, readiness z zależnościami — wymagane przez platformę (`OPS-06`). |

## Warstwa aplikacji i domena

| ID | Reguła |
|---|---|
| BE-20 | Przypadek użycia = jedna klasa / handler z jedną odpowiedzialnością, testowalny bez prawdziwej bazy. |
| BE-21 | Niezmienniki chroni domena: nie da się utworzyć niepoprawnego obiektu (konstruktor / metoda fabrykująca). |
| BE-22 | Wartości z regułami (email, kwota, zakres dat) jako value objects, nie gołe `string` / `decimal`. |
| BE-23 | `Domain` nie zna ORM, HTTP ani chmury (`ARCH-01`). |

## Dependency Injection

| ID | Reguła |
|---|---|
| BE-30 | Bez Service Locatora (`IServiceProvider.GetService` w logice). |
| BE-31 | Czasy życia poprawne: singleton nie trzyma zależności scoped; serwis stanowy nie jest singletonem przez przypadek. |
| BE-32 | Więcej niż ~5 zależności w konstruktorze = sygnał zbyt szerokiej odpowiedzialności. |
| BE-33 | Praca w tle przez `BackgroundService` z własnym scope na iterację i reakcją na `stoppingToken`. |

## Logowanie

| ID | Reguła |
|---|---|
| BE-40 | Tylko `ILogger<T>` i szablony strukturalne (`"Saved {DocumentId}"`); bez interpolacji stringów i `Console.WriteLine`. |
| BE-41 | Wyjątek logowany raz, na granicy, z obiektem wyjątku jako pierwszym argumentem. |
| BE-42 | Bez danych wrażliwych w logach (`SEC-08`). |
| BE-43 | Poziomy: `Information` — zdarzenie biznesowe; `Warning` — sytuacja odwracalna; `Error` — operacja nieudana; `Critical` — usługa niezdolna do pracy. |

Zapytania i ORM: reguły `DB-*` w `20-architecture/DATABASE.md`.
