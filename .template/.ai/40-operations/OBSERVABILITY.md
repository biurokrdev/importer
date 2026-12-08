# Observability

> Standard logów, korelacji, metryk i alertów. Czytaj przy zmianach logowania i przy diagnostyce.

## Logi

Structured JSON, jedna linia = jeden wpis, na **stdout** (Cloud Run → Cloud Logging). Lokalnie czytelny tekst.

| Pole | Źródło | Uwagi |
|---|---|---|
| `timestamp` | UTC ISO-8601 | |
| `severity` | poziom → `DEBUG` / `INFO` / `WARNING` / `ERROR` / `CRITICAL` | wymagane przez Cloud Logging |
| `message` | szablon strukturalny | bez danych wrażliwych |
| `logging.googleapis.com/trace` | `projects/{id}/traces/{traceId}` | łączy logi z Cloud Trace |
| `correlationId` | nagłówek `{{X-Correlation-ID}}` lub wygenerowany | propagowany do wywołań wychodzących |
| `service`, `version`, `environment` | konfiguracja / `K_SERVICE`, `K_REVISION` | |
| `httpRequest` | access log: metoda, ścieżka, status, czas | jeden wpis na żądanie |
| `userId` | identyfikator techniczny | nigdy e-mail ani imię |
| {{pola biznesowe}} | scope loggera | np. identyfikator zasobu |

## Reguły

| ID | Reguła |
|---|---|
| OBS-01 | Każde żądanie ma `correlationId` zwracany w odpowiedzi i obecny we wszystkich wpisach żądania, także w pracy w tle przez nie zleconej. |
| OBS-02 | Jeden wpis access-log na żądanie z czasem trwania i statusem; brak logowania body. |
| OBS-03 | Błąd logowany raz, z wyjątkiem i kontekstem biznesowym (identyfikatory), bez danych wrażliwych (`SEC-08`). |
| OBS-04 | Zdarzenia biznesowe kluczowych scenariuszy logowane na `INFO` ze stałą nazwą zdarzenia — po nich buduje się dashboardy. |
| OBS-05 | Praca w tle loguje start, wynik i liczbę prób każdej jednostki pracy. |
| OBS-06 | Nowe pole logu ma stałą nazwę i typ; zmiana nazwy pola psuje zapytania i alerty — traktuj jak zmianę kontraktu. |
| OBS-07 | Frontend zgłasza błędy nieobsłużone do {{endpoint / narzędzie}} z `correlationId` ostatniego żądania. |

## Poziomy

| Poziom | Kiedy | Produkcja |
|---|---|---|
| Debug | szczegóły diagnostyczne | wyłączony |
| Information | zdarzenie biznesowe, access log | włączony |
| Warning | sytuacja odwracalna, ponowienie | włączony + trend |
| Error | operacja nieudana | alert przy progu |
| Critical | usługa niezdolna do pracy | alert natychmiast |

## Metryki i alerty

| Sygnał | Źródło | Próg alertu | Reakcja |
|---|---|---|---|
| odsetek 5xx | Cloud Run | {{> 1% / 5 min}} | `RUNBOOK.md` §{{...}} |
| opóźnienie p95 | Cloud Run | {{...}} | |
| nieudane zadania w tle | metryka z logów | {{...}} | |
| nasycenie połączeń bazy | Cloud SQL | {{...}} | |

## Gotowe zapytania

```text
severity>=ERROR AND resource.labels.service_name="{{api}}"
jsonPayload.correlationId="{{id}}"
```
