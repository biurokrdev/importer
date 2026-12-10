# Środowisko lokalne

> Wpisuj wyłącznie kroki wykonane z powodzeniem. Komendy build/test: `20-architecture/TECH_STACK.md`.

## Wymagania

| Narzędzie | Wersja | Uwagi |
|---|---|---|
| .NET SDK | {{z `global.json`}} | |
| Node.js | {{z `.nvmrc`}} | |
| Docker / Podman | {{...}} | zależności lokalne |
| {{inne}} | | |

Agent nie instaluje oprogramowania systemowego bez zgody — brakujące narzędzie zgłoś listą.

## Zależności lokalne

| Usługa | Jak uruchomić | Port | Zastępuje w chmurze |
|---|---|---|---|
| PostgreSQL | `{{docker compose up -d db}}` | 5432 | Cloud SQL |
| Storage | `{{fake-gcs-server}}` | {{4443}} | Cloud Storage |
| {{Pub/Sub emulator}} | `{{...}}` | {{...}} | Pub/Sub |

## Start

```bash
{{docker compose up -d}}
{{zastosuj migracje: komenda}}
{{dotnet run --project API}}
{{npm start}}
```

## Porty

| Usługa | URL | Źródło portu |
|---|---|---|
| API | `{{http://localhost:PORT}}` | `{{launchSettings.json / appsettings}}` |
| OpenAPI | `{{.../swagger}}` | |
| SPA | `{{http://localhost:4200}}` | `angular.json` |

## Konfiguracja lokalna

- Jawna: `appsettings.Development.json`, `environment.ts`.
- Sekrety: `dotnet user-secrets` / plik poza repo (`*.secrets.json` w `.gitignore`).
- Obejścia deweloperskie (np. wyłączone auth): {{gdzie, jak włączyć, jak przywrócić}} — patrz `SEC-15`.

## Znane pułapki

| Objaw | Przyczyna | Rozwiązanie |
|---|---|---|
| {{...}} | {{...}} | {{...}} |
