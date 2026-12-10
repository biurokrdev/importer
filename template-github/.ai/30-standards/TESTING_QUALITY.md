# Testy i jakość

> Testy chronią zachowanie, nie liczbę pokrycia. Wersje bibliotek testowych: `20-architecture/TECH_STACK.md`.

## Stack testowy

| Warstwa | Narzędzia | Projekty / lokalizacja |
|---|---|---|
| Backend — jednostkowe | {{NUnit/xUnit + asercje + mocki}} | `{{*.UnitTests}}` |
| Backend — integracyjne | {{WebApplicationFactory, Testcontainers}} | `{{*.IntegrationTests}}` |
| Frontend — jednostkowe | {{Vitest/Jest/Karma}} | `*.spec.ts` obok kodu |
| E2E | {{Playwright / brak}} | `{{katalog}}` |

## Komendy

```bash
# pełne
{{dotnet test SOLUTION}}
{{npm test}}

# pojedynczy zakres
dotnet test {{PROJEKT}} --filter FullyQualifiedName~{{Klasa}}
{{npx ng test --watch=false --include src/.../plik.spec.ts}}
```

## Reguły

| ID | Reguła |
|---|---|
| TEST-01 | Zmiana zachowania ma test, który bez tej zmiany nie przechodzi. Poprawka błędu zaczyna się od testu reprodukującego. |
| TEST-02 | Test sprawdza obserwowalne zachowanie, nie szczegół implementacji; nie testuj metod prywatnych. |
| TEST-03 | Układ Arrange / Act / Assert, jeden powód niepowodzenia, nazwa opisuje zachowanie (`Should_X_When_Y` lub konwencja projektu). |
| TEST-04 | Deterministyczność: bez prawdziwego zegara, sieci, losowości, `sleep` i zależności od kolejności. |
| TEST-05 | Mockuj granice (repozytoria, klienci, zegar, tożsamość); nie mockuj DTO, encji ani value objects. Jedna biblioteka mocków na klasę testów. |
| TEST-06 | Test jednostkowy nie dotyka bazy, sieci ani systemu plików; to, co dotyka, jest testem integracyjnym i tak się nazywa. |
| TEST-07 | Nie usuwaj, nie wyłączaj i nie osłabiaj testu, żeby build przeszedł. Test niestabilny naprawia się albo usuwa z uzasadnieniem w raporcie. |
| TEST-08 | Autoryzacja każdego endpointu ma test: 401 bez tokenu, 403 bez roli. |
| TEST-09 | Reguła biznesowa `BR-*` ma test wskazany w `DOMAIN.md`. |
| TEST-10 | Zachowanie zależne od przeglądarki (layout, fokus, zdarzenia, schowek) weryfikuj w prawdziwej przeglądarce, nie tylko w jsdom. |
| TEST-11 | Bez nowych pakietów testowych bez sprawdzenia konwencji projektu. |

## Macierz weryfikacji

| Typ zmiany | Minimum |
|---|---|
| C# bez zmiany API | build + testy jednostkowe obszaru |
| Zmiana API | build + test handlera/endpointu + test autoryzacji + build i testy frontendu |
| Komponent Angular | build + spec komponentu; przy zachowaniu przeglądarkowym — test w przeglądarce |
| Serwis data-access | build + spec serwisu |
| Model danych | migracja na czystej i na istniejącej bazie + testy integracyjne |
| Dockerfile / pipeline | lokalny build obrazu + uruchomienie kontenera + health check |
| Zależności | czysta instalacja (`npm ci` / `dotnet restore`) + pełny build + pełne testy |

## Jakość przed zakończeniem

Brak nowych ostrzeżeń kompilatora · brak martwego kodu · brak debugowych wypisów · brak sekretów · brak formatowania niezwiązanego z zadaniem.

Format raportu: `00-start/AGENT_WORKFLOW.md` §7.
