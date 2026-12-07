---
id: T-20261206-031
title: Krok 9: nazwy systemów na podstronach (biała lista, kontrola, listy)
channel: pm-local
requested_by: owner
status: zmergowane (dd2a9cd)
created: 2026-12-06
updated: 2026-12-06
branch: agent/krok9-nazwy-na-podstronach
base: main
pr: https://github.com/dskibickikono-lang/RevAGY/pull/212
sha: bfb5334
---

# T-20261206-031 — Krok 9: nazwy systemów na podstronach

## Cel
Wykonanie decyzji D-070 (wiersz rejestru w osobnym PR, karta T-20261206-030): nazwy systemów na 6 podstronach jako jedna lista w sekcji technicznej.

## Podstawa (słowa właściciela, 06.12.2026)
„Ma być wszystko, Slack asana Salesforce”; „Nie musi być dowodu”; „Zgody klientów są na pełne ujawnienie”.

## Zmiany
- `tools/nazwy-systemow.json`: pole `dopuszczone` (18 nazw; każda: `nazwa`, `strony`, `dowod`, `droga`, `decyzja`).
- `tools/lib/tresc.cjs`, `tools/check-tresc.cjs`: nazwa z białej listy jest dozwolona tylko jako pozycja `<ul data-nazwy-systemow>` na stronie wskazanej w polu `strony`; każde inne użycie nazwy pozostaje błędem (D-033, D-018). Błędem jest też nazwa spoza listy, powtórzenie, lista na stronie głównej albo wpis bez pola `dowod`.
- `tools/tests/check-tresc.test.cjs`: 2 nowe testy (zachowanie kontroli; zgodność białej listy ze źródłami stron, brak nazw w nagłówkach, n8n i Make poza listą).
- `src/pages/`: sekcja `#systemy` „Przykładowe systemy, z którymi integrujemy” na `integracja-systemow` (18 nazw), `sprzedaz` (3), `finanse` (3), `produkcja-i-logistyka` (2), `kadry-i-place` (1), `dane-i-bezpieczenstwo` (1). Sekcja ma `data-llms-ignore`, więc nazwy nie trafiają do plików maszynowych.

## Stan dowodów (uczciwie)
- Kod w repozytoriach wdrożeń potwierdza 2 nazwy: Pipedrive i Google Workspace (droga: API).
- Pozostałe 16 nazw: `dowod` = „potwierdzenie właściciela z 06.12.2026”, `droga` = puste. Lista pytań o drogi jest w opisie PR.
- Zdanie na stronie mówi „integrujemy” (zakres usługi, jak taśma strony głównej, D-050), nie „wdrożyliśmy”.

## Czego nie zmieniono
Strona główna (zrzuty w 4 szerokościach: 0 różnic), układy i komponenty wspólne, CSS, D-018, n8n i Make.

## Testy (Linux, kontener, po wciągnięciu main 83cced0)
- `npm run build`: 34 strony.
- `npm run test:tools`: 329 OK, 0 błędów, 1 pominięty.
- `npm run check:dist` (baza: build origin/main): 4 z 4 kroków OK.
- smoke: 515 z 516 OK, 0 błędów, 1 pominięty.
- zrzuty strony głównej 320, 390, 844x390, 1280: 0 różnic.
- Pliki maszynowe (`dist/*.md`, `llms*.txt`, JSON dla agentów): 0 wystąpień nazw.
