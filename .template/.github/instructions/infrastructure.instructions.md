---
applyTo: "**/Dockerfile,**/*.dockerfile,**/docker-compose*.yml,**/nginx.conf,**/*.tf,**/*.tfvars,**/cloudbuild*.yaml,.github/workflows/**,**/.gitlab-ci.yml,**/appsettings*.json,**/Program.cs"
---
<!-- PLIK GENEROWANY — nie edytuj. Źródło: .claude/rules/infrastructure.md. Odśwież: node .claude/skills/docs-check/scripts/sync-instructions.mjs -->

# Infrastruktura, konfiguracja i wdrożenie

Ten plik wpływa na budowanie, konfigurację lub wdrożenie. Obowiązują reguły `OPS-*` oraz `SEC-01`, `SEC-02`, `SEC-14`. Jeżeli nie czytałeś ich w tej sesji — przeczytaj teraz, przed pierwszą zmianą:

- [.ai/40-operations/GCP_DEPLOYMENT.md](../../.ai/40-operations/GCP_DEPLOYMENT.md)
- [.ai/40-operations/CI_CD.md](../../.ai/40-operations/CI_CD.md) — przy zmianie pipeline'u

Żadnych sekretów w obrazie, konfiguracji jawnej ani pipeline (`OPS-05`). Niczego nie wdrażasz i nie zmieniasz w chmurze (`NO-06`); operacje zmieniające środowiska wykonuje człowiek lub pipeline.
