# Baza danych

> Czytaj przy zmianie modelu danych, migracji i zapytań. Reguły `DB-*` egzekwuje `database-reviewer`.

## Fakty

| Obszar | Wartość |
|---|---|
| Silnik | {{PostgreSQL — wersja w TECH_STACK.md}} |
| Dostęp | {{EF Core / Dapper}} — `{{DbContext}}` w `{{ścieżka}}` |
| **Mechanizm migracji** | **{{EF Migrations / ręczny SQL w `infra/sql/` / inne narzędzie}}** — jedyny dozwolony |
| Katalog migracji | `{{ścieżka}}` |
| Konwencja nazw | {{snake_case tabel i kolumn / …}} |
| Binaria | {{poza bazą — w Cloud Storage; w bazie tylko ścieżka}} |

## Reguły

| ID | Reguła |
|---|---|
| DB-01 | Schemat zmienia się wyłącznie mechanizmem migracji wskazanym wyżej. Nie mieszaj mechanizmów. |
| DB-02 | Migracja jest addytywna i kompatybilna ze starą wersją aplikacji (expand → migrate → contract). Usunięcie lub zmiana nazwy kolumny to osobne, późniejsze wdrożenie. |
| DB-03 | Migracja jest idempotentna albo wersjonowana przez narzędzie; nigdy nie edytuj migracji już wdrożonej. |
| DB-04 | Nowa kolumna `NOT NULL` ma wartość domyślną albo backfill w tej samej migracji. |
| DB-05 | Operacje blokujące duże tabele (indeks, zmiana typu) wykonuj w trybie nieblokującym ({{`CREATE INDEX CONCURRENTLY`}}). |
| DB-06 | Każda migracja opisuje wpływ na istniejące dane i sposób wycofania. |
| DB-07 | Odczyty bez modyfikacji: `AsNoTracking()` + projekcja do DTO. Bez `SELECT *` encji z kolekcjami „na zapas". |
| DB-08 | Żadnych zapytań w pętli (N+1). Żadnej materializacji przed filtrowaniem (`ToList()` przed `Where`). |
| DB-09 | SQL tylko parametryzowany. Żadnej konkatenacji wejścia użytkownika. |
| DB-10 | Kolumny używane w `WHERE` / `ORDER BY` / kluczach obcych na listach mają indeks; lista bez limitu wymaga uzasadnienia. |
| DB-11 | Spójność wielu zapisów = jedna transakcja; współbieżność rozwiązana jawnie (token wersji / blokada), nie „ostatni wygrywa" przez przypadek. |
| DB-12 | Znaczniki czasu w UTC (`timestamptz`). Enumy w bazie jako tekst lub z jawnym mapowaniem — nigdy niejawny `int`. |
| DB-13 | Schemat środowisk nie nakłada się sam — zmiana migracji wymaga wpisu w `40-operations/RUNBOOK.md` lub w pipeline. |

## Tabele

| Tabela | Encja | Klucz | Uwagi |
|---|---|---|---|
| `{{tabela}}` | `{{Encja}}` | `{{id}}` | {{soft delete, indeksy, relacje}} |

## Rejestr migracji

| Plik / migracja | Co robi | Idempotentna | Rusza dane |
|---|---|---|---|
| `{{001_...}}` | {{...}} | tak / nie | tak / nie |

## Dane lokalne

{{Jak postawić bazę lokalnie i zasilić danymi testowymi — link do `40-operations/LOCAL_DEV.md`}}

## Checklist przed zmianą modelu

- [ ] Migracja w dozwolonym mechanizmie, addytywna.
- [ ] Mapowanie ORM zgodne z migracją (typy, długości, nullowalność, nazwy).
- [ ] Stara wersja aplikacji działa na nowym schemacie.
- [ ] Opisany rollback i wpływ na dane.
- [ ] Rejestr migracji i tabela wyżej zaktualizowane.
