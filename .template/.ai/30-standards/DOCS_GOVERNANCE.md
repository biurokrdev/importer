# Zasady utrzymania `.ai/`

> Pamięć, której nie da się przeczytać na starcie sesji, nie jest pamięcią. Egzekwuje `docs-keeper`; rotację wykonuje `/memory-compact`.

## Reguły

| ID | Reguła |
|---|---|
| DOC-01 | **Jedno źródło prawdy na fakt.** Wersje i komendy tylko w `TECH_STACK.md`; tryb pracy i format raportu tylko w `AGENT_WORKFLOW.md`; definicje tylko w `GLOSSARY.md`. Pozostałe pliki linkują, nie kopiują. |
| DOC-02 | Każdy plik należy do jednej grupy wg tempa zmian: reguły (`30`), stan (`50`), decyzje (`60`), notatki (`65`), analizy (`70`). Nie dopisuj stanu do pliku z regułami. |
| DOC-03 | Pliki żywe mają **budżet rozmiaru** (tabela niżej). Przekroczenie = rotacja w tej samej sesji. |
| DOC-04 | Jeden ADR = jeden plik `60-decisions/ADR-NNNN-slug.md`; indeks w `60-decisions/README.md`. ADR się nie edytuje merytorycznie — zastępuje się nowym (`Superseded by`). |
| DOC-05 | Dokument w `70-reference/` ma nagłówek: cel, data snapshotu, status (`aktualny` / `historyczny`), powiązane ADR. Po zamknięciu tematu oznacz `historyczny`. |
| DOC-06 | Nowy plik w `.ai/` wymaga wpisu w `INDEX.md` („kiedy czytać"). Plik bez wpisu nie istnieje dla agenta. |
| DOC-07 | Dokumentacja opisuje stan faktyczny. „Do potwierdzenia" trafia do `RISKS_ASSUMPTIONS.md` z ID, nie zostaje w tekście na zawsze. |
| DOC-08 | Wpis stanu i handoffu to wynik, lokalizacja i następny krok — nie dziennik debugowania. Narrację diagnozy zapisz w ADR (kontekst) albo pomiń. |
| DOC-09 | Bez sekretów, danych osobowych i prawdziwych nazw klientów w `.ai/`. |
| DOC-10 | Eksporty dla innych systemów (Confluence, prezentacje), binaria i pliki tymczasowe nie należą do `.ai/`. |
| DOC-11 | Gdy kod i dokumentacja się różnią, kod wygrywa, a dokument jest poprawiany w tej samej sesji. |

## Budżety

| Plik | Limit | Co robić po przekroczeniu |
|---|---|---|
| `AGENTS.md` | 70 linii | przenieś szczegóły do `.ai/` — plik jest w kontekście każdej sesji |
| `CLAUDE.md` | 30 linii | tylko rzeczy specyficzne dla Claude Code; reszta w `AGENTS.md` |
| `00-start/PROJECT_CONTEXT.md` | 80 linii | przenieś do plików obszarowych |
| `50-state/CURRENT_STATE.md` | 100 linii | usuń wpisy starsze niż bieżący temat; historia jest w changelogu |
| `50-state/TASK_HANDOFF.md` | 80 linii, maks. 3 otwarte wątki | zamknięte wątki usuń (są w changelogu) |
| `50-state/CHANGELOG.md` | bieżący kwartał, do 400 linii | przenieś starsze do `50-state/archive/CHANGELOG-RRRR-Qn.md` |
| `50-state/RISKS_ASSUMPTIONS.md` | tylko pozycje `Open` | zamknięte przenieś do `archive/RISKS-closed.md` |
| plik w `30-standards/` | 150 linii | podziel tematycznie |
| notatka w `65-knowledge/notes/` | 40 linii | wydziel materiał do `70-reference/`; liczba notatek jest nieograniczona |
| ADR | 80 linii | materiał dowodowy przenieś do `70-reference/` |
| `INDEX.md` | 100 linii | scal wpisy referencyjne |

## Dwie półki pamięci

| Półka | Pliki | Czytana | Rozmiar |
|---|---|---|---|
| **gorąca** | `AGENTS.md`, `PROJECT_CONTEXT.md`, `CURRENT_STATE.md`, `TASK_HANDOFF.md` | w każdej sesji | twarde budżety — im mniejsza, tym tańsza każda sesja |
| **zimna** | `65-knowledge/notes/`, `60-decisions/`, `70-reference/`, `50-state/archive/` | na żądanie, po jednolinijkowym opisie | bez limitu liczby plików |

Wiedza, która ma przetrwać, idzie na półkę zimną. Półka gorąca odpowiada tylko na pytania „co to za projekt" i „gdzie skończyliśmy". `/docs-check` podaje szacowany koszt startu w tokenach.

## Format wpisów żywych

- **Changelog:** `## RRRR-MM-DD — tytuł` + `Changed` / `Verified` / `Notes`, do 12 linii na wpis.
- **Stan:** co działa, co jest w toku, co jest zepsute — bez historii.
- **Handoff:** gdzie skończono, co dalej, czego nie ruszać, jak zweryfikować.

## Kiedy uruchomić `/memory-compact`

Gdy którykolwiek plik przekracza budżet, na koniec kwartału albo gdy start sesji wymaga czytania pliku w kawałkach.
