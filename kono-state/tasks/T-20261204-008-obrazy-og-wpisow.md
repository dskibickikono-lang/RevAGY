---
id: T-20261204-008
title: Obrazy udostępnienia wpisów bloga (OG 1200×630)
channel: pm-local
requested_by: owner
status: zmergowane (aba4c78)
created: 2026-12-05
updated: 2026-12-05
branch: claude/blog-008-obrazy-1796483662
base: main (60fbbc2)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/144
sha: 3f5e4bd (zmiany), 14dec59 (karty)
---

# T-20261204-008 — Obrazy udostępnienia wpisów

Etap 2 planu 004 (wątek A, integrator), po karcie 006. Zakres z planu 002, sekcja 7, i planu 003, 3.5 (makieta `makieta-og.html`); część #128 dla bloga.

## Zmiany

- `tools/scenes/og-wpis.html`: scena z makiety (poświaty, logo „REVAGY · Wiedza”, etykieta klastra, tytuł do 3 wierszy,
  teza: liczba + opis do 2 wierszy, pigułka adresu). Dane w części adresu po `#`, wstawiane tylko jako tekst.
- `tools/render-images.cjs --wiedza [--slug=] [--szkice]` i skrypt `npm run render:obrazy-wiedzy`: obraz każdego
  opublikowanego wpisu do `public/assets/img/wiedza/<slug>.jpg` (JPEG z Chromium, bez ffmpeg); tekst przycięty = błąd.
  Szkice tylko do katalogu tymczasowego. `CHROMIUM_PATH` dla przeglądarki spoza Playwright.
- `src/lib/wiedza/obrazy.mjs`: opublikowany wpis bez obrazu zatrzymuje build (z poleceniem do uruchomienia); szkic → og.jpg.
- `WiedzaLayout.astro`: na wpisie `og:type=article`, `article:published_time`, `article:modified_time`, `article:section`,
  ten sam obraz w `og:image`, `twitter:image` i `BlogPosting.image`. Listing, huby i strona o redakcji: og.jpg (bez zmian).
- Testy: `tools/tests/obrazy-wpisow.test.cjs` (moduł + scena w Chromium), meta artykułu w `wiedza-schema.test.cjs`.

Dla kart treści (013): wpis + obraz w jednym PR (`npm run render:obrazy-wiedzy -- --slug=<slug>`), potem
`node tools/update-contract.cjs dist` (nowy plik publiczny w kontrakcie). Krok CI renderujący obrazy: niepotrzebny
(obraz commitowany jak og.jpg); test sceny w CI jest pomijany, bo Chromium instaluje się dopiero przed smoke.

## Testy (Linux, kontener chmurowy, 05.12.2026)

- Od main 60fbbc2: `npm run build` — produkcyjny `dist/` bajtowo identyczny z main (`diff -r`, same szkice); `npm run check:dist` 6/6 (287 testów, 1 pominięty: scena bez Chromium, jak w CI).
- `CHROMIUM_PATH=/opt/pw-browsers/chromium node --test tools/tests/obrazy-wpisow.test.cjs tools/tests/wiedza-schema.test.cjs`: 6/6.
- `render:obrazy-wiedzy -- --szkice`: 3 obrazy podglądu (53–54 kB), wygląd zgodny z makietą.
- CI „Kadr albo film ze sceny” (render-media.yml) próbowało renderować `og-wpis` jako kadr podstrony
  („scena nie wystawia window.render(t)”). Poprawka: `tools/media-plan.cjs` pomija wszystkie sceny `og-*`
  (jak wcześniej `og-image`), test w `tools/tests/film.test.cjs` 12/12; plan dla zmiany `og-wpis.html` jest pusty.
  `tools/media-plan.cjs` przypisany integratorowi (właściciel narzędzi wspólnych, decyzja koordynatora 05.12.2026).
- Po scaleniu #141 i #143 (merge main do gałęzi) w tym PR także:
  - walidator dopuszcza `assets/img/wiedza/<slug>.jpg` i sprawdza: JPEG do 150 kB, tylko dla wpisu z mapy witryny,
    `og:image` wpisu wskazuje ten plik (test `validate-dist-blog` 9/9);
  - `nawigacja.test.cjs`, `szkielet-bloga.test.cjs` i `wiedza-schema.test.cjs` działają po pierwszym opublikowanym
    wpisie (strony bloga wzorcem, noindex ze stanu kolekcji, tylko pliki `.html` z `wiedza/`).
- Wyniki po tych zmianach (Linux): produkcyjny `dist/` bajtowo identyczny z main 2a29f13; `check:dist` 6/6
  (296 testów, 1 pominięty: scena bez Chromium). Próba: 3 szkice na `szkic: false` + `render-images --wiedza`
  (bez commita): `validate-dist` OK (119 plików), `check:dist` 6/6.
- Karta T-20261205-001 → zmergowane (2a29f13).
