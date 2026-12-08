# Architektura

> Czytaj przed zmianami strukturalnymi. Reguły `ARCH-*` egzekwuje `architecture-guardian`.

## Obraz systemu

```text
Przeglądarka (Angular SPA)
   │ HTTPS / REST (JSON)
   ▼
ASP.NET Core API  ──►  {{BAZA: np. Cloud SQL PostgreSQL}}
   │               ──►  {{STORAGE: np. Cloud Storage}}
   │               ──►  {{USŁUGI ZEWNĘTRZNE}}
   ▼
{{WORKER / kolejka — jeśli istnieje}}
```

## Backend — podział

```text
{{Solution}}.sln
├── {{X}}.Domain          encje, value objects, reguły, interfejsy portów; zero zależności zewnętrznych
├── {{X}}.Application     przypadki użycia (command/query), walidacja, orkiestracja
├── {{X}}.Infrastructure  ORM, storage, klienci HTTP, implementacje portów
├── {{X}}.Api             endpointy, DTO, DI, middleware
└── tests/                *.UnitTests, *.IntegrationTests
```

Kierunek zależności: `Api → Application → Domain`; `Infrastructure → Application/Domain`; `Api → Infrastructure` wyłącznie w kompozycji DI.

## Frontend — podział

```text
src/app/
├── core/        serwisy singletonowe, auth, interceptory, guardy, konfiguracja
├── shared/      komponenty, dyrektywy i pipe'y wielokrotnego użytku (bez logiki domenowej)
├── features/    {{feature}}/ — komponenty, data-access, modele, routing funkcji (lazy)
└── app.config.ts, app.routes.ts
```

Kierunek zależności: `features → shared → core`. Funkcje nie importują się nawzajem.

## Reguły

| ID | Reguła |
|---|---|
| ARCH-01 | Zależności płyną tylko w kierunku opisanym wyżej. `Domain` nie referuje żadnego innego projektu ani pakietu infrastrukturalnego. |
| ARCH-02 | Kontroler / endpoint robi cztery rzeczy: przyjmuje request, waliduje, wywołuje przypadek użycia, mapuje wynik na HTTP. |
| ARCH-03 | Reguły biznesowe żyją w `Domain` / `Application`; nigdy w kontrolerze, komponencie ani zapytaniu SQL. |
| ARCH-04 | Encja ORM nie opuszcza backendu — API zwraca DTO. |
| ARCH-05 | Dostęp do bazy, storage i usług zewnętrznych tylko przez abstrakcję (port) zdefiniowaną w `Domain`/`Application`. |
| ARCH-06 | Frontend nie zawiera reguł bezpieczeństwa; guardy to UX, autoryzacja jest w API. |
| ARCH-07 | Komponent nie woła `HttpClient` bezpośrednio — przez serwis data-access funkcji. |
| ARCH-08 | Funkcja frontendu nie importuje z innej funkcji; wspólny kod idzie do `shared/` lub `core/`. |
| ARCH-09 | Nowy projekt, warstwa, biblioteka UI, store lub wzorzec przekrojowy wymaga ADR. |
| ARCH-10 | Zmiana sprzeczna z zaakceptowanym ADR wymaga nowego ADR zastępującego poprzedni. |

## Przekroje (cross-cutting)

| Temat | Rozwiązanie w projekcie | Plik |
|---|---|---|
| Obsługa błędów | {{np. middleware → ProblemDetails}} | `{{...}}` |
| Walidacja | {{np. FluentValidation w pipeline}} | `{{...}}` |
| Auth | {{np. JWT + polityki}} | `30-standards/SECURITY.md` |
| Logowanie / korelacja | {{...}} | `40-operations/OBSERVABILITY.md` |
| Konfiguracja | {{IOptions + walidacja na starcie}} | `{{...}}` |

## Zakazane skróty

- logika w kontrolerze lub komponencie „bo szybciej",
- wstrzyknięcie `DbContext` do kontrolera,
- wspólny „Utils/Helper" bez jasnej odpowiedzialności,
- obejście warstwy aplikacji przez bezpośrednie wywołanie infrastruktury z API.
