# Standardy kodu (wspólne)

> Dotyczą C# i TypeScript. Istniejąca konwencja modułu wygrywa z regułą domyślną — wtedy zachowaj spójność z otoczeniem.

| ID | Reguła |
|---|---|
| CODE-01 | Zmiana robi jedną rzecz. Nie mieszaj zmiany funkcjonalnej z formatowaniem ani refaktorem niepowiązanego kodu. |
| CODE-02 | Refaktoryzuj tylko, gdy wymaga tego zadanie, zmniejsza to ryzyko zmiany i jest pokryte testem. |
| CODE-03 | Bez abstrakcji na zapas: interfejs, klasa bazowa lub generyk pojawia się przy drugiej realnej potrzebie. |
| CODE-04 | Nazwy opisują intencję i używają języka z `GLOSSARY.md`. Bez `Manager` / `Helper` / `Utils` / `Processor`, gdy da się nazwać odpowiedzialność. |
| CODE-05 | Funkcja ma jeden poziom abstrakcji i jedną odpowiedzialność; głębokie zagnieżdżenie zastąp wczesnym wyjściem. |
| CODE-06 | Więcej niż 4 luźne parametry → obiekt (command, options, value object). |
| CODE-07 | Komentarze po angielsku, tłumaczą „dlaczego". Bez komentarzy powtarzających kod i bez `summary` nad każdą metodą. |
| CODE-08 | Nie połykaj wyjątków. Pusty `catch` i `catch` z samym logiem bez decyzji są zabronione. |
| CODE-09 | Nie wyciszaj kompilatora ani lintera (`any`, `!`, `#nullable disable`, `#pragma warning disable`, `eslint-disable`, `@ts-ignore`) bez komentarza z powodem. |
| CODE-10 | Bez martwego kodu, zakomentowanych bloków, debugowych wypisów i nieużywanych importów. |
| CODE-11 | Bez magicznych wartości: stała z nazwą, enum lub konfiguracja. |
| CODE-12 | Bez `TODO` zamiast implementacji, chyba że to uzgodniony etap z odnośnikiem do zadania. |
| CODE-13 | Nowa zależność wymaga uzasadnienia (`TECH_STACK.md` → reguły zależności). |
| CODE-14 | Dane wrażliwe nie trafiają do logów, komunikatów błędów, testów ani komentarzy. |
| CODE-15 | Stan globalny i statyczny mutowalny jest zabroniony dla logiki biznesowej. |

## Przykład komentarza

```csharp
// Keep this check before database access to avoid leaking resource existence.
if (!currentUser.CanAccess(resourceId)) return Result.Forbidden();
```

## Minimum przed zakończeniem pracy

Kompiluje się · testy obszaru przechodzą · brak nowych ostrzeżeń · kontrakt API nienaruszony · brak sekretów i kodu debugowego · `.ai/` zaktualizowane.
