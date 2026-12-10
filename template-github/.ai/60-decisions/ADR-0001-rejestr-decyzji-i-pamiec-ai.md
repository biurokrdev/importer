# ADR-0001: Rejestr decyzji i pamięć `.ai/`

- Data: {{RRRR-MM-DD}}
- Status: Accepted
- Obszar: proces

## Kontekst

Projekt jest rozwijany przez ludzi i agentów AI. Agent nie pamięta poprzednich sesji, a wiedza o decyzjach, stanie pracy i standardach rozproszona po rozmowach ginie. Pamięć prowadzona bez struktury rośnie do rozmiarów, których nie da się przeczytać na starcie sesji, i zaczyna sobie przeczyć.

## Decyzja

1. Katalog `.ai/` jest wspólną pamięcią operacyjną, pogrupowaną według tempa zmian (`00`–`70`).
2. Standardy mają identyfikatory reguł i są egzekwowane przez agentów z `.github/agents/`.
3. Decyzje zapisujemy jako ADR — jeden plik na decyzję, niezmienny po akceptacji.
4. Pliki żywe (`50-state/`) mają budżety rozmiaru i są rotowane do archiwum.
5. Każdy fakt ma jedno źródło prawdy; przy rozbieżności z kodem wygrywa kod.

## Konsekwencje

- Plus: start sesji to kilka krótkich plików; reguły da się cytować i sprawdzać.
- Plus: historia decyzji jest przeszukiwalna i czytelna w diffach.
- Minus: koniec sesji wymaga dyscypliny aktualizacji (`/session-end`).
- Minus: rotacja pamięci jest dodatkową czynnością (`/memory-compact`).

## Rozważone alternatywy

- Jeden plik decyzji i jeden plik stanu bez limitów — odrzucone: szybko stają się nieczytelne.
- Pamięć wyłącznie w narzędziu agenta — odrzucone: niewspółdzielona z zespołem i innymi agentami.
