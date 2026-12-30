# Źródła skilli w `.claude/` (karta T-058)

Pliki skopiowane ręcznie z repozytoriów źródłowych w przypiętych commitach, bez instalatorów
(`npx`, `install.sh`). Aktualizacja = nowa karta, ponowny przegląd plików i ten sam podział
na część zainstalowaną i pominiętą.

## Impeccable

| Pole | Wartość |
|---|---|
| Strona | https://impeccable.style |
| Źródło | https://github.com/pbakaus/impeccable |
| Commit | `c709980c8075c30e8b70c964dc52f85d98ba9198` (2026-12-04, gałąź domyślna); skill w wersji 4.13.1 |
| Licencja | Apache-2.0 (`skills/impeccable/LICENSE`, `skills/impeccable/NOTICE.md`; `reference/ios.md` i `android.md` pochodzą z prac na licencji MIT, opis w NOTICE) |
| Zainstalowane | `.claude/skills/impeccable/SKILL.md`, `reference/` (50 plików .md, w tym `degraded/`) bez zmian; agenci `.claude/agents/impeccable-{finish-reviewer,motion-reviewer,documenter}.md` bez zmian |
| Pominięte | `scripts/` (launcher pobierający przy pierwszym użyciu binarny silnik z GitHub Releases, `live-browser*.js`, indeks fontów 1,1 MB); `.claude/settings.json` z hakami SessionStart, PostToolUse i Stop; agenci `impeccable-asset-producer` (generowanie obrazów, wymaga silnika i klucza API) i `impeccable-manual-edit-applier` (tryb `live`); konto `npx impeccable login`, telemetria wyboru kierunku (idzie przez silnik) |

## tasteskill

| Pole | Wartość |
|---|---|
| Strona | https://www.tasteskill.dev |
| Źródło | https://github.com/Leonxlnx/taste-skill |
| Commit | `952435f63acece7d2fcb4b4d3c1786c1c43603e0` (2026-11-27, tag `v2.5.1` + 7 commitów); skill `design-taste-frontend` 2.5.1 |
| Licencja | MIT (`skills/design-taste-frontend/LICENSE`) |
| Zainstalowane | `.claude/skills/design-taste-frontend/SKILL.md`, `references/` (22 pliki .md) |
| Zmiany względem źródła | w nagłówku `SKILL.md` usunięty blok `hooks:` (hak Stop uruchamiający `node scripts/gate.mjs`, limit 600 s) i dodane `disable-model-invocation: true` (skill tylko na żądanie) |
| Pominięte | `scripts/` (12 skryptów Node: bramka w headless Chrome, wyszukiwanie zdjęć w sieci, ikony, losowanie układu), `assets/` (38 MB: CSS/JS kitu, zdjęcia, efekty, sceny), `library/` (palety i kroje dla skryptów losujących), `install.sh` |

## matomo-analityka

| Pole | Wartość |
|---|---|
| Źródło | własne, karta `T-20261220-030` |
| Zainstalowane | `.claude/skills/matomo-analityka/SKILL.md`, `references/metody-api.md`, `scripts/matomo.py` |
