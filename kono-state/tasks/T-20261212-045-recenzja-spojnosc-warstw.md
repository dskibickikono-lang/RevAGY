---
id: T-20261212-045
title: Tor T4 po recenzji agenta — test spójności warstw (R6) i zdanie kontaktu w briefie MCP
channel: pm-local
requested_by: owner
status: wdrozone (42b2500, wydanie 7b92834)
created: 2026-12-13
updated: 2026-12-14
branch: agent/recenzja-t4-spojnosc
base: main (828fbac)
pr: 276 (d5d4f91)
decisions: [D-020, D-023, D-028, D-071, D-072, D-076, D-077, D-080, D-081, D-082, D-083]
---

# T-20261212-045 — tor T4: spójność warstw

## Podstawa
Plan `kono-state/notes/2026-12-12-plan-recenzja-agenta.md` (karta `T-20261212-040`), R6 i tor T4. Właściciel
12.12.2026 23:53 czasu lokalnego: „Tak, wszystkie rekomendacje”. R6 bez wiersza w rejestrze (D-069: reguła testu).

## Zmiany
- `tools/tests/spojnosc-warstw.test.cjs` (nowy, 9 testów na zbudowanym `dist/`, bez nowych zależności). Źródła prawdy:
  `src/data/oferta.mjs`, `src/config/kontakt.ts`, strony w `dist/`. Sprawdza:
  - ceny „od” Start/Scale i opieki: oferta.mjs = kafle `#pakiety` głównej = /dla-firm = lustra = llms-full.txt =
    offerings.json; w `#pakiety` i w pakietach JSON nie ma kwoty spoza oferta.mjs;
  - audyt: kwota i zwrot D-077 w facts.json, FAQ głównej (HTML i FAQPage JSON-LD), /dla-firm, lustrach, llms;
    brak starego brzmienia „zwrot w 14 dni” w całym dist/;
  - wdrożenia: case-studies.json spójny wewnętrznie (liczbaOpisow, podział na strony), każda kotwica i tytuł
    stoi na wskazanej stronie; „cztery wdrożenia” = liczba opisów /wdrozenia (główna, /wdrozenia, llms.txt, JSON),
    żadna warstwa nie podaje innego liczebnika;
  - segment 50–250: chip hero (D-080), /dla-firm, facts.json, llms;
  - formularz: tematy i wielkości z /kontakt.html = openapi (enum, pattern) = karta agenta; limit `proces`
    z kontakt.js = „do N znaków” w karcie agenta, openapi i llms.txt;
  - konsultacja: czas z facts.json na /kontakt, głównej, /dla-firm, llms-full.txt;
  - rezerwacja (D-082): jeden adres z `REZERWACJA_TERMINU` w każdym pliku dist/, każdy „Wybierz termin” w nowej
    karcie, bez iframe; brak zdania „Wrócimy z terminem”; brief serwera MCP podaje ten sam adres.
- `tools/mcp-revagy/server.mjs`: `zdanieKontaktu` w `prepare_consultation_brief` zamiast „Napisz do nas… Wrócimy
  z terminem…” mówi „Termin bezpłatnej konsultacji możesz też wybrać od razu w kalendarzu: <adres>”; adres czytany
  z odnośnika „Wybierz termin” w `dist/kontakt.html` (bez kopii adresu w kodzie), bez niego odnośnik do /kontakt.html.
- Karty T-20261212-042/043/044: status „zmergowane” (b5a11b4, 856df70, 828fbac).

## Wynik
Linux (kontener, build z kluczem Turnstile produkcji, main 828fbac + zmiany): nowy test 9/9; próby mutacji (inna
cena w offerings.json, inny adres rezerwacji, zła liczbaOpisow, stary zwrot w facts.json, inna lista wielkości
w openapi, stare zdanie w server.mjs) każda daje czerwony test. `test:tools` 344: 343 pass, 1 fail środowiskowy
(obrazy-wpisow: wersja Playwright vs przeglądarka kontenera; z executablePath 2/2 pass). `check:dist` 4/4 OK.
ESLint zmienionych plików: 0 błędów. Merge: właściciel. Na serwerze nic.
