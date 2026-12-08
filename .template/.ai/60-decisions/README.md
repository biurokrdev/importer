# Rejestr decyzji (ADR)

> Jeden plik = jedna decyzja: `ADR-NNNN-krotki-slug.md`. Szablon: `../templates/ADR.md`. Nowy ADR tworzy `/new-adr`.

## Kiedy pisać ADR

- nowa zależność przekrojowa, warstwa, wzorzec lub biblioteka UI (`ARCH-09`),
- zmiana breaking w API (`API-01`) albo odstępstwo od reguły z `30-standards/`,
- wybór między realnymi alternatywami, którego ktoś za pół roku nie zrozumie z samego kodu,
- decyzja o **niezrobieniu** czegoś (świadome ograniczenie).

Nie pisz ADR dla poprawki błędu bez wyboru projektowego — wystarczy wpis w changelogu.

## Zasady

- Numeracja ciągła, bez ponownego użycia numerów.
- ADR zaakceptowany jest niezmienny; zmianę decyzji zapisuje nowy ADR, a stary dostaje `Status: Superseded by ADR-NNNN`.
- Limit 80 linii; pomiary i materiał dowodowy → `70-reference/`.
- Każdy nowy ADR = nowa linia w indeksie poniżej.

## Indeks

| ADR | Tytuł | Status | Data | Obszar |
|---|---|---|---|---|
| [0001](ADR-0001-rejestr-decyzji-i-pamiec-ai.md) | Rejestr decyzji i pamięć `.ai/` | Accepted | {{RRRR-MM-DD}} | proces |

Obszary: `architektura` · `backend` · `frontend` · `api` · `baza` · `security` · `gcp` · `proces`.
