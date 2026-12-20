# Plan W3 — serwer i bezpieczeństwo (karta T-20261220-110)

Stan: `main` @ `3617b50` (= produkcja wg PR 409). Tylko plan; kod po akceptacji właściciela. Bez SSH, bez wdrożeń,
bez merge. Monitoring dostępności i kopie zapasowe poza zakresem (decyzje 10–11.12).

## Część A — w zakresie wątku (1 PR: `deploy/nginx`, `deploy/caddy`, `deploy/logrotate`, `tools/test-nginx.sh`)

| Issue | Co | Pliki | Ryzyko |
|---|---|---|---|
| #354 | `Cross-Origin-Opener-Policy: same-origin-allow-popups` i `Cross-Origin-Resource-Policy: same-site` w `revagy-naglowki.conf`. CORP nie dotyczy pobrań z CORS (`api-static`, `.well-known`, `openapi.json` dalej działają z `*`). | `revagy-naglowki.conf`, `test-nginx.sh` | niskie: okno rezerwacji i Turnstile (iframe) zostają; obce strony nie osadzą naszych obrazów/skryptów |
| #91 pkt 4+5 | `Content-Security-Policy-Report-Only` = obecna polityka z ostrzejszym `style-src 'self'; style-src-attr 'unsafe-inline'` + raporty. Egzekwowana CSP bez zmian. Po 2 tyg. czystych raportów osobny PR przenosi `style-src` do egzekwowanej. Odbiornik: wariant A niżej. | `revagy-naglowki.conf`, `revagy.pl.conf` (`location = /csp-raport`, limit 16 KB, limit żądań, 204), `deploy/logrotate/` (nowy log, 90 dni), `test-nginx.sh` | niskie: Report-Only niczego nie blokuje |
| #359 | `map $http_accept`: `text/markdown` bez `text/html` → serwujemy `<strona>.html.md` pod tym samym adresem, `Vary: Accept`. CORS `GET, HEAD` dla `llms*.txt` i `*.html.md`. | `revagy.pl.conf`, `test-nginx.sh` | niskie: przeglądarki zawsze wysyłają `text/html`, więc dostają HTML |
| #121 | Brotli w nginx: osobny `revagy-brotli.conf` dołączany przez `include …/revagy-brotli*.conf` (bez modułu plik nie istnieje i nginx startuje jak dziś), poziom 5, te same typy co gzip. `immutable` dla `?v=` już działa. | `deploy/nginx/revagy-brotli.conf`, `revagy.pl.conf`, `README.md`, `test-nginx.sh` (sprawdza br, gdy moduł jest) | średnie: instalacja pakietu `libnginx-mod-http-brotli-filter` na hoście (osobna zgoda SSH) |
| #355 (część) | Poprawki ostrzeżeń `shellcheck -S warning` i `ruff` w `deploy/**/*.sh`, `deploy/podglad.py`, `tools/test-nginx.sh`. Bez zmiany działania. | `deploy/`, `tools/test-nginx.sh` | niskie; podmiana skryptów na hoście tylko przy wydaniu |

Kontrola: `sh tools/test-nginx.sh` (Linux, nginx 1.24 jak na hoście), `node tools/test-wydanie.cjs`, shellcheck/ruff lokalnie.

**Uwaga o kontroli produkcji:** `tools/check-produkcja.cjs` porównuje nagłówki produkcji z `revagy-naglowki.conf`.
Po merge część A workflow „Kontrola produkcji” będzie czerwony do wydania. Wniosek: wydanie zaraz po merge.

## Część B — zakres poszerzony przez koordynatora 20.12 (bez `tools/validate-dist.cjs`)

Ostrzeżenie `check:dist` z #360 (`tools/validate-dist.cjs`) osobnym PR-em dopiero po scaleniu PR 410 (plik trzyma wątek #314).

| Issue | Co | Pliki poza zakresem |
|---|---|---|
| #360 | `llms-oferta.txt` (usługi, ceny, wdrożenia, kontakt; cel < 120 KB), opis w `llms.txt`, ostrzeżenie w `check:dist` > 500 KB | `integrations/llms-txt.mjs`, `tools/validate-dist.cjs` |
| #359 (opis) | zdanie o negocjacji `Accept: text/markdown` w `llms.txt` | `integrations/llms-txt.mjs` |
| #355 (CI) | krok `shellcheck` + `ruff` w jobie „Typy i lint”; poprawki `tools/test-matomo-kopia.sh` | `.github/workflows/ci.yml`, `tools/test-matomo-kopia.sh` |
| #349 | Dependabot `npm` raz w miesiącu, grupa minor/patch; główne wersje (TypeScript 7, Babel 8) osobno; podbicie Lighthouse z porównaniem 3 stron przed/po | `.github/dependabot.yml`, `package.json`, `package-lock.json`, `tools/lighthouse.json` |
| #357 | kategoria best-practices w Lighthouse, próg = obecny wynik 9 stron usług | `tools/lighthouse.cjs`, `tools/lighthouse.json` |
| #335 | ponowienie (max 2) tylko przy awarii Chrome, wynik poniżej progu dalej blokuje | `tools/lighthouse.cjs` |

## Decyzje właściciela

1. Odbiorca raportów CSP (#91 pkt 5): **A (rekomendacja)** własny log nginx na serwerze, bez firm trzecich;
   B report-uri.com (dane o wizytach u zewnętrznej firmy); C bez raportów (wtedy Report-Only nie ma sensu).
2. Kompresja (#121): **A (rekomendacja)** brotli w nginx (pakiet z Ubuntu na hoście, działa też w Safari);
   B zstd w Caddy (bez pakietu, ale zmiana Caddy dla wszystkich domen, bez Safari); C odłożyć.
3. Część B w tym wątku (drugi PR po części A), po akceptacji planu.

## Wydanie (później, osobne zlecenie + dosłowna zgoda SSH)

Pakiet brotli → 2 snippety + `revagy.pl.conf` + logrotate → `nginx -t` → reload → `check-produkcja` i
`curl -H 'Accept: text/markdown'`. Wycofanie: poprzednie pliki z kopii + reload (moduł może zostać).
