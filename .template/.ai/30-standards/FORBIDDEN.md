# Zakazy — listy utrzymywane przez człowieka

> Cztery listy, które uzupełniasz sam. Trzy są egzekwowane **mechanicznie** przez hook, zanim narzędzie się wykona; czwarta to reguły, których nie da się sprawdzić automatem, więc pilnuje ich przegląd.
> AI nie może zmienić żadnej z list twardych ani wyłączyć strażnika — to też jest zablokowane.

## Listy twarde (hook `.claude/guard/guard.mjs`)

| Lista | Plik | Co blokuje | Narzędzia |
|---|---|---|---|
| Lokalizacje | `.claude/guard/forbidden-paths.txt` | `deny` — każdy dostęp; `readonly` — każdą zmianę | Read, Edit, Write, NotebookEdit, Glob, Grep, Bash, PowerShell |
| Czynności w powłoce | `.claude/guard/forbidden-commands.txt` | polecenia pasujące do wzorca | Bash, PowerShell |
| Treść kodu | `.claude/guard/forbidden-content.txt` | zapis tekstu pasującego do wzorca w plikach danego typu | Write, Edit, NotebookEdit |

Format każdej listy jest opisany w nagłówku pliku. Wpis ma postać `wzorzec ## powód` — powód widzi AI w komunikacie blokady.

### Jak dodać zakaz

1. Dopisz linię w odpowiednim pliku (sekcja „twoje wpisy").
2. Sprawdź: `node .claude/guard/guard.mjs --check Edit ścieżka/do/pliku` albo `--check Bash "polecenie"` albo `--check-content plik.cs "tekst"`. Wynik: `DOZWOLONE` lub komunikat blokady.
3. Po zmianie listy lokalizacji: `node .claude/guard/guard.mjs --sync` — dopisuje te same zakazy do `permissions.deny` w `.claude/settings.json` (druga, niezależna warstwa; obejmuje też wyszukiwanie po całym repo).
4. `node .claude/guard/guard.mjs --list` pokazuje wszystkie aktywne reguły.

Zmiana działa od następnego wywołania narzędzia — bez restartu.

### Co jest chronione zawsze (reguły wbudowane)

`.claude/guard/` · `.claude/hooks/` · `.claude/audit/` · `.claude/settings.json` · `.claude/settings.local.json` · `~/.claude/settings.json` — tylko do odczytu dla AI. Dzięki temu agent nie może dopisać sobie wyjątku, zmienić listy ani wyłączyć hooków.

### Zachowanie przy błędzie

Zepsuta lista (błędny regex, linia bez trybu) lub błąd strażnika **blokuje wszystkie wywołania** do czasu poprawki przez człowieka (`"onFailure": "block"` w `settings.json`, wymaga Claude Code 2.1.295+). Komunikat wskazuje plik i linię.

### Granice — czego ta warstwa nie gwarantuje

- **Powłoka to dopasowanie tekstu.** Polecenie zapisane okrężnie (skrypt uruchomiony z pliku, zmienna zamiast ścieżki, `rm -rf` wewnątrz skryptu npm) może nie pasować do wzorca. Dlatego wrażliwe lokalizacje trzymaj także w `permissions.deny` (`--sync`), a rzeczy krytyczne zabezpieczaj poza AI: uprawnienia IAM, ochrona gałęzi, brak poświadczeń produkcyjnych na maszynie deweloperskiej.
- **Wyszukiwanie po całym repo** (`Grep` bez wskazania ścieżki) omija sprawdzenie ścieżki przez hook; zatrzymuje je warstwa `permissions.deny`.
- **Tylko Claude Code.** Copilot, Cursor i inne narzędzia nie wykonują tego hooka. Dla Copilota listy są przepisywane do `.github/instructions/forbidden.instructions.md` (skrypt `sync-instructions.mjs`) — to instrukcja, nie blokada.
- **Wymaga Node.js** na maszynie. Bez niego hook się nie uruchomi i (dzięki `onFailure`) zablokuje pracę zamiast ją przepuścić.
- **Człowiek z dostępem do repo** może wyłączyć hook w ustawieniach. Wymuszenie organizacyjne daje dopiero konfiguracja zarządzana (managed settings).

## Dziennik audytu

Hook `.claude/hooks/audit-log.mjs` zapisuje każde wywołanie narzędzia do `.claude/audit/RRRR-MM-DD.jsonl` (jedna linia JSON: czas, sesja, agent, narzędzie, ścieżka lub polecenie, wynik). Treść plików i wyjście poleceń nie są zapisywane — tylko długości. Blokady strażnika trafiają tam jako zdarzenie `Blocked`, formatowanie jako `Format`. Katalog jest poza gitem i tylko do odczytu dla AI.

```bash
grep '"Blocked"' .claude/audit/*.jsonl          # co próbowano zrobić wbrew zakazom
grep '"tool":"Bash"' .claude/audit/2026-01-15.jsonl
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
