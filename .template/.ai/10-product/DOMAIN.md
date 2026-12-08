# Domena

> Czytaj przed zmianą logiki biznesowej. Definicje słów: `00-start/GLOSSARY.md`.

## Model pojęciowy

```text
{{AGREGAT}} 1 ──── * {{ENCJA}}
```

## Encje i agregaty

**`{{Encja}}`** (`{{ścieżka/Encja.cs}}`) — {{rola; agregat-root?}}

- Pola kluczowe: {{...}}
- Operacje zmieniające stan: `{{Metoda}}` — {{co gwarantuje}}

## Reguły biznesowe

Każda reguła ma ID, miejsce egzekwowania i test. Reguła bez testu to życzenie.

| ID | Reguła | Egzekwowana w | Test |
|---|---|---|---|
| BR-001 | {{REGUŁA}} | `{{Klasa.Metoda}}` | `{{KlasaTestów}}` |

## Cykle życia (maszyny stanów)

| Stan | Dozwolone przejścia | Kto wyzwala |
|---|---|---|
| {{STAN}} | {{→ STAN}} | {{użytkownik / worker / integracja}} |

## Zasady dla agenta

- Reguła biznesowa żyje w domenie lub warstwie aplikacji, nigdy w kontrolerze ani komponencie (`ARCH-03`).
- Zmiana reguły `BR-*` wymaga aktualizacji tej tabeli i testu w tej samej zmianie.
- Nie wymyślaj reguł — brak wymagania zapisz jako założenie w `50-state/RISKS_ASSUMPTIONS.md`.
