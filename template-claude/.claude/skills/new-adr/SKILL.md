---
name: new-adr
description: Zapisuje decyzję techniczną jako nowy plik ADR w .ai/60-decisions z kolejnym numerem i wpisem w indeksie. Użyj, gdy podjęto lub trzeba podjąć decyzję o architekturze, zależności, wzorcu, zmianie breaking w API, odstępstwie od reguły standardu albo o świadomym niezrobieniu czegoś.
argument-hint: "<tytuł decyzji>"
---

# Nowy ADR

## Kiedy tak, kiedy nie

Tak: wybór między realnymi alternatywami, którego nie widać w samym kodzie; `ARCH-09`, `API-01`, odstępstwo od reguły `30-standards/`.
Nie: poprawka błędu bez wyboru projektowego — wystarczy changelog.

## Kroki

1. **Numer:** najwyższy numer w `.ai/60-decisions/` + 1, cztery cyfry. Numery nie są używane ponownie.
2. **Sprawdź istniejące:** przeszukaj indeks i pliki pod kątem tematu. Jeżeli nowa decyzja zmienia wcześniejszą — to ADR zastępujący, nie edycja starego.
3. **Plik:** `.ai/60-decisions/ADR-NNNN-krotki-slug.md` według `.ai/templates/ADR.md`.
   - Tytuł nazywa decyzję („Migracje jako ręczne skrypty SQL"), nie temat („Baza danych").
   - Kontekst: siły i fakty, z pomiarem tam, gdzie był. Bez opisu przebiegu debugowania.
   - Decyzja: zdania oznajmujące, sprawdzalne w kodzie.
   - Konsekwencje: także negatywne i „czego odtąd nie wolno".
   - Alternatywy: co najmniej jedna, z powodem odrzucenia.
   - Weryfikacja: test lub komenda.
   - Limit 80 linii; materiał dowodowy → `70-reference/` z odnośnikiem.
4. **Status:** `Accepted`, gdy użytkownik zdecydował lub decyzja jest już wdrożona; `Proposed`, gdy czeka na akceptację — wtedy zapytaj i nie wdrażaj zmian zależnych od decyzji.
5. **Indeks:** dopisz wiersz w `.ai/60-decisions/README.md` (numer z odnośnikiem, tytuł, status, data, obszar).
6. **Zastąpienie:** w starym ADR zmień wyłącznie linię statusu na `Superseded by ADR-NNNN`; w nowym wpisz `Powiązane: zastępuje ADR-MMMM`.
7. **Skutki w regułach:** jeżeli decyzja zmienia regułę w `30-standards/` lub fakt w `20-architecture/`, zaktualizuj ten plik w tej samej zmianie i przy regule podaj numer ADR.
8. **Changelog:** numer ADR w tytule wpisu.
