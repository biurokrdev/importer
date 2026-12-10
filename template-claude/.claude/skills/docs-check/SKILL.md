---
name: docs-check
description: Deterministyczna kontrola spójności pamięci projektu i konfiguracji agentów - budżety rozmiaru plików .ai/, istnienie cytowanych identyfikatorów reguł, zgodność INDEX.md z plikami, rejestr ADR, martwe odnośniki do plików, agentów i skilli. Użyj po każdej zmianie w .ai/, .claude/rules/ lub listach zakazów, na koniec sesji oraz przed i po /memory-compact.
---

# Kontrola spójności dokumentacji

Liczenie linii, szukanie martwych odnośników i porównywanie list to praca dla skryptu, nie dla modelu. Skrypty nie mają zależności poza Node.js.

## Kontrola

```bash
node .claude/skills/docs-check/scripts/check.mjs          # raport tekstowy, kod wyjścia 1 przy błędach
node .claude/skills/docs-check/scripts/check.mjs --json   # do dalszego przetwarzania
```

| Kontrola | Co sprawdza | Reguła |
|---|---|---|
| budżety | liczba linii względem tabeli w `.ai/30-standards/DOCS_GOVERNANCE.md` | `DOC-03` |
| reguły | każdy cytowany identyfikator (`BE-07`, `SEC-22`…) ma dokładnie jedną definicję w `.ai/` | `DOC-01` |
| indeks | każdy plik `.ai/` ma wpis w `INDEX.md` | `DOC-06` |
| adr | numeracja bez powtórzeń, każdy ADR w indeksie `60-decisions/README.md` | `DOC-04` |
| odnośniki | ścieżki plików, nazwy agentów i skilli wymienione w dokumentach istnieją | `DOC-11` |
| znaczniki | niewypełnione `{{...}}` (uwaga, nie błąd) | `DOC-07` |
| notatki | każda notatka ma opis do 160 znaków, wąskie `paths`, unikalną nazwę | `KN-02`, `KN-03` |
| start | szacowany koszt kontekstu ładowanego w każdej sesji (uwaga powyżej 8000 tokenów) | `TOK-07` |

Budżety nie są zaszyte w skrypcie — źródłem jest tabela w `DOCS_GOVERNANCE.md`. Zmiana limitu = zmiana tabeli.

## Procedura

1. Uruchom `check.mjs`.
2. Pozostałe błędy napraw u źródła: brakujący wpis dopisz do `INDEX.md`, martwy odnośnik popraw albo usuń, przekroczony budżet zgłoś do `/memory-compact`. **Nie** podnoś limitu w tabeli i **nie** usuwaj treści, żeby kontrola przeszła (`AI-04`).
3. Nieznany identyfikator reguły oznacza literówkę albo regułę, której nikt nie zdefiniował — nie dopisuj definicji „na szybko"; nowa reguła wymaga decyzji człowieka.
4. Podaj w raporcie ostatnią linię wyniku (`WYNIK: PASS | FAIL`) i listę naprawionych pozycji.

Kontrola sprawdza formę, nie treść: nie wykryje, że dokument opisuje nieaktualny stan kodu. Zgodność faktów z repozytorium ocenia agent `docs-keeper`.
