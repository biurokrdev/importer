# Instrukcje projektu dla GitHub Copilot

Repozytorium używa wspólnej pamięci projektu w `.ai/` i wspólnych reguł dla wszystkich agentów AI. Ten plik jest krótki celowo — nie powiela treści, tylko wskazuje źródła.

## Zanim zaczniesz

1. Przeczytaj [AGENTS.md](../AGENTS.md) — reguły ogólne.
2. Przeczytaj [.ai/INDEX.md](../.ai/INDEX.md) — co czytać dla danego zadania.
3. Przeczytaj [.ai/50-state/CURRENT_STATE.md](../.ai/50-state/CURRENT_STATE.md) i [.ai/50-state/TASK_HANDOFF.md](../.ai/50-state/TASK_HANDOFF.md).

Reguły dla konkretnych typów plików ładują się same z `.github/instructions/*.instructions.md` (generowane z `.claude/rules/`).

## Dwie reguły nadrzędne

- **Bez skrótów** — [.ai/30-standards/AI_DISCIPLINE.md](../.ai/30-standards/AI_DISCIPLINE.md): naprawiaj przyczynę, nie objaw; nie osłabiaj i nie wyłączaj testów; nie wyciszaj błędów ani ostrzeżeń; nie zostawiaj atrap; pisz „zweryfikowano" tylko z komendą i wynikiem.
- **Bez podatności** — [.ai/30-standards/SECURITY.md](../.ai/30-standards/SECURITY.md): przepływ danych przed kodem, autoryzacja na serwerze i per zasób, parametryzacja przy ujściu, limity, odmowa domyślna, test negatywny.

## Zakazy

Lista zakazanych lokalizacji, poleceń i treści jest w `.github/instructions/forbidden.instructions.md`. W Claude Code egzekwuje ją hook; tutaj jest instrukcją, której przestrzegasz bez wyjątków. Blokady nie obchodzisz — zatrzymujesz się i prosisz użytkownika.

## Czego tu nie ma

Agenci-strażnicy, bramka `/standards-check` i blokujący hook działają w Claude Code. Pracując w Copilocie, stosuj te same reguły ręcznie i zaznacz w podsumowaniu, że automatyczna kontrola standardów nie była uruchomiona.
