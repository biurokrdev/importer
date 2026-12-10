---
name: docs-check
description: Deterministyczna kontrola spójności pamięci projektu i konfiguracji agentów - budżety rozmiaru plików .ai/, istnienie cytowanych identyfikatorów reguł, zgodność INDEX.md z plikami, rejestr ADR, martwe odnośniki do plików, agentów i skilli, aktualność instrukcji z listą zakazów. Użyj po każdej zmianie w .ai/, .github/instructions/ lub listach zakazów, na koniec sesji oraz przed i po /memory-compact.
---

# Kontrola spójności dokumentacji

Liczenie linii, szukanie martwych odnośników i porównywanie list to praca dla skryptu, nie dla modelu. Skrypty nie mają zależności poza Node.js.

## Kontrola

```bash
node .github/skills/docs-check/scripts/check.mjs          # raport tekstowy, kod wyjścia 1 przy błędach
node .github/skills/docs-check/scripts/check.mjs --json   # do dalszego przetwarzania
```

| Kontrola | Co sprawdza | Reguła |
|---|---|---|
| budżety | liczba linii względem tabeli w `.ai/30-standards/DOCS_GOVERNANCE.md` | `DOC-03` |
| reguły | każdy cytowany identyfikator (`BE-07`, `SEC-22`…) ma dokładnie jedną definicję w `.ai/` | `DOC-01` |
| indeks | każdy plik `.ai/` ma wpis w `INDEX.md` | `DOC-06` |
| adr | numeracja bez powtórzeń, każdy ADR w indeksie `60-decisions/README.md` | `DOC-04` |
| odnośniki | ścieżki plików, nazwy agentów i skilli wymienione w dokumentach istnieją | `DOC-11` |
| znaczniki | niewypełnione `{{...}}` (uwaga, nie błąd) | `DOC-07` |
| zakazy | `forbidden.instructions.md` odpowiada listom w `.github/guard/` | `DOC-01` |
| notatki | każda notatka ma opis do 160 znaków, wąskie `paths`, unikalną nazwę | `KN-02`, `KN-03` |
| start | szacowany koszt kontekstu ładowanego w każdej sesji (uwaga powyżej 8000 tokenów) | `TOK-07` |

Budżety nie są zaszyte w skrypcie — źródłem jest tabela w `DOCS_GOVERNANCE.md`. Zmiana limitu = zmiana tabeli.

## Lista zakazów jako instrukcja

Listy w `.github/guard/forbidden-*.txt` są jedynym źródłem. Strażnik egzekwuje je w hooku, a ten skrypt zapisuje je dodatkowo jako instrukcję:

```bash
node .github/skills/docs-check/scripts/sync-instructions.mjs          # zapisuje .github/instructions/forbidden.instructions.md
node .github/skills/docs-check/scripts/sync-instructions.mjs --check  # tylko porównuje
```

Pliku z nagłówkiem „PLIK GENEROWANY" nie edytuj ręcznie — zmień listę i uruchom skrypt. Pozostałe pliki w `.github/instructions/` są pisane ręcznie.

## Procedura

1. Uruchom `check.mjs`.
2. Błąd `zakazy` → uruchom `sync-instructions.mjs` i powtórz kontrolę.
3. Pozostałe błędy napraw u źródła: brakujący wpis dopisz do `INDEX.md`, martwy odnośnik popraw albo usuń, przekroczony budżet zgłoś do `/memory-compact`. **Nie** podnoś limitu w tabeli i **nie** usuwaj treści, żeby kontrola przeszła (`AI-04`).
4. Nieznany identyfikator reguły oznacza literówkę albo regułę, której nikt nie zdefiniował — nie dopisuj definicji „na szybko"; nowa reguła wymaga decyzji człowieka.
5. Podaj w raporcie ostatnią linię wyniku (`WYNIK: PASS | FAIL`) i listę naprawionych pozycji.

Kontrola sprawdza formę, nie treść: nie wykryje, że dokument opisuje nieaktualny stan kodu. Zgodność faktów z repozytorium ocenia agent `docs-keeper`.
