---
applyTo: "**/*.cs,**/*.ts,**/*.html,**/*.sql,**/Dockerfile,**/*.dockerfile,**/*.tf"
---
<!-- PLIK GENEROWANY — nie edytuj. Źródło: .claude/rules/security.md. Odśwież: node .claude/skills/docs-check/scripts/sync-instructions.mjs -->

# Bezpieczne programowanie

Każda zmiana kodu podlega regułom `SEC-*`. Jeżeli nie czytałeś ich w tej sesji — przeczytaj teraz, przed pierwszą zmianą:

- [.ai/30-standards/SECURITY.md](../../.ai/30-standards/SECURITY.md) — sekcja „Bezpieczne programowanie" (`SEC-20`…`SEC-33`)

Przed napisaniem kodu, który przyjmuje dane: ustal, skąd pochodzą, kto je kontroluje i gdzie kończą (`SEC-20`). Autoryzacja na serwerze i per zasób, parametryzacja przy ujściu, limit na każdym zasobie, odmowa domyślna, test negatywny dla każdej ochrony. Zabezpieczenia nie wyłącza się, żeby „zadziałało" (`SEC-28`, `AI-10`).
