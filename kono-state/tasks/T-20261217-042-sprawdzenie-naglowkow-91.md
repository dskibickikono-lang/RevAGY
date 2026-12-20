---
id: T-20261217-042
title: Sprawdzenie nagłówków bezpieczeństwa produkcji (#91) i pomiar cache/kompresji (#121)
channel: pm-local
requested_by: owner
status: zmergowane (PR #304, 77821b9; sprostowanie #338 20.12.2026)
created: 2026-12-17
updated: 2026-12-20
branch: agent/sprawdzenie-naglowkow-91
base: main (42a1b3b)
issue: "#91, #121"
---

# T-20261217-042

Numer karty zmieniony 20.12.2026 (#338) z T-20261217-040 na T-20261217-042: ten sam numer ma karta #95 (PR #305, scalona wcześniej). W PR #304 i w commitach ta karta występuje jako T-20261217-040.

Zlecenie właściciela 17.12.2026 (głosowo, „Elegancko, rób tak”): sprawdzić produkcję pod kątem #91 tylko do
odczytu. Zakres: żądania GET/HEAD z kontenera chmurowego, bez SSH, bez POST na `/api/kontakt`, bez zmian na
serwerze i w nginx. Przy okazji sam pomiar dla #121. Pomiar 17.12.2026 ok. 15:15 UTC.

## 1. #91: stan na produkcji

| # | Punkt z #91 | Produkcja 17.12.2026 | Wynik |
|---|---|---|---|
| 1 | HSTS bez `includeSubDomains` | `max-age=63072000; includeSubDomains` na `revagy.pl` (200, 404, 403 `/api/kontakt`), `www` (301), `stats` (`/logi`, `/logi/`, `matomo.js`), `podglad` (401) | spełnione |
| 2 | `/logi/` bez HSTS | `stats.revagy.pl/logi/` → 401 z HSTS, `nosniff`, `no-store`, `noindex` | spełnione |
| 3 | tracker bez `nosniff` i `cache-control` | `matomo.js` (HEAD i GET): `nosniff` jest; `Cache-Control` brak (są `ETag` i `Last-Modified`, więc przeglądarka i tak sprawdza wersję) | częściowo |
| 4 | `style-src 'self' 'unsafe-inline'` | bez zmian, nadal `'unsafe-inline'` | niespełnione |
| 5 | CSP bez raportów | brak `report-to`/`report-uri`/`Reporting-Endpoints`, brak `Content-Security-Policy-Report-Only` | niespełnione |

Pozostałe nagłówki z `deploy/nginx/revagy-naglowki.conf` (CSP, `nosniff`, `X-Frame-Options: SAMEORIGIN`,
`Referrer-Policy`, `Permissions-Policy`) są na `/`, 404, `/api/kontakt` i `podglad`; CSP na produkcji = wzorzec
w repo (porównanie tekstu 1:1). `http://revagy.pl/` → 301 na https (bez HSTS na http, tak ma być).

Przy okazji (poza #91, to #84): odpowiedzi mają dwa nagłówki `server: Caddy` i `server: nginx`; wzorzec Caddy
z `deploy/caddy/revagy.caddy` (zdejmuje `Server`) nadal nie jest zainstalowany.

## 2. #121: pomiar

- Pkt 1 (cache CSS/JS ze skrótem): **spełniony**. `styles.css?v=…`, `app.js?v=…`, `nav.js?v=…` →
  `public, max-age=31536000, immutable`; bez `?v=` → 1 dzień. Wszystkie 51 stron z mapy strony odwołują się do
  CSS/JS tylko z `?v=` (0 wyjątków). Kroje, film, obrazy: 30 dni; HTML i `llms.txt`: `no-cache`.
- Pkt 2 (brotli/zstd): **niespełniony**. `Accept-Encoding: br`/`zstd` → odpowiedź bez kompresji (72 635 B CSS);
  `gzip` → gzip.
- Nowe ustalenie: gzip w nginx działa na poziomie 1 (domyślny `gzip_comp_level`, w repo nie ustawiony).
  Rozmiary z produkcji vs lokalny gzip tego samego pliku:

| Plik | Bez kompresji | Produkcja (gzip) | gzip -1 | gzip -5 | Oszczędność przy poz. 5 |
|---|---|---|---|---|---|
| `styles.css` | 72 635 B | 21 042 B | 21 048 B | 16 691 B | ok. 4,3 KB (−21%) |
| `/` (HTML) | 60 837 B | 19 047 B | 19 058 B | 16 302 B | ok. 2,7 KB (−14%) |
| `app.js` | 15 046 B | 5 348 B | 5 344 B | 4 702 B | ok. 0,6 KB (−12%) |

  Brotli dałby zwykle jeszcze kilkanaście procent mniej niż gzip 5–6 (wnioskowane, niezmierzone: brak
  brotli w kontenerze).

## 3. Rekomendacja

- **#91: zostawić otwarte z zawężonym zakresem** do pkt 4 (`style-src` bez `'unsafe-inline'`) i pkt 5
  (raporty CSP, najpierw `Report-Only`); pkt 3 to kosmetyka (dopisać `Cache-Control` dla `matomo.js`, np.
  1 dzień). Pkt 1 i 2 do odhaczenia. Nie zamykam: nie wszystko spełnione.
- **#121: pkt 1 zamknięty na produkcji**; zostaje pkt 2. Najtańszy krok: `gzip_comp_level 5;` w
  `deploy/nginx/revagy.pl.conf` (−14…21% na tekstach), potem ewentualnie `encode zstd gzip` w Caddy razem
  z instalacją wzorca (#84).
- Propozycje zmian w repo/nginx (do akceptacji właściciela, nic nie zmienione):
  1. `gzip_comp_level 5;` obok `gzip on;` w `revagy.pl.conf` + asercja w `tools/test-nginx.sh`.
  2. `add_header Cache-Control "public, max-age=86400" always;` w `location = /matomo.js`.
  3. `Content-Security-Policy-Report-Only` z raportami (wymaga odbiornika: własny endpoint w bramce albo
     usługa zewnętrzna = decyzja właściciela).
  Wgranie na serwer każdej z nich = zlecenie wydania + dosłowna zgoda na SSH.

## 4. Wykonane po zgodzie właściciela (17.12.2026, 16:19 czasu lokalnego: „wszystko robimy, wszystko zgody”)

- Propozycja 1: `gzip_comp_level 5;` w `deploy/nginx/revagy.pl.conf` (#121).
- Propozycja 2: `Cache-Control: public, max-age=86400` w `location = /matomo.js` (#91 pkt 3).
- `tools/test-nginx.sh`: +4 sprawdzenia (arkusz z repo wysłany gzipem i mniejszy niż 92% rozmiaru `gzip -1`;
  `matomo.js` z Cache-Control 1 dzień, dokładnie raz).
- Propozycja 3 (CSP Report-Only) odłożona: brak decyzji, dokąd trafiają raporty.
- Nic nie wgrane na serwer: wgranie pliku nginx = zlecenie wydania + dosłowna zgoda na SSH.

## Testy

- `sh tools/test-nginx.sh` (Linux, kontener, nginx 1.24.0 jak na hoście): przed zmianą konfiguracji nowe
  sprawdzenia czerwone (3 z 166; serwer testowy dał 21 042 B, tyle co produkcja), po zmianie 166/166.
- Pomiar produkcji: `curl` GET/HEAD z kontenera przez proxy (nagłówki odpowiedzi
serwera przechodzą bez zmian; TLS widziany przez proxy, certyfikatów nie oceniano).

## Wynik

Gałąź `agent/sprawdzenie-naglowkow-91`, PR [#304](https://github.com/dskibickikono-lang/RevAGY/pull/304). Komentarze w issues: nie dodane. Merge: właściciel.
