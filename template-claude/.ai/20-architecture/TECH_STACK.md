# Stack technologiczny

> **Jedyne miejsce w `.ai/` z numerami wersji i komendami build/run** (`DOC-01`). Inne pliki linkują tutaj.
> Każda wartość ma źródło w repo. Ostatnia weryfikacja: {{YYYY-MM-DD}}.

## Backend

| Obszar | Wartość | Źródło |
|---|---|---|
| Runtime | .NET {{WERSJA}} (`{{TFM}}`) | `*.csproj` / `global.json` |
| Framework | ASP.NET Core | `*.csproj` |
| Architektura | {{np. Clean Architecture + CQRS}} | layout solucji |
| Mediator / CQRS | {{pakiet + wersja lub „brak"}} | `*.csproj` |
| Walidacja | {{pakiet + wersja}} | `*.csproj` |
| ORM | {{EF Core wersja}} | `*.csproj` |
| Baza | {{PostgreSQL / provider + wersja}} | `*.csproj` |
| Auth | {{dostawca + pakiet}} | `Program.cs` |
| Logowanie | {{pakiet / formatter}} | `Program.cs` |
| OpenAPI | {{pakiet}} | `*.csproj` |
| Testy | {{framework, asercje, mocki — z wersjami}} | `*Tests.csproj` |

## Frontend

| Obszar | Wartość | Źródło |
|---|---|---|
| Framework | Angular {{WERSJA}} ({{standalone / NgModules}}) | `package.json` |
| TypeScript | {{WERSJA}} | `package.json` |
| Node | {{WERSJA wymagana}} | `.nvmrc` / `package.json engines` |
| Stan | {{Signals / RxJS / store}} | kod |
| Detekcja zmian | {{zoneless / zone.js}} | `app.config.ts` |
| Biblioteka UI | {{...}} | `package.json` |
| Testy | {{runner + wersja}} | `angular.json` |
| Lint / format | {{ESLint / Prettier lub „brak skryptu lint"}} | `package.json` |

## Platforma (GCP)

| Obszar | Wartość | Źródło |
|---|---|---|
| Compute | {{Cloud Run / GKE}} | `{{IaC}}` |
| Baza | {{Cloud SQL …}} | `{{IaC}}` |
| Storage | {{Cloud Storage: bucket}} | `{{IaC}}` |
| Sekrety | Secret Manager | `{{IaC}}` |
| Rejestr obrazów | Artifact Registry | `{{pipeline}}` |
| IaC | {{Terraform / brak}} | `{{katalog}}` |
| CI/CD | {{Cloud Build / GitHub Actions / GitLab CI}} | `{{plik}}` |

## Komendy

Wpisuj wyłącznie komendy uruchomione z powodzeniem. Nieistniejące skrypty wymień jawnie. Agent używa wariantu cichego (`TOK-03`); pełne wyjście tylko przy diagnozie.

```bash
# Backend — katalog: {{BACKEND_DIR}}
dotnet build {{SOLUTION}} --nologo -v q -clp:ErrorsOnly                 # cicho: tylko błędy
dotnet test  {{SOLUTION}} --nologo -v q --logger "console;verbosity=minimal"
dotnet test  {{TEST_PROJECT}} --nologo -v q --filter FullyQualifiedName~{{Klasa}}   # najwęższy zakres
dotnet run --project {{API_PROJECT}}

# Frontend — katalog: {{FRONTEND_DIR}}
npm ci
npm start
npm run build                                   # {{wariant cichy projektu, np. -- --progress=false}}
npm test                                        # {{wariant cichy, np. -- --reporter=dot}}
{{komenda pojedynczego pliku testów}}
```

> Nie istnieje: {{np. `npm run lint`}} — nie wywołuj.

## Reguły zależności

- Preferuj rozwiązania już obecne w projekcie.
- Nowa zależność: uzasadnienie, licencja, aktywne utrzymanie; wpis w changelogu, a przy zależności przekrojowej ADR.
- Aktualizacja major .NET / Angular tylko jako osobne zadanie.
- Po zmianie zależności frontendu uruchom `npm ci` — zielony build nie dowodzi spójności lockfile.
