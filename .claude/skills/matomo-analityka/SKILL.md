---
name: matomo-analityka
description: Analiza ruchu na revagy.pl z własnego Matomo (stats.revagy.pl) przez Reporting API, tylko odczyt. Używaj, gdy pada „Matomo”, „statystyki”, „ruch na stronie”, „skąd przychodzą ludzie”, „SEO”, „wejścia z Google”, „słowa kluczowe”, „strony docelowe”, „co ludzie klikają”, „zdarzenia”, „przewijanie”, „odrzucenia”, „gdzie odpadają”, „kalkulator”, „formularz – ile wysłań”, „co poprawić na stronie”, „Search Console”, „GSC”, „pozycje”, „wyświetlenia”, „indeksacja” — także bez słowa „skill”. Łączy widoczność i indeks z Google Search Console (MCP `revagy-gsc`) z zachowaniami po zgodzie z Matomo. Daje liczby i wnioski; niczego w Matomo ani w Search Console nie zmienia.
---

# Matomo: analityka revagy.pl (tylko odczyt)

Źródło: self-hosted Matomo na `https://stats.revagy.pl/` (strona `idSite=1`, Docker na `skibiai`).
Dokumentacja API: https://developer.matomo.org/api-reference/reporting-api (parametry wspólne) i
https://developer.matomo.org/api-reference/api (lista metod). Ściąga metod i metryk: `references/metody-api.md`.

## Zasady bezpieczeństwa (bezwzględne)

1. Sekrety tylko z `.env` w katalogu repo, czytane przez skrypt w czasie działania:
   `MATOMO_API_KEY` (token_auth) oraz `MATOMO_BASIC_USER` / `MATOMO_BASIC_PASSWORD` (bramka nginx
   „REVAGY statystyki”, ta sama co do `/logi/`; obejmuje też API). Nie wypisuj, nie cytuj, nie loguj,
   nie zapisuj ich wartości nigdzie (pliki, commit, odpowiedź, URL, argumenty poleceń). Nie rób `cat .env`.
   Sprawdzając `.env`, pokazuj tylko nazwy zmiennych.
2. Tylko odczyt: wyłącznie metody `Moduł.get…` (skrypt odrzuca resztę). Żadnych `add/update/delete/set/
   invalidate…`, żadnych zmian ustawień, celów, segmentów zapisanych w Matomo. Bez SSH i zmian na serwerze.
3. `token_auth` idzie tylko w treści POST (zalecenie dokumentacji Matomo), nigdy w adresie.
4. Dane osobowe: nie pobieraj `Live.getLastVisitsDetails` z IP ani identyfikatorów odwiedzających do raportu
   dla ludzi; analizuj agregaty. Ruch jest liczony tylko po zgodzie (baner), więc liczby są zaniżone wobec
   logów serwera — mów o tym przy wnioskach.
5. Brak danych bramki albo 401 → zgłoś właścicielowi, nie zgaduj haseł i nie proponuj obejścia bramki.

## Narzędzie

Skrypt bez zależności (Python 3.10+, sama biblioteka standardowa), uruchamiany z katalogu repo:

```
python .claude/skills/matomo-analityka/scripts/matomo.py sprawdz
python .claude/skills/matomo-analityka/scripts/matomo.py raport --dni 30          # markdown
python .claude/skills/matomo-analityka/scripts/matomo.py raport --dni 30 --json   # surowe dane
python .claude/skills/matomo-analityka/scripts/matomo.py api Actions.getPageUrls date=previous7 flat=1 filter_limit=20
```

`api` domyślnie bierze `period=range&date=previous30` (30 pełnych dni bez dzisiejszego) i `idSite` z `.env`
(`MATOMO_SITE_ID`, domyślnie 1). Metryki są surowe (`format_metrics=0`): stopy to ułamki 0–1, czasy w sekundach.

## Google Search Console (MCP `revagy-gsc`, tylko odczyt)

Każda analiza SEO łączy dwa źródła: **GSC = widoczność i indeks** (wszyscy z wyników Google, bez zgody),
**Matomo = zachowanie po wejściu** (tylko osoby, które dały zgodę). Matomo nie widzi fraz ani większości ruchu
z Google, więc wniosków o SEO nie opieraj na samym Matomo.

Dostęp: lokalny serwer MCP `revagy-gsc` podpięty w Claude Code dla `C:\Claude\RevAGY` (właściwość
`sc-domain:revagy.pl`, konto serwisowe z uprawnieniem „Ograniczony”). Klucz i serwer leżą poza repo
(`%USERPROFILE%\.config\revagy-gsc\`); nie czytaj, nie kopiuj i nie wypisuj pliku klucza. Narzędzia:

| Narzędzie | Do czego |
|---|---|
| `gsc_query_search_analytics` | kliknięcia, wyświetlenia, CTR, pozycja; `dimensions`: `query`, `page`, `country`, `device`, `date`; `dataState: "all"` dla świeżych dni |
| `gsc_list_sitemaps` | mapa: kiedy wysłana i pobrana, liczba adresów, błędy |
| `gsc_inspect_url` | stan indeksu jednego adresu: zaindeksowany / nieznany, ostatnie pobranie, kanoniczny Google vs nasz |
| `gsc_list_sites` | kontrola dostępu |

Gdy narzędzi nie ma w sesji (MCP startuje z nowej sesji w `C:\Claude\RevAGY`), zgłoś to; nie obchodź dostępu.
Zapis (wysłanie mapy, prośba o zindeksowanie) jest poza tym skillem: robi to Grokbot w rutynie po wydaniu,
tylko dla nowych wpisów i nowych podstron ofertowych (decyzja właściciela 20.12.2026).

Przepis analizy SEO:
1. GSC, okres 28 dni (albo od wydania): suma, potem `page` i `query` (`rowLimit` 50–100), `device`.
2. Strony na pozycji ≤ 10 bez kliknięć → kandydaci do lepszego `title` i `meta description`. Przy 1–3
   wyświetleniach na stronę to za mała próba: wnioski o CTR dopiero po 4–6 tygodniach.
3. Indeks: `gsc_inspect_url` dla wpisów z ostatnich 14 dni i dla adresów, które nie powinny być w indeksie
   (`/index.html`, lustra `*.html.md`); `gsc_list_sitemaps` (data pobrania vs data wydania).
4. Matomo dla tych samych adresów: `Actions.getPageUrl pageUrl=…` (czas, wyjścia), zdarzenia
   `Przewinięcie` i `Klik`. Strona z wyświetleniami w GSC i słabym zachowaniem w Matomo = problem treści,
   strona z dobrą pozycją bez kliknięć = problem tytułu i opisu.
5. Raport: liczby z okresem i źródłem przy każdej, wnioski, propozycje z adresem. Propozycje tytułów pilnują
   D-033/D-084 (bez nazw własnych systemów w tytułach i opisach) i nie zmieniają intencji strony
   (nie pod frazy spoza oferty, np. „system hr”, „windykacja”); `/kontakt.html` ma ustalone metadane (D-073).

## Jak prowadzić analizę

1. `sprawdz` → potem `raport --dni 30` (albo okres z pytania). Dla porównania okresów skrypt podaje wizyty
   z poprzedniego okresu tej samej długości.
2. Doczytaj metodą `api` to, czego wymaga pytanie (przepisy niżej).
3. Odpowiedź po polsku, w tej kolejności: najważniejsze liczby (z okresem), 3–5 wniosków opartych na danych,
   konkretne propozycje poprawek z adresem strony, czego dane nie mówią (mała próba, zgoda, brak słów kluczowych).
   Przy małych liczbach (<30 wizyt na stronę) pisz „sygnał”, nie „trend”.
4. Propozycje zmian na stronie podlegają `docs/jak-pracujemy.md` i `CLAUDE.md` (strona główna zamrożona,
   nazwy systemów z białej listy). Skill tylko diagnozuje.

### SEO

- Wejścia z wyszukiwarek: `Referrers.getSearchEngines` (wizyty per wyszukiwarka) i `Actions.getEntryPageUrls` (strony wejścia; segment `referrerType==search` dopiero po włączeniu segmentów).
- Słowa kluczowe: `Referrers.getKeywords` — Google szyfruje frazy, więc zwykle zobaczysz
  „Keyword not defined”. Frazy i pozycje bierz z GSC (`gsc_query_search_analytics` z `dimensions: ["query"]`).
  Nie wymyślaj fraz.
- Strona docelowa z wyszukiwarki z wysokim `bounce_rate` i krótkim `avg_time_on_page` → niedopasowanie treści
  do intencji (tytuł/opis obiecuje coś innego) albo słaby pierwszy ekran.
- Blog „Wiedza”: `Actions.getPageUrls flat=1 filter_pattern=wiedza` i zdarzenia kategorii `wiedza`.
- Trend: `VisitsSummary.get period=week date=previous12` albo `Referrers.getReferrerType period=week date=previous12`.

### Co ludzie klikają i jak się zachowują

Zdarzenia wysyła `public/assets/js/analytics.js` (po zgodzie):

| Kategoria | Akcja | Nazwa | Znaczenie |
|---|---|---|---|
| `Klik` | nazwa sekcji | etykieta elementu | kliknięcia przycisków/linków w sekcjach |
| `Sekcja` | `Widok` / `Czas w kadrze (s)` | nazwa sekcji | czy sekcja była widziana i jak długo |
| `Przewinięcie` | `Głębokość` | `25%`…`100%` | głębokość przewinięcia |
| `Czas` | `Aktywny czas na stronie` | progi `N s` | zaangażowanie |
| `Kalkulator` | `Ustawienia` | parametry | użycie kalkulatora |
| `Formularz` | `Przyjęty` | `revagy / <id>` | wysłany formularz (konwersja) |
| `wiedza` | różne | id wpisu | zdarzenia bloga |

Przepisy:
- Kategorie z akcjami: `Events.getCategory secondaryDimension=eventAction flat=1`.
- Kliknięcia w sekcjach: `Events.getAction segment=eventCategory==Klik flat=1 secondaryDimension=eventName`.
- Lejek przewijania na danej stronie: `Events.getName segment=eventCategory==Przewinięcie;pageUrl=@/cennik`
  (porównaj 25% vs 75% — gdzie ludzie odpadają).
- Ścieżki: `Transitions.getTransitionsForPageUrl pageUrl=https://revagy.pl/ period=range date=previous30`
  (skąd przyszli, dokąd poszli, ilu wyszło). Ścieżki wejście→wyjście: `Actions.getEntryPageUrls`,
  `Actions.getExitPageUrls` (`exit_rate`).
- Linki wychodzące i pobrania: `Actions.getOutlinks`, `Actions.getDownloads`.
- Konwersja formularza: liczba zdarzeń `Formularz/Przyjęty` ÷ wizyty, oraz per źródło:
  `Referrers.getReferrerType segment=eventCategory==Formularz`.
- Urządzenia: `DevicesDetection.getType`; problem mobilny = wyraźnie wyższy `bounce_rate` na smartfonach
  (`VisitsSummary.get segment=deviceType==smartphone` vs `deviceType==desktop`).

### Najpierw: czy ruch jest prawdziwy

Przed wnioskami sprawdź automaty. Test 20.12.2026 (30 dni): 137 wizyt, 100% „Direct Entry”, 126 Mobile Safari
na smartfonie, 4 Headless Chrome, kraje głównie US/AZ/LI/AF, 91 wizyt <10 s — to wzór ruchu automatów
(podglądy linków, crawlery reklam, testy), nie klientów z Polski. Mów o tym przy każdym wniosku.

**Segmenty nie działają w tej instancji (stan 20.12.2026):** każdy segment, nawet kontrolny
`visitCount>=1`, zwraca 0 — Matomo nie przetwarza segmentów na żądanie z API (archiwizacja segmentów
wyłączona/tylko z crona). Zanim użyjesz segmentu, sprawdź kontrolny `segment=visitCount>=1` vs wynik bez
segmentu; jeśli 0, nie raportuj wyników segmentowanych jako „brak ruchu”. Zamiast segmentów używaj raportów
wymiarów (`UserCountry.getCountry`, `DevicesDetection.getBrowsers`, `Referrers.getReferrerType`,
`Actions.getEntryPageUrls`). Włączenie segmentów to zmiana ustawień Matomo — tylko za zgodą właściciela.
`nb_uniq_visitors` dla `period=range` nie jest liczone — używaj wizyt.

### Typowe sygnały do poprawy

- Wysokie wyjścia (`exit_rate`) na stronie, która powinna prowadzić dalej (oferta, cennik) → brak jasnego
  następnego kroku.
- Sekcja z dużą liczbą `Widok`, a bez `Klik` → treść nie skłania do działania.
- Przewinięcie 25% wysokie, 50% niskie → pierwszy ekran nie trzyma.
- Kalkulator używany, a mało `Formularz/Przyjęty` → brak przejścia z wyniku do kontaktu.
- Ruch z kampanii (`Referrers.getCampaigns`) z odrzuceniami >80% → strona docelowa nie pasuje do reklamy.
