---
paths:
  - "**/*Controller.cs"
  - "**/Controllers/**"
  - "**/Endpoints/**"
  - "**/*Dto.cs"
  - "**/*Request.cs"
  - "**/*Response.cs"
  - "**/*Validator.cs"
  - "**/*.service.ts"
  - "**/models/**/*.ts"
---

# Kontrakt REST

Ten plik współtworzy kontrakt między backendem a jego konsumentami. Obowiązują reguły `API-*`. Jeżeli nie czytałeś ich w tej sesji — przeczytaj teraz, przed pierwszą zmianą:

- `.ai/20-architecture/API_CONTRACTS.md`

Zanim zmienisz kształt requestu, odpowiedzi, status HTTP, kod błędu lub autoryzację — sklasyfikuj zmianę (`API-01`, `API-02`). Zmiana breaking wymaga ADR i decyzji człowieka (`NO-01`). Obie strony kontraktu, test i katalog endpointów zmieniają się w tej samej zmianie (`API-10`). Procedura: `/api-change`.
