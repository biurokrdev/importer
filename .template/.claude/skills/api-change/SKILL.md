---
name: api-change
description: Bezpieczna zmiana kontraktu REST - klasyfikuje zmianę jako breaking lub addytywną, prowadzi aktualizację DTO backendu, typów i serwisów Angulara, testów i katalogu endpointów w jednej spójnej zmianie. Użyj przed modyfikacją endpointu, DTO, walidacji requestu, statusów HTTP lub formatu błędu.
argument-hint: "<endpoint lub opis zmiany>"
---

# Zmiana API

## 1. Stan obecny

1. Przeczytaj `.ai/20-architecture/API_CONTRACTS.md` (reguły `API-*`, wpis endpointu).
2. Odczytaj z kodu faktyczny kontrakt: trasa, DTO, walidator, statusy, polityka autoryzacji.
3. Znajdź **wszystkich** konsumentów: serwisy i typy w Angularze, inne usługi i integratorzy w repo, testy integracyjne, dokumentacja dla integratorów.

## 2. Klasyfikacja

| Zmiana | Klasyfikacja |
|---|---|
| nowe pole opcjonalne w odpowiedzi lub requeście, nowy endpoint | addytywna |
| usunięcie / zmiana nazwy / typu / znaczenia pola | **breaking** |
| nowe pole wymagane w requeście, zaostrzona walidacja | **breaking** |
| zmiana statusu HTTP, kodu lub formatu błędu | **breaking** |
| zmiana autoryzacji, paginacji, sortowania domyślnego, serializacji | **breaking** |

Zmiana breaking: zatrzymaj się i przedstaw użytkownikowi opcje — (a) wersja addytywna z okresem przejściowym (nowe pole obok starego, stare oznaczone jako wycofywane), (b) nowa wersja endpointu, (c) breaking w miejscu, gdy backend i jedyny konsument wdrażają się razem. Wybór zapisz przez `/new-adr` (`API-01`).

## 3. Implementacja — jedna zmiana, obie strony

1. Backend: DTO, walidator, handler, mapowanie błędów na stały `code` (`API-03`, `API-04`).
2. Testy backendu: kształt odpowiedzi, każdy status błędu, 401 / 403 (`TEST-08`).
3. Frontend: typ modelu, serwis data-access, obsługa nowych błędów w UI (`API-10`, `FE-03`, `FE-31`, `FE-41`).
4. Testy frontendu: spec serwisu (URL, body, mapowanie), spec komponentu dla nowych stanów.
5. Pozostali konsumenci z kroku 1.3.

## 4. Weryfikacja

- build i testy backendu oraz frontendu (macierz „Zmiana API" w `TESTING_QUALITY.md`),
- wywołanie endpointu w działającej aplikacji: sukces, błąd walidacji, brak uprawnień,
- agent `api-contract-guardian` na diffie — oczekiwany `PASS`.

## 5. Dokumentacja

Katalog endpointów w `API_CONTRACTS.md`; `FEATURES.md`, jeżeli zmienia się funkcja; wpis w changelogu z oznaczeniem `BREAKING`, gdy dotyczy; informacja dla integratorów, jeżeli API jest zewnętrzne.
