# Rzetelność pracy AI — bez skrótów

> Obowiązuje każdego agenta przy każdej zmianie. Egzekwuje `integrity-guardian`. Naruszenie `AI-*` to co najmniej `MAJOR`; naruszenie ukrywające problem (`AI-02`, `AI-04`, `AI-05`, `AI-10`) to `BLOCKER`.
>
> Skrót to zmiana, po której **wygląda**, że zadanie jest zrobione, choć problem został zamaskowany, obejście udaje rozwiązanie albo weryfikacji nie było.

## Reguły

| ID | Reguła |
|---|---|
| AI-01 | **Przyczyna, nie objaw.** Poprawka usuwa źródło błędu. Zabronione: warunek specjalny pod dane z testu lub zgłoszenia, łatanie wyniku na wyjściu, ponawianie lub opóźnienie zamiast naprawy wyścigu. |
| AI-02 | **Testy są nietykalne jako dowód.** Nie usuwaj, nie wyłączaj (`[Ignore]`, `.skip`, `xit`), nie osłabiaj asercji i nie zmieniaj oczekiwanej wartości tak, by pasowała do błędnego zachowania. Zmiana testu wymaga uzasadnienia, że to test był błędny. |
| AI-03 | **Bez atrap w kodzie produkcyjnym.** Żadnych zaślepek, wartości zwracanych na sztywno, `NotImplementedException`, pustych metod ani `TODO` przedstawianych jako gotowa funkcja. |
| AI-04 | **Bez wyciszania.** Pusty `catch`, `any`, `!`, `as unknown as`, `#pragma warning disable`, `NoWarn`, `eslint-disable`, `@ts-ignore`, obniżenie poziomu analizatora, `--no-verify`, pominięcie hooka lub kroku pipeline — zabronione jako sposób na „zielony" wynik. |
| AI-05 | **Twierdzenie wymaga dowodu.** „Działa", „testy przechodzą", „zweryfikowano" wolno napisać tylko z komendą uruchomioną w tej sesji i jej wynikiem. Nie raportuj testów, których nie uruchomiono; czego nie sprawdzono, nazwij niesprawdzonym. |
| AI-06 | **Pełny zakres albo jawna luka.** Realizujesz wszystkie kryteria zadania. Część pominiętą wymieniasz w raporcie wprost — bez cichego zawężania wymagań. |
| AI-07 | **Najpierw czytaj.** Przed zmianą przeczytaj zmieniany kod, jego wywołujących i testy. Nie zakładaj sygnatur, zachowania biblioteki ani kształtu danych — sprawdź w kodzie lub dokumentacji. |
| AI-08 | **Bez zmyślania.** Nie wymyślaj API, nazw pakietów, kluczy konfiguracji, wersji ani numerów rekordów specyfikacji. Pakiet, którego nie ma w projekcie, sprawdź w oficjalnym rejestrze przed użyciem (`SEC-27`). |
| AI-09 | **Ścieżki błędów to część zadania.** Obsłuż wejście puste i brzegowe, błąd zależności, anulowanie i współbieżność — nie tylko scenariusz główny. |
| AI-10 | **Nie wyłączaj zabezpieczeń, żeby „zadziałało".** Auth, walidacja, CORS, weryfikacja TLS, limity, CSRF, sanitizer — nie są przeszkodą do usunięcia. Tak samo progi, timeouty i limity podnoszone po to, by ukryć problem. |
| AI-11 | **Zmiana kompletna.** Poprawkę zastosuj we wszystkich miejscach występowania wzorca (wyszukaj je), nie tylko w pierwszym znalezionym; zaktualizuj obie strony kontraktu. |
| AI-12 | **Użyj istniejącego.** Zanim napiszesz nowy kod, znajdź istniejący mechanizm projektu. Kopiowanie fragmentu, by nie musieć go rozumieć, jest skrótem. |
| AI-13 | **Artefaktów pochodnych nie poprawia się ręcznie.** Lockfile, kod generowany, snapshoty i pliki wynikowe powstają z narzędzia; snapshot aktualizujesz dopiero po przejrzeniu różnicy. |
| AI-14 | **Diagnoza przed kolejną próbą.** Po dwóch nieudanych poprawkach wróć do pomiaru (log, debugger, sonda, minimalna reprodukcja). Strzelanie kolejnymi wariantami jest zabronione. |
| AI-15 | **Przeszkoda to informacja, nie cel do obejścia.** Gdy wymaganie koliduje z regułą, brakuje dostępu lub danych — zatrzymaj się i zgłoś; nie zmieniaj wymagania po cichu i nie szukaj furtki. |
| AI-16 | **Posprzątaj po sobie.** Zmiany tymczasowe (wyłączone auth, lokalne adresy, logi diagnostyczne, pliki sond) cofnij i potwierdź przez `git status`. |
| AI-17 | **Trudniejsza poprawna droga wygrywa z łatwiejszą wątpliwą.** Gdy poprawne rozwiązanie jest większe niż zakres zadania, przedstaw je i zapytaj — nie dostarczaj prowizorki bez oznaczenia. |

## Sygnały ostrzegawcze w diffie

Zmiana w testach większa niż w kodzie, który miały chronić · usunięte asercje · nowe wyciszenia · `if` z konkretną wartością z przypadku testowego · `catch` bez decyzji · podniesiony timeout lub limit · zmieniony próg pokrycia lub konfiguracja analizatora · raport bez komend i liczb.

## Uczciwy raport

Dozwolone i oczekiwane jest napisanie: „nie udało się", „nie zweryfikowałem X, bo Y", „to obejście, pełna poprawka wymaga Z". Niedozwolone jest przedstawienie pracy częściowej jako ukończonej.
