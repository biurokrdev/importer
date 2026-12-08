---
applyTo: "**/*.sql,**/Migrations/**,**/*DbContext.cs,**/*Configuration.cs,**/*Repository.cs,**/Persistence/**"
---
<!-- PLIK GENEROWANY — nie edytuj. Źródło: .claude/rules/database.md. Odśwież: node .claude/skills/docs-check/scripts/sync-instructions.mjs -->

# Baza danych i migracje

Ten plik dotyczy schematu lub dostępu do danych. Obowiązują reguły `DB-*`. Jeżeli nie czytałeś ich w tej sesji — przeczytaj teraz, przed pierwszą zmianą:

- [.ai/20-architecture/DATABASE.md](../../.ai/20-architecture/DATABASE.md) — w tym pole „Mechanizm migracji"

Schemat zmieniasz wyłącznie mechanizmem wskazanym w `DATABASE.md` (`DB-01`, `NO-03`); migracji już wdrożonej nie edytujesz (`DB-03`); zmiana jest addytywna (`DB-02`). Na bazie innej niż lokalna niczego nie wykonujesz (`NO-06`). Procedura: `/db-change`.
