# Workflow agenta

> Jedyne miejsce opisujące tryb pracy i format raportu. Inne pliki linkują tutaj.

## 1. Start sesji

1. Przeczytaj `.github/copilot-instructions.md`, potem `INDEX.md` i trzy pliki startowe.
2. Otwórz pliki obszaru zadania wg tabeli w `INDEX.md` — tylko wiersz swojego zadania.
   Sprawdź pamięć tematyczną: `node .github/hooks/recall.mjs <słowa kluczowe zadania>`; otwórz notatki, których opis dotyczy zadania.
3. Zweryfikuj w repo fakty, na których oprzesz zmianę (wersje, nazwy, komendy).
4. Jeżeli dokumentacja kłamie — kod wygrywa; popraw dokumentację w tej samej sesji.

## 2. Przed zmianą kodu

Ustal i zapisz w odpowiedzi (krótko):

- który obszar i które warstwy dotykasz,
- które pliki są źródłem prawdy,
- które testy chronią ten obszar,
- czy naruszasz kontrakt API, schemat bazy albo twarde ograniczenie projektu,
- czy potrzebna jest decyzja techniczna (ADR) albo zgoda użytkownika,
- dla każdego nowego wejścia: skąd pochodzi, kto je kontroluje i gdzie kończy (`SEC-20`).

## 3. Podczas pracy

- Bez skrótów — `30-standards/AI_DISCIPLINE.md`. Przyczyna zamiast objawu (`AI-01`); po dwóch nieudanych poprawkach wracasz do pomiaru (`AI-14`).
- Bezpieczeństwo jest częścią implementacji, nie etapem po niej — `SEC-20`…`SEC-33`.
- Jedna spójna zmiana na raz; nie poprawiaj niepowiązanego kodu.
- Zmiana API → sprawdź konsumenta (frontend, integracje). Zmiana DTO we froncie → sprawdź backend.
- Zmiana modelu danych → migracja + wpływ na istniejące dane.
- Niejasność, której nie da się potwierdzić w repo → `50-state/RISKS_ASSUMPTIONS.md` jako założenie.
- Decyzja techniczna → nowy plik w `60-decisions/`.
- Kosztowna diagnoza, zaskakujące zachowanie narzędzia, poprawka założenia od użytkownika → notatka (`/remember`), od razu, nie „na koniec".
- Kontekst jest budżetem — `30-standards/TOKEN_ECONOMY.md`: szukaj zanim przeczytasz, czytaj raz, polecenia cicho i wąsko.

## 4. Weryfikacja

Stosuj macierz z `30-standards/TESTING_QUALITY.md` (`/verify`). Kolejność: kompilacja → testy jednostkowe → integracyjne → test w działającej aplikacji. Czego nie dało się uruchomić — napisz wprost, dlaczego. Wynik wpisujesz tylko z komendy uruchomionej w tej sesji (`AI-05`).

## 5. Bramka standardów

Uruchom `/standards-check`. Znaleziska:

| Poziom | Znaczenie | Reakcja |
|---|---|---|
| `BLOCKER` | łamie regułę bezpieczeństwa, kontrakt, twarde ograniczenie albo psuje build/testy | napraw przed zakończeniem |
| `MAJOR` | łamie regułę standardu z ID | napraw albo uzasadnij w raporcie |
| `MINOR` | sugestia jakościowa | według uznania |

## 6. Koniec sesji

Uruchom `/session-end`. Minimum: `CURRENT_STATE.md`, `TASK_HANDOFF.md`, `CHANGELOG.md` oraz notatki z tego, czego nie widać w kodzie. Dodatkowo, gdy dotyczy: ADR, ryzyko, `FEATURES.md`, `API_CONTRACTS.md`, `DATABASE.md`, `TECH_STACK.md`.

## 7. Format raportu końcowego

```md
## Zmieniono
- plik / obszar — co i dlaczego

## Zweryfikowano
- `komenda` — wynik (liczby, nie „działa")

## Ryzyka / niedokończone
- kryteria niezrealizowane, rzeczy niezweryfikowane, obejścia oznaczone jako obejścia (`AI-06`)

## Następny krok
- ...
```

## Reguły anty-chaos

- Bez masowego formatowania i zmian stylu całego modułu.
- Lockfile zmienia się tylko razem z zależnością.
- Bez migracji frameworka i aktualizacji major bez zadania.
- Testy, ostrzeżenia, zaślepki, `TODO`: reguły `AI-02`–`AI-04` — bez wyjątków „na chwilę".
- Narzędzia pomocnicze, sondy i pliki tymczasowe trzymaj poza repozytorium.
- Nie instaluj oprogramowania systemowego bez zgody.
