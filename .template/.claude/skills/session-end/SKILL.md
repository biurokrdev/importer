---
name: session-end
description: Zamknięcie sesji - aktualizuje stan, handoff i changelog w .ai/50-state, dopisuje ADR i ryzyka, pilnuje budżetów rozmiaru. Użyj po zakończeniu istotnej pracy, przed przerwaniem zadania w połowie oraz gdy użytkownik prosi o przekazanie pracy lub podsumowanie sesji.
---

# Koniec sesji

Cel: kolejna sesja kontynuuje bez odkrywania repozytorium. Piszesz wynik, lokalizację i następny krok — nie dziennik debugowania (`DOC-08`).

## Kroki

1. **Zbierz fakty:** `git status`, `git diff --stat`, wyniki ostatnich uruchomień build/test. Nie wpisuj wyników, których nie uruchomiłeś w tej sesji.
2. **`50-state/CHANGELOG.md`** — nowy wpis na górze, do 12 linii:
   `## RRRR-MM-DD — tytuł (ADR-NNNN)` + `Changed` / `Verified` (komenda i liczby) / `Notes`.
3. **`50-state/CURRENT_STATE.md`** — **zastąp** treść nowym zdjęciem stanu (co działa, w toku, zepsute, stan testów, niezacommitowane). Nie dopisuj kolejnej sekcji „ostatnia aktualizacja" nad poprzednimi.
4. **`50-state/TASK_HANDOFF.md`** — zaktualizuj wątek według `templates/HANDOFF.md`. Wątek zakończony usuń; maksymalnie 3 otwarte.
5. **Wiedza:** przejrzyj sesję pod kątem rzeczy, których nie widać w kodzie — przyczyna nieoczywistego błędu, pułapka narzędzia, poprawka założenia od użytkownika. Każdą zapisz jako notatkę (`/remember`). To ona sprawia, że następna sesja nie płaci za tę samą diagnozę.
6. **Warunkowo:**
   - decyzja techniczna → `/new-adr`;
   - założenie lub ryzyko → `50-state/RISKS_ASSUMPTIONS.md`; zamknięte pozycje przenieś do archiwum;
   - zmiana funkcji → `10-product/FEATURES.md`; reguły biznesowej → `10-product/DOMAIN.md`;
   - zmiana API → katalog w `20-architecture/API_CONTRACTS.md`; modelu danych → `DATABASE.md`;
   - zmiana zależności, wersji lub komend → `20-architecture/TECH_STACK.md`;
   - zmiana infrastruktury → `40-operations/`; nowa procedura operacyjna → wpis w `RUNBOOK.md`;
   - nowy termin → `00-start/GLOSSARY.md`.
7. **Spójność i budżety:** uruchom `node .claude/skills/docs-check/scripts/check.mjs`. Przekroczony budżet → `/memory-compact` teraz; pozostałe błędy napraw u źródła. Po zmianie reguł w `.claude/rules/` — `sync-instructions.mjs`.
8. **Higiena repo:** przywróć pliki zmienione tymczasowo (np. wyłączone auth w konfiguracji), usuń sondy i pliki pomocnicze z repozytorium.

## Raport końcowy

W formacie z `00-start/AGENT_WORKFLOW.md` §7: zmieniono · zweryfikowano · ryzyka / niedokończone · następny krok. Wymień także zaktualizowane pliki `.ai/`.
