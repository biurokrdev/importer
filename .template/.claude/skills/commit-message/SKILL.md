---
name: commit-message
description: Generuje opis commita na podstawie zmian w poczekalni git (staged) - temat i treść zgodne z konwencją repozytorium, z powodem zmiany, odnośnikami do ADR lub zgłoszenia i oznaczeniem zmian breaking. Użyj, gdy użytkownik prosi o opis commita, komunikat commita, commit message albo o przygotowanie commita. Skill tylko przygotowuje tekst - nie wykonuje commita bez wyraźnego polecenia.
argument-hint: "[--all] [dodatkowy kontekst, np. numer zgłoszenia]"
---

# Opis commita

Wynikiem jest **tekst do wklejenia**. Commit wykonujesz tylko wtedy, gdy użytkownik wyraźnie o to poprosi w tej wiadomości (`NO-05`).

## 1. Zbierz dane jednym poleceniem

```bash
node .claude/skills/commit-message/scripts/collect.mjs          # zmiany w poczekalni (staged)
node .claude/skills/commit-message/scripts/collect.mjs --all    # całe drzewo robocze
```

Skrypt zwraca zwarty raport: zakres, gałąź i identyfikator zgłoszenia z jej nazwy, ostatnie tematy commitów (konwencja), listę plików z rozmiarem zmian, obszary oraz skrócony diff bez plików generowanych i binarnych. Nie uruchamiaj osobno `git diff` ani `git log` i nie czytaj zmienionych plików w całości (`TOK-01`, `TOK-05`) — dociągnij fragment tylko wtedy, gdy z raportu nie da się ustalić **powodu** zmiany.

Reaguj na komunikaty skryptu:

- **Brak zmian** — powiedz to i zakończ.
- **Nic w poczekalni** — opis dotyczy drzewa roboczego; zaznacz to w odpowiedzi.
- **Pliki wrażliwe** (`.env`, `*.secrets.json`, klucze, `.claude/audit/`) — nie pisz opisu, tylko wskaż pliki do wycofania z poczekalni (`SEC-01`).

## 2. Ustal konwencję

1. Jeżeli większość ostatnich tematów ma postać `typ(zakres): opis` — stosuj Conventional Commits w tym samym języku co historia.
2. Jeżeli historia ma inną spójną konwencję (prefiks zgłoszenia, inny język, inny tryb) — stosuj ją.
3. Jeżeli historia nie ma konwencji (tematy typu „fix", „poprawki") — użyj formatu z punktu 3 i języka, w którym pisze użytkownik.

## 3. Napisz

```text
typ(zakres): temat w trybie rozkazującym, do 72 znaków, bez kropki

Dlaczego ta zmiana była potrzebna i co zmienia w zachowaniu — 1–4 zdania
albo krótka lista. Nie przepisuj diffu: „co" widać w kodzie.

BREAKING CHANGE: co przestaje działać i co ma zrobić konsument
Refs: ADR-NNNN, ZGŁOSZENIE-123
```

| Typ | Kiedy |
|---|---|
| `feat` | nowa możliwość widoczna dla użytkownika lub konsumenta API |
| `fix` | naprawa błędnego zachowania |
| `refactor` | zmiana struktury bez zmiany zachowania |
| `perf` | poprawa wydajności |
| `test` | wyłącznie testy |
| `docs` | wyłącznie dokumentacja (w tym `.ai/`) |
| `build` / `ci` | zależności, obrazy, pipeline |
| `chore` | utrzymanie bez wpływu na kod produkcyjny |

Zasady:

- **Zakres** to nazwa modułu lub obszaru z listy plików (np. `api`, `editor`, `infra`), nie nazwa pliku.
- **Temat** nazywa skutek („odrzuca upload powyżej limitu"), nie czynność („zmiany w walidatorze").
- **Treść** odpowiada na „dlaczego"; pomiń ją, gdy temat mówi wszystko.
- **Zmiana breaking** (`API-01`, `DB-02`): `!` po typie i stopka `BREAKING CHANGE:`.
- **Odnośniki:** identyfikator zgłoszenia z gałęzi lub od użytkownika; numer ADR, jeżeli zmiana go realizuje.
- **Tylko fakty z diffu i z tej sesji.** Nie pisz „testy przechodzą" ani „zweryfikowano", jeżeli nie uruchomiłeś ich w tej sesji (`AI-05`). Nie przypisuj zmianie skutków, których w diffie nie widać.
- Bez emoji, bez nazw narzędzi AI w temacie, bez danych wrażliwych i nazw klientów.

## 4. Sprawdź, czy to jeden commit

Jeżeli raport pokazuje niepowiązane zmiany (różne obszary i różne powody, np. poprawka błędu razem z formatowaniem albo aktualizacją zależności — `CODE-01`), zaproponuj podział: lista commitów, a dla każdego pliki i osobny opis. Nie rozdzielaj samodzielnie poczekalni.

## 5. Odpowiedź

1. Opis w jednym bloku kodu, gotowy do skopiowania.
2. Pod nim najwyżej dwie linie uwag: zakres (poczekalnia czy drzewo robocze), pliki nieśledzone, które nie wejdą do commita, propozycja podziału.

Nie dodawaj wariantów „do wyboru", chyba że użytkownik o nie prosi.

## Gdy użytkownik każe wykonać commit

Commituj wyłącznie to, co jest w poczekalni — bez `git add -A`, bez `--no-verify`, bez `--amend`, chyba że o to poprosił. Opis przekaż przez plik lub heredoc, żeby zachować podział na linie. Po commicie podaj skrót i temat z `git log -1 --oneline`. Nie pushuj.
