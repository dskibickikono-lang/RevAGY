---
id: T-20261210-020
title: Paczka C — układy podstron (C1–C5)
channel: pm-local
requested_by: owner
status: wdrozone (0c9ee43, wydanie 0c9ee43)
created: 2026-12-10
updated: 2026-12-14
branch: claude/project-thread-gbwbvn
base: main (84e641f)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/243
decisions: [D-015, D-048, D-068, D-073]
issues: [#109, #116, #126, #127, #128]
---

# T-20261210-020 — Paczka C: układy podstron

## Podstawa
Właściciel 10.12.2026 18:48 czasu lokalnego: „Odkładamy 1. Teraz bierz się za 2 paczka C”.
Opis paczki: `kono-state/notes/2026-12-06-nastepny-pakiet-backlogu.md`, sekcja 3C.

## Plan
`kono-state/notes/2026-12-10-plan-paczka-c-uklady-podstron.md` (C1–C5). Zrzuty przed i makiety:
`/mnt/project-files/paczka-c/` (poza repo).

## Stan
- 10.12.2026: plan gotowy, czeka na zgodę właściciela (reguła 8). Kod nie zmieniony.
- 10.12.2026 19:06 czasu lokalnego: właściciel „Rób c1-c5”. Wykonane w tym samym PR:
  - C1 `podstrony.css`: `#poradniki .trio` z 1–2 kartami wyśrodkowane przy ≥ 901 px (dane, kadry, produkcja, sprzedaż, dla-firm).
  - C2 `podstrony.css`: `.js-motion #wstep + section .reveal:not(.is-in)` bez stanu startowego animacji. LCP przy 390
    (lokalnie, CPU ×4): dane 1 284 → 320 ms, integracja 1 488 → 408 ms, produkcja 1 364 → 308 ms.
  - C3 `OpisWdrozenia.astro`: „Jak mierzone” w `<details class="jak-mierzone">`; `wdrozenia.astro`: 2 zdania
    („w linii” → „w rozwijanym polu”, „Linia/tej linii” → „Pole/tego pola”). Wysokość przy 390: −100…−490 px na 7 stronach.
  - C4 `ScenaPodstrony.astro`, `MiejsceNaFilm.astro`: `<picture>` z AVIF i WebP; 5 par plików (dane, dla-firm,
    integracja, produkcja, agenci-ai-kadr), bo tylko te strony pokazują obraz jako `<img>` (reszta: poster `<video>`).
    JPG 97–133 KB → AVIF 26–36 KB, WebP 34–48 KB; PSNR wobec JPG 37–41 dB.
  - C5 `Pytania.astro`: opcjonalny `prefiks` id (domyślnie pusty, HTML bez zmian, #116); `kontakt.astro`: `hasForm` bez
    ponownego liczenia klucza (#109).
- Testy (Linux, kontener): build OK; check:dist 4/4 OK; test:tools 329/329 (1 pominięty); smoke 533/534 (1 pominięty,
  0 błędów) z bazą origin/main 84e641f; zrzuty głównej 320/390/844x390/1280: 0 różnic.
- Zrzuty po: `/mnt/project-files/paczka-c/po/` (poza repo).
