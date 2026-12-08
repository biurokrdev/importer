# Wdrożenie na GCP

> Czytaj przy zmianach Dockerfile, infrastruktury i konfiguracji środowisk. Reguły `OPS-*` egzekwuje `gcp-devops-reviewer`.

## Topologia

```text
Użytkownik ─► {{Load Balancer / Cloud Run URL}}
                 ├─► Cloud Run: {{spa}} (nginx, statyczne pliki)
                 └─► Cloud Run: {{api}} (ASP.NET Core)
                        ├─► Cloud SQL (PostgreSQL) — {{connector / prywatne IP}}
                        ├─► Cloud Storage — bucket {{nazwa}}
                        ├─► Secret Manager
                        └─► {{Pub/Sub / Cloud Tasks / inne}}
```

## Środowiska

| Środowisko | Projekt GCP | Region | Wdrożenie | Kto zatwierdza |
|---|---|---|---|---|
| dev | `{{id}}` | `{{europe-central2}}` | automatyczne z `main` | — |
| test / uat | `{{id}}` | | {{...}} | {{...}} |
| prod | `{{id}}` | | ręczne zatwierdzenie | {{...}} |

## Usługi

| Usługa | Obraz / Dockerfile | Konto usługi | CPU / RAM | Min / max instancji | Współbieżność |
|---|---|---|---|---|---|
| `{{api}}` | `{{docker/api.dockerfile}}` | `{{sa-api@...}}` | {{...}} | {{...}} | {{...}} |
| `{{spa}}` | `{{docker/gui.dockerfile}}` | `{{sa-spa@...}}` | {{...}} | {{...}} | {{...}} |

## Reguły

| ID | Reguła |
|---|---|
| OPS-01 | Obraz wieloetapowy, z przypiętą wersją obrazu bazowego, uruchamiany jako użytkownik nie-root; w obrazie nie ma SDK, sekretów ani plików `appsettings.*.secrets.json`. |
| OPS-02 | Kontener słucha na porcie ze zmiennej `PORT` (Cloud Run), jest bezstanowy i nie zapisuje na dysk lokalny poza `/tmp`. |
| OPS-03 | Aplikacja obsługuje `SIGTERM`: kończy bieżące żądania i pracę w tle w czasie okna zamknięcia. |
| OPS-04 | Ten sam obraz na wszystkich środowiskach; różnice wyłącznie w konfiguracji (zmienne środowiskowe, Secret Manager). |
| OPS-05 | Sekrety tylko z Secret Manager (montowane lub czytane przez ADC), z wersjonowaniem; żadnych sekretów w zmiennych pipeline'u w postaci jawnej. |
| OPS-06 | Liveness i readiness / startup probe skonfigurowane; readiness sprawdza zależności krytyczne. |
| OPS-07 | Każda usługa ma własne konto usługi. Dostęp do zasobów przez role IAM na zasobie, nie na projekcie. |
| OPS-08 | Najmniejsze uprawnienia: bez `roles/owner`, `roles/editor` i kluczy kont serwisowych. CI uwierzytelnia się przez Workload Identity Federation. |
| OPS-09 | Infrastruktura jako kod ({{Terraform}}); zmiana ręczna w konsoli jest odtwarzana w IaC w tej samej iteracji. |
| OPS-10 | Migracja bazy jest osobnym krokiem wdrożenia przed nową rewizją i jest kompatybilna wstecz (`DB-02`). |
| OPS-11 | Pipeline zawiera: build, testy, skan podatności zależności i obrazu; wdrożenie produkcyjne wymaga zatwierdzenia. |
| OPS-12 | Wdrożenie da się wycofać jedną operacją (poprzednia rewizja Cloud Run); procedura jest w `RUNBOOK.md`. |
| OPS-13 | Zasoby mają etykiety (`env`, `service`, `owner`) i ustawione limity (max instancji, timeout żądania, retencja logów i obiektów). |
| OPS-14 | Bucket bez dostępu publicznego, z jednolitym dostępem na poziomie bucketu; pliki użytkownikom wydaje API lub podpisany URL o krótkim czasie życia. |
| OPS-15 | Praca w tle na Cloud Run wymaga świadomej konfiguracji (CPU zawsze przydzielone / osobny job / kolejka) — `BackgroundService` bez tego jest dławiony między żądaniami. |

## Konfiguracja a sekrety

| Rodzaj | Gdzie | Przykład |
|---|---|---|
| Jawna, wspólna | `appsettings.json` | limity, flagi funkcji |
| Jawna, per środowisko | zmienne środowiskowe usługi | adresy usług, nazwa bucketu |
| Sekret | Secret Manager | connection string, client secret |
| Frontend | plik konfiguracji ładowany przy starcie SPA | adres API (nie sekret — trafia do przeglądarki) |

## Checklist przed zmianą infrastruktury

- [ ] Czy zmiana dotyka produkcji i czy da się ją wycofać?
- [ ] Czy wymaga nowych uprawnień IAM — i czy są minimalne?
- [ ] Czy obraz buduje się i startuje lokalnie (`/verify`)?
- [ ] Czy IaC, ten plik i `RUNBOOK.md` są zaktualizowane?
