---
id: T-20261217-011
title: Ścieżki filmów głównej z jednego źródła i kontrola plików danych (reszta #116)
channel: pm-local
requested_by: owner
status: zmergowane (fc91ddd)
created: 2026-12-17
updated: 2026-12-17
branch: agent/noc-filmy-dane
base: main (e7edf13)
issue: "#116"
---

# T-20261217-011 — reszta #116

Zlecenie właściciela 16.12.2026 23:38 UTC: decyzje o scalaniu i kierunkach strony w nocy 16/17.12 do 06:00 lokalnie
(„ogarnij issues”). Praca nocna, karta zbiorcza nocy: T-20261217-010.

## Zakres

- `src/config/filmy.mjs`: `hero-flow` i `dashboard` mają `poster`, `webm`, `mp4` jak `agent-demo`.
- `src/pages/index.astro`: dwa filmy biorą ścieżki z `FILMY_GLOWNEJ` zamiast wpisanych ręcznie. Wynikowy HTML strony
  głównej bez zmian (D-015, D-021): cały `dist/` identyczny z main (`diff -rq` bez różnic).
- `src/data/kontrola.mjs`: `sprawdzPolaWlasciciela()` (null albo niepusty tekst bez `{{…}}`); używa jej
  `oferta.mjs` (te same komunikaty co wcześniej) i nowo `bezpieczenstwo.mjs`.
- `tools/tests/dane-kontrola.test.cjs`: 4 testy.

## Co z #116 było już zrobione wcześniej

`zasob(film.kadr)` (PR 175), film „agent-demo” z `FILMY_GLOWNEJ` i `MiejsceNaFilm`, prefiks id w `Pytania.astro`.

## Decyzje nocne (techniczne, do wglądu właściciela)

- Nazwa filmu na podstronach zostaje podana 2× (`film=` układu dla og:image i `<MiejsceNaFilm nazwa=…>` w treści):
  to dwa różne miejsca na stronie; spójność pilnuje build (brak pliku = błąd). Bez zmiany.
- `maWartosc(true)` zostaje bez zmiany (funkcja sprawdza także pola niebędące tekstem); pola tekstowe właściciela
  sprawdza teraz `sprawdzPolaWlasciciela()`, która odrzuca `true`.

## Testy (Linux, kontener, 17.12.2026)

Build z kluczem Turnstile produkcji: `dist/` identyczny z main. `npm run test:tools` 352/357 (5 pominiętych:
testy js-* bez przeglądarki headless w kontenerze, w CI się wykonują), `npm run check:dist` 4/4, ESLint bez uwag.

## Wynik

PR [#291](https://github.com/dskibickikono-lang/RevAGY/pull/291), scalony nocą 17.12 po niezależnym przeglądzie (subagent) i zielonym CI na tym samym SHA; zmergowane (fc91ddd).
