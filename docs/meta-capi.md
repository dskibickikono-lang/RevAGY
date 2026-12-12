# Meta Pixel i Conversions API na revagy.pl

Karty: T-20261208-001 (część A, front) i T-20261208-002 (część B, nginx/CSP/`.env.example`), zrobione razem w jednym PR.
Backend: forms-gateway T-20261130-001 (PR #14), kontrakt pól w jego README, sekcja „Meta Conversions API”.
Zgoda właściciela na kod i PR: 29.11.2026 („Conversions API na revagy.pl (PR, scalam ja)”). Merge, wdrożenie
i ustawienie sekretów to osobne kroki właściciela.

## Dane publiczne

| Co | Wartość | Gdzie |
|---|---|---|
| ID piksela / zbioru danych „REVAGY – revagy.pl” | `2699529653836588` (publiczne, nie sekret) | zmienna builda `PUBLIC_META_PIXEL_ID` |
| Token Conversions API | **nie w tym repo** | wyłącznie env forms-gateway na serwerze |

`PUBLIC_META_PIXEL_ID` jest zadeklarowana w `astro.config.mjs` (`env.schema`) i czytana w `src/config/meta.ts`
(format: same cyfry). Pusta albo brak = strona bajt w bajt jak przed zmianą: bez atrybutu `data-meta-piksel`,
bez banera marketingowego, bez piksela i bez POST PageView.

## Jak to działa

1. **Dwie osobne zgody.** Statystyki (Matomo + Microsoft Clarity, klucz `revagy-zgoda-analityka`) działają jak dotąd,
   bez zmiany znaczenia. Zgoda marketingowa ma własny klucz `revagy-zgoda-marketing` i własny baner
   („Pomiar reklam Meta”), który pokazuje się **po** decyzji o statystykach (nigdy dwa banery naraz).
   „Ustawienia prywatności” w stopce otwierają baner statystyk z przyciskiem „Zmień zgodę na pomiar reklam Meta”
   (`data-zgoda-marketing-open`), który przełącza na baner marketingowy bez zmiany decyzji o statystykach; ten sam
   przycisk jest w polityce prywatności. Test dymny (`tools/smoke-test.cjs`) zakłada „nie” dla zgody marketingowej,
   więc jego scenariusze statystyk działają tak samo z ID piksela i bez niego.
2. **Piksel tylko po „tak”.** `public/assets/js/analytics.js` czyta ID z atrybutu `data-meta-piksel` własnego znacznika
   `<script>` i dopiero po zgodzie marketingowej (i tylko na `revagy.pl`/`www.revagy.pl`) ładuje
   `https://connect.facebook.net/en_US/fbevents.js`. Kolejka `fbq` bez skryptu inline (CSP). `autoConfig` wyłączone:
   piksel nie zbiera sam kliknięć ani treści strony.
3. **PageView z deduplikacją.** Po zgodzie: `fbq('track', 'PageView', {}, { eventID })` i równolegle
   `POST /api/capi/pageview` z tym samym `event_id` (UUIDv4, małe litery), `event_source_url`
   (`https://<host>/<ścieżka>`, bez parametrów i portu) oraz `fbp`/`fbc` z ciasteczek, jeśli są. Best-effort: 404
   (brak trasy nginx), 429, 503 i błąd sieci niczego nie psują.
4. **Lead (wyłącznie po zgodzie marketingowej, D-075).** `public/assets/js/kontakt.js` dołącza do POST `/api/kontakt`
   pola CAPI (`event_id`, `event_source_url`, `fbp`/`fbc`) **wyłącznie wtedy**, gdy strona ma ustawione `data-meta-piksel`
   i użytkownik wyraził zgodę marketingową (`revagy-zgoda-marketing = tak`, art. 6 ust. 1 lit. a RODO). Pola są związane
   z `Idempotency-Key`: ponowienie tego samego zapytania niesie ten sam `event_id` (zmiana dałaby 409 `idempotency_conflict`),
   nowy klucz = nowy `event_id`. Po przyjęciu (`lead:accepted`, szczegół `{ lead_id, event_id }`) piksel wysyła `Lead`
   z tym samym `eventID`, a forms-gateway wysyła serwerowe `Lead` (krok `capi`). Bez zgody marketingowej (albo bez ID piksela)
   formularz nie wysyła `event_id` ani innych pól CAPI, dzięki czemu `forms-gateway` (`intake.py` + `worker.py`) nie zapisuje
   kontekstu IP/UA pod CAPI, oznacza krok `capi` jako `skipped: missing_event_id` i nic nie trafia do Meta.
5. **Cofnięcie zgody marketingowej** usuwa `_fbp` i `_fbc` (bez domeny i dla domen nadrzędnych), wywołuje
   `fbq('consent', 'revoke')` i przeładowuje stronę, jeśli piksel już działał. Kolejne wejścia i wysyłki formularza:
   brak żądań do Meta (ani z przeglądarki, ani z serwera).

## Informacja pod formularzem i polityka

- `KONTAKT_NOTICE` używa wydania **`revagy-2026-11-v1`** (bez Meta w odbiorcach formularza kontaktowego, D-075; wydanie
  `revagy-2026-11-v1` jest aktywne w `forms-gateway`). Przekazanie `Lead` do Meta odbywa się wyłącznie na podstawie
  odrębnej zgody marketingowej (art. 6 ust. 1 lit. a RODO), nie na podstawie informacji pod formularzem.
- `src/pages/polityka-prywatnosci.astro`: jednoznacznie wskazuje, że zarówno piksel Meta, jak i Conversions API
  (`PageView` oraz `Lead` ze skrótem SHA-256 e-maila i telefonu, bez treści wiadomości) działają wyłącznie po zgodzie
  marketingowej (art. 6 ust. 1 lit. a RODO), opisuje ciasteczka `_fbp`/`_fbc`, klucz zgody, odbiorcę Meta Platforms Ireland /
  Meta Platforms, Inc. (USA, SCC i EU-U.S. DPF) oraz sposób cofnięcia zgody. Bez obietnicy „dane tylko w UE”.

## Konfiguracja w repo (część B)

- `deploy/nginx/revagy.pl.conf`: `location = /api/capi/pageview` (tylko POST, `client_max_body_size 4k`, jak limit
  bramki 4096 B) → `http://127.0.0.1:8095/v1/capi/pageview`, przed `location /api/ { return 404; }`, który zostaje
  bez zmian. Osobna strefa `fg_pageview` (30 r/min, burst 10), żeby odsłony nie zjadały limitu wysyłek formularza
  (`fg_submit`). Bramka ma i tak własny limit PageView (`FG_RATE_PER_MINUTE`, domyślnie 5/min na IP); nadwyżka
  to 429 bez skutku dla strony.
- `deploy/nginx/podglad.revagy.pl.conf`: bez zmian. Podgląd PR podmienia `analytics.js` na pusty skrypt i ma `/api/` = 404.
- `deploy/nginx/revagy-naglowki.conf` (CSP, minimalne rozszerzenie):
  - `script-src` + `https://connect.facebook.net` (fbevents.js i konfiguracja piksela),
  - `connect-src` + `https://connect.facebook.net https://www.facebook.com` (fetch/sendBeacon zdarzeń),
  - `img-src` + `https://www.facebook.com` (`/tr` jako obrazek).
  Bez `*.facebook.com`, bez `unsafe-inline`/`unsafe-eval` w `script-src`.
- `.env.example`: `PUBLIC_META_PIXEL_ID=` z opisem.
- Testy: `tools/test-nginx.sh` (trasa POST → bramka, inne metody 403, `/api/` dalej 404, limit 4 KB, osobny limit,
  dokładne hosty Meta w CSP), `tools/test-formularz.cjs` (build z ID piksela: bez zgody zero żądań do domen Meta
  i zero POST PageView; po zgodzie PageView i Lead z tym samym `event_id`; cofnięcie; build bez ID).

## Kolejność wdrożenia (właściciel, każdy krok za osobną zgodą)

1. **forms-gateway: nowe wydanie informacji.** Dodać `config/notices/revagy-2026-12-v1.txt` (tekst dokładnie jak
   `KONTAKT_NOTICE.text` + adres polityki) i wpis `[[brands.revagy.notices]]` z `valid_from` przed wydaniem strony;
   `revagy-2026-11-v1` zostawić dozwolone do `accept_until` (otwarte karty przeglądarki). **Bez tego kroku formularz
   po wdrożeniu strony dostanie 409 `notice_outdated`.** To zmiana w repo forms-gateway, poza tym PR.
2. **forms-gateway env:** `META_PIXEL_ID=2699529653836588` i token Conversions API (nazwa zmiennej w README
   forms-gateway; wartość wstawia właściciel wyłącznie na serwerze), restart. Bez env krok `capi` jest `skipped`, a PageView zwraca 503: strona działa.
3. **Events Manager:** wyłączyć automatyczne zaawansowane dopasowanie (Automatic Advanced Matching) dla zbioru
   `2699529653836588`, żeby piksel nie czytał pól formularza.
4. **nginx na VPS:** `revagy-naglowki.conf` → `/etc/nginx/snippets/`, `revagy.pl.conf` → `sites-available`,
   `nginx -t`, `systemctl reload nginx`. Kontrola: `curl -sI https://revagy.pl/ | grep -i content-security-policy`
   (ma zawierać `connect.facebook.net`) i `curl -s -o /dev/null -w '%{http_code}' -X POST https://revagy.pl/api/capi/pageview`
   (400/503 z bramki, nie 404). Rollback: poprzednie pliki, `nginx -t`, reload.
   Uwaga: `kontrola-produkcji.yml` porównuje nagłówki produkcji ze wzorcem z `main`, więc między merge a tym krokiem
   pokaże różnicę CSP.
5. **GitHub Variables:** `PUBLIC_META_PIXEL_ID=2699529653836588` (Settings → Secrets and variables → Actions →
   Variables). `.github/workflows/ci.yml` przekazuje ją do buildu wydania i buildu bazy porównań, obok
   `PUBLIC_TURNSTILE_SITEKEY`. Bez zmiennej build wychodzi bez piksela (bezpieczny stan).
6. Wydanie strony, potem test: zgoda marketingowa → Events Manager pokazuje PageView z przeglądarki i z serwera
   z tym samym `event_id` (deduplikacja), wysłanie formularza testowego → Lead.

Kolejność 1 → 4 → 5/6 jest ważna: strona bez nowego wydania informacji w bramce psuje formularz, a piksel bez CSP
jest blokowany przez przeglądarkę (bez szkody dla strony).
