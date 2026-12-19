---
id: T-20261219-319
title: Film z lektorem dla podstrony Marketing i RevOps we współpracy ze SPOTKAJ STUDIO (#319, pilot)
channel: pm-local
requested_by: owner
status: plan-do-akceptacji
created: 2026-12-19
updated: 2026-12-19
branch: agent/film-spotkaj-studio-319
base: main (b2e82b9)
---

# T-20261219-319 — film SPOTKAJ STUDIO (pilot Marketing i RevOps)

Zlecenie właściciela 19.12.2026 23:04 UTC (głosowo): osobna sesja na film dla REVAGY w kontekście Marketing i RevOps.
Podstronę, awatar i grafiki (#312, #320, #321) robi inna sesja (`agent/marketing-revops-312`).

## Plan
Plan do akceptacji (reguła 8): scenariusz 6 ujęć ok. 75 s, napisy WebVTT, scena w `tools/scenes/`, brief dla studia.
Pełny tekst poza repo: `/mnt/project-files/filmy-studio/plan-filmu-marketing-revops.md`.

## Zakres zapisu
Nowe pliki filmu w `public/assets/video/`, nowa scena w `tools/scenes/`, wpis w `src/config/filmy.mjs`, ta karta.

## Zależności spoza zakresu
- `src/components/MiejsceNaFilm.astro`: dźwięk na żądanie, `<track>`, `transcript` w `VideoObject`.
- `tools/render-videos.cjs`: obecnie `-an` (bez ścieżki dźwięku).
- Miejsce osadzenia na podstronie #312 (sesja `agent/marketing-revops-312`).

## Ustalenia z koordynatorem
Sesja strony (`agent/marketing-revops-312`) zakłada wpis `marketing-revops` w `filmy.mjs` w stanie „kadr” oraz scenę `tools/scenes/marketing-revops.html` z kadrem. Ten PR przełącza wpis na stan „film” i podmienia scenę, na bazie jej gałęzi albo `main` po jej scaleniu.

## Warunki studia
Umowa, warunki, prawa do głosu i wizerunku: tylko właściciel, poza repo.

## Wynik
— (po akceptacji planu)
