# `.template` — wzorcowa pamięć projektu i strażnicy standardów (.NET + Angular + GCP)

Szablon do skopiowania do nowego repozytorium. Zawiera trzy rzeczy:

1. **`.ai/`** — pogrupowana dokumentacja operacyjna dla agentów AI (i ludzi).
2. **`.claude/`** — agenci pilnujący standardów, skille procesowe i bazowe uprawnienia.
3. **`AGENTS.md`** — jedyny plik instrukcji ładowany w każdej sesji; **`CLAUDE.md`** go importuje i dodaje tylko rzeczy specyficzne dla Claude Code.

## Instalacja w nowym projekcie

1. Skopiuj zawartość `.template/` do katalogu głównego repozytorium (`.ai/`, `.claude/`, `CLAUDE.md`, `AGENTS.md`).
2. Uruchom skill `/bootstrap-ai` — agent przejrzy repo i zastąpi znaczniki `{{...}}` faktami (stack, komendy, struktura, porty).
3. Przejrzyj wynik: każdy pozostały `{{...}}` to pytanie do zespołu, nie miejsce na zgadywanie.
4. Zdecyduj, czy `.ai/` i `.claude/` są commitowane. Zalecane: **tak** (pamięć wspólna dla zespołu); wyjątek to `settings.local.json`.

## Struktura

```text
AGENTS.md                       wspólne instrukcje wszystkich narzędzi (limit 70 linii)
CLAUDE.md                       import AGENTS.md + specyfika Claude Code (limit 30 linii)
.ai/
  INDEX.md                      router: „robię X → czytam Y"
  00-start/                     kontekst, workflow agenta, słownik            [stabilne]
  10-product/                   cele, domena, funkcje                         [wolno zmienne]
  20-architecture/              architektura, stack, API, baza                [wolno zmienne]
  30-standards/                 reguły z identyfikatorami (AI-01, SEC-20, BE-01…) [stabilne]
  40-operations/                lokalny dev, GCP, CI/CD, observability, runbook
  50-state/                     stan bieżący, handoff, changelog, ryzyka      [żywe, z limitem rozmiaru]
  60-decisions/                 ADR: jeden plik = jedna decyzja + indeks
  65-knowledge/                 notatki: pułapki i wyniki diagnoz — bez limitu liczby, czytane na żądanie
  70-reference/                 analizy głębokie, raporty luk, diagramy       [czytane na żądanie]
  templates/                    szablony ADR / feature / task / handoff / review / raport luk
.claude/
  settings.json                 uprawnienia przenośne (bez ścieżek maszyny) + hooki
  rules/                        reguły ładowane po typie pliku — odsyłają do standardów w .ai/
  hooks/                        dziennik audytu, formatowanie zmienionego pliku, przywołanie pamięci
  guard/                        listy zakazów utrzymywane przez człowieka + guard.mjs (hook)
  agents/                       strażnicy standardów (read-only) + wykonawcy (testy, dokumentacja)
  skills/                       procesy: start/koniec sesji, kontrola standardów, ADR, zmiana API/DB…
.github/
  copilot-instructions.md       punkt wejścia Copilota
  instructions/                 GENEROWANE z .claude/rules i list zakazów (sync-instructions.mjs)
```

## Zasady projektowe szablonu

Wynikają z analizy realnego katalogu `.ai/` po kilku miesiącach intensywnej pracy z agentami.

| Problem zaobserwowany | Reguła w szablonie |
|---|---|
| Płaski katalog (50+ plików): reguły, stan, raporty i eksporty obok siebie | Grupy numerowane wg **tempa zmian i celu**; `INDEX.md` jest routerem, nie spisem treści |
| `CURRENT_STATE.md` „krótki i aktualny" urósł do 350 KB, changelog do 550 KB | **Budżety rozmiaru** + rotacja do `50-state/archive/` (`DOC-03`, skill `/memory-compact`) |
| 133 ADR-y w jednym pliku 400 KB — nieczytelne dla agenta i dla diffów | **Jeden ADR = jeden plik**, indeks w `60-decisions/README.md` |
| Wersje stacku rozjechane między plikami (.NET 8 w jednym, .NET 10 w drugim) | **Jedno źródło prawdy** na fakt (`DOC-01`); wersje wyłącznie w `TECH_STACK.md` |
| Te same reguły (raport końcowy, lista aktualizacji) w 4 plikach | Reguła żyje w jednym pliku, reszta linkuje |
| Standardy jako proza — niemożliwe do egzekwowania | Reguły mają **ID** (`BE-07`, `SEC-03`); agenci cytują ID w znaleziskach |
| Agent pod presją „zielonego" wyniku wycisza błąd, osłabia test albo łata objaw | Reguły `AI-*` (bez skrótów) + `integrity-guardian`, który sam odtwarza build i testy i porównuje je z raportem |
| Bezpieczeństwo sprawdzane dopiero po napisaniu kodu | Reguły `SEC-20`…`SEC-33` jako nawyki przy pisaniu; `security-reviewer` przy każdej zmianie kodu |
| Zakaz zapisany w `.md` jest prośbą, którą model może złamać | Listy zakazów w `.claude/guard/` egzekwowane hookiem przed wykonaniem narzędzia; AI nie może ich edytować ani wyłączyć |
| Standard działa tylko wtedy, gdy agent sam po niego sięgnie | Reguły w `.claude/rules/` ładowane po typie pliku; ich odpowiedniki dla Copilota generowane skryptem |
| Model liczy linie i szuka martwych odnośników „na oko" | Skrypty w `/docs-check`: budżety, identyfikatory reguł, indeks, ADR, odnośniki |
| Każda sesja płaci za te same instrukcje w dwóch plikach i za ponowne odkrywanie tych samych pułapek | Jeden plik instrukcji, dwie półki pamięci, notatki przywoływane jedną linią przy właściwym pliku, pomiar kosztu startu |
| Jeden agent, zero kontroli standardów | Komplet strażników per obszar + skill `/standards-check` jako bramka |
| `settings.json` z bezwzględnymi ścieżkami jednej maszyny | Wspólne `settings.json` przenośne; reszta w `settings.local.json` |
| Raporty jednorazowe i eksporty (Confluence) w pamięci operacyjnej | `70-reference/` z nagłówkiem „snapshot z dnia"; eksporty poza `.ai/` |

## Zakazy, których AI nie może złamać

Trzy pliki tekstowe w `.claude/guard/`, które uzupełniasz sam: `forbidden-paths.txt` (lokalizacje: `deny` / `readonly`), `forbidden-commands.txt` (polecenia powłoki), `forbidden-content.txt` (treść, której nie wolno zapisać w kodzie). Hook `guard.mjs` sprawdza je przed każdym wywołaniem narzędzia i blokuje naruszenie; chroni też same listy i ustawienia. Wymaga Node.js i Claude Code 2.1.295+. Opis, test reguły i granice mechanizmu: `.ai/30-standards/FORBIDDEN.md`.

## Agenci

| Agent | Rola | Zapis? |
|---|---|---|
| `integrity-guardian` | reguły `AI-*`: skróty, osłabione testy, wyciszenia, atrapy, twierdzenia bez dowodu | nie |
| `architecture-guardian` | granice warstw, kierunek zależności, zgodność z ADR | nie |
| `dotnet-standards-reviewer` | reguły `CODE-*`, `BE-*` | nie |
| `angular-standards-reviewer` | reguły `CODE-*`, `FE-*` | nie |
| `api-contract-guardian` | reguły `API-*`, breaking changes, spójność backend ↔ frontend | nie |
| `security-reviewer` | reguły `SEC-*` (sekrety, authz, walidacja, logi, bezpieczne programowanie) | nie |
| `database-reviewer` | reguły `DB-*` (migracje, zapytania, dane) | nie |
| `gcp-devops-reviewer` | reguły `OPS-*` (Docker, Cloud Run, IAM, CI/CD) | nie |
| `test-engineer-dotnet` | testy backendu (`TEST-*`) | tak (tylko testy) |
| `test-engineer-angular` | testy frontendu (`TEST-*`) | tak (tylko testy) |
| `docs-keeper` | spójność i budżety `.ai/` (`DOC-*`) | tak (tylko `.ai/`) |

## Skille

| Skill | Kiedy |
|---|---|
| `/bootstrap-ai` | raz, po skopiowaniu szablonu |
| `/session-start` | początek sesji — odtworzenie kontekstu |
| `/session-end` | koniec sesji — stan, handoff, changelog |
| `/standards-check` | przed commitem / PR — uruchamia właściwych strażników na diffie |
| `/new-feature` | nowa funkcja: specyfikacja → pionowy wycinek |
| `/api-change` | zmiana kontraktu REST |
| `/db-change` | zmiana modelu danych |
| `/new-adr` | zapis decyzji technicznej |
| `/verify` | macierz weryfikacji dla bieżącej zmiany |
| `/memory-compact` | rotacja i odchudzanie `50-state/` |
| `/commit-message` | opis commita ze zmian w poczekalni, w konwencji repozytorium; nie commituje bez polecenia |
| `/cve-triage` | ocena, czy CVE z raportu skanera faktycznie dotyczy aplikacji — na dowodach z repozytorium, z walidacją werdyktów |
| `/remember` | zapis pułapki lub wyniku diagnozy jako notatki przywoływanej przy właściwym pliku |
| `/docs-check` | skryptowa kontrola spójności `.ai/` i konfiguracji; generowanie instrukcji Copilota |

## Hooki

| Hook | Zdarzenie | Działanie | Może zablokować? |
|---|---|---|---|
| `guard/guard.mjs` | przed narzędziem | egzekwuje listy zakazów | tak (także przy własnym błędzie) |
| `hooks/audit-log.mjs` | po narzędziu (sukces i błąd) | dopisuje wpis do `.claude/audit/` | nie |
| `hooks/recall.mjs` | po odczycie lub edycji pliku | podaje jednolinijkowe opisy notatek pasujących do pliku, raz na sesję | nie |
| `hooks/format-changed.mjs` | po edycji pliku | formatuje **tylko zmieniony plik** formatterem projektu | nie |

Formatowanie ustawiasz w `.claude/hooks/format.config.json`. Prettier jest włączony i działa tylko wtedy, gdy projekt ma go w `node_modules`; `dotnet format` jest domyślnie wyłączony, bo trwa kilka–kilkanaście sekund na edycję. Jeżeli plik nie był wcześniej sformatowany, formatter przepisze go w całości — sformatuj repozytorium raz, osobnym commitem, zanim włączysz hook (`CODE-01`).

## Pamięć i koszt tokenów

Zasada: **więcej wiedzy na dysku, mniej w kontekście.**

- **Półka gorąca** (czytana w każdej sesji): `AGENTS.md`, `PROJECT_CONTEXT.md`, `CURRENT_STATE.md`, `TASK_HANDOFF.md` — twarde budżety linii. `/docs-check` podaje szacowany koszt startu w tokenach.
- **Półka zimna** (bez limitu): notatki w `.ai/65-knowledge/notes/`, ADR-y, analizy, archiwum. Do kontekstu trafia tylko jedna linia opisu notatki — automatycznie, gdy agent dotyka pliku pasującego do jej `paths`, albo po wyszukaniu `node .claude/hooks/recall.mjs <słowa>`.
- **Reguły `TOK-*`** (`.ai/30-standards/TOKEN_ECONOMY.md`): szukaj zanim przeczytasz, czytaj raz, ciche polecenia, najwęższy zakres testów, skrypt zamiast modelu.
- **`/standards-check quick`** dla małych zmian uruchamia dwóch strażników zamiast kompletu; build wykonywany jest raz i przekazywany strażnikom.

## Copilot

`.github/copilot-instructions.md` wskazuje `AGENTS.md` i `.ai/`. Instrukcje per typ pliku i lista zakazów w `.github/instructions/` są generowane z `.claude/rules/` i `.claude/guard/`, więc nie ma dwóch wersji tej samej reguły. W Copilocie to instrukcje — blokujący hook, agenci-strażnicy i `/standards-check` działają tylko w Claude Code.
