---
name: standards-check
description: Bramka standardów przed commitem lub PR - na podstawie zmienionych plików dobiera i uruchamia równolegle agentów-strażników (rzetelność AI, architektura, .NET, Angular, API, security, baza, GCP, dokumentacja), a potem scala ich znaleziska w jeden werdykt. Użyj po zakończeniu zmiany w kodzie, przed commitem, przed PR oraz gdy użytkownik prosi o sprawdzenie zgodności ze standardami.
argument-hint: "[quick|full] [zakres: domyślnie diff roboczy | nazwa gałęzi bazowej | ścieżka]"
---

# Kontrola standardów

## 1. Ustal zakres

- Bez argumentu: diff roboczy — `git diff HEAD --name-only` plus pliki nieśledzone z `git status --porcelain`.
- Argument = gałąź: `git diff <gałąź>...HEAD --name-only`.
- Argument = ścieżka: pliki pod tą ścieżką.

Pusty zakres → powiedz to i zakończ.

## 2. Dobierz poziom

Każdy strażnik to osobny kontekst, który od nowa czyta standardy i diff (`TOK-06`). Poziom dobierasz do wielkości i ryzyka zmiany; użytkownik może go wymusić argumentem.

| Poziom | Kiedy | Kto biegnie |
|---|---|---|
| `quick` | domyślnie dla zmiany do ~80 zmienionych linii w jednym obszarze, bez dotykania kontraktu API, schematu bazy, auth i infrastruktury | `integrity-guardian` + **jeden** strażnik obszaru (`dotnet-standards-reviewer` albo `angular-standards-reviewer`) |
| `full` | przed PR lub scaleniem; zmiana większa lub w kilku obszarach; dotknięty kontrakt API, baza, auth, upload, HTTP wychodzący, zależności, Dockerfile, IAM | wszyscy pasujący z tabeli niżej, w tym zawsze `security-reviewer` |

W razie wątpliwości — `full`. Poziom `quick` nie zwalnia z reguł `SEC-*`: jeżeli w trakcie widać nowe wejście danych lub zmianę uprawnień, przechodzisz na `full`. W raporcie podaj użyty poziom.

## 3. Dobierz strażników

| Zmienione pliki | Agent |
|---|---|
| **dowolna zmiana kodu, testów lub konfiguracji — zawsze** | `integrity-guardian` |
| `*.cs`, `*.csproj` (poza testami) | `dotnet-standards-reviewer` |
| `*.ts`, `*.html`, `*.scss` frontendu (poza `*.spec.ts`) | `angular-standards-reviewer` |
| kontrolery / endpointy, DTO, walidatory requestów, serwisy HTTP i modele API we froncie | `api-contract-guardian` |
| migracje, skrypty SQL, konfiguracje encji, `DbContext`, repozytoria, zapytania | `database-reviewer` |
| Dockerfile, compose, nginx, pipeline, IaC, `appsettings*.json`, `Program.cs` | `gcp-devops-reviewer` |
| **dowolna zmiana kodu produkcyjnego** (nie tylko auth: każde nowe wejście, zapytanie, plik, HTTP wychodzący, log, zależność, konfiguracja, IAM) | `security-reviewer` |
| więcej niż jedna warstwa, nowy projekt lub zależność, nowy wzorzec | `architecture-guardian` |
| `.ai/**`, `.github/copilot-instructions.md` albo zmiana stacku / API / schematu bez zmiany `.ai/` | `docs-keeper` (tryb `audit`) |

Uruchamiaj tylko agentów pasujących do zakresu. Zmiana wyłącznie w dokumentacji nie wymaga strażników kodu; zmiana wyłącznie w testach wymaga `integrity-guardian`.

## 4. Uruchom równolegle

Najpierw raz uruchom build i testy dotkniętego obszaru (`/verify`, ciche flagi — `TOK-03`) i przekaż **komendy z wynikami** strażnikom obszaru, żeby nie budowali projektu ponownie. `integrity-guardian` odtwarza wyniki samodzielnie — to jego zadanie.

Wywołaj wybranych agentów w jednej wiadomości. Każdemu przekaż: zakres (lista plików lub polecenie diff), jedno zdanie o celu zmiany oraz prośbę o wynik w jego standardowym formacie. Agentowi `integrity-guardian` przekaż dodatkowo kryteria zadania i własne twierdzenia o weryfikacji (komendy i wyniki) — bez łagodzenia i bez pomijania tego, czego nie zrobiłeś. Nie przekazuj własnej oceny kodu — strażnik ma ocenić niezależnie.

## 5. Sprawdź pokrycie testami

Dla zmienionej logiki sprawdź, czy istnieje test, który bez zmiany by nie przeszedł (`TEST-01`), a dla nowych endpointów testy 401 / 403 (`TEST-08`). Brak → znalezisko `MAJOR` z rekomendacją `test-engineer-dotnet` lub `test-engineer-angular`.

## 6. Scal wyniki

- Usuń duplikaty (to samo miejsce zgłoszone przez dwóch strażników — zostaw wpis z bardziej szczegółową regułą).
- Zweryfikuj każdy `BLOCKER` odczytem wskazanego pliku; fałszywe alarmy odrzuć z jednym zdaniem uzasadnienia.
- Posortuj: `BLOCKER` → `MAJOR` → `MINOR`.

```md
## Kontrola standardów — WERDYKT: PASS | FAIL

Poziom: quick | full · zakres: N plików · strażnicy: lista

| # | Poziom | Reguła | Plik:linia | Problem | Poprawka | Strażnik |
|---|---|---|---|---|---|---|

### Braki testów
### Odrzucone zgłoszenia (z powodem)
### Wymaga decyzji człowieka (ADR, odstępstwo od reguły)
```

`FAIL`, gdy został choć jeden `BLOCKER` lub `MAJOR`.

## 7. Dalsze kroki

- `BLOCKER` — napraw od razu, jeżeli poprawka mieści się w zakresie zadania; potem uruchom ponownie tylko tych strażników, których znaleziska naprawiałeś.
- `MAJOR` — napraw albo zapisz uzasadnienie odstępstwa w raporcie; odstępstwo trwałe wymaga ADR.
- Znaleziska `AI-*` i `SEC-*` naprawia się u źródła. Niedozwolone jest „naprawienie" ich kolejnym skrótem (wyciszeniem, zmianą testu, usunięciem sprawdzanego kodu) ani odrzucenie bez dowodu z kodu.
- `MINOR` — wypisz, nie naprawiaj bez prośby.

Nie rozszerzaj napraw poza zgłoszone miejsca (`CODE-01`).
