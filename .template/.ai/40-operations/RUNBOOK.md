# Runbook

> Procedury operacyjne i diagnostyczne. Jeden wpis = jeden objaw lub jedna operacja. Dodawaj wpis po każdym incydencie i po każdej diagnozie, która zajęła więcej niż godzinę.

## Operacje

### Wycofanie wdrożenia

1. {{Przełącz ruch na poprzednią rewizję Cloud Run: komenda}}
2. Sprawdź health check i odsetek błędów.
3. Jeżeli wdrożenie zawierało migrację — schemat zostaje (migracje są addytywne, `DB-02`).

### Zastosowanie migracji bazy

1. {{komenda / job}}
2. Weryfikacja: {{zapytanie kontrolne}}

### Rotacja sekretu

1. Dodaj nową wersję w Secret Manager.
2. {{Wdróż nową rewizję / odśwież konfigurację}}.
3. Wyłącz starą wersję po potwierdzeniu działania.

## Diagnostyka

| Objaw | Najczęstsza przyczyna | Jak potwierdzić | Naprawa |
|---|---|---|---|
| {{...}} | {{...}} | {{zapytanie / komenda}} | {{...}} |

## Szablon wpisu

```md
### {{Objaw widziany przez użytkownika lub alert}}
- **Przyczyna:** ...
- **Potwierdzenie:** zapytanie do logów / komenda
- **Naprawa:** kroki
- **Zapobieganie:** test / alert / ADR
```
