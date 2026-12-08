# Funkcje

> Mapa: funkcja → miejsce w backendzie, frontendzie i API. Aktualizuj przy każdej zmianie funkcji.
> Limit: tabela + maksymalnie 15 linii na funkcję. Dłuższy opis → `70-reference/` lub specyfikacja z `templates/FEATURE_SPEC.md`.

## Status funkcji

| Funkcja | Status | Backend | Frontend | API |
|---|---|---|---|---|
| {{FUNKCJA}} | Implemented | `{{Handler/Serwis}}` | `{{komponent}}` | `{{METODA /ścieżka}}` |

Statusy: `Planned` · `In progress` · `Implemented` · `Deprecated`.

## Feature: {{NAZWA}}

- **Cel:** {{po co}}
- **Przepływ:** {{kroki użytkownika → wywołania}}
- **Reguły:** {{BR-xxx z DOMAIN.md}}
- **Stany UI:** loading / empty / error / success — {{gdzie obsłużone}}
- **Testy:** `{{pliki testów}}`
- **Znane ograniczenia:** {{...}}
- **Decyzje:** {{ADR-xxxx}}
