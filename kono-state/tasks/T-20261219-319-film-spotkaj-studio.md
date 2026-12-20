---
id: T-20261219-319
title: Film z lektorem dla podstrony Marketing i RevOps we współpracy ze SPOTKAJ STUDIO (#319, pilot)
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-12-19
updated: 2026-12-20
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

## Decyzja właściciela
19.12.2026 23:26 UTC (głosowo, przez koordynatora): „miałeś zrobić wszystko. Film i tak dalej ma być ready, ja to widzę zaraz na produkcji”.
Wariant: animacja 75 s z napisami w kadrze, bez lektora na teraz. SPOTKAJ STUDIO to zespół REVAGY (23:08 UTC).
Koordynator rozszerzył zakres o `tools/render-videos.cjs`; scalenie PR po zielonym CI. Wydanie na serwer osobno.

## Wynik
- Scena `tools/scenes/marketing-revops.html`: 75 s, 6 ujęć ze scenariusza, napis (tekst lektora) w kadrze, cięcia między ujęciami.
- Pliki: `public/assets/video/marketing-revops.{mp4,webm,jpg}` (render lokalny tym samym skryptem co CI), kadr `marketing-revops-kadr.jpg` usunięty (stan „film”).
- `src/config/filmy.mjs`: wpis `marketing-revops` w stanie „film” (75 s, 2026-12-19).
- `tools/render-videos.cjs`: opcjonalne `window.KODOWANIE` sceny (jedna klatka kluczowa, crf); bez niego kodowanie bez zmian.
- Bez awatara i głosu: postaci z briefu #320 nie da się dziś wygenerować w tym środowisku; dojdzie razem z głosem.

## Kontrole
- Lokalnie (Linux, kontener): build OK, `check:dist` 4/4, `test:tools` 382/382, `astro check` 0 błędów, `eslint .` czysto.
- CI PR #396 na c762cd9: 13 zielonych, 2 pominięte (w tym „Kadr albo film ze sceny” i oba Lighthouse podstron).
- PR: https://github.com/dskibickikono-lang/RevAGY/pull/396, scalony na polecenie właściciela (23:26 UTC). Na revagy.pl dopiero po wydaniu.
