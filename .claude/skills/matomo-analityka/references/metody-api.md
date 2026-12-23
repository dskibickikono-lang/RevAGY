# Matomo Reporting API — ściąga (tylko odczyt)

Na podstawie oficjalnej dokumentacji: https://developer.matomo.org/api-reference/reporting-api
i https://developer.matomo.org/api-reference/api (stan na 12.2026).

## Wywołanie

`POST https://stats.revagy.pl/index.php?module=API` z treścią `method=<Moduł.metoda>&format=JSON&idSite=1&period=…&date=…&token_auth=…`.
Dokumentacja zaleca token tylko w treści POST. `module=API` musi być w adresie:
bez tego nginx liczy POST jak próbę logowania i po serii zwraca 429. Basic Auth przed panelem usuwa T-20261224-010;
do wgrania na serwer `scripts/matomo.py` dodaje nagłówek `Authorization: Basic …`, gdy dane bramki są w `.env`.

## Parametry wspólne

| Parametr | Wartości |
|---|---|
| `period` | `day`, `week`, `month`, `year`, `range` |
| `date` | `YYYY-MM-DD`, `today`, `yesterday`, `lastN` (z dziś), `previousN` (bez dziś), `YYYY-MM-DD,YYYY-MM-DD`; przy `range` zwraca sumę, przy innych okresach serię |
| `segment` | np. `referrerType==search`, `deviceType==smartphone`, `eventCategory==Klik`, `pageUrl=@/wiedza`; `;` = AND, `,` = OR; wartości kodowane URL |
| `filter_limit` | liczba wierszy (domyślnie 100, `-1` = wszystkie) |
| `filter_pattern` / `filter_column` | filtr wierszy po etykiecie (regex) |
| `filter_sort_column` / `filter_sort_order` | sortowanie |
| `flat=1` | spłaszcza hierarchię (URL-e, zdarzenia) |
| `expanded=1` | dołącza podtabele |
| `secondaryDimension` | dla Events: `eventAction`, `eventName` |
| `format_metrics=0` | surowe liczby (stopy jako ułamki) |
| `showColumns` / `hideColumns` | wybór kolumn |

## Metody przydatne dla REVAGY

| Obszar | Metoda | Uwagi |
|---|---|---|
| Podsumowanie | `VisitsSummary.get` | `nb_visits`, `nb_uniq_visitors`, `nb_actions`, `bounce_rate`, `avg_time_on_site`, `nb_actions_per_visit` |
| Kanały | `Referrers.getReferrerType` | direct / search / website / campaign / social |
| Kanały (wszystko) | `Referrers.getAll` | źródło + typ w jednej tabeli |
| Wyszukiwarki | `Referrers.getSearchEngines` | |
| Słowa kluczowe | `Referrers.getKeywords`, `Referrers.getKeywordsFromSearchEngineId` | Google zwykle „Keyword not defined” |
| Strony polecające | `Referrers.getWebsites`, `Referrers.getSocials` | |
| Kampanie | `Referrers.getCampaigns` | parametry `mtm_*`/`utm_*` |
| Strony | `Actions.getPageUrls`, `Actions.getPageTitles` | `nb_hits`, `avg_time_on_page`, `bounce_rate`, `exit_rate` |
| Wejścia | `Actions.getEntryPageUrls`, `Actions.getEntryPageTitles` | `entry_nb_visits`, `entry_bounce_count` |
| Wyjścia | `Actions.getExitPageUrls` | `exit_nb_visits`, `exit_rate` |
| Pojedyncza strona | `Actions.getPageUrl pageUrl=…` | |
| Linki wychodzące / pliki | `Actions.getOutlinks`, `Actions.getDownloads` | |
| Wyszukiwarka na stronie | `Actions.getSiteSearchKeywords` | jeśli używana |
| Przejścia | `Transitions.getTransitionsForPageUrl pageUrl=…` | skąd / dokąd / wyjścia; wymaga `period` innego niż długie zakresy przy dużym ruchu |
| Zdarzenia | `Events.getCategory`, `Events.getAction`, `Events.getName` | `nb_events`, `nb_visits`, `sum_event_value`, `avg_event_value` |
| Cele | `Goals.get`, `Goals.getGoals` | jeśli zdefiniowane |
| Urządzenia | `DevicesDetection.getType`, `getBrowsers`, `getOsFamilies`, `Resolution.getResolution` | |
| Geografia | `UserCountry.getCountry`, `UserCountry.getCity` | |
| Zaangażowanie | `VisitorInterest.getNumberOfVisitsPerVisitDuration`, `getNumberOfVisitsPerPage`, `getNumberOfVisitsByVisitCount` | |
| Pory | `VisitTime.getVisitInformationPerServerTime`, `VisitTime.getByDayOfWeek` | |
| Wydajność | `PagePerformance.get` | czasy ładowania (jeśli wtyczka włączona) |
| Metadane | `API.getReportMetadata`, `API.getSegmentsMetadata` | lista raportów i wymiarów segmentów w tej instancji |
| Na żywo | `Live.getCounters lastMinutes=30` | tylko liczby; `Live.getLastVisitsDetails` zawiera dane osobowe — nie do raportów |
