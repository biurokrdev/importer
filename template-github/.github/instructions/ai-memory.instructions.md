---
name: 'Pamięć projektu .ai/'
applyTo: '.ai/**, .github/copilot-instructions.md, .github/copilot-instructions.md'
---

# Pamięć projektu `.ai/`

Zmieniasz dokumentację operacyjną. Obowiązują reguły `DOC-*`. Jeżeli nie czytałeś ich w tej sesji — przeczytaj teraz, przed pierwszą zmianą:

- `.ai/30-standards/DOCS_GOVERNANCE.md` — w tym tabela budżetów rozmiaru

Jeden fakt ma jedno źródło prawdy (`DOC-01`); stan i handoff zastępujesz, nie dopisujesz kolejnych sekcji (`DOC-08`); nowy plik dostaje wpis w `INDEX.md` (`DOC-06`). Po zmianie uruchom `node .github/skills/docs-check/scripts/check.mjs` i popraw błędy.
