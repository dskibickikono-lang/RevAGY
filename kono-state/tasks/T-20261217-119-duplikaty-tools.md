---
id: T-20261217-119
title: Duplikaty w narzędziach tools/ (#119), czysty refaktor bez zmiany zachowania
channel: pm-local
requested_by: owner
status: zmergowane (PR #306, d8d3fa4; sprostowanie #338 20.12.2026)
created: 2026-12-17
updated: 2026-12-20
branch: agent/duplikaty-tools-119
base: main (42a1b3b)
issue: "#119"
---

# T-20261217-119

Zlecenie właściciela 17.12.2026 (rozmowa głosowa, „Tak” na uruchomienie #119 jako porządków w narzędziach bez
zmiany zachowania). Merge robi właściciel.

## Stan przed

Na main była już większość #119: `tools/lib/serwer-tls.cjs` (MIME + certyfikat dla smoke i Lighthouse),
`tools/lib/argv.cjs` (`opcja`), liczby stron z `tools/podstrony.json`, skrypt npm dla render-images.

## Zmiany

1. `tools/tests/pomoc.cjs`: `importuj(rel)` (import ESM po ścieżce od katalogu głównego). Zastępuje kopię
   `imp = (rel) => import(pathToFileURL(...))` w 14 plikach testów; usunięte nieużywane importy.
2. `tools/lib/argv.cjs`: `opcjaSciezki(argv, nazwa, domyslna)`. Używają: `check-tresc.cjs`,
   `check-podstrony-css.cjs`, `indexnow-ping.cjs`; `zbuduj-baze.cjs` czyta `--wyjscie=` przez `opcja`.
   Semantyka bez zmian (pusta wartość = katalog bieżący jak wcześniej `path.resolve('')`).
3. `tools/lib/ffmpeg.cjs`: jedno wywołanie ffmpeg dla `render-images`, `render-kadr`, `render-videos`.
4. `tools/validate-dist.cjs`: komentarz „17 stron” → „wszystkich stronach” (tylko komentarz).
5. `tools/tests/narzedzia-wspolne.test.cjs`: +2 testy (`opcjaSciezki`, `importuj`).

Nie ruszane: `tools/smoke-test.cjs` (jedyne „17 stron” zostaje w komentarzu), `deploy/`, testy wydania, `src/`,
`integrations/`, `package.json`.

## Weryfikacja (Linux, kontener chmurowy, build z testowym kluczem Turnstile)

- `npm run test:tools`: przed 414/414, po 416/416 (0 pominiętych; różnica = 2 nowe testy, nazwy pozostałych
  identyczne). Testy js-* przez `CHROMIUM_PATH=/opt/pw-browsers/chromium`.
- `npm run check:dist`: 4/4 OK, wyjście identyczne przed i po.
- `npx eslint tools`: 0 błędów.
- Ręcznie: `indexnow-ping --dry-run` (z `--sitemap=` i bez), `zbuduj-baze` bez/z pustym `--wyjscie=` (kod 2),
  `check-tresc` bez `--dist` (kod 2), `check-podstrony-css` OK.
- Smoke nie dotyczy (bez zmian w smoke-test.cjs i jego bibliotekach).

## Wynik

PR: https://github.com/dskibickikono-lang/RevAGY/pull/306 (kod 0942417). Merge: właściciel.
