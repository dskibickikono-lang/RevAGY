---
id: T-052
title: Podstrona /agenci-ai.html (REVAGY Agent AI), szkielet filmu F9 i jeden odnośnik ze strony głównej
channel: pm-local
requested_by: owner
status: wdrozone (4996f02, wydanie 7e2143f)
created: 2026-12-01
updated: 2026-12-06
branch: feat/t052-podstrona-agenci-ai
base: feat/t051-artykuly-dowody-l13-l6 (PR kaskadowy na T-051)
depends_on: T-049, T-051
decisions: [D-015, D-019, D-022, D-025, D-027, D-028, D-032, D-033, D-034, D-041, D-048, D-055, D-058, D-059, D-060, D-061, D-062, D-063]
---

# T-052 — `/agenci-ai.html`: REVAGY Agent AI jako drugi główny produkt obok Lead Engine

Drugi z dwóch kaskadowych PR-ów (`D-062`: najpierw artykuły (b) i (a) w T-051, potem podstrona agentów).
Baza PR: gałąź T-051; po scaleniu T-051 do `main` bazę PR zmienia się na `main`.

## Co zrobiono

### 1. Podstrona `src/pages/agenci-ai.astro`

- `<title>` „Agent AI do firmy: wdrożenie z kontrolą człowieka | REVAGY” (58 zn.), opis 146 zn., okruszek „Agenci AI”,
  `aktualizacja = 2026-12-01`, zwrot „Wy”. Fraza „agent AI” w tytule i H1 — odstępstwo od zasady tonu nr 4 (`D-060`).
- Sekcje: `#wstep` (H1 „Agent AI do firmy: od polecenia w komunikatorze do wykonanej pracy”), `#moduly` (Lead Engine →
  REVAGY Agent AI; tabela Agent CRM / Agent Ofert w czterech wierszach z discovery: polecenie, sprawdzenie danych,
  wykonanie, decyzja człowieka; „kiedy wystarczy integracja”), `#systemy` (bez zmiany komunikatora i CRM, tylko
  kategorie), `#film` (F9), `#granice` (tożsamość z kanału, uprawnienia w kodzie, NIP, klucz idempotencji, zachowanie
  wypełnionych pól, dziennik operacji CRM, rejestr ofert z sumą kontrolną PDF, czego agent nie robi), `#dane`,
  `#wdrozenie` (+ `#wdrozenie-crm`, `#wdrozenie-oferty`, `#wdrozenie-inne`), `#kroki`, `#pytania` (8 pytań), `#wezwanie`.
- `#dane` wyświetla zdanie wprost z `BEZPIECZENSTWO.aiNaDanychKlienta` (`D-063`), więc strona i `/dane-i-bezpieczenstwo.html`
  mówią to samo; tabela „kto wykonuje krok” (model językowy: intencja, pola, wybór narzędzia, odpowiedź; kod: cena,
  zapis do CRM, PDF; Lead Engine: stałe reguły). Bez obietnic regionu UE ani retencji u dostawcy modelu; zakres danych,
  dostawców, region, retencję i trenowanie ustalamy dla wdrożenia i zapisujemy w umowie powierzenia; OC 1 mln zł.
- Dowody: `<OpisWdrozenia>` dla `sprzedaz-crm` i `sprzedaz-oferty` (KONO Sp. z o.o., Grupa KONO, skala i „jak mierzone”
  z `dowody.mjs`), zdanie o czasach technicznych (9,5 s, 17,3 s, 9,4 s) bez porównania z pracą ręczną, kafel o Lead Engine
  (HR KONO) jako procesie celowo bez modelu AI, kafel o trzecim zastosowaniu (zakupy usług pracy tymczasowej u klienta
  produkcyjnego spoza Grupy KONO) — tylko mechanizm, **bez żadnych liczb** do pisemnej zgody klienta (`D-034`, `D-063`);
  `<Ujawnienie wdrozenia={['sprzedaz-crm', 'sprzedaz-oferty', 'lead-engine']} />` (`D-055`).
- Wyników integracji kadr (ok. 12 h, ok. 90%) na stronie nie ma.
- `#kroki` i pytanie o koszt zgodne z `D-061`: 1 990 zł netto, wizyta robocza w siedzibie, opis procesu i estymacja
  oszczędności, 3–5 dni roboczych, w całości wliczane we wdrożenie, 14 dni na rezygnację; pierwsza automatyzacja
  14 dni roboczych od dostępu do systemów.

### 2. Usługa i katalog ofert

- `src/data/uslugi.mjs`: `'agenci-ai.html'` („REVAGY Agent AI: wdrożenie agentów AI dla firm”, `rodzaj: 'Agenci AI'`,
  opis bez nazw dostawców i bez liczb) i pozycja w `KATALOG_OFERT` (po `dla-firm.html`). Zasila `Service` na podstronie,
  `Organization.hasOfferCatalog` strony głównej i `api-static/offerings.json`.

### 3. Film F9 (`D-022`, `D-032`)

- `src/config/filmy.mjs`: wpis `'agenci-ai'` w stanie „kadr” (bez `czasSekundy` i `dataPublikacji`), teksty z T-049 rozdz. 2.6.
- `tools/scenes/agenci-ai.html`: scena 1600×900, 14 s, `POSTER_AT = 12`; firma poglądowa POLPAK bez formy prawnej
  (`D-027`), bez nazw systemów i bez liczb; tylko kroki potwierdzone w discovery Agenta CRM: wiadomość w komunikatorze,
  sprawdzenie po NIP, uzupełnienie wyłącznie pustych pól, zadanie z terminem, numer wpisu, wpis w dzienniku.
  Kontrola przepełnień tekstu w kadrze: brak.
- `public/assets/video/agenci-ai-kadr.jpg` z `node tools/render-kadr.cjs agenci-ai` (1600×900, ok. 126 KB, limit 150 KB).

### 4. Linkowanie i strona główna (`D-060`)

- Odnośniki do `agenci-ai.html`: `/sprzedaz.html#wdrozenie`, kafel Scale na `/dla-firm.html` („agent AI”),
  `/porownanie-rozwiazan.html#odpowiedz` („Agent AI czy integracja”). Z podstrony: `sprzedaz.html#wdrozenie`,
  `sprzedaz.html#wdrozenie-lead-engine`, `porownanie-rozwiazan.html`, `integracja-systemow.html`,
  `dane-i-bezpieczenstwo.html`, `jak-wybrac-pierwszy-proces.html`, `dla-firm.html`, `ile-kosztuje-audyt-automatyzacji.html`,
  `kontakt.html`.
- Strona główna: **dokładnie jeden** odnośnik — pole `odnosnik` pod odpowiedzią „Co się dzieje, gdy agent AI się pomyli?”
  (zamknięte na starcie pytanie FAQ, więc bez zmiany geometrii); `aktualizacja = 2026-12-01`.
- Migawka: `index.baza.html` = migawka z gałęzi T-051, build z kluczem Turnstile, `update-contract.cjs dist --snapshot`,
  `tools/etapy/zmiana-strony-glownej.json` (etap T-052): JSON-LD (nowa pozycja 3 w OfferCatalog, przesunięte pozycje,
  `dateModified` 2026-12-01) i jeden dodany `<p>` z odnośnikiem. Lista sekcji geometrii pusta.

### 5. Rejestr twierdzeń i testy

- `agenci-ai.html` dopisane do `sp-crm-skala`, `sp-crm-jak-mierzone`, `sp-oferty-skala`, `sp-oferty-jak-mierzone`
  oraz wierszy, których frazy strona powtarza (`df-karta-jednostronicowa`, `fin-pierwsza-automatyzacja`,
  `sp-wd-oferty-agent-nie-wysyla`, `sp-wd-crm-agent-pilotaz`, `sp-wd-crm-puste-pola-nip`); nowe `ag-odczyt-1-grudnia`
  i `ag-czasy-techniczne`. Żadnej liczby agenta zakupowego.
- `tools/tests/agenci-ai.test.cjs` (nowy): usługa i katalog ofert, film w stanie „kadr” i wymiary kadru, oświadczenie
  D-063 na stronie, jedno zdanie ujawnienia, brak wyników integracji kadr i niepotwierdzonych gwarancji, sekcje i odnośniki,
  dokładnie jeden odnośnik do `agenci-ai.html` na stronie głównej.
- `tools/tests/ujawnienie.test.cjs`: `/agenci-ai.html` ma 1 zdanie ujawnienia. `tools/tests/validate-dist.test.cjs`:
  przypadek „<lastmod> różny od dateModified” na nowej dacie strony głównej.
- Tabela „kto wykonuje krok” w `#dane` ma dwie kolumny, więc dostała `doc-table-kv` i `th[scope=row]` (test dymny,
  układ pionowy na telefonie bez przewijania w poziomie).

## Czego NIE zmieniono

- Nawigacja, kotwice i kolejność sekcji strony głównej, `styles.css`, wygląd.
- Menu „Dla działów” i stopka (agent to nie dział, T-049 rozdz. 2.7).
- Brak liczb i nazwy klienta trzeciego agenta (zakupy), brak nazw komunikatorów, CRM i dostawców modeli AI.

## Weryfikacja (lokalnie, build z kluczem Turnstile z migawki)

Wyniki w opisie PR.

## Stan

PR otwarty na bazie gałęzi T-051, czeka na przegląd i scalenie przez właściciela (najpierw T-051).
