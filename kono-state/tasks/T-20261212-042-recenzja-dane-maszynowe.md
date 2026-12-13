---
id: T-20261212-042
title: Tor T1 po recenzji agenta — pełny case-studies.json (D-083) i akcja „przygotuj zgłoszenie” (D-081)
channel: pm-local
requested_by: owner
status: zmergowane (b5a11b4)
created: 2026-12-12
updated: 2026-12-13
branch: agent/recenzja-t1-dane
base: main (46e3c4c)
pr: 273 (a23d33a)
decisions: [D-081, D-083, D-020, D-034, D-055, D-059, D-071]
---

# T-20261212-042 — tor T1: dane maszynowe po recenzji agenta

## Podstawa
Plan `kono-state/notes/2026-12-12-plan-recenzja-agenta.md` (karta `T-20261212-040`, sekcja 3, tor T1).
Właściciel 12.12.2026 23:53 czasu lokalnego: „Tak, wszystkie rekomendacje” (R1A, R3A). Wiersze D-081 i D-083 na main
(46e3c4c, PR 271). Zakres zapisu: `integrations/agentic-web.mjs`, `src/data/dowody.mjs`,
`tools/tests/agentic-web*.test.cjs`, ta karta.

## Zakres
- R3A / D-083: `case-studies.json` pokazuje wszystkie opisy z `src/data/dowody.mjs` (także anonimowe), każdy z polami
  `strona`, `sekcja`, `tytul`, `wynik`; liczba opisów i podział na strony. Tytuły i wyniki dosłownie ze stron
  (kontrola cytatów przy buildzie), bez nowych liczb. Strony bez zmian.
- R1A / D-081: karta agenta, `openapi.json` i `llms.txt` opisują akcję „przygotuj zgłoszenie”: odnośnik do
  `/kontakt.html?temat=…&wielkosc=…&proces=…`; formularz wypełnia się, wysyła zawsze człowiek. Kontrakt z torem T3
  (formularz): `temat` z `TEMATY_KONTAKTU`, `wielkosc` z `SKALE_KONTAKTU`, `proces` do 500 znaków, jako tekst.

## Zmiany
- `src/data/dowody.mjs`: każdy z 9 opisów dostaje `strona`, `sekcja`, `tytul`, `wynik` (punkty listy „Wynik” albo liczby
  sceny, dosłownie) i `takzeNa` (inne strony, które wspominają to wdrożenie). Strony tych pól nie czytają.
- `integrations/agentic-web.mjs`:
  - `case-studies.json`: wszystkie 9 opisów (było 6; 3 anonimowe wypadały), `liczbaOpisow: 9`, `podzialNaStrony`
    (wdrozenia 4, sprzedaz 4, produkcja-i-logistyka 1; „cztery” z D-020 = 4 opisy z /wdrozenia), adresy z kotwicą
    sekcji. Wynik pilotażu tylko przy `zgodaNaWynik: true`, jak na stronie. Brak `strona/sekcja/tytul` zatrzymuje build.
  - Tytuł i wynik każdego opisu dołączone do kontroli cytatów przy buildzie (`wymaganeCytaty`): zmiana tekstu na stronie
    bez zmiany w dowody.mjs zatrzyma build.
  - `ZGLOSZENIE` (D-081): umiejętność `przygotuj-zgloszenie` w karcie agenta (opis, przykład, `text/uri-list`), ścieżka
    `GET /kontakt.html` z parametrami `temat` (enum), `wielkosc` (pattern), `proces` (maxLength 500) w `openapi.json`,
    wiersz w sekcji „Dla agentów i narzędzi” `llms.txt` (link do karty agenta, bo validate-dist dopuszcza tylko strony
    z mapy witryny i pliki maszynowe). Karta nadal mówi „nie ma punktu końcowego”.
- `tools/tests/agentic-web.test.cjs`: test 5 przepisany pod D-083, nowy test sekcji i cytatów opisów, nowy test akcji
  zgłoszenia (wartości zgodne z `src/config/kontakt.ts`, frazy rejestru dosłownie, OpenAPI tylko GET). Źródła stron:
  `\u00a0` w propach traktowane jak spacja.

## Kontrakt z torem T3 (formularz)
`/kontakt.html?temat=<audyt|wdrozenie|kalkulator-roi|inne>&wielkosc=<1-49|50-250|251-1000|1001-plus>&proces=<tekst>`,
kodowanie jak parametr adresu (`+` = spacja, `URLSearchParams`), `proces` do 500 znaków, wstawiany jako tekst, bez
auto-wysyłki. Przykład w danych: `kontakt.html?temat=audyt&wielkosc=50-250&proces=Faktury+kosztowe+przepisywane+do+ERP`.

## Poza zakresem (do koordynatora)
- `llms-full.txt` i lustro `/kontakt.html.md` opiszą parametry dopiero, gdy tor T3 doda tekst na stronie kontaktu.
- Ładniejszy wiersz akcji w `llms.txt` (link do przykładu zamiast karty) wymaga zmiany `tools/validate-dist.cjs`
  albo `integrations/llms-txt.mjs` (poza zakresem).

## Wynik
PR #273, zmiany w a23d33a. Testy na Linuksie (kontener, build z kluczem Turnstile produkcji): `npm run test:tools` 335, 334 pass, 0 fail, 1 pominięty; `npm run check:dist` 4/4 OK. Merge: właściciel. Na serwerze nic.
