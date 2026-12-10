---
paths:
  - "**/*Tests.cs"
  - "**/*Test.cs"
  - "**/*.Tests/**"
  - "**/*.UnitTests/**"
  - "**/*.IntegrationTests/**"
  - "**/*.spec.ts"
---

# Testy

Pracujesz nad testem. Obowiązują reguły `TEST-*` oraz `AI-02`. Jeżeli nie czytałeś ich w tej sesji — przeczytaj teraz, przed pierwszą zmianą:

- `.ai/30-standards/TESTING_QUALITY.md`

Testu nie usuwasz, nie wyłączasz i nie osłabiasz, żeby uzyskać zielony wynik; zmiana oczekiwanej wartości wymaga wykazania, że to test był błędny (`AI-02`, `TEST-07`). Test, który ujawnia błąd produkcyjny, zostaje czerwony i trafia do raportu. Wynik podajesz tylko z uruchomionej komendy (`AI-05`).
