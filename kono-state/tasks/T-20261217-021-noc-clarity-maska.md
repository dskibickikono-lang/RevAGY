---
id: T-20261217-021
title: Maskowanie formularza kontaktowego dla Microsoft Clarity w kodzie strony (#86, pkt 1 i 3)
channel: pm-local
requested_by: owner
status: zmergowane (a560d5e)
created: 2026-12-17
updated: 2026-12-17
branch: agent/noc-clarity-maska
base: main (6fd9a70)
issue: "#86"
---

# T-20261217-021 — #86

Zlecenie właściciela 16.12.2026 23:38 UTC (noc 16/17.12). Karta zbiorcza nocy: T-20261217-010.

## Problem

Polityka prywatności (`src/pages/polityka-prywatnosci.astro`) obiecuje dla Clarity „maskowanie wpisywanych treści
i danych wrażliwych”. Kod strony tego nie wymuszał: maskowanie zależało tylko od ustawienia projektu w panelu Clarity.

## Zmiany

- `src/components/FormularzKontaktowy.astro`: `data-clarity-mask="true"` na `<form id="kontakt-form">`. Clarity maskuje
  wtedy cały formularz, niezależnie od ustawień w panelu. Ten sam komponent jest na `/kontakt` i w `#kontakt` strony głównej.
- `tools/dom-contract.json`: nowa suma `contactForm.htmlSha256` (`node tools/update-contract.cjs dist`).
- `tools/tests/clarity-maska.test.cjs`: 3 testy: atrybut w komponencie, zdanie w polityce, atrybut w `dist/`.
- Kalkulator na głównej nie zbiera danych osobowych (suwaki i opcje), więc zostaje bez atrybutu.

Decyzja nocna koordynatora 16/17.12, do potwierdzenia przez Dawida: na stronie głównej (D-015) zmienia się
jeden atrybut formularza. Nic nie widać, zrzuty w 4 szerokościach mają 0 różnic. Tekst polityki prywatności
zostaje bez zmian. Koordynator zdecydował 17.12 01:27 UTC, w ramach nocnego upoważnienia, o scaleniu PR #302
(maskowanie chroni dane). Warunki: zielone CI na tym SHA i czysty merge z main. Jeśli Dawid nie potwierdzi,
cofnięcie to jeden revert.

## Poza zakresem (właściciel)

Pkt 2 z #86: sprawdzić w panelu Clarity, czy Settings → Masking jest ustawione na „Strict” albo „Balanced”.

## Testy (Linux, kontener, 17.12.2026)

- Build z kluczem Turnstile produkcji.
- `test:tools`: 361/366 (5 pominiętych js-*).
- `check:dist` z bazą main: 4/4.
- `test:form`: 25 grup OK.
- `zrzuty-glownej`: 0 różnic w 320, 390, 844x390 i 1280.
- `dist/index.html` różni się od bazy tylko tym atrybutem (i `?v=`).

## Wynik

PR [#302](https://github.com/dskibickikono-lang/RevAGY/pull/302): przegląd niezależny (subagent) APPROVE; scalony nocą z decyzji koordynatora (patrz wyżej).

## Akceptacja właściciela (17.12.2026)

Właściciel 17.12.2026 zatwierdził wszystkie ustalenia i decyzje tej nocy, w tym PR #302 (`data-clarity-mask`
na formularzu kontaktowym, także w `#kontakt` strony głównej). Ustawił też Microsoft Clarity w panelu na tryb
maskowania „Strict” (#86, pkt 2) i zatwierdził przejście #102 na tryb blokujący (`astro check` i ESLint blokują PR)
w karcie T-20261217-030. Karta zamknięta.
