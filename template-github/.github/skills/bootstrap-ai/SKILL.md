---
name: bootstrap-ai
description: Jednorazowe dostosowanie szablonu .ai/ i .github/copilot-instructions.md do realnego repozytorium - zastępuje znaczniki {{...}} faktami ze stacku, struktury, komend i infrastruktury. Użyj zaraz po skopiowaniu szablonu do nowego projektu albo gdy w .ai/ nadal są znaczniki {{...}}.
disable-model-invocation: true
---

# Bootstrap pamięci projektu

Cel: po zakończeniu `.ai/` opisuje **ten** projekt, a nie szablon. Zmieniasz wyłącznie `.ai/`, `.github/copilot-instructions.md` — żadnego kodu aplikacji. `.github/hooks/` i `.github/guard/` zmienia tylko człowiek (strażnik blokuje ich edycję), więc zmiany w nich podajesz jako propozycję.

## Zasada

Wpisujesz tylko fakty potwierdzone w repo, ze wskazaniem źródła. Czego nie da się potwierdzić — zostaje jako `{{...}}` z dopiskiem pytania albo trafia do `50-state/RISKS_ASSUMPTIONS.md` jako założenie `A-xx`. Nie zgaduj wersji, portów ani nazw.

## Kroki

1. **Inwentaryzacja** (tylko odczyt):
   - backend: `*.sln`, `*.csproj`, `global.json`, `Directory.*.props`, `Program.cs`, `appsettings*.json` (bez plików sekretów), `launchSettings.json`;
   - frontend: `package.json`, `angular.json`, `tsconfig*.json`, `app.config.ts`, `app.routes.ts`, struktura `src/app`;
   - dane: migracje / skrypty SQL, `DbContext`, konfiguracje encji;
   - infrastruktura: Dockerfile, compose, nginx, pipeline, Terraform, skrypty wdrożeniowe;
   - testy: projekty testowe, konfiguracja runnera frontendu.
2. **Uruchom komendy**, zanim je zapiszesz: restore, build i testy backendu oraz frontendu. Do `TECH_STACK.md` trafiają tylko te, które zadziałały; nieistniejące skrypty wypisz jawnie.
3. **Wypełnij pliki** w kolejności: `20-architecture/TECH_STACK.md` → `ARCHITECTURE.md` → `00-start/PROJECT_CONTEXT.md` → `DATABASE.md` → `API_CONTRACTS.md` (katalog endpointów z kontrolerów) → `30-standards/SECURITY.md` (model auth) i `TESTING_QUALITY.md` (stack, komendy) → `40-operations/*` → `10-product/*` → `00-start/GLOSSARY.md`.
4. **Dopasuj reguły do projektu:** tam, gdzie reguła ma wariant w `{{...}}` (np. format błędu, sposób wstrzykiwania, mechanizm migracji), wpisz konwencję faktycznie używaną w kodzie. Jeżeli projekt świadomie łamie regułę domyślną, zapisz odstępstwo przy regule i zaproponuj ADR.
5. **`.github/copilot-instructions.md`**: nazwa, opis, tabela projektów i 3–7 twardych reguł wynikających z kodu (np. obowiązujący mechanizm migracji, niezmienne dane, brak skryptu lint).
6. **Hooki:** sprawdź, czy `.github/hooks/guard.json` wskazuje istniejące skrypty i czy `node` jest w PATH; niczego w tym pliku nie zmieniasz.
7. **Listy zakazów:** plików w `.github/guard/` nie edytujesz (hook to zablokuje). Na podstawie repo przygotuj dla użytkownika **propozycję** wpisów do wklejenia: wdrożone migracje i katalogi produkcyjne jako `readonly`, katalogi z danymi klienta i pliki sekretów jako `deny`, polecenia wdrożeniowe projektu jako zakazane. Przypomnij o `node .github/skills/docs-check/scripts/sync-instructions.mjs` po zmianie.
8. **Stan początkowy:** `50-state/CURRENT_STATE.md` (co działa, wyniki testów z kroku 2), pierwszy wpis w `CHANGELOG.md`, data w `ADR-0001`.
9. **Reguły per typ pliku:** dopasuj wzorce `applyTo` w `.github/instructions/*.instructions.md` do faktycznego układu repozytorium (nazwy katalogów, konwencje nazw plików).
10. **Kontrola:** `node .github/skills/docs-check/scripts/check.mjs`, potem agent `docs-keeper` w trybie `audit`; popraw znaleziska.

## Raport

- pliki wypełnione,
- lista pozostałych `{{...}}` jako pytania do zespołu,
- założenia `A-xx` dodane do rejestru,
- wyniki komend build/test,
- odstępstwa projektu od reguł domyślnych wymagające decyzji.
