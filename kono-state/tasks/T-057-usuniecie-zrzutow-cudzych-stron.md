---
id: T-057
title: Usunięcie zrzutów stron innych firm z kono-state/notes/audyt-design/
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-12-04
updated: 2026-12-04
branch: claude/project-thread-75cf7k
base: main (e7000f1)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/131
sha: 9cb46ea (zmiany); merge do main ba075ef (PR #131, 04.12.2026)
---

# T-057 — Usunięcie zrzutów cudzych stron z publicznego repo

Polecenie właściciela 04.12.2026 („Najpierw to, wywal”). Repo publiczne (D-051), a zrzuty stron innych firm
w `kono-state/notes/audyt-design/` to ryzyko praw autorskich. Bez przepisywania historii (zakaz `--force`).

## Zakres

- Usunięte: 118 plików WebP, 4 562 882 B (≈4,6 MB):
  - `moodboard-evidence/*.webp` — 80 (16 firm: Attio, Automation House, Digital Teammates, Flobotics, Lindy, Linear,
    LinkWith.it, Mercury, n8n, No-Code.pl, Office Samurai, Ramp, Relevance AI, Sagiton, Workato, Zapier).
  - `kierunek-a-evidence/{automation-house,mercury}-*.webp` — 38.
- `moodboard.html` (983 KB → ok. 180 KB): 35 osadzonych (base64) zrzutów cudzych stron zastąpione opisem tekstowym
  z treści `alt`; 27 odnośników do usuniętych plików zamienione na nazwę z dopiskiem „(usunięty)”.
- `kierunek-a-studium.html` (590 KB → ok. 237 KB): 15 osadzonych zrzutów zastąpionych opisem; 10 odnośników jw.
- `moodboard-src/lib.py`: komentarz, że przebudowa wymaga lokalnych zrzutów spoza repo.

## Zostawione

- Zrzuty i pomiary revagy.pl: `zrzuty/`, `design-evidence/`, `kierunek-a-evidence/revagy-*.webp` (13), osadzone
  obrazy REVAGY w obu HTML (4 + 7).
- `manifest.json` w obu katalogach dowodów: adresy, daty, metoda i pomiary stylów (bez obrazów) — źródło tez audytu.
- Notatki właściciela: `DESIGN.md`, `komponenty.md`, skrypty `moodboard-src/`.

## Referencje poza zakresem (nie edytowane)

- `kono-state/notes/audyt-design.md` w. 161 i 198 — linki do `moodboard-evidence/` i `kierunek-a-evidence/`
  (katalogi istnieją, zawierają manifesty; opis „zrzuty” jest nieaktualny).
- `kono-state/tasks/T-026-audyt-designu-i-identyfikacji.md` w. 66 i 68 — opis katalogów jako „zrzuty … (3,3 MB / 1,8 MB)”.

## Historia git

Pliki zostają w historii: ok. 130 blobów WebP (≈4,9 MB) oraz 3 wersje HTML z osadzonymi obrazami (≈2,6 MB).
Trwałe usunięcie wymaga przepisania historii i force-pusha — decyzja właściciela, osobne zadanie.

## Testy (Linux, kontener chmurowy)

- `npm run build` (z `PUBLIC_TURNSTILE_SITEKEY` z `tools/baseline/index.html`): OK, 17 stron.
- `npm run test:tools`: 251/251 pass.
- `npm run check:dist`: OK, 6 kroków.
- Playwright: oba HTML otwierają się bez błędów JS, 0 uszkodzonych obrazów, 35 + 15 opisów zastępczych.
