---
id: T-20261204-013-F
title: Blog /wiedza/ — fala 1, wpisy 1–3 klastra Finanse (wątek treści 1)
channel: pm-local
requested_by: owner
status: w-przegladzie
created: 2026-12-05
updated: 2026-12-05
branch: claude/project-thread-nzw6e7
base: main (079b4ef)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/149
sha: 9fb8a7c
---

# T-20261204-013-F — wpisy Finanse (fala 1, karta 013)

Część karty T-20261204-013 (plan 002 sekcja 12, plan 004 sekcja 3 etap 4). Wątek treści 1 pisze trzy wpisy klastra
Finanse w kolejności: filar KSeF, obieg faktur kosztowych (50–250 osób, D-044, P-6), windykacja.
Wpisy wskazują na siebie nawzajem w `powiazane`, więc idą jednym PR-em od `main` (wyjątek od „1 PR na wpis”,
uzgodniony z koordynatorem).

## Zakres (wyłączność)

- `src/content/wiedza/ksef-faktury-kosztowe.md` (filar klastra, temat prawny ze źródłem MF i datą stanu),
- `src/content/wiedza/obieg-faktur-kosztowych.md`,
- `src/content/wiedza/windykacja-bez-psucia-relacji.md`,
- `public/assets/img/wiedza/<te trzy slugi>.jpg` (obrazy udostępnienia, `npm run render:obrazy-wiedzy`),
- ta karta.

Poza zakresem: `tools/rejestr-twierdzen.json` (wiersze dla nowych liczb podane w opisie PR; dodaje integrator).

## Testy

Linux, kontener chmurowy, 05.12.2026, build z `PUBLIC_TURNSTILE_SITEKEY` z migawki:

- `npm run build`: OK (23 strony; 3 wpisy, listing, hub Finanse, strona o redakcji).
- `npm run render:obrazy-wiedzy`: 3 obrazy 1200×630 bez przycięć (tytuł, teza, liczba).
- `check:dist` na samym `main` + wpisy: BŁĄD tylko w check-tresc — liczby bez wierszy rejestru twierdzeń (plik poza zakresem).
- `check:dist` z 8 proponowanymi wierszami rejestru (kopia lokalna, bez commita): validate-dist, compare-home,
  check-podstrony-css, check-tresc, compare-film OK; testy 308 OK, 2 BŁĘDY, 1 pominięty. Oba błędy to build ze szkicami
  (`tools/tests/szkielet-bloga.test.cjs:139` i graf): `szkic-szablonu-filar` (filar: true, klaster finanse) jest drugim
  filarem klastra obok `ksef-faktury-kosztowe`. Plik szkicu należy do integratora (poza zakresem).
- Zrzuty 320×800, 390×844, 844×390, 1280×900 (bez przewijania poziomego): /mnt/project-files/blog-013-finanse/.

## Zależności poza zakresem (dla integratora)

1. `tools/rejestr-twierdzen.json`: 8 wierszy z opisu PR (terminy KSeF, teza „2027”, „50–250 osób”).
2. `src/content/wiedza/szkic-szablonu-filar.md`: zdjąć `filar: true` albo przenieść szkic do innego klastra
   (albo `sprawdzWpisy` ma pomijać szkic-filar, gdy klaster ma opublikowany filar).
