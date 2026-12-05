---
id: T-20261204-013-F
title: Blog /wiedza/ — fala 1, wpisy 1–3 klastra Finanse (wątek treści 1)
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-12-05
updated: 2026-12-05
branch: claude/project-thread-nzw6e7
base: main (079b4ef)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/149
sha: 8885064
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

## Korekta prawna (05.12.2026, na prośbę koordynatora)

Terminy KSeF sprawdzone ponownie na stronach MF (ksef.podatki.gov.pl): „Od kiedy trzeba wystawiać faktury w KSeF”
(zmod. 30.04.2026), „Etapy wdrożenia KSeF” (zmod. 29.05.2026), „Poniżej 10 000 zł” (FAQ 4: odbieranie przez KSeF od
1 lutego 2026; limit liczony od faktury, która go przekroczyła; zmod. 20.11.2025), „Co warto wiedzieć przed startem
II etapu” (31.03.2026). Minione terminy w czasie przeszłym, w tekście data stanu prawnego (w `<time>`) i zdanie,
że tekst nie jest poradą podatkową. Faktur zagranicznych MF nie opisuje: w tekście tylko „część”, z odesłaniem do księgowości.
Aktu prawnego (ustawa z 5.08.2025) nie cytujemy, bo nie sprawdzono jego tekstu w ISAP w tym wątku.

## Po scaleniu PR #151 (05.12.2026)

`main` 03a0501 (wiersze rejestru + szkic filaru bez `filar`) wciągnięty merge'em. Linux, kontener: build OK,
`check:dist` 6/6 (316 testów OK, 0 błędów, 1 pominięty). Treść wpisów bez zmian od 1e97138.

## Zależności poza zakresem (dla integratora, załatwione w PR #151)

1. `tools/rejestr-twierdzen.json`: 8 wierszy z opisu PR (terminy KSeF, teza „2027”, „50–250 osób”).
2. `src/content/wiedza/szkic-szablonu-filar.md`: zdjąć `filar: true` albo przenieść szkic do innego klastra
   (albo `sprawdzWpisy` ma pomijać szkic-filar, gdy klaster ma opublikowany filar).

- 05.12.2026: PR scalony na main jako 8885064 (status zmergowane, poprawka zbiorcza integratora).
