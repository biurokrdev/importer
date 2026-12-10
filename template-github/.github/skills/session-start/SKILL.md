---
name: session-start
description: Odtworzenie kontekstu projektu na początku sesji - czyta pliki startowe z .ai/, sprawdza stan repozytorium i podsumowuje, gdzie skończono. Użyj na początku nowej sesji, po dłuższej przerwie albo gdy użytkownik pyta "na czym stoimy".
---

# Start sesji

## Kroki

1. Przeczytaj w tej kolejności (`.github/copilot-instructions.md` jest już w kontekście — nie czytaj go ponownie):
   - `.ai/00-start/PROJECT_CONTEXT.md`
   - `.ai/50-state/CURRENT_STATE.md`
   - `.ai/50-state/TASK_HANDOFF.md`
2. Sprawdź repo: `git status`, `git log --oneline -10`, bieżąca gałąź. Porównaj z tym, co mówi `CURRENT_STATE.md` (gałąź, zmiany niezacommitowane).
3. Jeżeli użytkownik podał zadanie — z `INDEX.md` weź tylko wiersz tego zadania i otwórz wskazane pliki. Uruchom `node .github/hooks/recall.mjs <2–4 słowa kluczowe zadania>` i otwórz te notatki, których jednolinijkowy opis dotyczy zadania. Nie czytaj `65-knowledge/`, `70-reference/` ani `50-state/archive/` hurtowo (`TOK-07`).
4. Sprawdź higienę pamięci: jeżeli plik startowy przekracza budżet z `DOCS_GOVERNANCE.md` albo trzeba go czytać w kawałkach, zaproponuj `/memory-compact` (nie uruchamiaj bez zgody w środku zadania).
5. Zweryfikuj w kodzie fakty, na których oprzesz pracę. Rozjazd dokumentacji z kodem zanotuj do poprawienia na koniec sesji.

## Podsumowanie dla użytkownika

Krótko, bez przepisywania plików:

- **Stan:** co działa, co jest w toku, co zepsute.
- **Otwarte wątki:** z handoffu, z następnym krokiem każdego.
- **Repo:** gałąź, zmiany niezacommitowane, rozbieżności względem dokumentacji.
- **Plan:** co zrobisz najpierw i jakie pliki obszaru przeczytałeś.

Jeżeli zadanie jest jasne — przejdź do pracy bez czekania na potwierdzenie.
