# Checklist przeglądu

Skrót dla człowieka. Pełne reguły: `30-standards/`; automatyczny przegląd: `/standards-check`.

## Rzetelność

- [ ] Poprawka usuwa przyczynę, nie objaw (`AI-01`); zmiana jest kompletna we wszystkich wystąpieniach (`AI-11`).
- [ ] Żaden test nie został usunięty, wyłączony ani osłabiony bez uzasadnienia (`AI-02`).
- [ ] Brak nowych wyciszeń, atrap i `TODO` (`AI-03`, `AI-04`); żadne zabezpieczenie nie zostało wyłączone (`AI-10`).
- [ ] Każde twierdzenie o weryfikacji ma komendę i wynik (`AI-05`); luki są nazwane (`AI-06`).

## Zakres

- [ ] Zmiana odpowiada zadaniu; brak niepowiązanego refaktoru i szumu formatowania (`CODE-01`).
- [ ] Brak nowych zależności bez uzasadnienia (`CODE-13`).

## Architektura

- [ ] Kierunek zależności zachowany (`ARCH-01`); logika we właściwej warstwie (`ARCH-03`).
- [ ] Zgodność z obowiązującymi ADR (`ARCH-10`).

## Backend

- [ ] Endpoint cienki, walidacja jawna, błędy w formacie projektu (`BE-10`–`BE-13`).
- [ ] Async do końca, `CancellationToken` przekazany (`BE-02`, `BE-03`).
- [ ] Brak encji w API (`ARCH-04`); zapytania bez N+1 (`DB-08`).

## Frontend

- [ ] Typy jawne, brak `any` (`FE-01`); komponent OnPush i skupiony (`FE-10`, `FE-11`).
- [ ] HTTP w serwisie (`FE-30`); stany loading / empty / error (`FE-15`).
- [ ] Subskrypcje sprzątane (`FE-21`); dostępność (`FE-42`).

## API i dane

- [ ] Brak zmiany breaking albo jest ADR (`API-01`); typy frontu zgodne z DTO (`API-10`).
- [ ] Migracja addytywna, z opisem rollbacku (`DB-02`, `DB-06`).

## Security

- [ ] Brak sekretów (`SEC-01`); autoryzacja po stronie serwera i per zasób (`SEC-03`, `SEC-04`).
- [ ] Nic wrażliwego w logach i błędach (`SEC-08`, `SEC-09`).
- [ ] Nowe wejście: znany przepływ danych, parametryzacja przy ujściu, limity (`SEC-20`, `SEC-22`, `SEC-25`).
- [ ] Request nie wiąże się z encją, pola uprawnień nie pochodzą od klienta (`SEC-24`); jest test negatywny (`SEC-31`).

## Jakość

- [ ] Test, który bez zmiany nie przechodzi (`TEST-01`); testy 401/403 dla nowych endpointów (`TEST-08`).
- [ ] Build i testy uruchomione — wyniki w opisie zmiany.
- [ ] `.ai/` zaktualizowane w granicach budżetów (`DOC-03`).
