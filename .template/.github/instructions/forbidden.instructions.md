---
applyTo: "**"
---
<!-- PLIK GENEROWANY — nie edytuj. Źródło: .claude/guard/forbidden-*.txt. Odśwież: node .claude/skills/docs-check/scripts/sync-instructions.mjs -->

# Zakazy ustawione przez człowieka

Poniższych zakazów nie wolno złamać ani obejść innym narzędziem, inną ścieżką lub innym zapisem polecenia.
Jeżeli zadanie wymaga zakazanej czynności — zatrzymaj się i poproś użytkownika. Plików w `.claude/guard/`,
`.claude/hooks/` oraz `.claude/settings*.json` nie edytuj. Zakazy niesprawdzalne automatem: `NO-*` w
[.ai/30-standards/FORBIDDEN.md](../../.ai/30-standards/FORBIDDEN.md).

## Lokalizacje

`deny` — nie czytaj, nie zmieniaj, nie przeszukuj. `readonly` — wolno czytać, nie wolno zmieniać.

| Tryb i wzorzec | Powód |
|---|---|
| `deny .env` | plik z sekretami |
| `deny .env.*` | plik z sekretami |
| `deny *.secrets.json` | konfiguracja z sekretami |
| `deny *.pfx` | certyfikat z kluczem prywatnym |
| `deny *.pem` | klucz lub certyfikat |
| `deny *.key` | klucz prywatny |
| `deny *service-account*.json` | klucz konta usługi GCP |
| `deny ~/.ssh/` | klucze SSH użytkownika |
| `deny ~/.aws/` | poświadczenia chmury |
| `deny ~/.config/gcloud/` | poświadczenia gcloud |
| `deny ~/AppData/Roaming/gcloud/` | poświadczenia gcloud (Windows) |
| `readonly .git/` | wewnętrzne pliki gita zmienia tylko git |

## Polecenia terminala, których nie uruchamiasz

| Polecenie lub wzorzec | Powód |
|---|---|
| `git push --force` | nadpisanie historii zdalnej |
| `git push -f` | nadpisanie historii zdalnej |
| `--no-verify` | pominięcie hooków gita |
| `git reset --hard` | utrata niezapisanych zmian |
| `git clean -f` | usunięcie nieśledzonych plików |
| `git checkout -- .` | odrzucenie wszystkich zmian |
| `git restore .` | odrzucenie wszystkich zmian |
| `git stash drop` | utrata odłożonych zmian |
| `git stash clear` | utrata odłożonych zmian |
| `git branch -D` | usunięcie gałęzi bez scalenia |
| `git config --global` | zmiana konfiguracji użytkownika |
| `re: \brm\s+(-\w*\s+)*-\w*r\w*f?\w*\s+(\/\|~\|\.\|\.\.\|\*)(\s\|$)` | rekurencyjne usuwanie katalogu głównego, domowego lub bieżącego |
| `re: \bRemove-Item\b.*-Recurse.*\s(\/\|~\|\.\|\.\.\|\*\|[A-Za-z]:\\?)(\s\|$)` | rekurencyjne usuwanie katalogu głównego lub bieżącego |
| `re: \b(format\|diskpart\|mkfs)\b` | operacje na dyskach |
| `gcloud run deploy` | wdrożenie wykonuje pipeline lub człowiek |
| `gcloud delete` | usuwanie zasobów chmury |
| `gcloud secrets versions access` | odczyt wartości sekretu |
| `gcloud iam` | zmiany uprawnień IAM |
| `gcloud projects add-iam-policy-binding` | zmiany uprawnień IAM |
| `gsutil rm` | usuwanie obiektów ze storage |
| `terraform apply` | zmianę infrastruktury zatwierdza człowiek |
| `terraform destroy` | niszczenie infrastruktury |
| `kubectl delete` | usuwanie zasobów klastra |
| `docker push` | publikacja obrazu |
| `dotnet ef database update` | migrację nakłada człowiek lub pipeline |
| `dotnet ef database drop` | usunięcie bazy |
| `re: \b(drop\s+(table\|database\|schema)\|truncate\s+table)\b` | destrukcyjny SQL |
| `re: \bdelete\s+from\s+\w+\s*(;\|"\|'\|$)` | DELETE bez WHERE |
| `re: \b(curl\|wget\|iwr\|Invoke-WebRequest)\b.*\\|\s*(ba\|z)?sh\b` | uruchamianie skryptu pobranego z sieci |
| `re: \b(iex\|Invoke-Expression)\b` | wykonywanie pobranego kodu |
| `npm install -g` | instalacja globalna |
| `npm publish` | publikacja pakietu |
| `dotnet nuget push` | publikacja pakietu |
| `re: \b(winget\|choco\|scoop\|apt\|apt-get\|brew)\s+install\b` | instalacja oprogramowania systemowego |

## Treść, której nie zapisujesz w plikach

| Pliki :: wzorzec | Powód |
|---|---|
| `*.cs :: #pragma\s+warning\s+disable` | wyciszanie ostrzeżeń kompilatora (AI-04) |
| `*.cs :: #nullable\s+disable` | wyłączanie nullable (AI-04) |
| `*.cs :: throw\s+new\s+NotImplementedException` | atrapa w kodzie (AI-03) |
| `*.csproj :: <NoWarn>\|TreatWarningsAsErrors>\s*false` | wyciszanie ostrzeżeń na poziomie projektu (AI-04) |
| `*.ts :: @ts-ignore\|@ts-nocheck` | wyciszanie kompilatora TypeScript (AI-04) |
| `*.ts :: eslint-disable` | wyciszanie lintera (AI-04) |
| `*.spec.ts :: \b(fdescribe\|fit\|xdescribe\|xit)\s*\(\|\.(only\|skip)\s*\(` | wyłączanie lub zawężanie testów (AI-02) |
| `*Tests.cs :: \[(Ignore\|Explicit)\b` | wyłączanie testów (AI-02) |
| `*.cs :: ServerCertificateCustomValidationCallback\|DangerousAcceptAnyServerCertificateValidator` | wyłączona weryfikacja TLS (SEC-28) |
| `*.cs :: TypeNameHandling\.(All\|Auto\|Objects\|Arrays)\|BinaryFormatter` | niebezpieczna deserializacja (SEC-23) |
| `*.cs :: AllowAnyOrigin\s*\(` | CORS dla wszystkich originów (SEC-12) |
| `*.cs :: \b(MD5\|SHA1)\.(Create\|HashData)` | słaba funkcja skrótu (SEC-13) |
| `*.cs :: (FromSqlRaw\|ExecuteSqlRaw)\w*\s*\(\s*\$"` | SQL z interpolacją (SEC-22) |
| `*.ts :: bypassSecurityTrust\w+` | obejście sanitizera Angulara (SEC-11) |
| `*.ts :: \.innerHTML\s*=\|\beval\s*\(` | XSS / wykonywanie tekstu jako kodu (SEC-11) |
| `*.html :: \[innerHTML\]` | niezaufany HTML w szablonie (SEC-11) |
| `* :: -----BEGIN [A-Z ]*PRIVATE KEY-----` | klucz prywatny w pliku (SEC-01) |
| `* :: \bAIza[0-9A-Za-z_\-]{35}\b` | klucz API Google w pliku (SEC-01) |
| `Dockerfile :: ^\s*USER\s+root\b` | kontener jako root (OPS-01) |
| `*.dockerfile :: ^\s*USER\s+root\b` | kontener jako root (OPS-01) |
