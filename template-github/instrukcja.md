# Co jest w tym szablonie i po co

Opis każdego katalogu i każdego pliku. Jak zainstalować szablon i pracować z nim na co dzień — w `README.md`.

## Mapa

```text
README.md                  instalacja, testy po instalacji, codzienna praca
instrukcja.md              ten plik
.ai/                       WIEDZA: co agent ma wiedzieć o projekcie i jakich reguł przestrzegać
.github/                   MECHANIKA: jak Copilot tę wiedzę dostaje i kto pilnuje reguł
```

Podział jest celowy. `.ai/` to treść niezależna od narzędzia — przeżyje zmianę asystenta. `.github/` to wszystko, co Copilot czyta ze swoich stałych lokalizacji: instrukcje, recenzenci, procedury, hooki.

---

## `.ai/` — pamięć projektu i standardy

Numery na początku nazw katalogów to tylko kolejność sortowania: od rzeczy najbardziej stałych (00) do czytanych najrzadziej (70).

| Plik | Co to jest | Po co |
|---|---|---|
| `INDEX.md` | tabela „robię X → czytam Y → pilnuje Z" | żeby agent otwierał tylko pliki potrzebne do zadania, a nie cały katalog |

### `.ai/00-start/` — podstawy, które prawie się nie zmieniają

| Plik | Co to jest | Po co |
|---|---|---|
| `PROJECT_CONTEXT.md` | opis systemu: co robi, z jakich projektów się składa, kto z kim rozmawia, twarde ograniczenia | czytany na początku każdej sesji — agent wie, nad czym pracuje, bez przeszukiwania repozytorium |
| `AGENT_WORKFLOW.md` | tryb pracy agenta: start sesji, co ustalić przed zmianą, weryfikacja, format raportu | jedno miejsce z zasadami pracy, żeby nie powtarzać ich w kilku plikach |
| `GLOSSARY.md` | słownik pojęć domenowych i technicznych z nazwami używanymi w kodzie | żeby nazwy w kodzie i w rozmowie znaczyły to samo |

### `.ai/10-product/` — co budujemy

| Plik | Co to jest | Po co |
|---|---|---|
| `PRODUCT_GOALS.md` | cel produktu, priorytety, lista rzeczy poza zakresem | żeby agent nie „ulepszał" tego, czego nikt nie zamawiał |
| `DOMAIN.md` | encje, reguły biznesowe z numerami (`BR-001`), cykle życia | każda reguła ma wskazane miejsce w kodzie i test — widać, co chroni logikę |
| `FEATURES.md` | lista funkcji: status, gdzie w backendzie, gdzie we froncie, które endpointy | mapa „funkcja → kod", zamiast szukania po całym repozytorium |

### `.ai/20-architecture/` — jak jest zbudowane

| Plik | Co to jest | Po co |
|---|---|---|
| `ARCHITECTURE.md` | warstwy, kierunek zależności, reguły `ARCH-*` | żeby logika nie trafiała do kontrolerów i komponentów, a warstwy się nie mieszały |
| `TECH_STACK.md` | wersje technologii i komendy build/test — **jedyne miejsce** z tymi danymi | koniec sprzecznych wersji w różnych dokumentach; agent nie zgaduje komend |
| `API_CONTRACTS.md` | zasady REST (`API-*`), statusy HTTP, format błędu, katalog endpointów | żeby zmiana po stronie backendu nie zepsuła frontendu ani integracji |
| `DATABASE.md` | obowiązujący mechanizm migracji, reguły `DB-*`, tabele, rejestr migracji | żeby schemat zmieniał się jednym sposobem i bez utraty danych |

### `.ai/30-standards/` — reguły z numerami

Każda reguła ma identyfikator (np. `BE-03`), więc recenzent wskazuje konkretną regułę, a nie opinię.

| Plik | Co to jest | Po co |
|---|---|---|
| `AI_DISCIPLINE.md` | reguły `AI-*`: praca bez skrótów | żeby agent naprawiał przyczynę, nie wyłączał testów i nie pisał „działa" bez dowodu |
| `SECURITY.md` | reguły `SEC-*`: sekrety, autoryzacja, walidacja wejścia, bezpieczne programowanie | żeby podatność nie powstała przy pisaniu, a nie była łatana po skanie |
| `FORBIDDEN.md` | opis list zakazów, dziennika audytu i tabela zakazów `NO-*`, których automat nie sprawdzi | tłumaczy, co jest zablokowane, jak dodać zakaz i gdzie są granice blokady |
| `CODING_STANDARDS.md` | reguły `CODE-*` wspólne dla C# i TypeScript | jeden styl pracy: małe zmiany, bez martwego kodu i wyciszania błędów |
| `BACKEND_DOTNET.md` | reguły `BE-*` dla C# i ASP.NET Core | async, walidacja, wstrzykiwanie zależności, logowanie — to, co najczęściej wraca w przeglądach |
| `FRONTEND_ANGULAR.md` | reguły `FE-*` dla Angulara i TypeScript | typowanie, komponenty, stan, dostępność |
| `TESTING_QUALITY.md` | reguły `TEST-*`, komendy testów, macierz „typ zmiany → minimum weryfikacji" | żeby było jasne, co trzeba uruchomić, zanim zmiana jest gotowa |
| `TOKEN_ECONOMY.md` | reguły `TOK-*`: oszczędne użycie kontekstu | niższy koszt sesji bez oszczędzania na weryfikacji |
| `DOCS_GOVERNANCE.md` | reguły `DOC-*` i limity rozmiaru plików pamięci | żeby pamięć nie urosła do rozmiaru, którego nie da się przeczytać |

### `.ai/40-operations/` — uruchamianie i wdrażanie

| Plik | Co to jest | Po co |
|---|---|---|
| `LOCAL_DEV.md` | wymagania, zależności lokalne, porty, znane pułapki | żeby postawić środowisko bez pytania kolegów |
| `GCP_DEPLOYMENT.md` | topologia w chmurze, środowiska, reguły `OPS-*` | obrazy, sekrety, uprawnienia i wdrożenia robione jednym, bezpiecznym sposobem |
| `CI_CD.md` | etapy pipeline'u i bramki | żeby było wiadomo, co blokuje scalenie i wdrożenie |
| `OBSERVABILITY.md` | format logów, korelacja, reguły `OBS-*`, alerty | żeby z logów dało się odtworzyć, co się stało |
| `RUNBOOK.md` | procedury: wycofanie wdrożenia, migracja, rotacja sekretu, diagnostyka | gotowa instrukcja na awarię zamiast improwizacji |

### `.ai/50-state/` — gdzie jesteśmy (zmienia się co sesję)

| Plik | Co to jest | Po co |
|---|---|---|
| `CURRENT_STATE.md` | zdjęcie stanu: co działa, co w toku, co zepsute — limit 100 linii | nowa sesja zaczyna od stanu faktycznego, nie od historii |
| `TASK_HANDOFF.md` | przekazanie pracy: gdzie skończono, następny krok, pułapki — limit 80 linii | żeby przerwane zadanie dało się podjąć bez odtwarzania kontekstu |
| `CHANGELOG.md` | co zmieniono i jak zweryfikowano — tylko bieżący kwartał | historia pracy bez zaśmiecania pliku stanu |
| `RISKS_ASSUMPTIONS.md` | otwarte założenia, ryzyka i świadomy dług techniczny | żeby to, czego nie potwierdzono, nie udawało faktu |
| `archive/README.md` | opis archiwum | tu trafiają stare wpisy po rotacji; agent nie czyta tego na starcie |

### `.ai/60-decisions/` — dlaczego tak zdecydowano

| Plik | Co to jest | Po co |
|---|---|---|
| `README.md` | zasady pisania decyzji i indeks | lista wszystkich decyzji w jednym miejscu |
| `ADR-0001-rejestr-decyzji-i-pamiec-ai.md` | pierwsza decyzja: że prowadzimy pamięć i rejestr decyzji | wzór dla kolejnych; jedna decyzja = jeden plik |

### `.ai/65-knowledge/` — pułapki i wyniki diagnoz

| Plik | Co to jest | Po co |
|---|---|---|
| `README.md` | format notatki i reguły `KN-*` | notatki powstają w podkatalogu `notes/` (tworzy go pierwsza notatka) i wracają jedną linią, gdy agent otwiera plik, którego dotyczą |

### `.ai/70-reference/` — materiały czytane na żądanie

| Plik | Co to jest | Po co |
|---|---|---|
| `README.md` | co tu trafia (analizy, raporty luk, audyty, diagramy) i jaki nagłówek ma mieć każdy plik | żeby długie analizy nie mieszały się z regułami i stanem |

### `.ai/templates/` — wzory dokumentów

| Plik | Wzór czego |
|---|---|
| `ADR.md` | decyzji technicznej |
| `FEATURE_SPEC.md` | specyfikacji funkcji |
| `TASK.md` | opisu zadania |
| `HANDOFF.md` | wątku w przekazaniu pracy |
| `KNOWLEDGE_NOTE.md` | notatki z pułapki lub diagnozy |
| `GAP_REPORT.md` | raportu luk |
| `REVIEW_CHECKLIST.md` | listy kontrolnej przeglądu dla człowieka |

Po co: żeby dokumenty tego samego rodzaju wyglądały tak samo i miały wszystkie potrzebne pola.

---

## `.github/` — to, co czyta Copilot

| Plik | Co to jest | Po co |
|---|---|---|
| `copilot-instructions.md` | jedyny plik instrukcji ładowany w każdej sesji — limit 85 linii | opis projektu, twarde reguły i zasady pracy w pigułce; reszta jest czytana na żądanie |

### `.github/instructions/` — przypomnienia przypięte do typu pliku

Każdy plik ma w nagłówku `applyTo` z wzorcami ścieżek. Copilot dołącza go, gdy pracuje nad pasującym plikiem.

| Plik | Kiedy się włącza | Co mówi |
|---|---|---|
| `backend-dotnet.instructions.md` | pliki `.cs`, `.csproj` | przeczytaj standard backendu i kodu |
| `frontend-angular.instructions.md` | pliki `.ts`, `.html`, `.scss` | przeczytaj standard frontendu |
| `api-contracts.instructions.md` | kontrolery, DTO, walidatory, serwisy HTTP | sklasyfikuj zmianę kontraktu, zmień obie strony naraz |
| `database.instructions.md` | SQL, migracje, konfiguracje encji, repozytoria | jeden mechanizm migracji, zmiany addytywne |
| `tests.instructions.md` | pliki testów | testu nie wyłączasz i nie osłabiasz |
| `infrastructure.instructions.md` | Dockerfile, pipeline, Terraform, `appsettings` | bez sekretów, niczego nie wdrażasz |
| `security.instructions.md` | każdy plik kodu | reguły bezpiecznego programowania |
| `ai-memory.instructions.md` | pliki w `.ai/` | limity rozmiaru, jedno źródło prawdy |
| `forbidden.instructions.md` | zawsze | lista zakazów jako tekst — **plik generowany**, nie edytuj ręcznie |

Po co: właściwy standard trafia do agenta wtedy, gdy jest potrzebny, a nie wszystkie naraz.

### `.github/agents/` — recenzenci i wykonawcy

Każdy plik definiuje jednego agenta: co sprawdza, jakie ma narzędzia, w jakim formacie raportuje.

| Plik | Rola | Może zmieniać pliki? |
|---|---|---|
| `integrity-guardian.agent.md` | wykrywa skróty: osłabione testy, wyciszenia, atrapy, twierdzenia bez dowodu | nie |
| `security-reviewer.agent.md` | sprawdza reguły bezpieczeństwa | nie |
| `architecture-guardian.agent.md` | pilnuje granic warstw i zgodności z decyzjami | nie |
| `dotnet-standards-reviewer.agent.md` | przegląd kodu C# | nie |
| `angular-standards-reviewer.agent.md` | przegląd kodu Angular | nie |
| `api-contract-guardian.agent.md` | wykrywa zmiany łamiące kontrakt i rozjazd backend–frontend | nie |
| `database-reviewer.agent.md` | przegląd migracji i zapytań | nie |
| `gcp-devops-reviewer.agent.md` | przegląd obrazów, pipeline'u i konfiguracji chmury | nie |
| `test-engineer-dotnet.agent.md` | pisze i uruchamia testy backendu | tak — tylko testy |
| `test-engineer-angular.agent.md` | pisze i uruchamia testy frontendu | tak — tylko testy |
| `docs-keeper.agent.md` | porównuje `.ai/` z kodem i poprawia rozjazdy | tak — tylko `.ai/` |

Po co: autor zmiany nie ocenia jej sam. Recenzenci bez prawa zapisu dają niezależną ocenę.

### `.github/skills/` — procedury wywoływane przez `/nazwa`

Każdy katalog to jedna procedura. `SKILL.md` to instrukcja krok po kroku; `scripts/` to skrypty, które wykonują część pracy bez udziału modelu.

| Katalog | Co robi | Po co |
|---|---|---|
| `bootstrap-ai/` | jednorazowo wypełnia znaczniki `{{...}}` faktami z repozytorium | żeby szablon opisywał twój projekt, a nie projekt wzorcowy |
| `session-start/` | odtwarza kontekst na początku sesji | agent zaczyna od stanu faktycznego |
| `session-end/` | aktualizuje stan, przekazanie i changelog | następna sesja nie zaczyna od zera |
| `new-feature/` | prowadzi nową funkcję od specyfikacji przez wszystkie warstwy do testów | powtarzalny przebieg zamiast improwizacji |
| `api-change/` | bezpieczna zmiana kontraktu REST | obie strony kontraktu zmieniane razem |
| `db-change/` | bezpieczna zmiana schematu bazy | migracja zgodna wstecz, z planem wycofania |
| `new-adr/` | zapisuje decyzję techniczną z kolejnym numerem | decyzje nie giną w rozmowach |
| `verify/` | dobiera i uruchamia build oraz testy do typu zmiany | „zweryfikowano" oznacza komendę i wynik |
| `standards-check/` | uruchamia właściwych recenzentów na zmianie i scala ich wyniki | bramka przed commitem |
| `commit-message/` | pisze opis commita ze zmian w poczekalni | opis zgodny z konwencją repozytorium |
| `cve-triage/` | ocenia, czy CVE z raportu skanera faktycznie dotyczy aplikacji | werdykt oparty na dowodach z repozytorium, nie na pamięci modelu |
| `remember/` | zapisuje pułapkę lub wynik diagnozy jako notatkę | tej samej awarii nie diagnozuje się dwa razy |
| `docs-check/` | sprawdza spójność `.ai/` i konfiguracji | limity, martwe odnośniki i nieistniejące reguły wykrywa skrypt |
| `memory-compact/` | przenosi stare wpisy do archiwum | pamięć zostaje krótka bez utraty treści |

Skrypty w skillach:

| Plik | Co robi |
|---|---|
| `commit-message/scripts/collect.mjs` | jednym wywołaniem zbiera zmiany, gałąź i konwencję z historii; nie wypisuje treści plików wrażliwych |
| `cve-triage/scripts/evidence.mjs` | zbiera dowody o CVE: wersje z lockfile'ów, zakres zależności, użycie w kodzie, obraz bazowy |
| `cve-triage/scripts/validate.mjs` | odrzuca werdykt, którego nie pokrywają dowody |
| `docs-check/scripts/check.mjs` | kontrola limitów, identyfikatorów reguł, indeksu, odnośników i kosztu startu sesji |
| `docs-check/scripts/sync-instructions.mjs` | generuje `forbidden.instructions.md` z list zakazów |
| `docs-check/scripts/lib.mjs` | funkcje wspólne dwóch powyższych skryptów |

### `.github/guard/` — zakazy i strażnik

| Plik | Co to jest | Po co |
|---|---|---|
| `forbidden-paths.txt` | lista zakazanych lokalizacji: `deny` (zero dostępu) albo `readonly` (tylko odczyt) | sekrety i pliki, których agent nie ma ruszać |
| `forbidden-commands.txt` | lista zakazanych poleceń terminala | wdrożenia, kasowanie danych i historii, instalacje |
| `forbidden-content.txt` | lista treści, której agent nie może zapisać w kodzie | wyłączanie testów, wyciszanie ostrzeżeń, wyłączona weryfikacja TLS |
| `guard.mjs` | strażnik: czyta trzy listy i odrzuca wywołanie narzędzia, które je narusza | jedyna warstwa, która blokuje technicznie, a nie prosi |

Listy uzupełniasz sam — format jest opisany w nagłówku każdego pliku. Agent nie może ich edytować.

### `.github/hooks/` — automatyka uruchamiana przez Copilota

| Plik | Co to jest | Po co |
|---|---|---|
| `guard.json` | konfiguracja hooków: co uruchomić przed i po wywołaniu narzędzia | bez tego pliku strażnik, dziennik i przywołanie notatek nie działają |
| `audit-log.mjs` | po każdym wywołaniu narzędzia dopisuje linię do dziennika (co, na jakim pliku, jakim poleceniem — bez treści) | odpowiedź na pytanie „co agent faktycznie zrobił" |
| `recall.mjs` | gdy agent dotyka pliku, podaje jednolinijkowe opisy pasujących notatek; działa też jako wyszukiwarka z wiersza poleceń | wiedza z wcześniejszych diagnoz wraca sama, bez czytania całej pamięci |

### `.github/audit/` — dziennik

| Plik | Co to jest | Po co |
|---|---|---|
| `.gitignore` | wyklucza zawartość katalogu z repozytorium | dziennik (`RRRR-MM-DD.jsonl`) powstaje lokalnie i nie trafia do commitów |

---

## Co edytujesz ty, a czego nie ruszać

| Edytujesz | Nie ruszasz ręcznie |
|---|---|
| listy w `.github/guard/*.txt` | `.github/instructions/forbidden.instructions.md` — generowany z list |
| wzorce `applyTo` w `.github/instructions/` | skrypty `.mjs`, chyba że zmieniasz ich działanie świadomie |
| treść `.ai/` (zwykle przez agenta i skille) | `.github/audit/` — zapisuje go hook |
| `copilot-instructions.md` — w limicie 85 linii | |

Po zmianie list zakazów uruchom `node .github/skills/docs-check/scripts/sync-instructions.mjs`, a po zmianach w `.ai/` — `node .github/skills/docs-check/scripts/check.mjs`.
