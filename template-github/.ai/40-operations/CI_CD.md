# CI/CD

> Stan faktyczny pipeline'u. Jeżeli pipeline'u nie ma w repo — napisz to wprost i wpisz ryzyko do `RISKS_ASSUMPTIONS.md`.

## Narzędzie

{{Cloud Build / GitHub Actions / GitLab CI}} — definicja: `{{ścieżka}}`. Uwierzytelnianie do GCP: Workload Identity Federation (`OPS-08`).

## Etapy

| # | Etap | Komenda / akcja | Bramka |
|---|---|---|---|
| 1 | Restore | `dotnet restore`, `npm ci` | lockfile spójny |
| 2 | Build | `dotnet build -warnaserror`, `npm run build` | zero błędów |
| 3 | Testy | `dotnet test`, `npm test` | wszystkie zielone |
| 4 | Analiza | {{lint, format check, analizatory}} | brak nowych naruszeń |
| 5 | Security | {{skan zależności, skan obrazu, SAST}} | brak krytycznych |
| 6 | Obraz | build + push do Artifact Registry, tag = SHA commita | — |
| 7 | Migracja bazy | {{krok / job}} | sukces przed wdrożeniem |
| 8 | Deploy dev | nowa rewizja Cloud Run | health check |
| 9 | Deploy prod | po zatwierdzeniu | health check + {{smoke test}} |

## Gałęzie i wydania

| Zdarzenie | Efekt |
|---|---|
| PR do `main` | etapy 1–5 |
| merge do `main` | etapy 1–8 |
| {{tag `v*` / ręczne uruchomienie}} | etap 9 |

## Zasady

- Obraz budowany raz i promowany między środowiskami (`OPS-04`).
- Tag `latest` nie jest używany do wdrożeń.
- Pipeline nie wypisuje sekretów; zmienne wrażliwe są maskowane.
- Zmiana pipeline'u jest testowana na gałęzi przed scaleniem.
- Czerwony pipeline na `main` ma pierwszeństwo przed nową pracą.

## Lokalny odpowiednik bramki

`/verify` uruchamia etapy 1–3 lokalnie; `/standards-check` zastępuje przegląd reguł przed PR.
