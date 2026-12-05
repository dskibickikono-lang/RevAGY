---
id: T-20261205-006
title: Blog /wiedza/ — wpisy fali 1 nr 4–6 (zamówienia do ERP, lead w CRM, onboarding) — wątek treści 2 karty 013
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-12-05
updated: 2026-12-05
branch: claude/project-thread-wvajf5
base: main (079b4ef)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/150
sha: 724f402
parent: T-20261204-013
---

# T-20261205-006 — wpisy 4–6 fali 1

Etap 4 programu bloga (karta 013, plan 002 sekcja 12). Trzy wpisy w trzech klastrach, jeden PR od main (wyjątek
od „1 PR na wpis” uzgodniony z koordynatorem: `powiazane` wymaga opublikowanych wpisów, a na main nie ma jeszcze
żadnego, więc wpisy wskazują na siebie nawzajem).

## Zakres (wyłącznie)

- `src/content/wiedza/zamowienia-z-maila-do-erp.md` — Produkcja i logistyka, usługa `/produkcja-i-logistyka.html`.
- `src/content/wiedza/lead-z-formularza-w-crm.md` — Sprzedaż, usługa `/sprzedaz.html`. Tytuł bez „5 minut”:
  rejestr ma „ok. 5 minut” tylko dla kandydata w systemie (`wdrozenia.html`), dowodu dla leada z formularza brak.
- `src/content/wiedza/onboarding-pracownika.md` — Kadry i płace, usługa `/kadry-i-place.html`.
- `public/assets/img/wiedza/<slug>.jpg` — obrazy udostępnienia (`npm run render:obrazy-wiedzy -- --slug=<slug>`).

## Zasady treści

- D-033: tylko kategorie systemów (ERP, CRM, system HR, program kadrowo-płacowy).
- Liczby wyłącznie z wierszy rejestru twierdzeń o zasięgu `*` (`25 minut`, `1 990 zł netto`, `14 dni roboczych`
  przez `{{oferta.*}}`); wyniki wdrożeń opisane jakościowo z linkiem do `/wdrozenia.html`, `/sprzedaz.html`,
  `/kadry-i-place.html`. Nowe wiersze rejestru nie są potrzebne.
- D-034/D-054/D-055: przykłady anonimowe (firma usługowa B2B, agencja pracy), bez nazw spółek i bez etykiety Grupy KONO.
- D-063: przypisanie leadów, dopasowanie indeksów i przenoszenie pól opisane jako reguły bez modeli AI; model językowy
  tylko jako opcja do odczytu maili pisanych swobodnie, z zakresem danych ustalanym per wdrożenie.

## Testy (Linux, kontener chmurowy, 05.12.2026)

- Build produkcyjny z `PUBLIC_TURNSTILE_SITEKEY` z migawki: 25 stron (3 wpisy, listing, 3 huby, redakcja), mapa 21 adresów.
- `npm run check:dist` 6/6 OK (validate-dist, compare-home, check-podstrony-css, check-tresc, compare-film, tests).
- `npm run test:tools`: 311 testów, 310 OK, 0 błędów, 1 pominięty (stan main).
- Smoke (`tools/smoke-test.cjs --serve=dist`, Chromium z /opt/pw-browsers): 598/598, 0 błędów.
- Obrazy udostępnienia: 3 × 1200×630, bez przyciętego tekstu.
- Zrzuty wpisów 320×800, 390×844, 844×390, 1280×900 bez przewijania poziomego:
  /mnt/project-files/blog-013-wpisy-4-6/.
- Uwaga: po merge produkcyjny build zawiera stronę /wiedza.html i huby (blog włącza się przy pierwszym
  opublikowanym wpisie). Wydanie na serwer dopiero razem z 011 + 012 (P-9); ten PR niczego nie wdraża.

- 05.12.2026: PR scalony na main jako 724f402 (status zmergowane, poprawka zbiorcza integratora).
