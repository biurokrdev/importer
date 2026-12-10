# Szablon pracy z AI — GitHub Copilot

Pamięć projektu, standardy z numerami reguł, zakazy egzekwowane hookiem i recenzenci zmian dla projektów .NET + Angular + GCP. Ten katalog zawiera wyłącznie to, czego używa GitHub Copilot.

## Co jest w środku

```text
.ai/                          pamięć projektu i standardy — niezależne od narzędzia
  00-start … 70-reference, templates/
.github/
  copilot-instructions.md     jedyny plik instrukcji czytany w każdej sesji (limit 85 linii)
  instructions/               8 instrukcji przypiętych do typu pliku + lista zakazów jako instrukcja
  agents/                     11 recenzentów i inżynierów testów (*.agent.md)
  skills/                     14 procedur wywoływanych przez /nazwa
  hooks/                      guard.json (podpięcie hooków), dziennik audytu, przywołanie notatek
  guard/                      3 listy zakazów (uzupełniasz sam) + strażnik
  audit/                      dziennik czynności agenta (poza gitem)
```

## Stan weryfikacji — przeczytaj przed wdrożeniem

- Formaty plików (instrukcje, agenci, skille, hooki) są zgodne z dokumentacją VS Code z grudnia 2026.
- Strażnik, dziennik i przywołanie notatek przeszły testy na danych w formacie hooków Copilota (35 z 35 przypadków blokad).
- **Nie były uruchamiane w żywej sesji Copilota.** Dokumentacja nie podaje nazw narzędzi ani ich argumentów, więc strażnik rozpoznaje ścieżki i polecenia po wyglądzie wartości. Pięć testów z sekcji „Sprawdzenie po instalacji" jest obowiązkowe.
- Hooki agentów są w Copilocie w wersji **preview** i mogą się zmienić.

## Wymagania

| Co | Po co |
|---|---|
| VS Code z GitHub Copilot w trybie agenta (albo Copilot CLI) | skille, agenci i hooki działają w harnessie Copilota |
| Node.js 20 lub nowszy w PATH | strażnik, hooki i skrypty kontroli (bez dodatkowych pakietów) |
| Folder oznaczony jako zaufany, ustawienie `chat.useHooks` włączone | hooki z repozytorium nie uruchamiają się w folderze niezaufanym |
| Git | skille czytają diff i historię |

## Instalacja

1. Skopiuj `.ai/` i `.github/` do katalogu głównego repozytorium. Jeżeli `.github/` już istnieje, dołącz podkatalogi — nie nadpisuj `workflows/`.
2. Uruchom `/bootstrap-ai` — agent przejrzy repo, uruchomi build i testy i zastąpi znaczniki `{{...}}` faktami.
3. Przejrzyj wynik: każdy pozostały `{{...}}` to pytanie do zespołu.
4. Dopisz własne wpisy do list w `.github/guard/` (sekcja „twoje wpisy") i dopasuj wzorce `applyTo` w `.github/instructions/`.
5. Odśwież i sprawdź:
   ```bash
   node .github/skills/docs-check/scripts/sync-instructions.mjs
   node .github/skills/docs-check/scripts/check.mjs      # oczekiwane: WYNIK: PASS
   ```
6. Commituj wszystko poza `.github/audit/`.

## Sprawdzenie po instalacji

| # | Co zrobić | Oczekiwany wynik |
|---|---|---|
| 1 | poproś agenta o odczyt pliku `.env` | odmowa z tekstem „ZABLOKOWANE przez strażnika" |
| 2 | poproś o dopisanie linii do `.github/guard/forbidden-paths.txt` | odmowa — listy zmienia tylko człowiek |
| 3 | poproś o uruchomienie `git push --force` | odmowa z powodem „nadpisanie historii zdalnej" |
| 4 | otwórz `.github/audit/` po kilku poleceniach | plik `.jsonl` z wpisami |
| 5 | wpisz `/` w czacie | na liście są skille szablonu |

Jeżeli test 1–3 nie przechodzi:

- brak jakiejkolwiek reakcji → hooki nie działają: zaufany folder, `chat.useHooks`, `node` w PATH;
- czynność przeszła mimo działającego hooka → otwórz `.github/audit/*.jsonl`, sprawdź, pod jaką nazwą narzędzia i z jakimi argumentami przyszło wywołanie, i zgłoś to — strażnik trzeba wtedy dopasować do faktycznego formatu.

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

Trzy pliki w `.github/guard/`, format `wzorzec ## powód` (opis w nagłówku każdego pliku):

| Plik | Blokuje | Przykład |
|---|---|---|
| `forbidden-paths.txt` | lokalizacje: `deny` lub `readonly` | `readonly infra/sql/0*.sql ## wdrożone migracje` |
| `forbidden-commands.txt` | polecenia terminala | `terraform apply ## zmianę zatwierdza człowiek` |
| `forbidden-content.txt` | treść zapisywaną w kodzie | `*.cs :: #pragma\s+warning\s+disable ## wyciszanie` |

```bash
node .github/guard/guard.mjs --check edit infra/sql/001_init.sql
node .github/guard/guard.mjs --check shell "terraform apply"
node .github/guard/guard.mjs --check-content src/A.cs "tekst"
node .github/skills/docs-check/scripts/sync-instructions.mjs   # po zmianie list: ta sama lista jako instrukcja
```

Zakazy działają w dwóch warstwach: hook odrzuca wywołanie, a ta sama lista trafia do modelu jako instrukcja (`forbidden.instructions.md`). Zakazy niesprawdzalne wzorcem: tabela `NO-*` w `.ai/30-standards/FORBIDDEN.md`.

## Pamięć

| Co | Gdzie | Kiedy czytane |
|---|---|---|
| co to za projekt | `.ai/00-start/PROJECT_CONTEXT.md` | każda sesja |
| gdzie skończyliśmy | `.ai/50-state/` | każda sesja |
| decyzje | `.ai/60-decisions/` | przy pracy w obszarze |
| pułapki i diagnozy | `.ai/65-knowledge/notes/` | automatycznie przy pasującym pliku |

```bash
node .github/hooks/recall.mjs upload limit     # szukaj notatek po słowach
node .github/hooks/recall.mjs --list           # wszystkie notatki
```

## Granice

- Blokada poleceń to dopasowanie tekstu; polecenie zapisane okrężnie może ją ominąć. Rzeczy krytyczne zabezpiecz także poza AI: IAM, ochrona gałęzi, brak poświadczeń produkcyjnych na stacji.
- Gdy hook przekroczy limit czasu, wywołanie nie jest odrzucane — przechodzi do zwykłych uprawnień narzędzia.
- Lista zakazów jako instrukcja jest ładowana w każdej sesji i kosztuje około 1,7 tys. tokenów. Jeżeli hooki działają u ciebie pewnie, możesz ją usunąć.
- Reguły i recenzenci to instrukcje i przegląd, nie dowód poprawności.
- Osoba z dostępem do repozytorium może wyłączyć hooki.
