# Indeks pamięci projektu

Router: znajdź wiersz swojego zadania i przeczytaj wskazane w nim pliki. Nie czytaj całego katalogu ani całego tego pliku (`TOK-07`).

## Zawsze na starcie

1. `00-start/PROJECT_CONTEXT.md`
2. `50-state/CURRENT_STATE.md`
3. `50-state/TASK_HANDOFF.md`

## Obowiązuje zawsze

| Reguły | Plik | Strażnik |
|---|---|---|
| bez skrótów (`AI-*`) | `30-standards/AI_DISCIPLINE.md` | `integrity-guardian` |
| bezpieczne programowanie (`SEC-20`…`SEC-33`) | `30-standards/SECURITY.md` | `security-reviewer` |
| oszczędne użycie kontekstu (`TOK-*`) | `30-standards/TOKEN_ECONOMY.md` | — |
| zakazy człowieka (listy twarde + `NO-*`) | `30-standards/FORBIDDEN.md`, `.claude/guard/forbidden-*.txt` | hook `guard.mjs`, `integrity-guardian` |

## Co czytać dla zadania

| Robię… | Czytam | Strażnik |
|---|---|---|
| dowolną zmianę kodu | `30-standards/CODING_STANDARDS.md`, `00-start/AGENT_WORKFLOW.md` | `integrity-guardian` |
| zmianę w backendzie | `30-standards/BACKEND_DOTNET.md`, `20-architecture/ARCHITECTURE.md` | `dotnet-standards-reviewer`, `architecture-guardian` |
| zmianę we frontendzie | `30-standards/FRONTEND_ANGULAR.md`, `20-architecture/ARCHITECTURE.md` | `angular-standards-reviewer` |
| zmianę endpointu / DTO | `20-architecture/API_CONTRACTS.md` | `api-contract-guardian` |
| zmianę modelu danych | `20-architecture/DATABASE.md` | `database-reviewer` |
| logikę biznesową | `10-product/DOMAIN.md`, `00-start/GLOSSARY.md` | `architecture-guardian` |
| nową funkcję | `10-product/FEATURES.md`, `10-product/PRODUCT_GOALS.md`, `templates/FEATURE_SPEC.md` | komplet przez `/standards-check` |
| auth, dane wrażliwe, upload plików | `30-standards/SECURITY.md` | `security-reviewer` |
| testy | `30-standards/TESTING_QUALITY.md` | `test-engineer-dotnet` / `test-engineer-angular` |
| Docker, pipeline, GCP | `40-operations/GCP_DEPLOYMENT.md`, `40-operations/CI_CD.md` | `gcp-devops-reviewer` |
| logowanie, diagnostykę | `40-operations/OBSERVABILITY.md`, `40-operations/RUNBOOK.md` | `security-reviewer` (dane w logach) |
| uruchomienie lokalne | `40-operations/LOCAL_DEV.md` | — |
| zależność / upgrade | `20-architecture/TECH_STACK.md` | `architecture-guardian` |
| decyzję techniczną | `60-decisions/README.md`, `templates/ADR.md` | — |
| porządki w `.ai/` | `30-standards/DOCS_GOVERNANCE.md` | `docs-keeper`, `/docs-check` |
| zamknięcie sesji | `50-state/CHANGELOG.md`, `50-state/RISKS_ASSUMPTIONS.md` | `/session-end` |
| analizę, raport luk, diagram | `70-reference/README.md` | — |
| pracę w obszarze, którego nie znam | `node .claude/hooks/recall.mjs <słowa>` → wskazane notatki z `65-knowledge/README.md` | — |
| zapis pułapki lub wyniku diagnozy | `65-knowledge/README.md` | `/remember` |

## Grupy

| Katalog | Zawartość | Tempo zmian |
|---|---|---|
| `00-start/` | kontekst projektu, workflow agenta, słownik | rzadko |
| `10-product/` | cele, domena, funkcje | przy zmianie zakresu |
| `20-architecture/` | architektura, stack, kontrakty API, baza | przy zmianie struktury |
| `30-standards/` | reguły z ID: rzetelność AI, kod, backend, frontend, testy, security, dokumentacja | rzadko, przez ADR |
| `40-operations/` | lokalny dev, GCP, CI/CD, observability, runbook | przy zmianie infrastruktury |
| `50-state/` | stan bieżący, handoff, changelog, ryzyka | każda sesja |
| `60-decisions/` | ADR-y (plik na decyzję) | przy decyzji |
| `65-knowledge/` | notatki: pułapki i wyniki diagnoz, przywoływane jedną linią przy pasującym pliku | po każdej kosztownej diagnozie |
| `70-reference/` | analizy, raporty luk, diagramy — tylko na żądanie | okazjonalnie |
| `templates/` | szablony dokumentów | rzadko |

## Analizy w `70-reference/`

Dopisuj tu jedną linię na dokument (plik — kiedy czytać — data snapshotu).

| Plik | Kiedy czytać | Snapshot |
|---|---|---|
| {{REFERENCE_FILE}} | {{WHEN}} | {{DATE}} |
