---
id: T-051
title: Dane D-062/D-063, dowody sprzedaży (Lead Engine, Agent CRM, Agent Ofert), L13, pomiar i poprawka L6, artykuły (b) i (a)
channel: pm-local
requested_by: owner
status: wdrozone (e1f7ca9, wydanie 7e2143f)
created: 2026-12-01
updated: 2026-12-06
branch: feat/t051-artykuly-dowody-l13-l6
base: main (7c35299)
depends_on: T-049, discovery Lead Engine (PR #68), discovery agentów (PR #69)
decisions: [D-015, D-022, D-024, D-028, D-033, D-034, D-041, D-052, D-053, D-054, D-055, D-056, D-057, D-059, D-060, D-061, D-062, D-063]
---

# T-051 — Dane, dowody sprzedaży, L13, L6 i dwa pierwsze artykuły

Pierwszy z dwóch kaskadowych PR-ów realizujących decyzje `D-059`–`D-063` w kolejności z `D-062`
(najpierw artykuły (b) i (a), potem podstrona `/agenci-ai.html` w `T-052`).

## Co zrobiono

### 1. Pola właściciela (`D-062`, `D-063`)

- `src/data/bezpieczenstwo.mjs` → `aiNaDanychKlienta`: brzmienie zatwierdzone w `D-063` (Lead Engine i integracje
  regułowe bez modeli językowych; w agentach konwersacyjnych model przetwarza polecenia i dane potrzebne do zadania;
  zakres danych, dostawców, region, retencję i trenowanie określamy dla danego wdrożenia). Bez obietnic regionu
  i retencji u dostawcy modelu. Pytanie na `/dane-i-bezpieczenstwo.html` brzmi teraz „Czy integracje i agenci
  korzystają z modeli AI na naszych danych?”. `odpowiedzNaAnkiete` i `wdrozenieUKlienta` zostają `null`.
- `/dane-i-bezpieczenstwo.html`: `aktualizacja = 2026-12-01`, wiersz `dib-stan-na-dzien` w rejestrze:
  „Stan opisany na tej stronie: 1 grudnia 2026”.
- `src/data/poradniki.mjs` → `odpowiedzAutomatEkranowy`: REVAGY nie dostarcza rozwiązań typu RPA (`D-062`);
  `/porownanie-rozwiazan.html` z `aktualizacja = 2026-12-01`.

### 2. Dowody sprzedaży (`src/data/dowody.mjs`, `tools/rejestr-twierdzen.json`, `/sprzedaz.html`)

| Wpis | Spółka | Etykieta | Skala (fragment) | Metoda |
|---|---|---|---|---|
| `lead-engine` (nowy) | HR KONO | Grupa KONO | ok. 6 700 ogłoszeń, ok. 1 840 leadów na komunikator i ok. 830 leadów zweryfikowanych NIP-em do CRM miesięcznie; 8 710 firm od 29.06.2026 (3 274 w CRM) | odczyt bazy produkcyjnej tylko do odczytu 01.12.2026; 154 z 159 uruchomień, w listopadzie 30 na 30 dni |
| `sprzedaz-crm` (Agent CRM) | KONO Sp. z o.o. | Grupa KONO | 373 wiadomości w sesjach (także doprecyzowania); 61 organizacji, 167 kontaktów, 21 leadów, 7 szans, 567 aktywności; mediana czasu technicznego tury 9,5 s | baza sesji, dziennik operacji CRM i logi, 26.09–01.12.2026; 361 dopasowań |
| `sprzedaz-oferty` (Agent Ofert) | KONO Sp. z o.o. | Grupa KONO | 52 wiadomości, 9 ofert z PDF (10 renderów); mediana tury 17,3 s, mediana PDF 9,4 s | baza sesji, rejestr ofert i plików PDF, logi, 23.09–02.11.2026; 24 i 10 dopasowań |

- Wszystkie trzy mają `cytat: null` i tabele szczegółów technicznych wyłącznie z kategoriami systemów (`D-033`, `D-059`).
- Czasy agentów są opisane jako techniczne, a „jak mierzone” mówi wprost, że nie mierzyliśmy porównawczo pracy
  ręcznej (`D-063`). Liczb porządkowania CRM (`LE-00`) w `sprzedaz-crm` nie ma.
- `/sprzedaz.html`: usunięte zdanie o pilotażu (komentarz i wstęp `#wdrozenie`, wiersz rejestru
  `sp-wd-pilotaz-oznaczony` usunięty, `sp-wd-trzy-opisy` zastąpiony `sp-wd-cztery-opisy`); opisy Agenta Ofert
  i Agenta CRM uzupełnione o potwierdzone zabezpieczenia (kalkulacja w kodzie, lokalny PDF z sumą kontrolną i rejestrem
  wersji, lokalna transkrypcja, klucz idempotencji, kontrola uprawnień w kodzie, niezależność od komunikatora);
  nowa sekcja `#wdrozenie-lead-engine`; `<Ujawnienie>` z czterema identyfikatorami (`D-055`); `aktualizacja = 2026-12-01`.
- Wiersze rejestru: `sp-oferty-*`, `sp-crm-*`, `le-*` (wszystkie `potwierdzone`, źródło: notatki discovery z 01.12.2026).
- `tools/nazwy-systemow.json`: dopisane komunikatory, portale i dostawcy modeli AI z discovery (m.in. Signal, WhatsApp,
  Messenger, OLX, monitorfirm, rejestr.io, OpenAI, Anthropic, ChatGPT, Claude) z odmianami — kontrola D-033 łapie je
  teraz na stronach, w JSON-LD i w plikach maszynowych.

### 3. L13 — tytuły i opisy

| Strona | Pole | Przed (zn.) | Po (zn.) |
|---|---|---|---|
| `finanse` | tytuł / opis | 74 / 163 | 56 / 154 |
| `integracja-systemow` | opis | 183 | 152 |
| `kadry-i-place` | opis | 179 | 144 |
| `sprzedaz` | tytuł | 68 | 59 |
| `dla-firm` | opis (wariant z ceną „od”) | 157 | 152 |

### 4. L6 — pomiar, potem decyzja (`D-062`)

Pomiar na buildzie `main` (7c35299) z kluczem Turnstile z migawki, przed jakąkolwiek zmianą arkusza.

Lighthouse 13.6.0, telefon, 3 przebiegi (jak w `tools/lighthouse.json`):

| Strona | CLS w przebiegach | Elementy przesunięć | Wydajność / Dostępność / SEO (mediana) |
|---|---|---|---|
| `dane-i-bezpieczenstwo.html` | 0 / 0 / 0 | brak | 95 / 100 / 100 |
| `polityka-prywatnosci.html` | 0 / 0 / 0 | brak | 100 / 100 / 100 |

Test najgorszego przypadku (jak w T-033 i T-039): Chromium, ekran telefonu 412×823, krój zastępczy systemu
DejaVu Sans, pliki krojów opóźnione o 900 ms, 3 przebiegi, suma przesunięć z `PerformanceObserver` (`layout-shift`):

| Strona | CLS przed (3 przebiegi) | Elementy przesunięć przed | CLS po poprawce |
|---|---|---|---|
| `dane-i-bezpieczenstwo.html` | 0,0005 / 0,0005 / 0,0005 | `div.header-actions` | 0,0001 |
| `polityka-prywatnosci.html` | **0,183 / 0,190 / 0,183** | `div.doc-table`, `td`, `p` (tabele i akapity przy podmianie kroju) | 0,0017 |
| `kontakt.html` (kontrola, T-039: 0,117) | 0,117 | `div.cta-glow`, `div.header-actions` | 0,035 |
| `index.html` (kontrola) | 0,080 | `div.hero-shade`, `li` | 0,066 (reszta to animacja poświaty, nie krój) |

Wniosek: w Lighthouse oba wyniki ≤ 0,1, ale w teście opóźnienia kroju polityka prywatności ma 0,183 > 0,1.
Według zasady z karty (którykolwiek wynik > 0,1) poprawka krojów była potrzebna:

- `public/assets/css/styles.css`: `@font-face` „Onest Fallback” i „Instrument Sans Fallback” (waga 400 i 700)
  z `local()` krojów o metrykach Arial (Arial, Liberation Sans, Arimo, Helvetica) oraz `size-adjust`,
  `ascent-override`, `descent-override`, `line-gap-override: 0%`; kroje dopisane w `--font-display` i `--font-body`
  zaraz po krojach docelowych. Wartości z pomiaru w Chromium: szerokość polskiej próbki tekstu i metryki
  ascent/descent Onest i Instrument Sans względem Liberation Sans (metryki Arial).
- Po wczytaniu krojów wygląd bez zmian. W HTML strony głównej zmienia się tylko skrót treści arkusza w `<link>`
  (`tools/etapy/zmiana-strony-glownej.json`, etap T-051; migawka odświeżona, baza `index.baza.html` = migawka z `main`).
- Obie strony dopisane do `tools/lighthouse.json` (90 / 95 / 100). L6 zamknięte.

### 5. Artykuły (b) i (a)

- **(b)** `/koszt-recznego-przepisywania-danych.html` — „Ile kosztuje ręczne przepisywanie danych? | REVAGY”
  (50 zn., opis 150 zn.): wzór kalkulatora (4,33 tygodnia, 65 zł, 160 h), kroki 1–4, poglądowy przykład
  (8 osób × 6 h → 207,8 h ≈ 208 h → 124,7 h ≈ 125 h → 97 266 zł ≈ 97 000 zł → 0,78 ≈ 0,8 etatu), korekty
  z wdrożenia HR KADRA Sp. z o.o. (256 z 1 280 / 20% przed, 28 z 1 360 / ok. 2% po), „kiedy nie automatyzować”,
  4 pytania, CTA. Linki zwrotne z `/jak-wybrac-pierwszy-proces.html#rachunek` i z `/kadry-i-place.html` (pytanie
  „Ile to kosztuje?”).
- **(a)** `/ile-kosztuje-audyt-automatyzacji.html` — „Ile kosztuje audyt automatyzacji i co w nim jest | REVAGY”
  (57 zn., opis 146 zn. z „1 990 zł netto”): fakty z `D-061` (netto, discovery procesu z estymacją oszczędności,
  wizyta robocza w cenie), 3–5 dni roboczych, w całości wliczane we wdrożenie, 14 dni na rezygnację, kryterium
  odbioru i stała cena wdrożenia (`D-041`); sekcja o audytach bez opłaty u innych bez nazw i kwot konkurencji
  i bez fraz z `tools/zakazane-frazy.json`; 4 pytania, CTA. Link zwrotny z `/dla-firm.html` (pytanie „Ile to kosztuje?”).
- Oba: `PodstronaLayout` z `artykul={{ dzial: 'Poradnik' }}` (Article, autor = organizacja, `D-062`), `"film": null`
  w `tools/podstrony.json`, progi 90 / 95 / 100 w `tools/lighthouse.json`, wszystkie liczby z wierszami `kpd-*`
  i `audyt-cena-netto` w rejestrze (`potwierdzone`).
- Daty `aktualizacja` podniesione do `2026-12-01` na stronach ze zmienioną treścią (sitemap `<lastmod>`).

### 6. Testy

- `tools/tests/dowody-sprzedaz.test.cjs` (nowy): spółki i etykiety trzech wdrożeń, `cytat: null`, brak nazw systemów,
  brak liczb `LE-00` w Agencie CRM, czasy jako techniczne bez porównania z pracą ręczną, brak liczb agenta zakupowego
  w `src/`, scenach, integracjach i `dist/` (`D-034`), brzmienie `aiNaDanychKlienta` i deklaracji o RPA, sekcja Lead Engine
  i jedno zdanie ujawnienia na `/sprzedaz.html`.
- `tools/tests/ujawnienie.test.cjs`: `/sprzedaz.html` ma teraz 1 zdanie ujawnienia; artykuły 0.

## Czego NIE zmieniono

- Nawigacja, kotwice, kolejność sekcji i treść strony głównej (jedyna różnica HTML: skrót treści `styles.css`).
- Pozostałe wystąpienia „1 990 zł” bez słowa „netto” na innych stronach i w cytatach `integrations/agentic-web.mjs`
  (`WARUNKI_OFERTY`, `SCIEZKA_WSPOLPRACY`) — zostają dosłownie, żeby nie zmieniać zdań cytowanych w plikach dla agentów.
  Ujednolicenie do „netto” na wszystkich stronach to osobny krok (propozycja do kolejnej karty).
- Trzeci agent (zakupy, klient spoza Grupy KONO): w tym PR nie ma żadnej wzmianki ani liczby.
- Zależności npm, bramki CI, produkcja.

## Weryfikacja (lokalnie, build z kluczem Turnstile z migawki)

| Sprawdzenie | Wynik |
|---|---|
| `npm run test:tools` | 241 testów, 0 błędów |
| `npm run check:dist` | 6 z 6 kroków OK (walidator, compare-home z listą zmian T-051, CSS podstron, treść 15 stron + lustra, `llms-full.txt` i pliki JSON, testy) |
| `npm run test:smoke -- --serve=dist` | 399 z 399 sprawdzeń, w tym geometria strony głównej równa bazie |
| `npm run test:form` | 15 grup sprawdzeń OK |
| `npm run test:lighthouse` (10 stron, 3 przebiegi) | wszystkie progi spełnione; strona główna 92 / 100 / 100, `dane-i-bezpieczenstwo` 95 / 100 / 100, `polityka-prywatnosci` 100 / 100 / 100, artykuł (b) 100 / 100 / 100, artykuł (a) 99 / 100 / 100; CLS obu stron L6 po zmianie: 0 w każdym przebiegu |

## Stan

PR otwarty, czeka na przegląd i scalenie przez właściciela. Następna karta: `T-052` (podstrona `/agenci-ai.html`).
