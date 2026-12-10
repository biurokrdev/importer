# Pamięć tematyczna — notatki

> Wiedza, której nie widać w kodzie i której nie chcemy odkrywać drugi raz: pułapki, przyczyny nieoczywistych błędów, zachowania bibliotek, ustalenia z diagnozy. Dowolnie dużo notatek — **nie są czytane na starcie**, więc nie kosztują tokenów, dopóki nie są potrzebne.

## Jak to działa

| Krok | Mechanizm | Koszt w kontekście |
|---|---|---|
| Zapis | notatka `notes/<slug>.md` z jednolinijkowym opisem i wzorcami ścieżek (`/remember`) | 0 |
| Przywołanie automatyczne | hook `.github/hooks/recall.mjs`: gdy agent czyta lub zmienia plik pasujący do `paths` notatki, dostaje jej **jedną linię** opisu — raz na sesję | ~30 tokenów na notatkę |
| Przywołanie na żądanie | `node .github/hooks/recall.mjs <słowa>` albo `--path <plik>` albo `--list` | jedna linia na trafienie |
| Pełna treść | agent otwiera plik notatki dopiero, gdy opis dotyczy jego zadania | tylko wtedy |

## Format notatki

```md
---
name: krotki-slug
description: Jedno zdanie z objawem i sednem — to ono trafia do kontekstu, więc musi wystarczyć do decyzji „czytać czy nie".
paths:
  - "src/Api/**/*Upload*.cs"
  - "*.component.ts"
tags: upload, limit, multipart
date: RRRR-MM-DD
related: ADR-NNNN
---

## Objaw
## Przyczyna
## Rozwiązanie
## Jak sprawdzić
```

## Reguły

| ID | Reguła |
|---|---|
| KN-01 | Notatkę piszesz, gdy diagnoza trwała ponad 30 minut, zachowanie narzędzia lub biblioteki zaskoczyło, albo użytkownik poprawił twoje założenie. Nie piszesz notatek o tym, co widać w kodzie, w historii gita lub w ADR. |
| KN-02 | `description` to jedno zdanie do 160 znaków: objaw + sedno. Bez niego notatka jest nieprzywoływalna. |
| KN-03 | `paths` wskazuje pliki, przy których wiedza jest potrzebna — możliwie wąsko. Wzorzec `**/*` jest zabroniony: taka wiedza należy do standardu albo `PROJECT_CONTEXT.md`. |
| KN-04 | Jedna notatka = jeden fakt, do 40 linii. Dłuższy materiał → `70-reference/` z odnośnikiem. |
| KN-05 | Przed zapisem sprawdź `recall.mjs <słowa>`: istniejącą notatkę aktualizujesz, nie dublujesz. Notatkę, która okazała się błędna, usuwasz. |
| KN-06 | Notatka opisuje stan na swoją datę. Zanim na niej oprzesz zmianę, potwierdź w kodzie, że wskazane pliki i symbole nadal istnieją (`AI-07`). |
| KN-07 | Decyzja to ADR, reguła to standard, stan pracy to `50-state/`. Notatka nie zastępuje żadnego z nich. |
| KN-08 | Bez sekretów, danych osobowych i nazw klientów (`DOC-09`). |

## Utrzymanie

`node .github/skills/docs-check/scripts/check.mjs` sprawdza format notatek (opis, długość, wzorce). Notatki o plikach, które już nie istnieją, wskazuje `/memory-compact` do usunięcia lub aktualizacji.
