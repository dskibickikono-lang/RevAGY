# Pomiar bloga REVAGY — T-20261204-015

## Kontrakt zdarzeń

Własne Matomo `stats.revagy.pl`, witryna `1`, kategoria `wiedza`. Bez GA4/GTM, nowych domen ani konfiguracji paneli.
Wywołanie: `['trackEvent', 'wiedza', akcja, slug]`. Nazwa zdarzenia jest wyłącznie identyfikatorem wpisu
z kolekcji, bez adresu URL, parametrów, tekstu linku, danych pól i `lead_id`. Dotychczasowe zdarzenia strony
(w tym osobne `Formularz / Przyjęty`) zachowują swój kontrakt; nowych zdarzeń nie należy do nich sumować.

| Akcja | Kiedy | Liczność |
|---|---|---|
| `wyswietlenie` | Uruchomienie analityki na opublikowanym wpisie oznaczonym `data-wiedza-id` | Raz na załadowanie dokumentu, także przy zgodzie udzielonej podczas czytania |
| `przewiniecie-75` | Dolna krawędź okna dotrze do 75% wysokości `<article>` (wstęp, treść, źródła; bez FAQ, powiązanych wpisów i stopki) | Raz na dokument; sprawdzane przy uruchomieniu, scrollu i zmianie rozmiaru okna |
| `cta-srodek` | Link konsultacji do `/kontakt.html` lub `/#kontakt` wewnątrz treści wpisu | Każde kliknięcie |
| `cta-koniec` | Link konsultacji w `.cta-wpisu` lub końcowym `#wezwanie` | Każde kliknięcie; oba końcowe bloki mają tę samą pozycję |
| `kalkulator` | Link do `/#kalkulator` lub `/index.html#kalkulator` na stronie wpisu, także w nagłówku i stopce | Każde kliknięcie |
| `formularz-po-wpisie` | Istniejące `lead:accepted` z poprawnym technicznym identyfikatorem przyjęcia, jeżeli wcześniej po zgodzie odwiedzono wpis w tej karcie | Każde potwierdzone przyjęcie, nie próba wysłania |

Listing `/wiedza.html`, huby, redakcja i szkice nie emitują odsłony wpisu. Kliknięcia konsultacji w nagłówku
i stopce pozostają w dotychczasowej kategorii `Klik`: nie udają CTA w treści ani na końcu wpisu.
Próg przewinięcia oznacza zasięg okna, nie dowód przeczytania tekstu.

## Zgoda i atrybucja

Cały pomiar bloga startuje wyłącznie w istniejącym `start()`, po zgodzie i na dozwolonym hoście produkcyjnym.
Interakcje sprzed zgody nie są odtwarzane. Odsłona i aktualnie osiągnięty próg są oceniane dopiero po zgodzie.
Tekst banera, sposób zapisania decyzji, ładowanie trackerów i mechanizm ich usuwania pozostają takie jak dotąd.
Cofnięcie zgody od razu blokuje nowe zdarzenia bloga i usuwa jego pamięć, jeszcze przed istniejącym przeładowaniem.

Klucz `sessionStorage`: `revagy-wiedza-ostatni-wpis`, wartość: sam slug, maksymalnie 180 znaków
(`a–z`, cyfry, pojedyncze łączniki między członami). Zapis dopiero po zgodzie. Ostatni odwiedzony wpis zastępuje
poprzedni. Kontakt, kalkulator i inne strony go nie nadpisują. Atrybucja obejmuje więc również drogę
wpis A → wpis B → kalkulator → kontakt i wskazuje B. Jest to zakres karty przeglądarki, nie definicja wizyty Matomo;
długo otwarta karta może objąć kilka wizyt Matomo. Zamknięcie karty kończy zapis sesyjny; przywracanie sesji
przeglądarki może go odtworzyć. Nie gwarantujemy odrębnej atrybucji dla zduplikowanej karty, której przeglądarka
może skopiować `sessionStorage`. Brak pamięci nie blokuje strony ani zdarzeń bieżącego wpisu, ale uniemożliwia
przeniesienie atrybucji do następnego dokumentu. Bez zgody istniejący zapis jest usuwany, a nie odczytywany do pomiaru.

Formularz, `lead.v2`, `KONTAKT_NOTICE` (`revagy-2026-11-v1`), `fg_first_touch` i payload `/api/kontakt`
nie dostają nowego pola. Wariant mailto nie generuje konwersji formularza. Informacja o pamięci analitycznej
trafia do nowej wersji polityki prywatności z 08.12.2026. Atrybucja do CRM jest odrębnym zakresem,
zgodnie z planem podstaw, sekcja 11: [projekt karty dla RevOps-Lead](../tasks/T-20261204-015-FG-atrybucja-wpisu.md).

## Instrukcja raportu po 30 dniach

Wykonuje PM RevOps-Lead po publikacji fali 1, bez zmieniania konfiguracji GSC/Matomo w ramach tej karty.
W [karcie pierwszego wydania](../tasks/T-20261205-007-wydanie-bloga-b002735.md) zapisano publikację
05.12.2026 o 20:07:54 UTC (21:07:54 Europe/Warsaw). Na tej podstawie termin D+30 to **04.01.2027**.
Jeżeli właściciel wskaże inną datę ukończenia fali 1, należy przeliczyć termin od tej daty.
To instrukcja wykonania raportu, nie ustawiony harmonogram automatyczny.

Okno pierwszego raportu dziennego: **05.12.2026–03.01.2027**, 30 dat kalendarzowych, bez niepełnego dnia
sporządzenia raportu. Pierwszy dzień publikacji jest niepełny — zaznaczyć to w raporcie. Zanotować strefy czasowe
obu źródeł i dzień ostatnich dostępnych danych GSC; danych niedostępnych nie wpisywać jako zero.
Jeżeli końcowe dni nie są jeszcze dostępne, raport D+30 jest wstępny i wymaga uzupełnienia po ich udostępnieniu.
Zdarzenia dodane w karcie 015 są dostępne dopiero od jej przyszłego wydania produkcyjnego: wpisać tę datę,
rzeczywistą liczbę dni pomiaru i nie rekonstruować wcześniejszych zdarzeń z ogólnych odsłon.

1. **GSC:** właściwość `revagy.pl` → Skuteczność / Wyniki wyszukiwania → typ wyszukiwania Web → daty własne.
   Dodać filtr **Strona → URL zawiera → `/wiedza/`**. Wyeksportować CSV/arkusz: Strony, Zapytania, Daty,
   Urządzenia; zapisać dokładne filtry. Wskaźniki: kliknięcia, wyświetlenia, CTR i średnia pozycja.
   To filtr katalogu: obejmuje także huby i redakcję, lecz pomija listing `/wiedza.html`.
   Listing raportować osobno filtrem dokładnego URL `https://revagy.pl/wiedza.html`.
   W eksporcie stron wydzielić osiem wpisów fali 1 według listy niżej, pozostałe wpisy i huby.
   Dane widoczności nie potwierdzają samodzielnie stanu indeksowania wszystkich adresów.
2. **Matomo:** witryna REVAGY (`1`), ten sam zakres dat → segment **URL strony zawiera `/wiedza/`**
   (`pageUrl=@/wiedza/`). Sprawdzić Odwiedziny i Zachowanie / Strony. Segment wybiera całe wizyty,
   więc pokazuje również kontakt i kalkulator odwiedzone w tych wizytach. Do tabeli odsłon bloga dodatkowo
   ograniczyć wiersze raportu stron do `/wiedza/`. Listing `/wiedza.html` porównać osobno.
3. **Zdarzenia Matomo:** Zachowanie / Zdarzenia → kategoria dokładnie `wiedza` → akcja → nazwa (slug).
   Wyeksportować liczby zdarzeń dla sześciu akcji, oddzielnie dla każdego wpisu. Sprawdzić również kategorię
   `wiedza` bez segmentu: konwersja w kolejnej wizycie, ale nadal tej samej karcie, może nie należeć do segmentu URL.
   Takie konwersje wykazać jako atrybucję w zakresie karty, poza wizytami z adresem bloga; nie gubić ich ani
   nie dopisywać do wizyt z segmentu. Nie sumować różnych poziomów rozwinięcia raportu zdarzeń.
4. **Wnioski:** które tematy zyskują wyświetlenia GSC, które wpisy prowadzą do konsultacji/kalkulatora,
   gdzie ruch jest, ale nie ma zdarzeń po zgodzie, jakie poprawki treści lub linków warto zaproponować.
   GSC i Matomo mierzą różne populacje: Matomo tylko zgody, również wejścia inne niż Google.
   Nie nazywać ilorazu zdarzeń formularza i kliknięć GSC współczynnikiem konwersji użytkowników.
5. **Raport:** zapisać datę eksportu, zakresy, strefy, filtry, datę wydania pomiaru, ograniczenia i CSV w miejscu
   z dostępem dla zespołu. Do publicznego repo trafia instrukcja i wnioski zatwierdzone do publikacji, bez
   surowych danych wizyt lub kontaktów. W karcie 015 podlinkować raport i wskazać następne działania z właścicielami.

Wpisy fali 1 (slugi z bieżącej kolekcji; cztery przeniesione poradniki raportować osobno):

- `obieg-faktur-kosztowych`, `ksef-faktury-kosztowe`, `windykacja-bez-psucia-relacji`;
- `zamowienia-z-maila-do-erp`, `lead-z-formularza-w-crm`, `onboarding-pracownika`;
- `ai-a-rodo`, `jak-ai-laczy-sie-z-systemami`.

Szablon tabeli na wpis:

| Slug | GSC kliknięcia | GSC wyświetlenia | CTR | Pozycja | Matomo odsłony wpisu | 75% | CTA w treści | CTA na końcu | Kalkulator | Przyjęte formularze |
|---|---|---|---|---|---|---|---|---|---|---|
| … | … | … | … | … | … | … | … | … | … | … |

Używać liczby zdarzeń `wyswietlenie` jako odsłon wpisu, nie unikalnych osób. Opcjonalne ilorazy `75% / odsłony`
i `formularze / odsłony` opisać jako wskaźniki zdarzeń; wielokrotne kliknięcia i przyjęcia są możliwe.
Przy zerowym mianowniku wpisać „brak podstaw do wyliczenia”.

Dokumentacja sprawdzona przy przygotowaniu instrukcji:
[GSC — filtr URL](https://support.google.com/webmasters/answer/10268906),
[Matomo — zakres segmentów](https://matomo.org/faq/general/why-do-urls-other-than-those-in-my-segment-appear-in-my-reports/),
[Matomo — składnia segmentu](https://developer.matomo.org/guides/reporting-api-segmentation).

## Odbiór przez bramkę

Testy nie były uruchamiane w sesji implementacyjnej — uruchamia je bramka zgodnie ze zleceniem.
Smoke `--serve=dist` wykorzystuje atrapę Matomo i nie zapisuje danych w panelach.
Nowy moduł `tools/lib/smoke-wiedza.cjs` sprawdza brak decyzji, odmowę i reload, zgodę podczas czytania,
pozycje CTA, pojedyncze zdarzenia odsłony/progu, nadpisanie ostatniego wpisu, przejście przez kalkulator,
kontrakt `lead:accepted`, cofnięcie zgody, niepoprawny zapis, nowy kontekst i brak pamięci.
Na lokalnym buildzie z formularzem dodatkowo wykonuje rzeczywisty `kontakt.js` z atrapami Turnstile i bramki;
odpowiedź HTTP 202 bez `ok=true` nie jest konwersją. W buildzie mailto ta część jest jawnie pomijana,
a sprawdzany jest sam odbiornik zdarzenia. Do pełnego odbioru formularza potrzebny jest wariant z formularzem.

Do wykonania przez bramkę: wszystkie strażniki z briefu (`test:tools`, `check:dist`, smoke, form, deploy, nginx,
Lighthouse), porównanie wyglądu głównej i zrzuty wpisu/kontaktu/polityki w 320, 390, 844×390 i 1280 px.
W razie błędu zatrzymać przebieg i zgłosić wynik bez automatycznej kolejnej próby.

Lista zmian głównej: wyłącznie automatyczny nowy `?v=<hash>` w adresie `assets/js/analytics.js`, generowany przez
`src/config/zasoby.mjs`. Brak zmian treści, nawigacji, stopki, wyglądu i geometrii. Zgodnie z D-068 aktualnym
deklarowanym stanem wyglądu pozostaje pusty wpis w `tools/etapy/strona-glowna.json`; nie odtwarzamy usuniętej migawki.
