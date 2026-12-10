---
name: remember
description: Zapisuje trwałą wiedzę jako krótką notatkę w .ai/65-knowledge/notes - pułapkę, przyczynę nieoczywistego błędu, zaskakujące zachowanie biblioteki lub narzędzia, ustalenie z diagnozy, poprawkę założenia podaną przez użytkownika. Użyj po diagnozie trwającej ponad 30 minut, gdy coś zadziałało inaczej niż oczekiwano, gdy użytkownik mówi "zapamiętaj", oraz na koniec sesji, w której odkryto coś, czego nie widać w kodzie.
argument-hint: "<co zapamiętać>"
---

# Zapis do pamięci tematycznej

Notatka nie kosztuje tokenów, dopóki nie jest potrzebna: do kontekstu trafia tylko jej jednolinijkowy opis, i tylko wtedy, gdy agent dotyka pliku pasującego do `paths`. Dlatego warto pisać ich dużo — ale każdą wąsko.

## 1. Czy to jest notatka?

| Treść | Miejsce |
|---|---|
| pułapka, przyczyna błędu, zachowanie narzędzia, wynik pomiaru | **notatka** |
| wybór między alternatywami | ADR (`/new-adr`) |
| reguła, którą wszyscy mają stosować | `30-standards/` — propozycja dla człowieka |
| co zrobiono w tej sesji, co dalej | `50-state/` (`/session-end`) |
| procedura operacyjna | `40-operations/RUNBOOK.md` |
| coś widocznego w kodzie, gicie lub ADR | nigdzie (`KN-01`) |

## 2. Sprawdź, czy już istnieje

```bash
node .github/hooks/recall.mjs <2–4 słowa kluczowe>
```

Trafienie o tym samym fakcie → zaktualizuj tamtą notatkę (`KN-05`).

## 3. Napisz

Plik `.ai/65-knowledge/notes/<slug>.md` według `.ai/templates/KNOWLEDGE_NOTE.md`:

- **`description`** — jedno zdanie do 160 znaków: objaw i sedno. Czytelnik decyduje po nim, czy otworzyć plik. Dobre: „Dwa @HostListener na to samo zdarzenie nadpisują się po cichu — działa tylko ostatni". Złe: „Uwagi o HostListener".
- **`paths`** — wąskie wzorce plików, przy których ta wiedza jest potrzebna. Bez `**/*` (`KN-03`).
- **`tags`** — 2–5 słów, po których ktoś będzie szukał (nazwa biblioteki, objaw, kod błędu).
- **Treść** — Objaw · Przyczyna · Rozwiązanie · Jak sprawdzić. Do 40 linii, bez logów i diffów (`TOK-08`): wniosek i komenda, która go potwierdza.

Zapisuj fakty sprawdzone w tej sesji. Hipotezę oznacz jako hipotezę albo nie zapisuj.

## 4. Sprawdź przywołanie

```bash
node .github/hooks/recall.mjs --path <plik, przy którym notatka ma się pojawić>
node .github/skills/docs-check/scripts/check.mjs
```

Pierwsze polecenie musi wypisać nową notatkę; drugie — przejść bez błędów formatu.
