# Oszczędne użycie kontekstu

> Kontekst to budżet: każdy token wczytany niepotrzebnie kosztuje i wypycha to, co ważne. Oszczędzamy na **czytaniu i wyjściu poleceń**, nigdy na weryfikacji ani na rzetelności (`AI-05`, `AI-07`).

## Reguły

| ID | Reguła |
|---|---|
| TOK-01 | **Najpierw szukaj, potem czytaj.** Lokalizuj przez wyszukiwanie (symbol, wzorzec), a pliki powyżej ~300 linii czytaj fragmentami. Całego dużego pliku nie wczytujesz „dla kontekstu". |
| TOK-02 | **Raz na sesję.** Standardu, dokumentu `.ai/` ani pliku źródłowego nie czytasz ponownie, jeżeli się nie zmienił. Po własnej edycji nie odczytujesz pliku dla potwierdzenia. |
| TOK-03 | **Ciche polecenia.** Build i testy uruchamiasz z flagami ograniczającymi wyjście (kolumna „cicho" w `TECH_STACK.md`), a długie wyjście filtrujesz do błędów i podsumowania. Pełny log tylko przy diagnozie. |
| TOK-04 | **Najwęższy zakres.** Najpierw test jednej klasy lub pliku, potem projekt, pełny zestaw raz na końcu. |
| TOK-05 | **Skrypt zamiast modelu.** Liczenie, porównywanie list, szukanie wzorców i kontrola formatu to praca dla skryptu (`/docs-check`, strażnik zakazów), nie dla rozumowania. |
| TOK-06 | **Subagent ma swój koszt.** Każdy uruchomiony agent czyta standardy i diff od nowa. Uruchamiasz tylko tych, których dotyczy zmiana, na poziomie dobranym do jej wielkości (`/standards-check quick` lub `full`). |
| TOK-07 | **Pamięć czytana na żądanie.** Na starcie tylko pliki startowe. `65-knowledge/`, `70-reference/`, `50-state/archive/` i treść ADR otwierasz dopiero, gdy dotyczą zadania — po opisie z przywołania lub indeksu. |
| TOK-08 | **Do pamięci trafia wynik, nie przebieg.** Do `.ai/` nie wklejasz logów, diffów ani wyjścia poleceń; zapisujesz wniosek i komendę, która go potwierdza. |
| TOK-09 | **Zwięzłe raporty.** Raport podaje zmiany, dowód i ryzyka. Nie streszcza przeczytanych plików i nie powtarza treści zadania. |
| TOK-10 | **Nie zgaduj w pętli.** Kolejna próba bez nowej informacji jest najdroższym sposobem pracy; po dwóch nieudanych wracasz do pomiaru (`AI-14`). |

## Czego nie wolno oszczędzać

- Czytania zmienianego kodu i jego wywołujących (`AI-07`).
- Uruchomienia weryfikacji przed zgłoszeniem pracy (`AI-05`).
- Kontroli `integrity-guardian` i `security-reviewer` przy zmianie kodu.
- Zapisu notatki po kosztownej diagnozie (`KN-01`) — to ona oszczędza tokeny następnej sesji.

## Gdzie znikają tokeny — i co z tym zrobiono

| Źródło kosztu | Rozwiązanie w tym szablonie |
|---|---|
| Instrukcje ładowane w każdej sesji | jeden plik instrukcji `.github/copilot-instructions.md`; limit rozmiaru; pomiar w `/docs-check` („koszt startu") |
| Pliki stanu rosnące bez końca | budżety linii + rotacja (`DOC-03`) |
| Standardy czytane „na wszelki wypadek" | reguły w `.github/instructions/` wskazują standard dopiero przy pracy nad danym typem pliku |
| Ponowne odkrywanie tej samej pułapki | notatki `65-knowledge/` przywoływane jedną linią przy właściwym pliku |
| Komplet strażników przy każdej drobnej zmianie | poziomy `quick` / `full` w `/standards-check` |
| Każdy strażnik buduje projekt od nowa | wynik builda i testów przekazywany raz przez wywołującego |
| Gadatliwe wyjście builda i testów | ciche flagi (`TOK-03`) |
| Próby zakazanych czynności i poprawki po nich | strażnik blokuje przed wykonaniem, z jasnym powodem |
