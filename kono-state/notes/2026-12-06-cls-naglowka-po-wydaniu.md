# Diagnoza: kontrola „nawigacja CLS” pada na produkcji po wydaniu 11337c3 (06.12.2026)

Karta: T-20261206-041. Tylko diagnoza; żadnych zmian w kodzie, na serwerze ani w workflow.

## Objaw
Workflow „Kontrola produkcji”, przebieg 47677559851 (główny 28574fb, produkcja 11337c3):
- próba 1: `nawigacja CLS / (1280)` BŁĄD, `naglowek` 0,000119, CLS strony 0,0001;
- próba 2: `nawigacja CLS /kontakt.html (1280)` BŁĄD, `naglowek` 0,0496, CLS strony 0,0496.
Pozostałe 5 pomiarów w każdej próbie = 0. Przebieg 05.12 (47564859136, produkcja b002735): 6/6 = 0.

## Test
`tools/smoke-test.cjs`, sekcja 9i (bez zmian od T-053). Obserwator `layout-shift` z `buffered: true`,
więc liczy także przesunięcia z ładowania strony (przed `load`). Warunek: suma przesunięć, których źródłem
jest węzeł w `body > header` albo `.okruszki`, musi być dokładnie 0.

## Przyczyna (z pomiarem)
Podmiana kroju (`font-display: swap`) w nagłówku. Gdy Onest/Instrument Sans dochodzą po pierwszym
malowaniu, tekst przechodzi z kroju zastępczego na docelowy i nagłówek drga w poziomie:
- `nav.main-nav` x 233→237 px, `div.menu-cta` szer. 410→401 px (x 838→847), okruszek „Kontakt” 52→54 px;
- na /kontakt.html w tym samym wpisie przesuwa się też treść (`p.lead` 602→536 px, `.cta-glow`), stąd 0,05.
Kroje zastępcze (T-051, D-062) mają metryki tylko dla wag 400 i 700; tekst przycisków i menu ma inną wagę,
więc szerokość różni się o ok. 2%.

## Regres czy niestabilny test
Nie regres. Pomiar lokalny (Playwright Chromium, 1280×800, ta sama procedura co 9i, dist obu wersji):

| Warunek | b002735 | 11337c3 |
|---|---|---|
| bez opóźnienia, 5×3 strony | 0/15 | 0/15 |
| sieć 60 ms / 20 Mb/s, 8×3 | 0/24 (czcionki ~195 ms, FCP ~340 ms) | 0/24 (te same czasy) |
| czcionki opóźnione o 400 ms, 5×3 | 15/15, /kontakt 0,0499 | 15/15, /kontakt 0,0499 |

Produkcja z kontenera (10×3, odczyt HTTP): przesunięcie w 22/30 ładowań, ten sam podpis
(/kontakt 0,052, / 0,0003). Między b002735 a 11337c3 nie zmieniły się kroje, `@font-face`, preload czcionek
ani nagłówki cache dla `.woff2` (`max-age=2592000`). Wynik zależy tylko od tego, czy czcionka zdąży przed
pierwszym malowaniem na maszynie GitHub, więc 05.12 przeszło, 06.12 nie (różne strony w 2 próbach).

## Wpływ na użytkownika
Mały i istniał już na b002735: przy pierwszej wizycie na wolnym łączu menu przesuwa się o 4–9 px w poziomie,
CLS 0,0003–0,05 (próg „dobry” 0,1). Wycofanie do b002735 tego nie zmieni.

## Proponowana poprawka (do zgody właściciela)
A. Test (zalecane, `tools/smoke-test.cjs` 9i, ok. 5 linii): liczyć przesunięcia nagłówka dopiero po
   `document.fonts.ready` + `load` (obserwator bez `buffered`, albo odrzucenie wpisów z `startTime` przed
   końcem pobrania ostatniej `.woff2`). Test nadal łapie to, do czego powstał: przesunięcie nagłówka przez
   nav.js, okruszki, baner. Ryzyko: nie zgłosi już drgnięcia przy podmianie kroju (to osobny temat, B).
B. Strona (opcjonalnie, później): dodać metryki zastępcze dla wagi używanej w menu i przyciskach
   (`public/assets/css/styles.css`, blok `@font-face` „Fallback”). Usuwa drgnięcie dla ludzi. Dotyka arkusza
   strony głównej (D-015): wygląd po doczytaniu czcionki bez zmian, ale wymaga zrzutów 4 szerokości i osobnej zgody.
