# Kontekst projektu

> Czytaj zawsze na starcie sesji. Limit: 80 linii. Szczegóły należą do plików obszarowych.

## Nazwa i typ

**{{PROJECT_NAME}}** — {{PROJECT_TYPE: np. aplikacja webowa fullstack}}.

## Opis w trzech zdaniach

{{CO_SYSTEM_ROBI_DLA_KOGO_I_PO_CO}}

## Projekty w repozytorium

| Katalog | Rola | Port DEV | Obraz Docker |
|---|---|---|---|
| `{{BACKEND_DIR}}` | API (ASP.NET Core) | {{PORT}} | `{{DOCKERFILE}}` |
| `{{FRONTEND_DIR}}` | SPA (Angular) | {{PORT}} | `{{DOCKERFILE}}` |

**Kto z kim rozmawia:** {{PRZEPŁYW: np. SPA → API → baza / storage / usługi zewnętrzne}}.

## Użytkownicy

- {{ROLA_1}} — {{CO_ROBI}}
- {{ROLA_2}} — {{CO_ROBI}}

## Najważniejsze scenariusze

1. {{SCENARIUSZ_1}}
2. {{SCENARIUSZ_2}}
3. {{SCENARIUSZ_3}}

## Twarde ograniczenia

Rzeczy, których nie wolno złamać bez świadomej decyzji (ADR). To samo co „Twarde reguły" w `.github/copilot-instructions.md`, z uzasadnieniem.

| Ograniczenie | Dlaczego | Źródło |
|---|---|---|
| {{OGRANICZENIE}} | {{POWÓD}} | {{ADR / wymaganie}} |

## Definicja sukcesu

- Nowe funkcje powstają bez narastania długu technicznego.
- Backend i frontend mają jawny, stabilny kontrakt.
- Kolejna sesja kontynuuje pracę bez odkrywania repozytorium od zera.
- Zmiany są małe, odwracalne i łatwe do przeglądu.

## Gdzie szukać dalej

Wersje i komendy: `20-architecture/TECH_STACK.md` · struktura: `20-architecture/ARCHITECTURE.md` · pojęcia: `00-start/GLOSSARY.md`.
