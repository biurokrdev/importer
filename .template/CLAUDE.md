# Instrukcje projektu dla Claude Code

@AGENTS.md

## Tylko Claude Code

Wspólne zasady są w `AGENTS.md` (zaimportowany wyżej — nie czytaj go drugi raz). Tutaj wyłącznie to, co działa tylko w tym narzędziu. **Limit: 30 linii.**

- **Skille procesu:** `/session-start`, `/session-end`, `/verify`, `/standards-check` (poziom `quick` lub `full`), `/new-feature`, `/api-change`, `/db-change`, `/new-adr`, `/commit-message`, `/cve-triage`, `/remember`, `/docs-check`, `/memory-compact`.
- **Bramka standardów:** przed zgłoszeniem zmiany w kodzie jako gotowej uruchom `/standards-check`. Znalezisko `BLOCKER` oznacza, że praca nie jest skończona.
- **Reguły per typ pliku:** `.claude/rules/` przypomina o właściwym standardzie przy pracy nad danym plikiem — gdy każe przeczytać standard, przeczytaj go raz w sesji.
- **Hooki:** strażnik zakazów blokuje przed wykonaniem narzędzia; przywołanie pamięci dopisuje jednolinijkowe notatki przy pasującym pliku; formatter może zmienić plik po zapisie — wtedy odczytaj go przed kolejną edycją.
- **Subagenci** kosztują osobny kontekst (`TOK-06`): uruchamiaj tych, których dotyczy zmiana.
