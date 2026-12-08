---
applyTo: "**/*.ts,**/*.html,**/*.scss"
---
<!-- PLIK GENEROWANY — nie edytuj. Źródło: .claude/rules/frontend-angular.md. Odśwież: node .claude/skills/docs-check/scripts/sync-instructions.mjs -->

# Kod Angular / TypeScript

Pracujesz nad plikiem frontendu. Obowiązują reguły `CODE-*`, `FE-*` i `ARCH-06`…`ARCH-08`. Jeżeli nie czytałeś ich w tej sesji — przeczytaj teraz, przed pierwszą zmianą:

- [.ai/30-standards/FRONTEND_ANGULAR.md](../../.ai/30-standards/FRONTEND_ANGULAR.md)
- [.ai/30-standards/CODING_STANDARDS.md](../../.ai/30-standards/CODING_STANDARDS.md)

Zachowaj styl projektu (standalone, sposób wstrzykiwania, Signals lub RxJS) — nie migruj go przy okazji. Zachowania zależnego od przeglądarki nie dowodzi jsdom (`TEST-10`). Po zmianie: build frontendu i spec dotkniętego pliku; przed zgłoszeniem — `/standards-check`.
