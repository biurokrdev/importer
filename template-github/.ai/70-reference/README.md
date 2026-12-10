# Materiały referencyjne

Analizy głębokie, raporty luk, audyty, benchmarki, diagramy. Agent **nie czyta** ich na starcie — otwiera konkretny plik, gdy wskaże go `INDEX.md` lub ADR.

## Co tu trafia

| Rodzaj | Przykład nazwy | Szablon |
|---|---|---|
| Opis techniczny podsystemu | `{{PODSYSTEM}}.md` | — |
| Raport luk / macierz zgodności | `{{OBSZAR}}_GAP_REPORT.md` | `../templates/GAP_REPORT.md` |
| Audyt | `AUDIT_{{TEMAT}}_{{RRRR-MM}}.md` | — |
| Benchmarki i progi | `BENCHMARKS.md` | — |
| Diagramy | `diagrams/{{nazwa}}.md` (Mermaid) lub `.drawio` | — |

## Co tu nie trafia

- reguły (→ `30-standards/`), stan pracy (→ `50-state/`), decyzje (→ `60-decisions/`),
- eksporty do innych systemów, pliki binarne, dane testowe, sondy i skrypty pomocnicze (`DOC-10`).

## Obowiązkowy nagłówek pliku

```md
> Cel: po co ten dokument istnieje
> Snapshot: RRRR-MM-DD · Status: aktualny | historyczny
> Powiązane: ADR-NNNN, plik źródłowy / moduł
```

Dokument, którego temat zamknięto, oznacz `historyczny` zamiast go aktualizować. Każdy plik ma wpis w `INDEX.md` (`DOC-06`).
