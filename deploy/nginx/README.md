# Wzorce nginx REVAGY

## Formularz kontaktowy i forms-gateway

Przeglądarka wysyła JSON pod ten sam adres strony: `POST /api/kontakt` → nginx → `http://127.0.0.1:8095/v1/submit`. Bramka jest osobną usługą. Jej brak daje 502, a formularz pokazuje możliwość kontaktu e-mailem. Blok Matomo na `stats.revagy.pl` pozostaje bez zmian.

Formularz pojawia się dopiero po ustawieniu publicznego `PUBLIC_TURNSTILE_SITEKEY` podczas budowania strony (konfiguracja w `src/config/kontakt.ts`). Pusty klucz zachowuje dotychczasową sekcję z adresem e-mail. Klucz tajny Turnstile należy wyłącznie do bramki; nie umieszczaj go w repozytorium ani w plikach strony.

Zmiana aktywnego vhosta i CSP na produkcji wymaga osobnej zgody właściciela. Po przygotowaniu bramki i widżetu właściciel instaluje wzorce, sprawdza `nginx -t` i wykonuje `systemctl reload nginx`. Samo wydanie strony nie wprowadza zmian nginx. Przed włączeniem formularza należy sprawdzić prawdziwy Turnstile i przyjęcie zapytania przez bramkę.

CSP dopuszcza skrypt i ramkę Cloudflare; `connect-src` i `form-action` pozostają bez zmian. Regex statusu jest w cudzysłowie ze względu na `{32}` w składni nginx. Zwykły prefiks `location /api/` dopuszcza dopasowanie regexu statusu; blokada plików ukrytych nie pasuje do tej trasy. Caddy dopisuje adres klienta na końcu nagłówka, więc nie włączamy rekurencyjnego odczytu adresów IP.

Log `forms-gateway.access.log` nie zawiera parametrów adresu ani ciała żądania. Istniejący `deploy/logrotate/revagy-nginx` obejmuje `/var/log/nginx/revagy/*.log`, więc nowy log podlega dotychczasowej rotacji. Nie potrzeba zmian logrotate.

Rollback dla właściciela: przywrócenie poprzednich plików vhosta i nagłówków, następnie `nginx -t` i `systemctl reload nginx`. Wydanie strony cofa `deploy/wydanie.sh --rollback <docelowy-sha> <oczekiwany-biezacy-sha>` zgodnie z głównym README. Wyłączenie formularza w kolejnym wydaniu wymaga builda z pustym kluczem.

## Formularz checklisty RevAGY (PAK2-009)

`POST /api/checklista` trafia do `http://127.0.0.1:8095/v1/checklista` z limitem 16 KiB, osobną strefą limitowania i nagłówkiem `Cache-Control: no-store`. `forms-gateway` domyślnie zwraca 404 dla zapisu. Formularz pojawia się po ustawieniu `CHECKLISTA_FORM_ENABLED=true` i publicznego klucza Turnstile podczas budowania strony. Zgodę marketingową można pokazać po zatwierdzeniu tekstu i ustawieniu `CHECKLISTA_MARKETING_CLAUSE_VERSION`.

Kolejność odbioru to zatwierdzenie informacji o danych, sprawdzenie konfiguracji Forms Gateway i vhosta, próba zapisu z akcją Turnstile `checklista-revagy` oraz kontrolowana dostawa PDF-u, a następnie włączenie formularza w buildzie witryny. Wyłączenie formularza przywraca `CHECKLISTA_FORM_ENABLED=false`, a wyłączenie trasy bramki przywraca 404. Limit zapytań konsultacyjnych jest liczony niezależnie.

## Microsoft Clarity, Bing Webmaster Tools i IndexNow (T-022)

CSP w `revagy-naglowki.conf` dopuszcza Microsoft Clarity, które strona ładuje wyłącznie po zgodzie analitycznej: `script-src` `https://www.clarity.ms` (tag) i `https://scripts.clarity.ms` (właściwy skrypt ładowany przez tag), `connect-src` `https://*.clarity.ms` (wysyłka danych do `[a-z].clarity.ms`), `img-src` `https://*.clarity.ms` i `https://c.bing.com`. Lista według dokumentacji Microsoft „Clarity Content Security Policy”. Bez zmiany CSP na produkcji przeglądarka zablokuje Clarity także po zgodzie (reszta strony działa).

`/BingSiteAuth.xml` i `/<klucz IndexNow>.txt` leżą w korzeniu artefaktu i obsługuje je zwykłe `location /` (`try_files`, typ z `mime.types`: `text/xml` i `text/plain`). Vhost nie wymaga zmian.

Wdrożenie (właściciel): skopiować `revagy-naglowki.conf` do `/etc/nginx/snippets/revagy-naglowki.conf`, `nginx -t`, `systemctl reload nginx`, następnie `curl -sI https://revagy.pl/ | grep -i content-security-policy` (ma zawierać `clarity.ms`). Rollback: poprzedni plik nagłówków, `nginx -t`, `systemctl reload nginx`.

### Warunek wstępny wdrożenia: kontrakt idempotencji `forms-gateway`

Przed włączeniem formularza na produkcji usługa `forms-gateway` (`forms_gateway/validation.py` oraz `intake.py`) **MUSI** spełniać następujący kontrakt idempotencji:

1. Wartość `payload_sha256` jest liczona ze znormalizowanego JSON-a leada **z wyłączeniem pól technicznych** `cf-turnstile-response`, `t_ms` oraz `website`.
2. Dla żądania zawierającego `Idempotency-Key` bramka **PRZED** weryfikacją tokena Turnstile porównuje klucz oraz `payload_sha256` z zapisanym rekordem:
   - jeśli `Idempotency-Key` i `payload_sha256` są zgodne, zwraca zapisaną odpowiedź `202 Accepted` (idempotentny replay),
   - zwraca `409 idempotency_conflict` wyłącznie wtedy, gdy różni się biznesowa część ładunku (`payload_sha256`).

Dzięki temu ponowne próby po przekroczeniu czasu odpowiedzi bramki (gateway timeout) wysłane z odświeżonym tokenem Turnstile (i nowym `t_ms`) nigdy nie utworzą duplikatu leada.

## Pobieranie podstron z wyprzedzeniem (#344)

Strony HTML dostają nagłówek `Speculation-Rules` ze wskazaniem `/speculationrules.json`. Chrome i Edge pobierają wtedy HTML
podstrony po najechaniu na odnośnik (na telefonie: gdy odnośnik jest w kadrze po zatrzymaniu przewijania). Inne przeglądarki
nagłówek pomijają. Strona nie jest uruchamiana, więc statystyki i zgody startują dopiero po prawdziwym wejściu. CSP bez zmian.

W logach nginx pobranie wygląda jak zwykłe wejście, więc liczby odsłon w raporcie `/logi/` wzrosną. Ruch oceniamy w Matomo.

Wdrożenie: najpierw wydanie strony z `speculationrules.json`, potem `revagy.pl.conf`, `nginx -t`, `systemctl reload nginx`.
Kontrola: `curl -sI https://revagy.pl/ | grep -i speculation-rules`. Rollback: poprzedni plik vhosta i reload; sam plik
reguł bez nagłówka nic nie robi.

## Panel Matomo bez Basic Auth (T-20261224-010)

Zmiana w `revagy.pl.conf`, część `stats.revagy.pl`; zastępuje opis panelu z T-029 niżej:

- panel nie ma już hasła nginx, chroni go logowanie Matomo (blokada prób w Matomo, zalecane 2FA);
- pliki wewnętrzne (`config`, `tmp`, `core`, `lang`, `vendor`, `misc` poza `misc/user`, pliki ukryte) i każdy PHP poza
  `/index.php` i `/matomo.php` dają `403`;
- próby logowania: 30 na minutę na adres IP z zapasem 20, potem `429`. Raporty (`module=API` w adresie) i tracker bez limitu;
- `/logi/` nadal za hasłem z `/etc/nginx/revagy-logi.htpasswd`, `podglad.revagy.pl` bez zmian.

Przed wgraniem sprawdzić w `config.ini.php` Matomo wiersz `proxy_client_headers[] = "HTTP_X_FORWARDED_FOR"`. Bez niego
Matomo widzi wszystkich pod jednym adresem i obce próby logowania zablokują też właściciela.

Wdrożenie: porównać plik na hoście z repo, zrobić kopię, wgrać, `nginx -t`, `systemctl reload nginx`.
Kontrola: `https://stats.revagy.pl/` i `/matomo.js` = `200`, `/logi/` = `401`, `/config/config.ini.php` = `403`.
Wycofanie: kopia poprzedniego pliku, `nginx -t`, `systemctl reload nginx`.

## Panel Matomo za hasłem, HSTS na przekierowaniach, wersja nginx ukryta (T-029)

Zmiany w `revagy.pl.conf` (D-03, D-12, D-13 z audytu T-028), do instalacji przez właściciela:

- `stats.revagy.pl`: bez hasła dostępne są tylko `/matomo.js` i `/matomo.php` (tracker). Panel Matomo i wszystkie
  pozostałe adresy wymagają dodatkowego hasła z `/etc/nginx/revagy-logi.htpasswd` (to samo co do `/logi/`),
  a potem zwykłego logowania Matomo. Blokada instalatora (`revagy-stats-blokada*.conf`) nie jest już potrzebna.
- `Strict-Transport-Security` także na przekierowaniach i na hoście `www`.
- `server_tokens off`: nagłówek `Server` bez numeru wersji.

Wdrożenie: skopiować `revagy.pl.conf` do `/etc/nginx/sites-available/`, `nginx -t`, `systemctl reload nginx`.
Kontrola: `curl -s -o /dev/null -w '%{http_code}\n' https://stats.revagy.pl/` ma dać `401` (od T-20261224-010 `200`),
`https://stats.revagy.pl/matomo.js` ma dać `200`, a statystyki po zgodzie mają dalej trafiać do Matomo.
Rollback: poprzedni plik vhosta, `nginx -t`, `systemctl reload nginx`.

Test wzorców bez serwera: `npm run test:nginx` (składnia i żądania kontrolne na lokalnym nginx; krok w CI).

## Pliki dla agentów AI i narzędzi: Markdown i JSON tylko do odczytu (T-048)

Zmiany w `revagy.pl.conf`, do instalacji przez właściciela razem z wydaniem T-048 (statyczne pliki z artefaktu,
bez nowych procesów na serwerze):

- `*.md` (lustra stron, np. `/index.html.md`): `text/markdown; charset=utf-8`; `text/markdown` dopisany do `gzip_types`.
- `/.well-known/*.json`, `/openapi.json`, `/api-static/*.json`: `application/json; charset=utf-8` oraz
  `Access-Control-Allow-Origin: *` (tylko GET i HEAD, bez poświadczeń), żeby narzędzia w przeglądarce mogły je czytać.
- Każdy nowy blok `location` dołącza `snippets/revagy-naglowki.conf` (CSP, nosniff, HSTS), bo `add_header`
  w bloku wyłącza dziedziczenie nagłówków z poziomu `server`. Pliki ukryte (`/.git/…`, także `*.md`) dalej dają 403.

Kontrola po wdrożeniu: `curl -sI https://revagy.pl/index.html.md` (typ `text/markdown`),
`curl -sI https://revagy.pl/.well-known/mcp.json` (typ JSON i `access-control-allow-origin: *`).
Rollback: poprzedni plik vhosta, `nginx -t`, `systemctl reload nginx`.

## SEO W1: lustra Markdown, /index.html, RSS (#358, #325, #375)

Decyzja właściciela 20.12.2026: wzorzec przygotowany w repo, wdrożenie na hoście w najbliższym oknie SSH/nginx
(osobna zgoda właściciela).

- `*.html.md` (#358): `X-Robots-Tag: noindex` i `Link: <https://revagy.pl/<strona>.html>; rel="canonical"`
  (mapa `$revagy_lustro_kanon`; `/index.html.md` wskazuje `https://revagy.pl/`). Agenci AI dalej pobierają pliki.
- `/index.html` (#325): `301` na `/` z parametrami zapytania. Warunek na `$request_uri`, bo żądanie `/` trafia do
  `/index.html` przez wewnętrzne przekierowanie dyrektywy `index`; samo `return 301 /` dałoby pętlę.
- `/wiedza/rss.xml` (#375): `application/rss+xml; charset=utf-8` (dotąd `text/xml` z `mime.types`); typ dopisany do `gzip_types`.
- Każdy z tych bloków dołącza `snippets/revagy-naglowki.conf` (HSTS, CSP, nosniff i reszta).

Kontrola po wdrożeniu: `curl -sI https://revagy.pl/index.html.md` (`x-robots-tag: noindex`, `link: <https://revagy.pl/>; rel="canonical"`),
`curl -sI 'https://revagy.pl/index.html?a=1'` (`301`, `location: /?a=1`), `curl -sI https://revagy.pl/` (`200`),
`curl -sI https://revagy.pl/wiedza/rss.xml` (`application/rss+xml; charset=utf-8`).
Rollback: poprzedni plik vhosta, `nginx -t`, `systemctl reload nginx`.

## W3: izolacja, CSP Report-Only, Markdown dla agentów, brotli (#354, #91, #359, #121)

Karta `T-20261220-110`, plan zatwierdzony przez właściciela 20.12.2026. Wdrożenie na hoście = osobne zlecenie
wydania i dosłowna zgoda SSH.

- `revagy-naglowki.conf` (#354, #91): `Cross-Origin-Opener-Policy: same-origin-allow-popups`,
  `Cross-Origin-Resource-Policy: same-site` oraz `Content-Security-Policy-Report-Only` (polityka jak egzekwowana,
  ale `style-src 'self'; style-src-attr 'unsafe-inline'`, `report-uri https://revagy.pl/csp-raport`). Egzekwowana CSP bez zmian.
- `/csp-raport` (#91 pkt 5): tylko POST, do 16 KB, 30/min z IP; log `/var/log/nginx/revagy/csp.log` bez adresów IP
  (format `revagy_csp`), rotacja jak reszta logów (`deploy/logrotate/revagy-nginx`, 90 dni).
- Negocjacja Markdown (#359): `Accept` z `text/markdown` i bez `text/html` → lustro `X.html.md` pod adresem strony
  (`/` → `/index.html.md`), `Vary: Accept`. Przeglądarki zawsze wysyłają `text/html`, więc dostają HTML.
  CORS `GET, HEAD` dla `llms*.txt` i `*.html.md`.
- Brotli (#121): `revagy-brotli.conf` dołączany przez `include snippets/revagy-brotli*.conf;`. Bez pliku nginx działa jak dotąd.

Kolejność na hoście: `apt-get install libnginx-mod-http-brotli-filter` → `revagy-brotli.conf` i `revagy-naglowki.conf`
do `/etc/nginx/snippets/` → `revagy.pl.conf` → `nginx -t` → `systemctl reload nginx` → `node tools/check-produkcja.cjs`.
Do czasu wdrożenia workflow „Kontrola produkcji” zgłasza brak nowych nagłówków (porównuje produkcję z tym wzorcem).

Kontrola po wdrożeniu: `curl -sI https://revagy.pl/` (`cross-origin-opener-policy`, `content-security-policy-report-only`),
`curl -s -H 'Accept: text/markdown' https://revagy.pl/dla-firm.html | head -3` (Markdown),
`curl -sI -H 'Accept-Encoding: br' https://revagy.pl/llms-full.txt` (`content-encoding: br`),
`curl -sI https://revagy.pl/llms.txt` (`access-control-allow-origin: *`).
Rollback: poprzednie pliki vhosta i nagłówków, usunięcie `/etc/nginx/snippets/revagy-brotli.conf`, `nginx -t`,
`systemctl reload nginx` (pakiet z modułem może zostać).

## Podgląd PR (`podglad.revagy.pl.conf`)

Osobny vhost podglądu jednego PR (hasło, noindex, analityka i `/api/` wyłączone). Instalacja wymaga zgody właściciela; opis w `deploy/PODGLAD.md`.
