---
name: new-feature
description: Prowadzi nową funkcję od specyfikacji do zweryfikowanego pionowego wycinka w .NET i Angularze - kontrakt API, domena, handler, endpoint, serwis data-access, komponent, testy, dokumentacja. Użyj, gdy użytkownik prosi o dodanie nowej funkcji, ekranu lub przypadku użycia obejmującego backend i frontend.
argument-hint: "<nazwa lub opis funkcji>"
---

# Nowa funkcja

Zasada: najpierw kontrakt i kryteria akceptacji, potem najcieńszy działający wycinek przez wszystkie warstwy, potem poszerzanie.

## 1. Zrozum i zapisz

1. Przeczytaj `.ai/10-product/PRODUCT_GOALS.md`, `FEATURES.md`, `DOMAIN.md` i `20-architecture/ARCHITECTURE.md`.
2. Znajdź w repo najbardziej podobną istniejącą funkcję — będzie wzorcem struktury, nazw i testów.
3. Wypełnij `templates/FEATURE_SPEC.md` w odpowiedzi (albo w pliku, jeżeli użytkownik o to prosi). Wymagane minimum: kryteria akceptacji, reguły biznesowe, kontrakt API, wpływ na dane, autoryzacja.
4. Zadaj pytanie tylko wtedy, gdy odpowiedź zmienia kontrakt, model danych lub autoryzację. Resztę rozstrzygnij jak w funkcji-wzorcu i zapisz jako założenie.

## 2. Zdecyduj o bramkach

- Zmiana breaking w API, nowa zależność, nowy wzorzec → ADR przed kodem (`/new-adr`).
- Zmiana schematu → procedura `/db-change`.
- Zmiana istniejącego endpointu → procedura `/api-change`.

## 3. Implementuj pionowo

Kolejność (każdy krok kompiluje się samodzielnie):

1. **Domena:** encje, value objects, reguły `BR-*` z niezmiennikami (`BE-21`, `BE-22`) + testy jednostkowe reguł.
2. **Aplikacja:** command / query, walidator, handler z `CancellationToken` (`BE-03`, `BE-13`, `BE-20`) + testy handlera.
3. **Infrastruktura:** repozytorium / klient za abstrakcją (`ARCH-05`), migracja.
4. **API:** cienki endpoint, DTO, statusy i format błędu, jawna polityka (`ARCH-02`, `API-03`–`API-07`) + testy 401 / 403 (`TEST-08`).
5. **Frontend — dane:** typy zgodne z DTO i serwis data-access (`API-10`, `FE-30`) + spec serwisu.
6. **Frontend — UI:** komponent standalone OnPush, stany loading / empty / error / success, formularz typowany, dostępność (`FE-10`, `FE-15`, `FE-40`, `FE-42`), trasa leniwa (`FE-32`) + spec komponentu.
7. **Observability:** zdarzenie biznesowe na `INFO` ze stałą nazwą (`OBS-04`).

## 4. Zweryfikuj

1. `/verify` — macierz dla zmiany API + komponent.
2. Uruchom funkcję w działającej aplikacji i przejdź kryteria akceptacji, w tym ścieżkę błędu i brak uprawnień.
3. `/standards-check`.

## 5. Udokumentuj

`FEATURES.md` (wiersz + sekcja), `DOMAIN.md` (`BR-*` z testami), `API_CONTRACTS.md` (katalog), `DATABASE.md` (rejestr migracji), `GLOSSARY.md` (nowe terminy), potem `/session-end`.

## Kryterium ukończenia

Każde kryterium akceptacji ma wskazany test lub wykonaną weryfikację ręczną z wynikiem; `/standards-check` zwraca `PASS`.
