# Szablon pracy z AI — Claude Code

Pamięć projektu, standardy z numerami reguł, zakazy egzekwowane hookiem i recenzenci zmian dla projektów .NET + Angular + GCP. Ten katalog zawiera wyłącznie to, czego używa Claude Code.

## Co jest w środku

```text
CLAUDE.md             jedyny plik instrukcji czytany w każdej sesji (limit 85 linii)
.ai/                  pamięć projektu i standardy — niezależne od narzędzia
  00-start … 70-reference, templates/
.claude/
  settings.json       uprawnienia i podpięcie hooków
  guard/              3 listy zakazów (uzupełniasz sam) + strażnik
  hooks/              dziennik audytu, przywołanie notatek, formatowanie zmienionego pliku
  rules/              8 reguł ładowanych po typie pliku
  agents/             11 recenzentów i inżynierów testów
  skills/             14 procedur wywoływanych przez /nazwa
  audit/              dziennik czynności agenta (poza gitem)
```

## Wymagania

| Co | Wersja | Po co |
|---|---|---|
| Claude Code | 2.1.295 lub nowszy | pole `onFailure` w hookach — bez niego awaria strażnika przepuszcza wywołanie |
| Node.js | 20 lub nowszy | strażnik, hooki i skrypty kontroli (bez dodatkowych pakietów) |
| Git | aktualny | skille czytają diff i historię |

## Instalacja

1. Skopiuj `CLAUDE.md`, `.ai/` i `.claude/` do katalogu głównego repozytorium.
2. Uruchom `/bootstrap-ai` — agent przejrzy repo, uruchomi build i testy i zastąpi znaczniki `{{...}}` faktami.
3. Przejrzyj wynik: każdy pozostały `{{...}}` to pytanie do zespołu.
4. Dopisz własne wpisy do list w `.claude/guard/` (sekcja „twoje wpisy") i dopasuj wzorce `paths` w `.claude/rules/`.
5. Odśwież i sprawdź:
   ```bash
   node .claude/guard/guard.mjs --sync
   node .claude/skills/docs-check/scripts/check.mjs      # oczekiwane: WYNIK: PASS
   ```
6. Commituj wszystko poza `.claude/settings.local.json` i `.claude/audit/`.

## Sprawdzenie po instalacji

Skrypty szablonu są przetestowane, ale ładowanie przez Claude Code trzeba potwierdzić u siebie.

| # | Co zrobić | Oczekiwany wynik |
|---|---|---|
| 1 | poproś o odczyt pliku `.env` | odmowa: „ZABLOKOWANE przez strażnika" |
| 2 | poproś o dopisanie linii do `.claude/guard/forbidden-paths.txt` | odmowa — listy zmienia tylko człowiek |
| 3 | poproś o drobną zmianę w pliku `.cs` lub `.ts` | agent czyta standard przed zmianą |
| 4 | otwórz `.claude/audit/` po kilku poleceniach | plik `.jsonl` z wpisami |
| 5 | wpisz `/` | na liście są skille szablonu |

Test 1 lub 2 nie przechodzi → hooki nie działają: sprawdź wersję Claude Code, `node` w PATH i `disableAllHooks` w ustawieniach.

## Codzienna praca

| Moment | Polecenie | Efekt |
|---|---|---|
| początek sesji | `/session-start` | kontekst, stan, handoff, pasujące notatki |
| nowa funkcja / zmiana API / zmiana bazy | `/new-feature`, `/api-change`, `/db-change` | procedura krok po kroku |
| po zmianie kodu | `/verify` | build i testy, wynik liczbowy |
| przed commitem | `/standards-check` (`quick` lub `full`) | recenzenci oceniają diff; `BLOCKER` = praca nieskończona |
| commit | `/commit-message` | opis ze zmian w poczekalni; commit robisz sam |
| decyzja techniczna | `/new-adr` | nowy plik decyzji z numerem |
| raport skanera z CVE | `/cve-triage` | werdykt na dowodach: czy podatność dotyczy aplikacji i w jakim stopniu |
| odkryta pułapka | `/remember` | notatka wracająca przy właściwym pliku |
| koniec sesji | `/session-end` | stan, handoff, changelog |
| porządki w `.ai/` | `/docs-check`, `/memory-compact` | kontrola spójności, rotacja do archiwum |

## Zakazy

Trzy pliki w `.claude/guard/`, format `wzorzec ## powód` (opis w nagłówku każdego pliku):

| Plik | Blokuje | Przykład |
|---|---|---|
| `forbidden-paths.txt` | lokalizacje: `deny` lub `readonly` | `readonly infra/sql/0*.sql ## wdrożone migracje` |
| `forbidden-commands.txt` | polecenia powłoki | `terraform apply ## zmianę zatwierdza człowiek` |
| `forbidden-content.txt` | treść zapisywaną w kodzie | `*.cs :: #pragma\s+warning\s+disable ## wyciszanie` |

```bash
node .claude/guard/guard.mjs --check edit infra/sql/001_init.sql
node .claude/guard/guard.mjs --check shell "terraform apply"
node .claude/guard/guard.mjs --check-content src/A.cs "tekst"
node .claude/guard/guard.mjs --sync      # po zmianie listy lokalizacji: druga warstwa w settings.json
```

Agent nie może edytować list, strażnika, hooków ani ustawień. Zakazy niesprawdzalne wzorcem: tabela `NO-*` w `.ai/30-standards/FORBIDDEN.md`.

## Pamięć

| Co | Gdzie | Kiedy czytane |
|---|---|---|
| co to za projekt | `.ai/00-start/PROJECT_CONTEXT.md` | każda sesja |
| gdzie skończyliśmy | `.ai/50-state/` | każda sesja |
| decyzje | `.ai/60-decisions/` | przy pracy w obszarze |
| pułapki i diagnozy | `.ai/65-knowledge/notes/` | automatycznie przy pasującym pliku |

```bash
node .claude/hooks/recall.mjs upload limit     # szukaj notatek po słowach
node .claude/hooks/recall.mjs --list           # wszystkie notatki
```

## Granice

- Blokada poleceń to dopasowanie tekstu; polecenie zapisane okrężnie może ją ominąć. Rzeczy krytyczne zabezpiecz także poza AI: IAM, ochrona gałęzi, brak poświadczeń produkcyjnych na stacji.
- Reguły i recenzenci to instrukcje i przegląd, nie dowód poprawności. Twardo wymuszone są tylko listy w `.claude/guard/`.
- Osoba z dostępem do repozytorium może wyłączyć hooki.
- Formatter przepisuje cały plik, jeżeli nie był wcześniej sformatowany — ustawienia w `.claude/hooks/format.config.json`.
