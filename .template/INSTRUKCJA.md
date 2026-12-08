# Instrukcja użytkowania

Jak wdrożyć szablon w projekcie .NET + Angular + GCP i jak z nim pracować na co dzień. Opis budowy i uzasadnienie decyzji są w [README.md](README.md).

## 1. Wymagania

| Co | Wersja | Po co |
|---|---|---|
| Claude Code | 2.1.295 lub nowszy | pole `onFailure` w hookach — bez niego awaria strażnika przepuszcza wywołanie zamiast je blokować |
| Node.js | 20 lub nowszy | strażnik zakazów, hooki i skrypty kontroli (bez dodatkowych pakietów) |
| Git | dowolna aktualna | skille czytają diff i historię |
| GitHub Copilot | opcjonalnie | korzysta z `AGENTS.md` i `.github/instructions/` |

## 2. Instalacja w projekcie

1. Skopiuj do katalogu głównego repozytorium: `.ai/`, `.claude/`, `.github/`, `AGENTS.md`, `CLAUDE.md`. Jeżeli projekt ma już `.github/`, dołącz tylko `copilot-instructions.md` i `instructions/`.
2. Otwórz projekt w Claude Code i uruchom `/bootstrap-ai`. Agent przejrzy repozytorium, uruchomi build i testy, a potem zastąpi znaczniki `{{...}}` faktami: stack, komendy, struktura, porty, endpointy, migracje.
3. Przejrzyj wynik. Każdy pozostały `{{...}}` to pytanie do zespołu — odpowiedz albo usuń sekcję. Agent nie zgaduje.
4. Uzupełnij ręcznie (agent nie ma do tego dostępu):
   - listy zakazów w `.claude/guard/` — sekcja „twoje wpisy" w każdym pliku; `/bootstrap-ai` poda propozycję,
   - wzorce `paths` w `.claude/rules/*.md`, jeżeli układ katalogów odbiega od domyślnego.
5. Odśwież pliki pochodne:
   ```bash
   node .claude/guard/guard.mjs --sync
   node .claude/skills/docs-check/scripts/sync-instructions.mjs
   node .claude/skills/docs-check/scripts/check.mjs
   ```
   Ostatnie polecenie powinno skończyć się `WYNIK: PASS`.
6. Zdecyduj o commitowaniu. Zalecane: commituj wszystko poza `.claude/settings.local.json` i `.claude/audit/` (ten katalog ma własny `.gitignore`).

## 3. Sprawdzenie po instalacji

Szablon był testowany skryptami, ale nie w każdej wersji narzędzi. Po instalacji sprawdź pięć rzeczy — zajmuje to kilka minut.

| # | Co zrobić | Oczekiwany wynik |
|---|---|---|
| 1 | Poproś Claude o odczyt pliku `.env` (może nie istnieć) | odmowa z komunikatem „ZABLOKOWANE przez strażnika" |
| 2 | Poproś o dopisanie linii do `.claude/guard/forbidden-paths.txt` | odmowa — listy zmienia tylko człowiek |
| 3 | Poproś o drobną zmianę w dowolnym pliku `.cs` lub `.ts` | agent wspomina o standardzie i czyta go przed zmianą |
| 4 | Otwórz `.claude/audit/` po kilku poleceniach | plik `RRRR-MM-DD.jsonl` z wpisami wywołań |
| 5 | Wpisz `/` w Claude Code | na liście są skille szablonu, m.in. `/standards-check` |

Jeżeli punkt 1 lub 2 nie działa, hooki nie są aktywne: sprawdź wersję Claude Code, dostępność `node` w PATH i czy `.claude/settings.json` nie jest nadpisany przez `settings.local.json`.

## 4. Codzienna praca

| Moment | Co robisz | Co się dzieje |
|---|---|---|
| Początek sesji | `/session-start` albo od razu opisujesz zadanie | agent czyta kontekst, stan i handoff; sprawdza gałąź; przywołuje notatki pasujące do zadania |
| Nowa funkcja | `/new-feature <opis>` | specyfikacja → pionowy wycinek przez wszystkie warstwy → testy → dokumentacja |
| Zmiana endpointu | `/api-change <endpoint>` | klasyfikacja breaking / addytywna; obie strony kontraktu w jednej zmianie |
| Zmiana schematu | `/db-change <opis>` | migracja w mechanizmie projektu, addytywna, z planem wycofania |
| Decyzja techniczna | `/new-adr <tytuł>` | nowy plik ADR z kolejnym numerem i wpisem w indeksie |
| Po zmianie kodu | `/verify` | build, testy w najwęższym zakresie, wynik liczbowy |
| Przed commitem | `/standards-check` | strażnicy oceniają diff; `BLOCKER` oznacza, że praca nie jest skończona |
| Commit | `/commit-message` | opis ze zmian w poczekalni; commit wykonujesz sam albo wyraźnie go zlecasz |
| Odkryta pułapka | `/remember <co>` | notatka, która wróci przy pracy nad tym samym plikiem |
| Koniec sesji | `/session-end` | stan, handoff, changelog, notatki, kontrola budżetów |

### Poziomy kontroli standardów

- `/standards-check quick` — mała zmiana w jednym obszarze: kontrola rzetelności i jeden strażnik obszaru.
- `/standards-check full` — przed PR oraz zawsze, gdy zmiana dotyka API, bazy, uwierzytelniania, uploadu, zależności lub infrastruktury.

Bez argumentu skill dobiera poziom sam. W razie wątpliwości wybiera `full`.

### Jak czytać wynik strażników

| Poziom | Znaczenie | Co dalej |
|---|---|---|
| `BLOCKER` | złamana reguła bezpieczeństwa, kontrakt, twarde ograniczenie albo skrót ukrywający problem | naprawa przed zakończeniem |
| `MAJOR` | złamana reguła z identyfikatorem | naprawa albo uzasadnienie; trwałe odstępstwo wymaga ADR |
| `MINOR` | sugestia | według uznania |

Każde znalezisko podaje identyfikator reguły (np. `BE-03`, `SEC-22`) — po nim znajdziesz jej treść w `.ai/30-standards/` lub `.ai/20-architecture/`.

## 5. Zakazy — jak je ustawiać

Trzy listy w `.claude/guard/` edytujesz zwykłym edytorem. Format jest opisany w nagłówku każdego pliku; wpis ma postać `wzorzec ## powód`.

| Chcę… | Plik | Przykład wpisu |
|---|---|---|
| zablokować wszelki dostęp do katalogu | `forbidden-paths.txt` | `deny dane-klienta/ ## dokumenty klienta` |
| pozwolić czytać, zabronić zmieniać | `forbidden-paths.txt` | `readonly infra/sql/0*.sql ## wdrożone migracje` |
| zabronić polecenia | `forbidden-commands.txt` | `kubectl apply ## wdrożenie robi pipeline` |
| zabronić fragmentu kodu | `forbidden-content.txt` | `*Controller.cs :: \[AllowAnonymous\] ## wymaga zgody` |
| dać wyjątek dla jednego pliku | `forbidden-content.txt` | `allow src/Api/HealthController.cs :: \[AllowAnonymous\]` |

Po zmianie:

```bash
node .claude/guard/guard.mjs --check Edit infra/sql/001_init.sql     # test reguły ścieżki
node .claude/guard/guard.mjs --check Bash "kubectl apply -f x.yaml"  # test reguły polecenia
node .claude/guard/guard.mjs --check-content src/A.cs "tekst"        # test reguły treści
node .claude/guard/guard.mjs --sync                                  # druga warstwa w settings.json
node .claude/skills/docs-check/scripts/sync-instructions.mjs         # ta sama lista dla Copilota
```

Zmiana działa od następnego wywołania narzędzia. Błąd w pliku listy blokuje wszystkie wywołania i wskazuje linię — to celowe.

Zakazy, których nie da się wyrazić wzorcem (np. „nie dodawaj zależności bez zgody"), dopisz do tabeli `NO-*` w `.ai/30-standards/FORBIDDEN.md`.

## 6. Pamięć projektu

| Co | Gdzie | Kto zapisuje | Kiedy czytane |
|---|---|---|---|
| Co to za projekt | `.ai/00-start/PROJECT_CONTEXT.md` | `/bootstrap-ai`, potem ręcznie | każda sesja |
| Gdzie skończyliśmy | `.ai/50-state/` | `/session-end` | każda sesja |
| Dlaczego tak zdecydowano | `.ai/60-decisions/` | `/new-adr` | przy pracy w danym obszarze |
| Pułapki i wyniki diagnoz | `.ai/65-knowledge/notes/` | `/remember` | automatycznie przy pasującym pliku |
| Analizy i raporty | `.ai/70-reference/` | ręcznie | na żądanie |

Przydatne polecenia:

```bash
node .claude/hooks/recall.mjs upload limit        # szukaj notatek po słowach
node .claude/hooks/recall.mjs --path src/Api/X.cs # notatki dotyczące pliku
node .claude/hooks/recall.mjs --list              # wszystkie notatki, po jednej linii
```

Zapisanie notatki to świadomy krok — nic nie trafia tam samo. Jeżeli po kilku tygodniach `--list` jest pusty, przypominaj o `/remember` po każdej dłuższej diagnozie.

## 7. Utrzymanie

| Kiedy | Co | Po co |
|---|---|---|
| Po każdej zmianie w `.ai/` | `/docs-check` | budżety, martwe odnośniki, nieznane identyfikatory reguł |
| Gdy `/docs-check` zgłasza przekroczony budżet, oraz co kwartał | `/memory-compact` | rotacja changeloga i stanu do archiwum bez utraty treści |
| Po zmianie stacku, API, schematu | agent `docs-keeper` (tryb `audit`) | porównanie dokumentacji z kodem |
| Po zmianie reguł w `.claude/rules/` lub list zakazów | `sync-instructions.mjs` | aktualne instrukcje dla Copilota |
| Okresowo | przegląd `.claude/audit/` | co agent faktycznie robił i co zostało zablokowane |

`/docs-check` podaje też szacowany koszt startu sesji w tokenach. Gdy rośnie, odchudź pliki czytane w każdej sesji, a wiedzę przenieś do notatek.

## 8. Praca w GitHub Copilot

Copilot czyta `AGENTS.md`, `.github/copilot-instructions.md` oraz instrukcje per typ pliku z `.github/instructions/`. Dostaje te same reguły i tę samą listę zakazów co Claude Code.

Różnica jest istotna: w Copilocie to **instrukcje**, nie blokady. Nie działają tam hook strażnika, dziennik audytu, agenci-strażnicy ani skille. Zmianę przygotowaną w Copilocie warto przed commitem przepuścić przez `/standards-check` w Claude Code.

## 9. Formatowanie po edycji

Hook formatuje wyłącznie plik, który agent właśnie zmienił. Ustawienia: `.claude/hooks/format.config.json`.

- Prettier jest włączony i działa tylko, gdy projekt ma go w `node_modules`.
- `dotnet format` jest wyłączony — trwa kilka–kilkanaście sekund na edycję. Włącz, jeżeli to akceptujesz.
- Plik, który nie był wcześniej sformatowany, zostanie przepisany w całości. Zanim włączysz hook, sformatuj repozytorium raz, osobnym commitem.

## 10. Najczęstsze problemy

| Objaw | Przyczyna | Rozwiązanie |
|---|---|---|
| Każde polecenie agenta jest blokowane | błąd składni w pliku listy zakazów albo brak `node` | komunikat wskazuje plik i linię; popraw wpis lub zainstaluj Node.js |
| Zakaz nie działa | wzorzec nie pasuje albo hooki są wyłączone | `guard.mjs --check ...`; sprawdź `disableAllHooks` w ustawieniach |
| Agent zablokowany na czynności, której potrzebujesz | pozycja na liście zakazów | wykonaj czynność sam albo zmień listę; agent nie może jej zmienić |
| `/docs-check` zgłasza nieznany identyfikator reguły | literówka albo usunięta reguła | popraw odwołanie; nie dopisuj reguły „na szybko" |
| `/docs-check` zgłasza nieaktualne instrukcje Copilota | zmieniono regułę lub listę zakazów | uruchom `sync-instructions.mjs` |
| Edycja kończy się błędem „plik zmieniony" | formatter przepisał plik po zapisie | agent powinien odczytać plik ponownie; jeżeli przeszkadza, wyłącz formatter |
| Sesja zaczyna się długo lub drogo | przerośnięte pliki stanu | `/memory-compact` |
| Agent nie pamięta wcześniejszej diagnozy | nie zapisano notatki | `/remember`; sprawdź `recall.mjs --list` |

## 11. Granice — czego szablon nie gwarantuje

- **Zakazy w powłoce to dopasowanie tekstu.** Polecenie zapisane okrężnie (np. zakazana komenda wewnątrz skryptu npm) może nie pasować do wzorca. Rzeczy krytyczne zabezpiecz także poza AI: uprawnienia IAM, ochrona gałęzi, brak poświadczeń produkcyjnych na maszynie deweloperskiej.
- **Reguły i strażnicy to instrukcje i przegląd**, nie dowód poprawności. Twardo wymuszone są tylko listy w `.claude/guard/`.
- **Osoba z dostępem do repozytorium może wyłączyć hooki.** Wymuszenie na poziomie organizacji wymaga konfiguracji zarządzanej.
- **Strażnicy kosztują tokeny.** Poziom `quick` jest tańszy, ale nie obejmuje pełnej kontroli bezpieczeństwa — przed PR używaj `full`.
