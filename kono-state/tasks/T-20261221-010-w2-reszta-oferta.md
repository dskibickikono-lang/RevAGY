---
id: T-20261221-010
title: W2 reszta — case study RevOps (#313), O REVAGY (#323), moduły RevOps (#315), profil Google (#329)
channel: pm-local
requested_by: owner
status: w-toku
created: 2026-12-21
updated: 2026-12-21
branch: agent/w2-reszta-oferta (PR 430, zmergowane bbb8cdf); dalej agent/w2-reszta-o-revagy
base: main (d8e0e20)
---

# T-20261221-010 — reszta paczki W2 „oferta i dowody”

Zlecenie: właściciel 21.12.2026 08:21 UTC („czemu prace stoją, nie mamy nic do roboty?”), koordynator uruchomił
resztę W2 z `/mnt/project-files/backlog-priorytety/2026-12-20-propozycja-wydan.md`. #314 zrobione (PR 410, D-099).
Merge: tylko właściciel. Bez wdrożeń i SSH.

## Etap 1: plan i decyzje (ten commit)

Plan: `kono-state/notes/2026-12-21-plan-w2-reszta.md`. Szkice z danymi spoza repo publicznego (liczby z prywatnego
repo projektu AI RevOps) tylko w `/mnt/project-files/w2-reszta/`, nie w repo.

Decyzje właściciela, po jednej:
1. #313: które liczby wolno opublikować (D-034) — właściciel 21.12.2026 08:39 UTC wybrał „Zestaw A (rekomendacja)” na karcie: 100 z 100 leadów z reklam w 72 h bez błędów, 227 z 227 w 7 dni, mediana 3,1 min do systemu rekrutacyjnego, sytuacja przed: 54 leady niewidoczne przez 9 dni.
2. #313: podpis — właściciel 21.12.2026 08:50 UTC wybrał „HR KONO, Grupa KONO, bez cytatu” (zdanie ujawnienia D-055, bez skali).
3. #323: szkic v2 z 21.12.2026 na podstawie profilu z PR 431 @ f80e2a7 (`/mnt/project-files/w2-reszta/323-o-revagy-szkic.md`);
   karta z 10:58 UTC (szkic v1 + stopka) wycofana bez odpowiedzi. Wznowienie: po scaleniu PR 431 jedna karta do
   właściciela o miejscu linku i budowie strony z profil.json; bez kodu i stopki przed tą zgodą.
   Szkic v3 (15:45 UTC, dosłowne zdania profil.wyniki, bez roku 2021). PR 431 scalony 17:18 UTC; karta decyzji
   „Budujemy stronę O REVAGY ze szkicu v3 i gdzie dać link?” wysłana 17:43 UTC — czeka.
4. #315: pozycja modułów w ofercie — czeka.
5. #329: czy profil Google jest założony (adres) — czeka.

3. #313: plan zmian w kodzie — właściciel 21.12.2026 10:46 UTC „Tak, buduj” na karcie (plan
   `/mnt/project-files/w2-reszta/313-plan-zmian.md`). Zakres plików poza src/ rozszerzył koordynator 08:39 UTC:
   `tools/rejestr-twierdzen.json`, testy listy wdrożeń w `tools/tests/`.

## Etap 2: kod

### #313 case study (zrobione)
- `src/data/dowody.mjs`: opis `ads-leady-jeden-wlot` (slug `jeden-wlot-leadow-z-reklam`, dział `marketing`, HR KONO,
  Grupa KONO, bez cytatu i skali), nowy dział „Marketing i RevOps” w `DZIALY_WDROZEN` (po Sprzedaży, strona
  `/marketing-revops.html`). Strona `/wdrozenia/jeden-wlot-leadow-z-reklam.html` z szablonu D-099, indeksowana (komplet pól).
- `tools/rejestr-twierdzen.json`: 9 wierszy `rv-wlot-*`.
- `tools/tests/agentic-web.test.cjs`: liczba opisów 9 → 10.
- Bez zmian: `/marketing-revops.html` (bez liczb, D-097), główna, menu, stopka. Rejestr decyzji bez zmian (D-034:
  liczby wpisuje właściciel, tu przez zgodę na karcie).

### Korekta podpisu (21.12.2026)
- Decyzja właściciela z 21.12.2026 (po porównaniu PR 430 i 431, przekazana przez koordynatora 15:34 UTC): pomiar
  100/100 w 72 h (16–19.10.2026) podpisujemy dokładnie „HR KONO S.A.”, ujawnienie Grupy KONO zostaje, bez cytatu;
  227/227 w 7 dni do 03.12.2026 to osobny okres, nie sumujemy. `nazwaSpolki` opisu `ads-leady-jeden-wlot`:
  „HR KONO” → „HR KONO S.A.”. Wcześniejszy zapis decyzji z 08:50 UTC zostaje bez zmian (historia).
- Sprawdzone w dist: podpis „HR KONO S.A. · Grupa KONO” na stronie i w lustrze .md, `case-studies.json`
  (nazwaSpolki, etykieta, ujawnienie D-055, cytat null), check:dist 5/5, agentic-web + ujawnienie 30/30.

### Próba połączenia z PR 431 (izolowana kopia, bez merge)
- main d8e0e20 + PR 430 @ ccb6cc1 + PR 431 @ f80e2a7: jeden konflikt w `tools/rejestr-twierdzen.json` (oba PR dopisują
  wiersze na końcu listy; rozwiązanie: zachować oba bloki). `src/data/dowody.mjs` i `agentic-web.test.cjs` łączą się same.
- Na połączeniu: build 73 strony, check:dist 5/5, test:tools 419 (412 pass, 7 pominiętych, 0 fail), eslint 0.

### Aktualizacja po scaleniu PR 431 (21.12.2026)
- Zlecenie właściciela 17:18 UTC (aktualizacja #430, konflikt, ponowne CI). PR 431 scalony 17:18 UTC (main ecf3b39).
- Merge main do gałęzi (bez rebase i force push); konflikt w `tools/rejestr-twierdzen.json` rozwiązany z zachowaniem
  obu bloków (`rv-wlot-*` i `profil-*`): 260 wierszy, ID unikalne, zakresy stron bez zmian.
- Na połączeniu: build OK, check:dist 5/5, test:tools 419 (412 pass, 7 pominiętych, 0 fail), eslint 0, astro check 0.
- CI na 8289d9e: wszystkie joby zielone. PR 430 scalony przez właściciela 17:42 UTC (main bbb8cdf). #313 na main, NIE wydane.

## Testy (Linux, kontener, Node 26.15.1)

- `npm run build`: 73 strony, mapa 70 adresów.
- `npm run check:dist`: 5/5 OK.
- `npm run test:tools`: 416 testów, 408 pass, 7 pominiętych, 1 fail przed poprawką liczby opisów; po poprawce
  `agentic-web.test.cjs` 26/26.
- `eslint` zmienionych plików: 0; `astro check`: 0 błędów.
- `test:smoke` (REVAGY_BAZA_REF=origin/main): 609 z 610, 0 błędów, 1 pominięty.

### #323 O REVAGY (PR 432, 21.12.2026)
- Zgody właściciela 17:43 UTC: strona ze szkicu v3 + link w stopce „Firma”; „Tak, buduj” na plan zmian.
- `src/pages/o-revagy.astro`: treść wyłącznie z `src/data/profil.json` (założyciel, historia, kompetencje, agenci,
  zastosowania, model u klienta, 4 wyniki dosłownie z linkami do opisów z metodą, powiązania), kroki z
  `SCIEZKA_WSPOLPRACY`, zdanie ujawnienia D-055. Bez wyniku zakupowego, liczników, listy realizacji, roku marki.
- JSON-LD: `@type: ["WebPage","AboutPage"]`, `about` = organizacja (prop `typStrony` w PodstronaLayout, domyślnie WebPage).
- Stopka: „O REVAGY” pierwszy w kolumnie „Firma” (`src/config/nawigacja.mjs`); wyjątek geometrii `footer`.
- Zakres rozszerzony przez koordynatora: `integrations/agentic-web.mjs` (AboutPage nie trafia do danych oferty),
  `tools/podstrony.json` (wiersz, film null), `tools/lighthouse.json` (progi 90/95/95/100).
- Porównanie dist przed/po: HTML pozostałych stron różni się tylko linkiem w stopce (0 innych różnic);
  agent.json, mcp.json, openapi.json, sitemap.xml, llms.txt, llms-full.txt, llms-oferta.txt: tylko dopiski o-revagy;
  facts.json i dane oferty bez zmian. Znane: llms-oferta.txt 151,9 KB > próg ostrzeżenia 150 KB (strona trafia tam
  przez `integrations/llms-txt.mjs`, poza zakresem; wykluczenie = osobna zmiana).
- Testy (Linux, Node 26.15.1): build 74 strony, check:dist 5/5, test:tools 419 (411 pass, 7 pominiętych, 1 fail
  lighthouse.json → po wpisie lighthouse+agentic-web 57/57), eslint 0, astro check 0 błędów,
  smoke (REVAGY_BAZA_REF=origin/main) 630 z 632, 0 błędów, 2 pominięte.

### #315 moduły RevOps (PR 434, 21.12.2026)
- Decyzja właściciela 18:03 UTC: „Część pakietu Scale”; plan 18:04 UTC „Tak, buduj”.
- `src/pages/marketing-revops.astro`: zdanie pod „Czas reakcji na leady” + link do /dla-firm.html#pakiety; bez liczb (D-097).
  Wiersz D-102 w PR 433 (razem z D-101). PR 434 @ 5ba86ad.
- Testy (Linux, Node 26.15.1): build OK, check:dist 5/5, eslint 0, test:tools 419 (412 pass, 7 pominiętych, 0 fail),
  smoke 609 z 610, 0 błędów.
