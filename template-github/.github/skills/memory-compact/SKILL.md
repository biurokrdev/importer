---
name: memory-compact
description: Odchudza pamięć projektu - rotuje changelog, stan, handoff i zamknięte ryzyka z .ai/50-state do archiwum, rozbija zbiorczy plik decyzji na pojedyncze ADR-y i przywraca budżety rozmiaru bez utraty treści. Użyj, gdy plik w .ai/ przekracza budżet, start sesji wymaga czytania pliku w kawałkach, na koniec kwartału albo na prośbę o uporządkowanie pamięci.
disable-model-invocation: true
---

# Kompaktowanie pamięci

Zasada nadrzędna: **nic nie znika** — treść jest przenoszona do archiwum lub do właściwego pliku, dopiero potem usuwana ze źródła. Zmieniasz wyłącznie `.ai/`.

## 0. Pomiar i zabezpieczenie

1. Uruchom `node .github/skills/docs-check/scripts/check.mjs` — przekroczenia budżetów (`DOC-03`) i pozostałe błędy to lista zadań tej operacji. Zapisz wynik „przed".
2. Sprawdź `git status` dla `.ai/`. Jeżeli katalog jest śledzony — stan przed operacją jest w historii. Jeżeli **nie jest śledzony**, zrób kopię katalogu poza repozytorium i podaj jej ścieżkę w raporcie.
3. Przedstaw plan (co dokąd trafi, ile linii) i wykonuj.

## 1. `CHANGELOG.md`

Wpisy starsze niż bieżący kwartał przenieś bez zmian do `50-state/archive/CHANGELOG-RRRR-Qn.md` (plik na kwartał, najnowsze na górze). W pliku głównym zostaje nagłówek, format i bieżący kwartał.

## 2. `CURRENT_STATE.md`

Plik ma być zdjęciem stanu. Z nagromadzonych sekcji „ostatnia aktualizacja":

- fakt nadal prawdziwy i potrzebny na starcie → jedna linia w nowym stanie;
- opis wykonanej pracy → sprawdź, czy jest w changelogu; jeżeli nie, dopisz wpis do właściwego kwartału archiwum;
- decyzja → ADR (jeżeli nie istnieje, utwórz ze statusem `Accepted` i datą oryginalną);
- pułapka, przyczyna błędu, zachowanie narzędzia → notatka w `65-knowledge/notes/` (procedura `/remember`) — to główne miejsce na wiedzę wyciąganą ze starych wpisów stanu;
- procedura operacyjna → `40-operations/RUNBOOK.md` lub `LOCAL_DEV.md`;
- opis działania podsystemu → `70-reference/`.

Następnie przepisz plik od zera według szablonu, w budżecie.

## 3. `TASK_HANDOFF.md`

Wątki zakończone usuń (po potwierdzeniu, że wynik jest w changelogu); wartościowe historycznie przenieś do `archive/HANDOFF-RRRR-MM.md`. Zostają maksymalnie 3 otwarte wątki w formacie `templates/HANDOFF.md`.

## 4. `RISKS_ASSUMPTIONS.md`

Pozycje `Closed` / potwierdzone przenieś do `archive/RISKS-closed.md` z datą i sposobem zamknięcia. Identyfikatory zachowaj — numery nie są używane ponownie.

## 5. Decyzje

Jeżeli istnieje zbiorczy plik decyzji: każdy ADR do osobnego pliku `60-decisions/ADR-NNNN-slug.md` (treść bez zmian merytorycznych, numery oryginalne), indeks w `README.md` z tytułem, statusem, datą i obszarem. ADR dłuższy niż 80 linii: materiał dowodowy wydziel do `70-reference/` i podlinkuj. Plik zbiorczy usuń dopiero po sprawdzeniu, że liczba ADR-ów w indeksie zgadza się z liczbą w źródle.

## 6. Notatki

`node .github/hooks/recall.mjs --list` — przejrzyj opisy. Notatki o plikach lub symbolach, które już nie istnieją, zaktualizuj albo usuń (`KN-05`, `KN-06`); notatki o tym samym fakcie scal; wzorce `paths`, które nie pasują do żadnego pliku w repo, popraw.

## 7. Referencje i indeks

- Dokumenty `70-reference/` bez nagłówka — uzupełnij; tematy zamknięte oznacz `historyczny`.
- Eksporty, binaria i sondy w `.ai/` — wskaż użytkownikowi do przeniesienia; nie kasuj samodzielnie.
- `INDEX.md`: każdy plik ma wpis, każdy wpis ma plik.

## 8. Kontrola

1. Ponownie uruchom `check.mjs` — oczekiwane `WYNIK: PASS`.
2. Kontrola kompletności: liczba wpisów changeloga i ADR-ów przed operacją = po operacji (główny plik + archiwum).
3. Wyszukaj odnośniki do przeniesionych treści (`ADR-NNNN`, nazwy plików) i popraw ścieżki.
4. Uruchom agenta `docs-keeper` w trybie `audit`.

## Raport

Tabela „plik — linie przed — linie po — dokąd przeniesiono", liczniki kontrolne, lista plików wskazanych do ręcznej decyzji, ścieżka kopii zapasowej (jeżeli była).
