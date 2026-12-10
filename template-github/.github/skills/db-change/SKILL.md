---
name: db-change
description: Bezpieczna zmiana modelu danych - migracja w mechanizmie obowiązującym w projekcie, addytywna i zgodna wstecz, ze zgodnym mapowaniem ORM, planem wycofania i aktualizacją dokumentacji. Użyj przed dodaniem lub zmianą tabeli, kolumny, indeksu, ograniczenia albo mapowania encji.
argument-hint: "<opis zmiany schematu>"
---

# Zmiana modelu danych

## 1. Ustal mechanizm

Przeczytaj `.ai/20-architecture/DATABASE.md`. Pole **„Mechanizm migracji"** rozstrzyga, jak wolno zmieniać schemat (`DB-01`). Nie używaj innego mechanizmu — w szczególności nie generuj migracji ORM w projekcie prowadzonym skryptami SQL i odwrotnie.

## 2. Zaprojektuj jako expand → migrate → contract

| Potrzeba | Bezpieczna sekwencja |
|---|---|
| nowa kolumna wymagana | dodaj jako nullable lub z wartością domyślną → backfill → `NOT NULL` w kolejnym wdrożeniu |
| zmiana nazwy kolumny | dodaj nową → zapisuj do obu → przenieś dane → przełącz odczyt → usuń starą w kolejnym wdrożeniu |
| zmiana typu | nowa kolumna + backfill + przełączenie |
| usunięcie kolumny / tabeli | najpierw wdrożenie kodu, który jej nie używa; usunięcie później |
| indeks na dużej tabeli | tryb nieblokujący (`DB-05`) |

Stara wersja aplikacji musi działać na nowym schemacie (`DB-02`) — to warunek wdrożenia bez przestoju i rollbacku.

## 3. Napisz migrację

- Nazwa i numeracja zgodne z istniejącymi; nie edytuj migracji wdrożonych (`DB-03`).
- Idempotentna, jeżeli mechanizm tego wymaga (`IF NOT EXISTS`).
- W nagłówku komentarz: cel, wpływ na istniejące dane, szacowany czas na dużej tabeli, sposób wycofania (`DB-06`).
- Czas w `timestamptz`, enumy z jawnym mapowaniem (`DB-12`).

## 4. Zsynchronizuj kod

Konfiguracja encji musi odpowiadać migracji co do nazwy, typu, długości, nullowalności, wartości domyślnej i indeksów. Zaktualizuj repozytoria i projekcje; sprawdź zapytania dotknięte zmianą pod kątem `DB-07`–`DB-11`.

## 5. Zweryfikuj

Operacje na bazie wykonuj wyłącznie lokalnie. Na bazie współdzielonej lub chmurowej — tylko na wyraźne polecenie użytkownika.

1. Migracja na **czystej** bazie lokalnej (pełna sekwencja od zera).
2. Migracja na bazie **z danymi** w stanie sprzed zmiany.
3. Ponowne uruchomienie — brak błędu (idempotencja / wersjonowanie).
4. Build + testy jednostkowe i integracyjne.
5. Agent `database-reviewer` na diffie — oczekiwany `PASS`.

## 6. Dokumentacja i wdrożenie

- `DATABASE.md`: rejestr migracji, tabela, reguły szczególne.
- `40-operations/RUNBOOK.md` lub pipeline: jak i kiedy migracja jest nakładana na środowiska (`DB-13`, `OPS-10`).
- Ryzyko dla danych → `50-state/RISKS_ASSUMPTIONS.md`.
- Zmiana wieloetapowa: zapisz pozostałe etapy (contract) w `TASK_HANDOFF.md`, żeby nie zginęły.
