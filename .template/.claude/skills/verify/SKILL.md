---
name: verify
description: Weryfikacja bieżącej zmiany według macierzy projektu - dobiera build, testy jednostkowe i integracyjne, sprawdzenie w działającej aplikacji i budowę obrazu do typu zmienionych plików, uruchamia je i raportuje wyniki liczbowo. Użyj po każdej zmianie kodu przed zgłoszeniem jej jako gotowej oraz przed commitem.
---

# Weryfikacja zmiany

Zmiana jest zweryfikowana, gdy wskazujesz komendę i jej wynik — nie gdy „powinno działać".

## 1. Ustal typ zmiany

`git diff HEAD --name-only` + pliki nieśledzone. Dopasuj do macierzy w `.ai/30-standards/TESTING_QUALITY.md`. Komendy bierz z `.ai/20-architecture/TECH_STACK.md`; nie wywołuj skryptów, które tam oznaczono jako nieistniejące.

## 2. Wykonaj kolejno (przerwij na pierwszym czerwonym)

| Krok | Kiedy | Co |
|---|---|---|
| 1. Kompilacja | zawsze | build backendu i/lub frontendu dla dotkniętych projektów; zero błędów, brak nowych ostrzeżeń |
| 2. Testy zawężone | zawsze | testy klasy / pliku dotkniętego zmianą |
| 3. Testy obszaru | zawsze | projekt testowy lub pełny zestaw frontendu |
| 4. Integracyjne | API, baza, auth | testy integracyjne, w tym 401 / 403 |
| 5. Działająca aplikacja | UI, przepływ end-to-end, zachowanie przeglądarkowe | uruchom aplikację, przejdź scenariusz i ścieżkę błędu |
| 6. Obraz | Dockerfile, konfiguracja startu | `docker build`, start kontenera, health check |
| 7. Czysta instalacja | zmiana zależności | `npm ci` / `dotnet restore` od zera, potem kroki 1–3 |

## 3. Zasady

- Zachowania zależnego od przeglądarki (layout, fokus, schowek, zdarzenia klawiatury) nie dowodzi jsdom — sprawdź w prawdziwej przeglądarce (`TEST-10`).
- Czerwony test, który był czerwony przed zmianą, zgłoś osobno z dowodem (`git stash` → uruchom → `git stash pop`), nie pomijaj.
- Nie poprawiaj testu po to, żeby przeszedł; ustal, czy błąd jest w teście czy w kodzie (`TEST-07`).
- Pliki zmienione tymczasowo na potrzeby weryfikacji (wyłączone auth, lokalne adresy) przywróć i potwierdź to przez `git status`.
- Skrypty i sondy pomocnicze trzymaj poza repozytorium.
- Czego nie dało się uruchomić — podaj powód i wskaż, co pozostaje niezweryfikowane.

## 4. Raport

```md
## Weryfikacja
| Krok | Komenda | Wynik |
|---|---|---|
| build backend | `...` | OK, 0 ostrzeżeń |
| testy | `...` | 412/412 |

### Niezweryfikowane
- co i dlaczego

### Błędy istniejące przed zmianą
- test — dowód
```

## Uzupełnienia projektu

Tu wpisz receptury specyficzne dla repozytorium: jak uruchomić frontend bez backendu, jak sterować przeglądarką bez instalowania dodatkowych narzędzi, jak wywołać moduł poza API, gdzie leżą dane testowe.

- {{RECEPTURA}}
