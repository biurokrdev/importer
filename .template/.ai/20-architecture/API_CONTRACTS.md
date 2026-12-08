# Kontrakty API

> Czytaj przy każdej zmianie endpointu, DTO, walidacji lub statusów HTTP. Reguły `API-*` egzekwuje `api-contract-guardian`.
> Źródłem prawdy o kształcie jest kod + OpenAPI; ten plik opisuje zasady i katalog endpointów.

## Styl

REST over HTTP, JSON (`camelCase`), {{multipart dla plików}}. Base URL DEV: `{{URL}}`. OpenAPI: `{{URL/swagger}}`.

## Reguły

| ID | Reguła |
|---|---|
| API-01 | Zmiana breaking wymaga ADR i wersjonowania. Breaking = usunięcie/zmiana nazwy/typu/znaczenia pola, zmiana statusu HTTP, formatu błędu, wymagań walidacji, paginacji, autoryzacji. |
| API-02 | Dodawanie jest bezpieczne: nowe pole opcjonalne, nowy endpoint. Nowe pole **wymagane** w requeście jest breaking. |
| API-03 | Każdy endpoint ma jawne DTO requestu i odpowiedzi; żadnych encji, `object`, `dynamic` ani anonimowych typów w kontrakcie publicznym. |
| API-04 | Błędy zwracane w jednym formacie: {{RFC 9457 `ProblemDetails` z polem `code`}}. Kod błędu jest stały i maszynowy; komunikat dla człowieka. |
| API-05 | Statusy zgodne z tabelą poniżej. |
| API-06 | Endpointy listujące mają paginację i stabilne sortowanie, chyba że ADR mówi inaczej. |
| API-07 | Każdy endpoint deklaruje autoryzację jawnie (polityka albo jawne `AllowAnonymous`). |
| API-08 | Operacje, które klient może ponowić (POST z efektem ubocznym), obsługują idempotencję ({{nagłówek `Idempotency-Key`}}). |
| API-09 | Daty w UTC, ISO-8601. Identyfikatory jako {{GUID / string}}. Enumy jako stringi. |
| API-10 | Zmiana kontraktu = w tej samej zmianie: DTO backendu, typ w Angularze, test, wpis w katalogu poniżej. |
| API-11 | Endpoint przyjmujący plik ma limit rozmiaru, białą listę typów i weryfikację treści (nie tylko rozszerzenia). |

## Statusy HTTP

| Status | Kiedy |
|---|---|
| 200 | odczyt lub operacja z body |
| 201 | utworzono zasób (+ `Location`) |
| 202 | przyjęto do przetwarzania asynchronicznego |
| 204 | sukces bez body |
| 400 | request niepoprawny technicznie / walidacja wejścia |
| 401 | brak lub nieważne uwierzytelnienie |
| 403 | brak uprawnień |
| 404 | brak zasobu (także gdy ujawnienie istnienia byłoby wyciekiem) |
| 409 | konflikt stanu / wersji |
| 422 | naruszenie reguły domenowej — {{jeśli projekt rozróżnia od 400}} |
| 500 | błąd nieoczekiwany; bez szczegółów wewnętrznych w body |

## Format błędu

```json
{
  "type": "https://{{host}}/errors/{{code}}",
  "title": "{{krótki opis}}",
  "status": 400,
  "code": "{{STAŁY_KOD_BŁĘDU}}",
  "traceId": "{{...}}",
  "errors": { "pole": ["komunikat"] }
}
```

## Wersjonowanie

{{np. `/api/v1/...` dla API publicznego; API wewnętrzne dla własnego SPA bez wersji w ścieżce, wdrażane razem z frontendem}}

## Katalog endpointów

### {{Kontroler / grupa}} — `{{/api/ścieżka}}`

| Metoda | Ścieżka | Opis | Request | Odpowiedź | Autoryzacja |
|---|---|---|---|---|---|
| GET | `/{{...}}` | {{...}} | — | `{{Dto}}` | `{{polityka}}` |

## Checklist przed zmianą API

- [ ] Czy zmiana jest breaking wg `API-01`? Jeśli tak — ADR.
- [ ] Zaktualizowano typ i serwis w Angularze.
- [ ] Test endpointu / handlera obejmuje nowy kształt i statusy błędów.
- [ ] Autoryzacja sprawdzona testem (401 bez tokenu, 403 bez roli).
- [ ] Katalog endpointów w tym pliku zaktualizowany.
