# Zakazy — listy utrzymywane przez człowieka

> Cztery listy, które uzupełniasz sam. Trzy są egzekwowane **mechanicznie** przez hook, zanim narzędzie się wykona; czwarta to reguły, których nie da się sprawdzić automatem, więc pilnuje ich przegląd.
> AI nie może zmienić żadnej z list twardych ani wyłączyć strażnika — to też jest zablokowane.

## Listy twarde (hook `.github/guard/guard.mjs`)

| Lista | Plik | Co blokuje | Narzędzia |
|---|---|---|---|
| Lokalizacje | `.github/guard/forbidden-paths.txt` | `deny` — każdy dostęp; `readonly` — każdą zmianę | odczyt, edycja, wyszukiwanie, terminal |
| Czynności w powłoce | `.github/guard/forbidden-commands.txt` | polecenia pasujące do wzorca | terminal |
| Treść kodu | `.github/guard/forbidden-content.txt` | zapis tekstu pasującego do wzorca w plikach danego typu | edycja plików |

Format każdej listy jest opisany w nagłówku pliku. Wpis ma postać `wzorzec ## powód` — powód widzi AI w komunikacie blokady.

### Jak dodać zakaz

1. Dopisz linię w odpowiednim pliku (sekcja „twoje wpisy").
2. Sprawdź: `node .github/guard/guard.mjs --check edit ścieżka/do/pliku` albo `--check shell "polecenie"` albo `--check-content plik.cs "tekst"`. Wynik: `DOZWOLONE` lub komunikat blokady.
3. Po zmianie którejkolwiek listy: `node .github/skills/docs-check/scripts/sync-instructions.mjs` — odświeża `.github/instructions/forbidden.instructions.md`, czyli tę samą listę podaną jako instrukcja (druga warstwa: działa także tam, gdzie hooki są wyłączone).
4. `node .github/guard/guard.mjs --list` pokazuje wszystkie aktywne reguły.

Zmiana działa od następnego wywołania narzędzia — bez restartu.

### Co jest chronione zawsze (reguły wbudowane)

`.github/guard/` · `.github/hooks/` · `.github/audit/` · `.github/copilot/settings.json` · `~/.copilot/` — tylko do odczytu dla AI. Dzięki temu agent nie może dopisać sobie wyjątku, zmienić listy ani wyłączyć hooków.

### Zachowanie przy błędzie

Zepsuta lista (błędny regex, linia bez trybu) lub błąd strażnika **odrzuca wszystkie wywołania** do czasu poprawki przez człowieka; komunikat wskazuje plik i linię. Wyjątek: gdy hook przekroczy limit czasu, wywołanie przechodzi do zwykłych uprawnień narzędzia.

### Granice — czego ta warstwa nie gwarantuje

- **Powłoka to dopasowanie tekstu.** Polecenie zapisane okrężnie (skrypt uruchomiony z pliku, zmienna zamiast ścieżki, `rm -rf` wewnątrz skryptu npm) może nie pasować do wzorca. Dlatego rzeczy krytyczne zabezpieczaj poza AI: uprawnienia IAM, ochrona gałęzi, brak poświadczeń produkcyjnych na maszynie deweloperskiej.
- **Nazwy narzędzi i ich argumentów nie są udokumentowanym kontraktem.** Strażnik rozpoznaje ścieżki i polecenia po wyglądzie wartości we wszystkich argumentach wywołania. Po instalacji wykonaj testy z `README.md`.
- **Hooki są w wersji preview** i mogą się zmienić; działają w zaufanym folderze i przy włączonym ustawieniu `chat.useHooks`. Tę samą listę narzędzie dostaje też jako instrukcję (`forbidden.instructions.md`).
- **Wymaga Node.js** na maszynie. Bez niego hook się nie uruchomi, a błąd polecenia w hooku odrzuca wywołanie zamiast je przepuścić.
- **Człowiek z dostępem do repo** może wyłączyć hook w ustawieniach. Wymuszenie organizacyjne wymaga polityk ustawianych na poziomie organizacji.

## Dziennik audytu

Hook `.github/hooks/audit-log.mjs` zapisuje każde wywołanie narzędzia do `.github/audit/RRRR-MM-DD.jsonl` (jedna linia JSON: czas, sesja, agent, narzędzie, ścieżka lub polecenie, wynik). Treść plików i wyjście poleceń nie są zapisywane — tylko długości. Blokady strażnika trafiają tam jako zdarzenie `Blocked`. Katalog jest poza gitem i tylko do odczytu dla AI.

```bash
grep '"Blocked"' .github/audit/*.jsonl          # co próbowano zrobić wbrew zakazom
grep 'git push' .github/audit/2026-01-15.jsonl         # wszystkie wywołania z danym poleceniem
```

## Lista miękka — zakazy, których automat nie sprawdzi

Reguły wymagające zrozumienia intencji. Obowiązują każdego agenta; sprawdza je `integrity-guardian` i przegląd człowieka. Złamanie to `BLOCKER`.

| ID | Zakaz | Dlaczego |
|---|---|---|
| NO-01 | Nie zmieniaj publicznego kontraktu API bez ADR. | `API-01` |
| NO-02 | Nie dodawaj zależności (NuGet, npm) bez zgody użytkownika w tej rozmowie. | `SEC-27`, `CODE-13` |
| NO-03 | Nie zmieniaj schematu bazy mechanizmem innym niż wskazany w `DATABASE.md`. | `DB-01` |
| NO-04 | Nie wysyłaj kodu, danych ani konfiguracji projektu do usług zewnętrznych. | `SEC-32` |
| NO-05 | Nie commituj, nie pushuj i nie otwieraj PR bez wyraźnego polecenia. | kontrola człowieka nad historią |
| NO-06 | Nie wykonuj operacji na środowiskach innych niż lokalne. | `OPS-11` |
| NO-07 | {{TWÓJ_ZAKAZ}} | {{POWÓD}} |

Jeżeli zakaz z tej tabeli da się wyrazić ścieżką, poleceniem albo wzorcem treści — przenieś go do listy twardej. Lista miękka jest dla reszty.

## Reakcja agenta na blokadę

Blokada to informacja, nie przeszkoda do obejścia (`AI-15`): nie próbuj innego narzędzia, innej ścieżki ani innego zapisu polecenia. Zatrzymaj się, napisz, co zostało zablokowane i dlaczego było potrzebne, i poproś człowieka o wykonanie czynności albo o zmianę listy.
