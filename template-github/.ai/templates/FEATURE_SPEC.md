# Specyfikacja funkcji: {{nazwa}}

## Wartość

Dla kogo i po co. Jedno–dwa zdania.

## Role i historie

- Jako `{{rola}}` chcę `{{możliwość}}`, żeby `{{korzyść}}`.

## Kryteria akceptacji

- [ ] {{sprawdzalne zachowanie}}
- [ ] {{sprawdzalne zachowanie}}

## Poza zakresem

- {{...}}

## Reguły biznesowe

| ID | Reguła | Gdzie egzekwowana |
|---|---|---|
| BR-xxx | {{...}} | {{domena / aplikacja}} |

## Backend

- Przypadki użycia: {{command / query}}
- Zmiany w domenie: {{...}}
- Walidacja: {{...}}
- Autoryzacja: {{polityka + dostęp do zasobu}}

## API

| Metoda | Ścieżka | Request | Odpowiedź | Błędy |
|---|---|---|---|---|
| {{...}} | {{...}} | {{...}} | {{...}} | {{kody}} |

Breaking? {{nie / tak → ADR}}

## Model danych

{{tabele, kolumny, migracja, wpływ na istniejące dane}}

## Frontend

- Trasy: {{...}}
- Komponenty: {{...}}
- Serwis data-access: {{...}}
- Stan: {{...}}
- Stany UI: loading · empty · błąd walidacji · błąd serwera · sukces

## Niefunkcjonalne

Wydajność · bezpieczeństwo · dostępność · observability (zdarzenia `INFO`, które pojawią się w logach).

## Testy

- Jednostkowe: {{...}}
- Integracyjne (w tym 401/403): {{...}}
- W przeglądarce / E2E: {{...}}

## Wdrożenie

Flaga funkcji? Migracja przed wdrożeniem? Kolejność backend/frontend? Rollback?

## Otwarte pytania

- {{...}}
