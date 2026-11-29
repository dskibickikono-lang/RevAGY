---
id: T-045
title: Wydajność strony głównej (LCP/TBT), WCAG (pauza pulpitu i kontrast) oraz film agent-demo z POLPAK Sp. z o.o.
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-11-29
updated: 2026-11-29
branch: feat/t045-wydajnosc-wcag-polpak
base: main (cc0e04c)
depends_on: T-026, T-031, T-044
pr: https://github.com/dskibickikono-lang/RevAGY/pull/61 (scalony do main: 85d0f66, wdrożone w T-046)
sha: 0213c2a (merge na main: 85d0f668cca0681db3226e6b5606c35020d39257)
decisions: [D-015, D-021, D-027, D-032, D-046, D-057]
---

# T-045 — Wydajność `index.html`, WCAG i `agent-demo` (POLPAK)

## Cel

Domknięcie czterech otwartych pozycji technicznych z audytów i rejestru decyzji (D-027, T-026, T-031, D-057)
w jednym spójnym PR (cennik i ceny „od” z D-029/D-030 pozostają poza zakresem):

1. **WCAG 2.2.2 — przycisk wstrzymania filmu pulpitu (`dashboard`):** jedyny brakujący przycisk pauzy
   na stronie głównej (`#hero-video` ma przycisk od T-031, `#film` od wcześniej).
2. **Wydajność strony głównej (`index.html`, LCP i TBT):** zredukowanie opóźnienia LCP i czasu blokowania
   wątku głównego bez zmiany wyglądu, motywu, animacji ani geometrii strony głównej (D-015, D-021),
   oraz podniesienie tymczasowego progu wydajności `index.html` w `tools/lighthouse.json` z 65 do 80.
3. **WCAG 1.4.3 — domknięcie audytu `color-contrast`:** usunięcie przyczyny oblewania audytu kontrastu
   na stronie głównej i podstronach (cel: Dostępność 100/100).
4. **D-027 — film `agent-demo` z „POLPAK Sp. z o.o.”:** zastąpienie „Stalmet Sp. z o.o.” w `tools/scenes/agent-demo.html`
   i ponowne wyrenderowanie plików wideo przez GitHub Actions (`render-media.yml`, D-032).

## Co zostało zmienione

| Obszar | Pliki | Zmiana |
|---|---|---|
| Przycisk pauzy pulpitu (WCAG 2.2.2) | `src/pages/index.astro`, `public/assets/css/styles.css`, `tools/smoke-test.cjs` | `<video id="dashboard-video">` w `.card-video`, przycisk `<button class="film-toggle card-toggle" data-video-pause="dashboard-video" aria-label="Wstrzymaj film pulpitu" aria-pressed="false">` (52×52 px, prawy górny róg, `z-index: 2` nad `::after`), obsługa przez istniejący handler `data-video-pause` w `app.js` + testy w `smoke-test.cjs` (1440 i 390 px, fokus, `aria-pressed`). |
| Kontrast (WCAG 1.4.3) | `public/assets/css/styles.css` | `.js-motion .reveal { opacity: 0 }` zamiast `.16` (tekst przed wejściem w kadr nie daje fałszywego kontrastu 1,2–1,4:1; pełna widoczność bez JS i przy `prefers-reduced-motion` zachowana); `.story-step` przygaszane per element (`.68` tekst, `.86` etykieta kroku zamiast całego kroku `.32`, kontrast ≥ 4,7:1). |
| Wydajność LCP / TBT | `src/layouts/BaseLayout.astro`, `public/assets/js/app.js`, `tools/lighthouse.json` | Na stronie głównej preload krojów Onest `latin-ext` + Instrument Sans `latin`/`latin-ext`, preload plakatu hero `hero-flow.jpg` z `fetchpriority="high"`, preload plakatów spod zgięcia (`dashboard.jpg`, `agent-demo.jpg`) z `fetchpriority="low"`; pierwsze odczyty geometrii w `app.js` przeniesione do `requestAnimationFrame`. Próg `index.html` `performance` w `tools/lighthouse.json`: `65` → `80`. |
| Film `agent-demo` (D-027) | `tools/scenes/agent-demo.html`, `public/assets/video/agent-demo.{mp4,webm,jpg}` | Nadawca: `PO` / `POLPAK Sp. z o.o.` / `zakupy@polpak.example`. Pliki wyrenderowane przez `Render mediów` (`run 46260024847`, `workflow_dispatch`, tryb `film`): `mp4` 676 346 B (limit 1 100 000 B), `webm` 672 621 B (limit 700 000 B), `jpg` 146 166 B (limit 150 000 B). |
| Kontrakt i dokumentacja | `tools/baseline/index.baza.html`, `tools/baseline/index.html`, `tools/etapy/zmiana-strony-glownej.json`, `tools/dom-contract.json`, `kono-state/decisions/REJESTR_DECYZJI_BIZNESOWYCH.md`, `kono-state/tasks/` | Wpis `D-057`, opis wszystkich 17 zmian `index.html`, zaktualizowana migawka i kontrakt DOM. |

## Pomiary Lighthouse: przed → po (lokalnie, Lighthouse 13.6.0, telefon, mediana z 3 przebiegów)

| Strona / Metryka | Przed (`main` cc0e04c) | Po (`T-045`) | Próg CI |
|---|---:|---:|---:|
| **`index.html` — Wydajność** | **84** | **95** (+11) | **80** (było 65) |
| **`index.html` — LCP** | 4 051 ms | **2 930 ms** (−1,12 s) | — |
| **`index.html` — TBT** | 195 ms | **90 ms** (−105 ms) | — |
| **`index.html` — FCP** | 1 035 ms | **905 ms** | — |
| **`index.html` — CLS** | 0,006 | **0** | — |
| **`index.html` — Dostępność (`color-contrast`)** | 97 (0) | **100** (1) | 95 |
| `kontakt.html` — Wydajność / Dostępność / SEO | 100 / 100 / 100 | **100 / 100 / 100** | 90 / 95 / 100 |
| `integracja-systemow.html` — Wydajność / Dostępność / SEO | 100 / 96 / 100 | **95 / 100 / 100** | 90 / 95 / 100 |
| `finanse.html` — Wydajność / Dostępność / SEO | 100 / 96 / 100 | **100 / 100 / 100** | 90 / 95 / 100 |
| `kadry-i-place.html` — Wydajność / Dostępność / SEO | 100 / 96 / 100 | **100 / 100 / 100** | 90 / 95 / 100 |
| `sprzedaz.html` — Wydajność / Dostępność / SEO | 100 / 96 / 100 | **100 / 100 / 100** | 90 / 95 / 100 |

Wszystkie 6 mierzonych stron ma **Dostępność 100/100** i **SEO 100/100** (0 niezaliczonych audytów `color-contrast`).

## Weryfikacja lokalna (Node v22.23.4, klucz witryny Turnstile jak w CI)

- `npm run build`: 14 stron, OK.
- `REVAGY_BAZA_REF=origin/main npm run check:dist`: **6/6 kroków OK** (76 plików, 60/60 assetów, 14/14 stron DOM + htmlBaseline, wszystkie 17 zmian `index.html` dopasowane do `zmiana-strony-glownej.json`).
  Przewidywany manifest SHA-256: `4c5f92e199ffe392972c1ef0a9bc94bb219589c341f589a0439736ad30bc88af`.
- `npm run test:smoke -- --serve=dist`: **355/355 przeszło**, 0 błędów, 0 pominiętych (w tym geometria strony głównej równa bazie oraz przycisk `dashboard-video`).
- `npm run test:form`: wszystkie grupy OK.
- `npm run test:deploy`: **16/16 przeszło**, 0 błędów.
- Wizualna kontrola plakatu `public/assets/video/agent-demo.jpg`: „PO / POLPAK Sp. z o.o. / zakupy@polpak.example” czytelne, bez zawijania i ucięć.

## Do akceptacji właściciela

1. Wygląd i położenie przycisku wstrzymania na karcie filmu pulpitu (`.card-video`) oraz zaktualizowane przygaszenie nieaktywnych kroków procesu (`.story-step`).
2. Podniesienie progu wydajności `index.html` w `tools/lighthouse.json` z `65` do `80`.
3. Scalenie PR do `main` i wydanie na produkcję (osobna zgoda).
