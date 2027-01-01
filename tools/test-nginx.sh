#!/bin/sh
# Test wzorców nginx z deploy/nginx/ (D-06 z audytu T-028): składnia (nginx -t) i kilkanaście żądań kontrolnych
# na lokalnym nginx bez uprawnień roota. Ścieżki /var/log, /var/www i /etc/nginx z wzorca są na czas testu
# podmienione na katalog tymczasowy; reszta pliku jest testowana bez zmian. Bramki formularza i Matomo nie ma,
# więc trasy proxy odpowiadają 502: test sprawdza, że żądanie do nich dochodzi albo jest zatrzymane wcześniej.
# Gdy w PATH jest caddy (opcjonalnie): caddy validate wzorca deploy/caddy/revagy.caddy i kilka żądań przez Caddy do nginx.
# Użycie: sh tools/test-nginx.sh      Wymaga: nginx, curl. Brak nginx = kod 2.
# Polskie cudzysłowy w komunikatach są celowe (tekst, nie składnia powłoki).
# shellcheck disable=SC1111
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
command -v nginx >/dev/null 2>&1 || { echo "Brak nginx w PATH (apt-get install nginx)." >&2; exit 2; }
command -v curl >/dev/null 2>&1 || { echo "Brak curl w PATH." >&2; exit 2; }

T="$(mktemp -d "${TMPDIR:-/tmp}/revagy-nginx.XXXXXX")"
PORT=18092
cleanup() {
    if [ -s "$T/nginx.pid" ]; then kill "$(cat "$T/nginx.pid")" 2>/dev/null || true; fi
    if [ -s "$T/caddy.pid" ]; then kill "$(cat "$T/caddy.pid")" 2>/dev/null || true; fi
    rm -rf "$T"
}
trap cleanup EXIT
trap 'exit 130' INT TERM HUP

mkdir -p "$T/conf/snippets" "$T/log" "$T/www/assets/css" "$T/www/assets/js" "$T/www/wiedza" "$T/www/wdrozenia" "$T/www/.git" "$T/www/api-static" "$T/www/.well-known" "$T/logi" "$T/tmp"
cp "$ROOT/deploy/nginx/revagy-naglowki.conf" "$T/conf/snippets/revagy-naglowki.conf"
sed -e "s|/var/log/nginx/revagy|$T/log|g" \
    -e "s|/var/www/revagy.pl/current|$T/www|g" \
    -e "s|/var/www/revagy-logi/|$T/logi/|g" \
    -e "s|/etc/nginx/revagy-logi.htpasswd|$T/conf/htpasswd|g" \
    -e "s|127.0.0.1:8092|127.0.0.1:$PORT|g" \
    "$ROOT/deploy/nginx/revagy.pl.conf" > "$T/conf/revagy.pl.conf"
# Trasy proxy celują w porty, na których w teście nic nie słucha (502).
sed -i -e "s|127.0.0.1:8095|127.0.0.1:18095|g" -e "s|127.0.0.1:8090|127.0.0.1:18090|g" "$T/conf/revagy.pl.conf"
printf 'test:$apr1$abcdefgh$0000000000000000000000\n' > "$T/conf/htpasswd"
# Podgląd PR (deploy/nginx/podglad.revagy.pl.conf, krok 7): osobny vhost na tym samym porcie.
mkdir -p "$T/podglad/assets/js"
sed -e "s|/var/log/nginx/revagy|$T/log|g" \
    -e "s|/var/www/podglad.revagy.pl/current|$T/podglad|g" \
    -e "s|/etc/nginx/revagy-podglad.htpasswd|$T/conf/htpasswd-podglad|g" \
    -e "s|127.0.0.1:8092|127.0.0.1:$PORT|g" \
    "$ROOT/deploy/nginx/podglad.revagy.pl.conf" > "$T/conf/podglad.revagy.pl.conf"
printf 'test:%s\n' "$(openssl passwd -apr1 haslo-testowe)" > "$T/conf/htpasswd-podglad"
printf '<!doctype html><title>p</title>podglad PR\n' > "$T/podglad/index.html"
printf '<!doctype html><title>404</title>nie ma\n' > "$T/podglad/404.html"
printf 'window.prawdziwa_analityka=1;\n' > "$T/podglad/assets/js/analytics.js"
printf 'window.prawdziwa_analityka=1;\n' > "$T/podglad/assets/js/clarity.js"
printf '<!doctype html><title>t</title>ok\n' > "$T/www/index.html"
printf '<!doctype html><title>404</title>nie ma\n' > "$T/www/404.html"
mkdir -p "$T/www/en"
printf '<!doctype html><html lang="en"><title>404</title>not found\n' > "$T/www/en/404.html"
cp "$ROOT/public/speculationrules.json" "$T/www/speculationrules.json"
printf 'body{}\n' > "$T/www/assets/css/styles.css"
# #121: prawdziwy arkusz z repo do pomiaru poziomu kompresji gzip (plik ~70 KB, różnica poziomu 1 i 5 ~20%)
cp "$ROOT/public/assets/css/styles.css" "$T/www/assets/css/duzy.css"
printf 'void 0;\n' > "$T/www/assets/js/nav.js"
printf '<!doctype html><title>p</title>podstrona\n' > "$T/www/agenci-ai.html"
printf '<!doctype html><title>w</title>wpis\n' > "$T/www/wiedza/ai-a-rodo.html"
printf '[core]\n' > "$T/www/.git/config"
printf '# ukryty\n' > "$T/www/.git/README.md"
# Pliki dla agentów AI i narzędzi (T-048)
for f in api-static/facts.json .well-known/agent.json .well-known/mcp.json openapi.json; do printf '{}\n' > "$T/www/$f"; done
printf '# REVAGY\n' > "$T/www/index.html.md"
# SEO W1 (#358, #375): lustra podstrony i wpisu oraz kanał RSS bloga
printf '# Agenci AI\n' > "$T/www/agenci-ai.html.md"
printf '# Wpis\n' > "$T/www/wiedza/ai-a-rodo.html.md"
printf '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>t</title></channel></rss>\n' > "$T/www/wiedza/rss.xml"
printf 'Contact: mailto:kontakt@revagy.pl\n' > "$T/www/.well-known/security.txt"
printf 'raport\n' > "$T/logi/index.html"
# #359: pliki llms i strona bez lustra Markdown (negocjacja Accept ma wtedy oddać HTML)
printf '# REVAGY llms\n' > "$T/www/llms.txt"
printf '# REVAGY pelny\n' > "$T/www/llms-full.txt"
printf '# REVAGY oferta\n' > "$T/www/llms-oferta.txt"
printf '<!doctype html><title>b</title>bez lustra\n' > "$T/www/bez-lustra.html"
# Gdy test działa jako root, procesy robocze nginx czytają pliki jako inny użytkownik.
chmod -R a+rX "$T"
chmod a+rwx "$T/tmp" "$T/log"
# #121: brotli testujemy tylko, gdy moduł jest zainstalowany (apt-get install libnginx-mod-http-brotli-filter).
BROTLI_SO="${REVAGY_BROTLI_SO:-/usr/lib/nginx/modules/ngx_http_brotli_filter_module.so}"
LOAD_BROTLI=""
if [ -f "$BROTLI_SO" ]; then
    LOAD_BROTLI="load_module $BROTLI_SO;"
    cp "$ROOT/deploy/nginx/revagy-brotli.conf" "$T/conf/snippets/revagy-brotli.conf"
fi
MIME="/etc/nginx/mime.types"
[ -f "$MIME" ] || { echo "Brak $MIME" >&2; exit 2; }
cat > "$T/conf/nginx.conf" <<CONF
$LOAD_BROTLI
pid $T/nginx.pid;
error_log $T/log/error-main.log warn;
events { worker_connections 64; }
http {
    include $MIME;
    access_log off;
    client_body_temp_path $T/tmp/body;
    proxy_temp_path $T/tmp/proxy;
    fastcgi_temp_path $T/tmp/fastcgi;
    uwsgi_temp_path $T/tmp/uwsgi;
    scgi_temp_path $T/tmp/scgi;
    include $T/conf/revagy.pl.conf;
    include $T/conf/podglad.revagy.pl.conf;
}
CONF

echo "== nginx -t"
nginx -t -p "$T/conf" -c "$T/conf/nginx.conf" 2>&1 | sed "s|$T|<tmp>|g"
nginx -p "$T/conf" -c "$T/conf/nginx.conf"

BLEDY=0
N=0
ok() { N=$((N + 1)); echo "OK   $1"; }
zle() { N=$((N + 1)); BLEDY=$((BLEDY + 1)); echo "BŁĄD $1"; }
# kod <host> <metoda> <ścieżka> -> kod HTTP (000 = połączenie zamknięte)
kod() { curl -s -o /dev/null -m 10 -X "$2" -H "Host: $1" -w '%{http_code}' "http://127.0.0.1:$PORT$3" || true; }
naglowki() { curl -s -o /dev/null -m 10 -D - -H "Host: $1" "http://127.0.0.1:$PORT$2" || true; }
# HEAD: curl -I (z -X HEAD curl czekałby na treść)
naglowki_head() { curl -s -o /dev/null -m 10 -I -D - -H "Host: $1" "http://127.0.0.1:$PORT$2" || true; }
oczekuj() { # opis oczekiwany faktyczny
    if [ "$2" = "$3" ]; then ok "$1 ($3)"; else zle "$1: oczekiwano $2, jest $3"; fi
}
ma() { # opis tekst-nagłówków wzorzec
    if printf '%s' "$2" | grep -qi -- "$3"; then ok "$1"; else zle "$1: brak „$3”"; fi
}
nie_ma() {
    if printf '%s' "$2" | grep -qi -- "$3"; then zle "$1: jest „$3”"; else ok "$1"; fi
}

echo "== żądania kontrolne"
oczekuj "strona główna" 200 "$(kod revagy.pl GET /)"
H="$(naglowki revagy.pl /)"
ma "strona główna: CSP" "$H" "^content-security-policy: default-src 'self'"
ma "strona główna: HSTS" "$H" "^strict-transport-security: max-age=63072000; includeSubDomains"
ma "strona główna: Cache-Control no-cache" "$H" "^cache-control: no-cache"
nie_ma "strona główna: bez wersji nginx w nagłówku Server" "$H" "^server: nginx/"
[ "$(printf '%s' "$H" | grep -ci '^strict-transport-security')" = "1" ] && ok "strona główna: HSTS dokładnie raz" || zle "strona główna: HSTS powtórzony"
oczekuj "nieistniejący adres" 404 "$(kod revagy.pl GET /nie-ma.html)"
ma "404: nagłówki bezpieczeństwa" "$(naglowki revagy.pl /nie-ma.html)" "^x-content-type-options: nosniff"
oczekuj "bezpośrednio /404.html" 404 "$(kod revagy.pl GET /404.html)"
# #529: brakujące adresy pod /en/ dostają angielską stronę błędu, reszta polską
tresc() { curl -s -m 10 -H "Host: revagy.pl" "http://127.0.0.1:$PORT$1" || true; }
for U in /en/brak /en/brak.html '/en/brak?a=1'; do
    oczekuj "404 EN: $U" 404 "$(kod revagy.pl GET "$U")"
    ma "404 EN: $U po angielsku" "$(tresc "$U")" 'lang="en"'
done
H="$(naglowki revagy.pl /en/brak)"
ma "404 EN: CSP" "$H" "^content-security-policy: default-src 'self'"
ma "404 EN: Cache-Control no-cache" "$H" "^cache-control: no-cache"
oczekuj "bezpośrednio /en/404.html" 404 "$(kod revagy.pl GET /en/404.html)"
for U in /brak /english '/brak?x=/en/'; do
    ma "404 PL: $U po polsku" "$(tresc "$U")" "nie ma"
done
oczekuj "plik ukryty /.git/config" 403 "$(kod revagy.pl GET /.git/config)"
ma "style bez ?v=: pamięć podręczna 1 dzień" "$(naglowki revagy.pl /assets/css/styles.css)" "^cache-control: public, max-age=86400\\s*$"
# #121: adres z ?v=<skrót treści> zmienia się przy każdej zmianie pliku, więc rok i immutable
for U in /assets/css/styles.css /assets/js/nav.js; do
    H="$(naglowki revagy.pl "$U?v=1a2b3c4d")"
    ma "zasób $U?v=: rok, immutable" "$H" "^cache-control: public, max-age=31536000, immutable"
    [ "$(printf '%s' "$H" | grep -ci '^cache-control')" = "1" ] && ok "zasób $U?v=: Cache-Control dokładnie raz" || zle "zasób $U?v=: Cache-Control powtórzony"
    ma "zasób $U?v=: CSP" "$H" "^content-security-policy: default-src 'self'"
done
ma "skrypt bez ?v=: pamięć podręczna 1 dzień" "$(naglowki revagy.pl /assets/js/nav.js)" "^cache-control: public, max-age=86400\\s*$"
ma "pusty ?v=: pamięć podręczna 1 dzień" "$(naglowki revagy.pl '/assets/css/styles.css?v=')" "^cache-control: public, max-age=86400\\s*$"
# #121: gzip_comp_level 5 zamiast domyślnego 1. Odpowiedź gzip ma być wyraźnie mniejsza niż `gzip -1` tego pliku.
GZ_SERWER="$(curl -s -m 10 -H 'Host: revagy.pl' -H 'Accept-Encoding: gzip' -o - "http://127.0.0.1:$PORT/assets/css/duzy.css?v=1a2b3c4d" | wc -c | tr -d ' ')"
GZ_POZ1="$(gzip -1c "$ROOT/public/assets/css/styles.css" | wc -c | tr -d ' ')"
ma "kompresja: arkusz wysłany gzipem" "$(curl -s -o /dev/null -m 10 -D - -H 'Host: revagy.pl' -H 'Accept-Encoding: gzip' "http://127.0.0.1:$PORT/assets/css/duzy.css?v=1a2b3c4d")" "^content-encoding: gzip"
[ "$GZ_SERWER" -gt 0 ] && [ $((GZ_SERWER * 100)) -lt $((GZ_POZ1 * 92)) ] && ok "kompresja: gzip mocniejszy niż poziom 1 ($GZ_SERWER B < 92% z $GZ_POZ1 B)" || zle "kompresja: gzip na poziomie 1 albo brak ($GZ_SERWER B, poziom 1 = $GZ_POZ1 B)"
# #122: podstrona wpisana bez .html → 301 na adres z .html; brak strony → 404 jak dotąd
oczekuj "bez .html: /agenci-ai" 301 "$(kod revagy.pl GET /agenci-ai)"
H="$(naglowki revagy.pl '/agenci-ai?utm_source=wizytowka')"
ma "bez .html: /agenci-ai → /agenci-ai.html z parametrami" "$H" "^location: /agenci-ai.html?utm_source=wizytowka"
[ "$(printf '%s' "$H" | grep -ci '^strict-transport-security')" = "1" ] && ok "bez .html: HSTS dokładnie raz" || zle "bez .html: HSTS brak albo powtórzony"
ma "bez .html: nosniff" "$H" "^x-content-type-options: nosniff"
ma "bez .html: wpis /wiedza/ai-a-rodo → .html" "$(naglowki revagy.pl /wiedza/ai-a-rodo)" "^location: /wiedza/ai-a-rodo.html"
oczekuj "bez .html: nieistniejąca strona" 404 "$(kod revagy.pl GET /nie-ma)"
H="$(naglowki revagy.pl /nie-ma)"
ma "bez .html: 404 ze strony błędu i z nagłówkami" "$H" "^x-content-type-options: nosniff"
nie_ma "bez .html: 404 bez przekierowania" "$H" "^location:"
oczekuj "z .html bez zmian" 200 "$(kod revagy.pl GET /agenci-ai.html)"
oczekuj "plik ukryty /.git/config bez .html nie przekierowuje" 403 "$(kod revagy.pl GET /.git/config)"
H="$(naglowki revagy.pl /oferta.html)"
ma "stary adres /oferta.html → /dla-firm.html" "$H" "^location: /dla-firm.html"
ma "przekierowanie: HSTS" "$H" "^strict-transport-security"
# Blog /wiedza/ (karta T-20261204-012): 4 poradniki, stary /porownanie.html bez łańcucha, adresy katalogu na listing.
for P in jak-wybrac-pierwszy-proces porownanie-rozwiazan ile-kosztuje-audyt-automatyzacji koszt-recznego-przepisywania-danych; do
    oczekuj "poradnik /$P.html: 301" 301 "$(kod revagy.pl GET "/$P.html")"
    ma "poradnik /$P.html → /wiedza/$P.html" "$(naglowki revagy.pl "/$P.html")" "^location: /wiedza/$P.html"
done
ma "stary adres /porownanie.html → /wiedza/porownanie-rozwiazan.html" "$(naglowki revagy.pl /porownanie.html)" "^location: /wiedza/porownanie-rozwiazan.html"
for U in /wiedza /wiedza/; do
    ma "katalog $U → /wiedza.html" "$(naglowki revagy.pl "$U")" "^location: /wiedza.html"
done
# Strony wdrożeń (#314): katalog /wdrozenia/ istnieje w dist, bez reguły byłby 403
for U in /wdrozenia /wdrozenia/; do
    oczekuj "katalog $U: 301" 301 "$(kod revagy.pl GET "$U")"
    ma "katalog $U → /wdrozenia.html" "$(naglowki revagy.pl "$U")" "^location: /wdrozenia.html"
done
# #344: pobieranie podstron z wyprzedzeniem, nagłówek tylko przy stronach HTML
for U in / /agenci-ai.html /wiedza/ai-a-rodo.html; do
    ma "spekulacje: nagłówek na $U" "$(naglowki revagy.pl "$U")" '^speculation-rules: "/speculationrules.json"'
done
for U in /llms.txt /agenci-ai.html.md /nie-ma.html /assets/js/nav.js; do
    nie_ma "spekulacje: bez nagłówka na $U" "$(naglowki revagy.pl "$U")" "^speculation-rules"
done
H="$(naglowki revagy.pl /speculationrules.json)"
ma "spekulacje: typ pliku reguł" "$H" "^content-type: application/speculationrules+json"
ma "spekulacje: plik reguł z nagłówkami bezpieczeństwa" "$H" "^x-content-type-options: nosniff"
H="$(naglowki www.revagy.pl /x?a=1)"
ma "www → domena główna" "$H" "^location: https://revagy.pl/x?a=1"
ma "www: HSTS" "$H" "^strict-transport-security"
oczekuj "nieznana nazwa hosta: połączenie zamknięte" 000 "$(kod obcy.example GET /)"
oczekuj "GET /api/kontakt" 403 "$(kod revagy.pl GET /api/kontakt)"
oczekuj "POST /api/kontakt bez bramki" 502 "$(kod revagy.pl POST /api/kontakt)"
oczekuj "nieznana trasa /api/" 404 "$(kod revagy.pl GET /api/inne)"
# Meta Conversions API, PageView (T-20261208-002): tylko POST, do bramki (502 = żądanie doszło do proxy).
oczekuj "POST /api/capi/pageview bez bramki" 502 "$(kod revagy.pl POST /api/capi/pageview)"
for M in GET PUT DELETE; do oczekuj "$M /api/capi/pageview odrzucony" 403 "$(kod revagy.pl "$M" /api/capi/pageview)"; done
oczekuj "inna trasa /api/capi/ dalej 404" 404 "$(kod revagy.pl POST /api/capi/lead)"
oczekuj "/api/capi/pageview/ ze znakiem / dalej 404" 404 "$(kod revagy.pl POST /api/capi/pageview/)"
H="$(curl -s -o /dev/null -m 10 -D - -X POST -H 'Host: revagy.pl' "http://127.0.0.1:$PORT/api/capi/pageview" || true)"
ma "/api/capi/pageview: CSP" "$H" "^content-security-policy: default-src 'self'"
ma "/api/capi/pageview: no-store" "$H" "^cache-control: no-store"
BIG="$(head -c 6000 /dev/zero | tr '\0' 'x')"
oczekuj "/api/capi/pageview: ciało ponad 4 KB" 413 "$(curl -s -o /dev/null -m 10 -X POST -H 'Host: revagy.pl' -H 'Content-Type: application/json' --data "$BIG" -w '%{http_code}' "http://127.0.0.1:$PORT/api/capi/pageview" || true)"
# CSP: dokładnie uzgodnione hosty Meta (docs/meta-capi.md), bez symboli wieloznacznych facebook i bez unsafe-eval.
CSP="$(naglowki revagy.pl / | grep -i '^content-security-policy:' || true)"
dyrektywa() { printf '%s' "$CSP" | tr ';' '\n' | grep -i "^ *$1 " || true; }
ma "CSP script-src: connect.facebook.net" "$(dyrektywa script-src)" "https://connect.facebook.net"
ma "CSP connect-src: www.facebook.com" "$(dyrektywa connect-src)" "https://www.facebook.com"
ma "CSP connect-src: connect.facebook.net" "$(dyrektywa connect-src)" "https://connect.facebook.net"
ma "CSP img-src: www.facebook.com" "$(dyrektywa img-src)" "https://www.facebook.com"
nie_ma "CSP: bez *.facebook.com" "$CSP" "\\*\\.facebook"
nie_ma "CSP: bez facebook.net poza connect" "$(printf '%s' "$CSP" | sed 's|https://connect.facebook.net||g')" "facebook.net"
nie_ma "CSP script-src: bez unsafe-inline i unsafe-eval" "$(dyrektywa script-src)" "unsafe-"
nie_ma "CSP: Meta tylko w script-src, connect-src i img-src" "$(dyrektywa frame-src)$(dyrektywa default-src)" "facebook"
# Odsłony mają własną strefę limitu: seria PageView nie blokuje wysyłki formularza.
i=0; while [ "$i" -lt 30 ]; do kod revagy.pl POST /api/capi/pageview >/dev/null; i=$((i + 1)); done
oczekuj "po serii PageView formularz nadal dochodzi do bramki" 502 "$(kod revagy.pl POST /api/kontakt)"
oczekuj "status zapytania bez bramki" 502 "$(kod revagy.pl GET /api/kontakt/status/ld_00000000000000000000000000000000)"
oczekuj "status z błędnym identyfikatorem" 404 "$(kod revagy.pl GET /api/kontakt/status/abc)"
# Limit 10 żądań na minutę z zapasem 5: przy 20 szybkich żądaniach część musi dostać 429.
i=0; L429=0
while [ "$i" -lt 20 ]; do
    [ "$(kod revagy.pl POST /api/kontakt)" = "429" ] && L429=$((L429 + 1))
    i=$((i + 1))
done
if [ "$L429" -ge 10 ]; then ok "limit wysyłek formularza: $L429 z 20 żądań dostało 429"; else zle "limit wysyłek formularza: tylko $L429 z 20 żądań dostało 429"; fi
# Zdalny serwer MCP (#363): POST, GET i DELETE idą do usługi (tu jej nie ma: 502), inne metody 403, limit treści 64 KB.
oczekuj "POST /mcp bez usługi MCP" 502 "$(kod revagy.pl POST /mcp)"
for M in GET DELETE; do oczekuj "$M /mcp przekazany do usługi (405 robi serwer MCP)" 502 "$(kod revagy.pl "$M" /mcp)"; done
oczekuj "PUT /mcp odrzucony" 403 "$(kod revagy.pl PUT /mcp)"
oczekuj "/mcp/ ze znakiem / to nie serwer MCP" 404 "$(kod revagy.pl POST /mcp/)"
H="$(curl -s -o /dev/null -m 10 -D - -X POST -H 'Host: revagy.pl' "http://127.0.0.1:$PORT/mcp" || true)"
ma "/mcp: no-store" "$H" "^cache-control: no-store"
ma "/mcp: CSP" "$H" "^content-security-policy: default-src 'self'"
BIG_MCP="$(head -c 70000 /dev/zero | tr '\0' 'x')"
oczekuj "/mcp: ciało ponad 64 KB" 413 "$(printf '%s' "$BIG_MCP" | curl -s -o /dev/null -m 10 -X POST -H 'Host: revagy.pl' -H 'Content-Type: application/json' --data-binary @- -w '%{http_code}' "http://127.0.0.1:$PORT/mcp" || true)"
# Pliki dla agentów AI i narzędzi (T-048): typy, CORS tylko do odczytu, nagłówki bezpieczeństwa zachowane
for U in /api-static/facts.json /.well-known/agent.json /.well-known/mcp.json /openapi.json; do
    oczekuj "agenci: GET $U" 200 "$(kod revagy.pl GET "$U")"
    H="$(naglowki revagy.pl "$U")"
    ma "agenci: $U jako JSON UTF-8" "$H" "^content-type: application/json; charset=utf-8"
    ma "agenci: $U z CORS dla każdej domeny" "$H" "^access-control-allow-origin: \\*"
    ma "agenci: $U z metodami GET i HEAD" "$H" "^access-control-allow-methods: GET, HEAD"
    nie_ma "agenci: $U bez poświadczeń CORS" "$H" "^access-control-allow-credentials"
    ma "agenci: $U z CSP" "$H" "^content-security-policy: default-src 'self'"
    ma "agenci: $U z nosniff" "$H" "^x-content-type-options: nosniff"
    [ "$(printf '%s' "$H" | grep -ci '^strict-transport-security')" = "1" ] && ok "agenci: $U HSTS dokładnie raz" || zle "agenci: $U HSTS brak albo powtórzony"
    oczekuj "agenci: POST $U zablokowany" 403 "$(kod revagy.pl POST "$U")"
done
H="$(naglowki_head revagy.pl /api-static/facts.json)"
ma "agenci: HEAD /api-static/facts.json" "$H" "^HTTP/[0-9.]* 200"
ma "agenci: HEAD z CORS" "$H" "^access-control-allow-origin: \\*"
oczekuj "agenci: brak pliku w /api-static/" 404 "$(kod revagy.pl GET /api-static/nie-ma.json)"
oczekuj "agenci: brak pliku w /.well-known/" 404 "$(kod revagy.pl GET /.well-known/nie-ma.json)"
oczekuj "lustro Markdown /index.html.md" 200 "$(kod revagy.pl GET /index.html.md)"
H="$(naglowki revagy.pl /index.html.md)"
ma "lustro Markdown jako text/markdown UTF-8" "$H" "^content-type: text/markdown; charset=utf-8"
ma "lustro Markdown: CSP" "$H" "^content-security-policy: default-src 'self'"
ma "lustro Markdown: nosniff" "$H" "^x-content-type-options: nosniff"
ma "lustro Markdown: Cache-Control no-cache" "$H" "^cache-control: no-cache"
# #358: lustra poza indeksem (noindex) i z adresem kanonicznym strony HTML; nagłówki bezpieczeństwa bez duplikatów
H="$(naglowki revagy.pl /index.html.md)"
ma "lustro /index.html.md: noindex" "$H" "^x-robots-tag: noindex"
ma "lustro /index.html.md: canonical na /" "$H" '^link: <https://revagy.pl/>; rel="canonical"'
for P in agenci-ai wiedza/ai-a-rodo; do
    oczekuj "lustro /$P.html.md" 200 "$(kod revagy.pl GET "/$P.html.md")"
    H="$(naglowki revagy.pl "/$P.html.md")"
    ma "lustro /$P.html.md: noindex" "$H" "^x-robots-tag: noindex"
    ma "lustro /$P.html.md: canonical na /$P.html" "$H" "^link: <https://revagy.pl/$P.html>; rel=\"canonical\""
    ma "lustro /$P.html.md: text/markdown UTF-8" "$H" "^content-type: text/markdown; charset=utf-8"
    ma "lustro /$P.html.md: CSP" "$H" "^content-security-policy: default-src 'self'"
    for NAGL in strict-transport-security x-content-type-options x-frame-options referrer-policy permissions-policy content-security-policy cache-control; do
        [ "$(printf '%s' "$H" | grep -ci "^$NAGL:")" = "1" ] && ok "lustro /$P.html.md: $NAGL dokładnie raz" || zle "lustro /$P.html.md: $NAGL brak albo powtórzony"
    done
done
oczekuj "lustro: brak pliku" 404 "$(kod revagy.pl GET /nie-ma.html.md)"
nie_ma "strona HTML bez noindex i bez Link" "$(naglowki revagy.pl /agenci-ai.html)" "^x-robots-tag\|^link:"
# #325: jawny /index.html → 301 na / z parametrami; / nadal 200 (bez pętli przez wewnętrzne przekierowanie index)
oczekuj "/index.html: 301" 301 "$(kod revagy.pl GET /index.html)"
H="$(naglowki revagy.pl /index.html)"
ma "/index.html → /" "$H" "^location: /\s*$"
[ "$(printf '%s' "$H" | grep -ci '^strict-transport-security')" = "1" ] && ok "/index.html: HSTS dokładnie raz" || zle "/index.html: HSTS brak albo powtórzony"
ma "/index.html: nosniff" "$H" "^x-content-type-options: nosniff"
ma "/index.html?utm_source=x → /?utm_source=x" "$(naglowki revagy.pl '/index.html?utm_source=x&a=1')" "^location: /?utm_source=x&a=1"
oczekuj "/ po regule /index.html nadal 200" 200 "$(kod revagy.pl GET /)"
oczekuj "/?utm_source=x nadal 200" 200 "$(kod revagy.pl GET '/?utm_source=x')"
case "$(curl -s -m 10 -H 'Host: revagy.pl' "http://127.0.0.1:$PORT/")" in *"<title>t</title>ok"*) ok "/: treść strony głównej" ;; *) zle "/: zła treść strony głównej" ;; esac
nie_ma "/: bez przekierowania" "$(naglowki revagy.pl /)" "^location:"
# #375: kanał RSS bloga z typem application/rss+xml i nagłówkami bezpieczeństwa
oczekuj "RSS /wiedza/rss.xml" 200 "$(kod revagy.pl GET /wiedza/rss.xml)"
H="$(naglowki revagy.pl /wiedza/rss.xml)"
ma "RSS: application/rss+xml UTF-8" "$H" "^content-type: application/rss+xml; charset=utf-8"
ma "RSS: nosniff" "$H" "^x-content-type-options: nosniff"
ma "RSS: Cache-Control no-cache" "$H" "^cache-control: no-cache"
[ "$(printf '%s' "$H" | grep -ci '^strict-transport-security')" = "1" ] && ok "RSS: HSTS dokładnie raz" || zle "RSS: HSTS brak albo powtórzony"
oczekuj "security.txt (#92)" 200 "$(kod revagy.pl GET /.well-known/security.txt)"
H="$(naglowki revagy.pl /.well-known/security.txt)"
ma "security.txt jako text/plain UTF-8" "$H" "^content-type: text/plain; charset=utf-8"
ma "security.txt: nosniff" "$H" "^x-content-type-options: nosniff"
oczekuj "plik ukryty /.git/README.md nadal zablokowany" 403 "$(kod revagy.pl GET /.git/README.md)"
nie_ma "strona główna bez CORS" "$(naglowki revagy.pl /)" "^access-control-allow-origin"
# Panel Matomo bez Basic Auth (T-20261224-010): żądanie dochodzi do Matomo (502 = brak usługi w teście).
oczekuj "statystyki: panel bez Basic Auth dochodzi do Matomo" 502 "$(kod stats.revagy.pl GET /)"
oczekuj "statystyki: index.php dochodzi do Matomo" 502 "$(kod stats.revagy.pl GET '/index.php?module=Login')"
nie_ma "statystyki: panel bez okienka hasła" "$(naglowki stats.revagy.pl /)" "^www-authenticate"
for U in /plugins/Morpheus/images/logo.svg /plugins/CoreHome/javascripts/broadcast.js /misc/user/logo.png; do
    oczekuj "statystyki: zasób panelu $U dochodzi do Matomo" 502 "$(kod stats.revagy.pl GET "$U")"
done
for U in /config/config.ini.php /config/ /tmp/logs/matomo.log /core/Version.php /lang/pl.json /vendor/autoload.php \
    /misc/cron/archive.php /misc/user/x.php /piwik.php /LegacyAutoloader.php /js/tracker.php /plugins/Login/Login.php \
    /index.php/x /matomo.php/x /.git/config /plugins/.htaccess /console /README.md //config/config.ini.php \
    /plugins/%2e%2e/config/config.ini.php /%63onfig/config.ini.php; do
    oczekuj "statystyki: plik wewnętrzny $U zablokowany" 403 "$(kod stats.revagy.pl GET "$U")"
done
oczekuj "statystyki: tracker matomo.js bez hasła dochodzi do Matomo" 502 "$(kod stats.revagy.pl GET /matomo.js)"
oczekuj "statystyki: tracker matomo.php bez hasła dochodzi do Matomo" 502 "$(kod stats.revagy.pl POST /matomo.php)"
# Limit prób logowania: 30 na minutę z zapasem 20. Przy 40 szybkich próbach część musi dostać 429,
# a raporty (module=API) i tracker nie mogą dostać go nigdy.
ile429() { # metoda ścieżka
    i=0; L429=0
    while [ "$i" -lt 40 ]; do
        [ "$(kod stats.revagy.pl "$1" "$2")" = "429" ] && L429=$((L429 + 1))
        i=$((i + 1))
    done
    echo "$L429"
}
L="$(ile429 POST '/index.php?module=Login')"
[ "$L" -ge 10 ] && ok "statystyki: limit logowania, $L z 40 prób dostało 429" || zle "statystyki: limit logowania, tylko $L z 40 prób dostało 429"
oczekuj "statystyki: po limicie strona logowania (GET) działa" 502 "$(kod stats.revagy.pl GET '/index.php?module=Login')"
oczekuj "statystyki: raporty bez limitu (liczba 429)" 0 "$(ile429 POST '/index.php?module=API&method=API.getBulkRequest')"
# #514: limit obejmuje różne zapisy adresu logowania, a raporty i widżety panelu zostają bez limitu
limit_stats() { # opis metoda ścieżka
    L="$(ile429 "$2" "$3")"
    if [ "$L" -ge 10 ]; then ok "statystyki: limit, $1 ($L z 40)"; else zle "statystyki: limit, $1, tylko $L z 40"; fi
}
ile429_xhr() { # ścieżka
    i=0; L429=0
    while [ "$i" -lt 40 ]; do
        K="$(curl -s -o /dev/null -m 10 -X POST -H "Host: stats.revagy.pl" -H "X-Requested-With: XMLHttpRequest" -w '%{http_code}' "http://127.0.0.1:$PORT$1" || true)"
        [ "$K" = "429" ] && L429=$((L429 + 1))
        i=$((i + 1))
    done
    echo "$L429"
}
limit_stats "zapis 1" POST '/index.php?module=%4Cogin'
limit_stats "zapis 2" POST '/index.php?module=API&module=Login'
limit_stats "zapis 3" POST '/index.php?module=API&mod%75le=Login'
limit_stats "zapis 4" POST '/index.php?MODULE=API&module=Login'
limit_stats "zapis 5" POST '/index.php?Module=API'
limit_stats "zapis 6" POST '/?+module=Login&module=API'
limit_stats "zapis 7" GET '/index.php?module=Login&action=%6Cogme'
limit_stats "zapis 8" GET '/index.php?module=Login&action=x&action=logme'
limit_stats "zapis 9" POST '/index.php?module=CoreHome&action=index'
limit_stats "drugi składnik logowania" POST '/index.php?module=TwoFactorAuth&action=loginTwoFactorAuth'
L="$(ile429_xhr '/index.php?module=Login')"
if [ "$L" -ge 10 ]; then ok "statystyki: limit, logowanie z nagłówkiem widżetu ($L z 40)"; else zle "statystyki: limit, logowanie z nagłówkiem widżetu, tylko $L z 40"; fi
oczekuj "statystyki: widżet panelu bez limitu (liczba 429)" 0 "$(ile429_xhr '/index.php?module=CoreHome&action=x&columns%5B%5D=a&date=2026-12-01%2C2026-12-27')"
oczekuj "statystyki: przeglądanie panelu bez limitu (liczba 429)" 0 "$(ile429 GET '/index.php?module=CoreHome&action=index&idSite=1')"
oczekuj "statystyki: tracker bez limitu (liczba 429)" 0 "$(ile429 POST /matomo.php)"
oczekuj "statystyki: raport z logów bez hasła" 401 "$(kod stats.revagy.pl GET /logi/)"
# #91: bloki z własnym add_header nie dziedziczą nagłówków z server, więc mają je powtórzone
H="$(naglowki stats.revagy.pl /logi/)"
ma "statystyki: /logi/ z HSTS" "$H" "^strict-transport-security: max-age=63072000; includeSubDomains"
ma "statystyki: /logi/ z nosniff" "$H" "^x-content-type-options: nosniff"
ma "statystyki: /logi/ z noindex" "$H" "^x-robots-tag: noindex"
for U in /matomo.js /matomo.php; do
    H="$(naglowki stats.revagy.pl "$U")"
    ma "statystyki: $U z nosniff" "$H" "^x-content-type-options: nosniff"
    ma "statystyki: $U z noindex" "$H" "^x-robots-tag: noindex"
    [ "$(printf '%s' "$H" | grep -ci '^strict-transport-security')" = "1" ] && ok "statystyki: $U HSTS dokładnie raz" || zle "statystyki: $U HSTS brak albo powtórzony"
done
# #91 pkt 3: tracker z Cache-Control (1 dzień), jeden nagłówek
H="$(naglowki stats.revagy.pl /matomo.js)"
ma "statystyki: /matomo.js z Cache-Control 1 dzień" "$H" "^cache-control: public, max-age=86400\\s*$"
[ "$(printf '%s' "$H" | grep -ci '^cache-control')" = "1" ] && ok "statystyki: /matomo.js Cache-Control dokładnie raz" || zle "statystyki: /matomo.js Cache-Control brak albo powtórzony"
ma "statystyki: noindex" "$(naglowki stats.revagy.pl /)" "^x-robots-tag: noindex"

# #354: izolacja między witrynami na stronach, zasobach i plikach dla agentów (CORS działa mimo CORP)
for U in / /agenci-ai.html /assets/css/styles.css /api-static/facts.json /agenci-ai.html.md; do
    H="$(naglowki revagy.pl "$U")"
    ma "izolacja $U: COOP same-origin-allow-popups" "$H" "^cross-origin-opener-policy: same-origin-allow-popups"
    ma "izolacja $U: CORP same-site" "$H" "^cross-origin-resource-policy: same-site"
    [ "$(printf '%s' "$H" | grep -ci '^cross-origin-resource-policy')" = "1" ] && ok "izolacja $U: CORP dokładnie raz" || zle "izolacja $U: CORP brak albo powtórzony"
done
# #91 pkt 4 i 5: CSP Report-Only obok egzekwowanej, style-src bez unsafe-inline, raporty do własnego odbiornika
H="$(naglowki revagy.pl /)"
CSPRO="$(printf '%s' "$H" | grep -i '^content-security-policy-report-only:' || true)"
ma "CSP Report-Only obecna" "$CSPRO" "default-src 'self'"
ma "CSP Report-Only: style-src 'self'" "$CSPRO" "style-src 'self';"
ma "CSP Report-Only: style-src-attr 'unsafe-inline'" "$CSPRO" "style-src-attr 'unsafe-inline'"
nie_ma "CSP Report-Only: style-src bez unsafe-inline" "$(printf '%s' "$CSPRO" | tr ';' '\n' | grep -i '^ *style-src ' || true)" "unsafe-inline"
ma "CSP Report-Only: raporty do https://revagy.pl/csp-raport" "$CSPRO" "report-uri https://revagy.pl/csp-raport"
nie_ma "CSP Report-Only: bez upgrade-insecure-requests" "$CSPRO" "upgrade-insecure-requests"
nie_ma "CSP Report-Only: bez firm trzecich do raportów" "$CSPRO" "report-uri.com"
ma "CSP egzekwowana bez zmian (style-src z unsafe-inline)" "$(naglowki revagy.pl / | grep -i '^content-security-policy:' || true)" "style-src 'self' 'unsafe-inline'"
RAPORT='{"csp-report":{"document-uri":"https://revagy.pl/","violated-directive":"style-src-elem","blocked-uri":"inline"}}'
oczekuj "csp-raport: POST przyjęty" 204 "$(curl -s -o /dev/null -m 10 -X POST -H 'Host: revagy.pl' -H 'Content-Type: application/csp-report' -H 'X-Forwarded-For: 203.0.113.9' --data "$RAPORT" -w '%{http_code}' "http://127.0.0.1:$PORT/csp-raport" || true)"
oczekuj "csp-raport: GET odrzucony" 403 "$(kod revagy.pl GET /csp-raport)"
BIG_CSP="$(head -c 20000 /dev/zero | tr '\0' 'x')"
oczekuj "csp-raport: ciało ponad 16 KB" 413 "$(printf '%s' "$BIG_CSP" | curl -s -o /dev/null -m 10 -X POST -H 'Host: revagy.pl' --data-binary @- -w '%{http_code}' "http://127.0.0.1:$PORT/csp-raport" || true)"
# Po wydaniu 54475a1: w csp.log były wpisy z pustym „raport”. Źródło: odrzucone żądania (403, 413, 429)
# i pusty POST; do logu trafiają teraz tylko raporty z treścią, także wysłane kawałkami (bez Content-Length).
oczekuj "csp-raport: HEAD odrzucony" 403 "$(kod revagy.pl HEAD /csp-raport)"
oczekuj "csp-raport: pusty POST bez błędu" 204 "$(kod revagy.pl POST /csp-raport)"
RAPORT_CHUNKED='{"csp-report":{"document-uri":"https://revagy.pl/","violated-directive":"style-src-chunked","blocked-uri":"inline"}}'
oczekuj "csp-raport: POST kawałkami przyjęty" 204 "$(printf '%s' "$RAPORT_CHUNKED" | curl -s -o /dev/null -m 10 -X POST -H 'Host: revagy.pl' -H 'Content-Type: application/csp-report' -H 'Transfer-Encoding: chunked' --data-binary @- -w '%{http_code}' "http://127.0.0.1:$PORT/csp-raport" || true)"
# #543: odnośnik agenta (D-081) niesie opis procesu klienta; nie może trafić do żadnego logu strony.
OPIS="TajnyOpisProcesu"
loguj() { # host ścieżka [strona odsyłająca]
    curl -s -o /dev/null -m 10 -A "TestLogow/1.0" -H "Host: $1" ${3:+-e "$3"} "http://127.0.0.1:$PORT$2" || true
}
loguj revagy.pl "/agenci-ai.html?temat=audyt&wielkosc=1-49&proces=$OPIS%20i%20reszta"
loguj revagy.pl "/agenci-ai.html?utm_source=x&proces=$OPIS"
loguj revagy.pl "/agenci-ai.html?a=1&%70roces=$OPIS"
loguj revagy.pl "/agenci-ai.html?PROCES=$OPIS"
loguj revagy.pl "/index.html?proces=$OPIS"
loguj revagy.pl "/brak-logu?proces=$OPIS"
loguj www.revagy.pl "/agenci-ai.html?proces=$OPIS"
loguj revagy.pl /assets/js/nav.js "https://revagy.pl/kontakt.html?temat=audyt&proces=$OPIS"
loguj revagy.pl /assets/js/nav.js "https://revagy.pl/kontakt.html?pr%6Fces=$OPIS"
loguj revagy.pl "/agenci-ai.html?utm_source=linkedin&utm_campaign=temat%20dnia" "https://www.google.com/"
loguj revagy.pl /agenci-ai.html
RAPORT_OPIS='{"csp-report":{"document-uri":"https://revagy.pl/kontakt.html?proces='"$OPIS"'","violated-directive":"style-src-elem"}}'
oczekuj "csp-raport: raport z opisem procesu przyjęty bez zapisu" 204 "$(curl -s -o /dev/null -m 10 -X POST -H 'Host: revagy.pl' --data "$RAPORT_OPIS" -w '%{http_code}' "http://127.0.0.1:$PORT/csp-raport" || true)"
sleep 0.3
for L in "$T"/log/*.log; do
    oczekuj "log $(basename "$L"): bez opisu procesu" 0 "$(grep -c "$OPIS" "$L" || true)"
done
LOG_WWW="$(grep 'TestLogow/1.0' "$T/log/access.log" || true)"
oczekuj "log strony: każde wejście zapisane" 11 "$(printf '%s\n' "$LOG_WWW" | grep -c . || true)"
ma "log strony: ścieżka zostaje, parametry ukryte" "$LOG_WWW" '"GET /agenci-ai.html?ukryte HTTP/1.1" 200 '
ma "log strony: odsyłacz bez opisu" "$LOG_WWW" '"https://revagy.pl/kontakt.html?ukryte" "TestLogow'
ma "log strony: kampania i obcy odsyłacz zostają" "$LOG_WWW" '?utm_source=linkedin&utm_campaign=temat%20dnia HTTP/1.1" 200 [0-9]* "https://www.google.com/"'
ma "log strony: brak odsyłacza jako „-”" "$LOG_WWW" '"GET /agenci-ai.html HTTP/1.1" 200 [0-9]* "-" "TestLogow'
LOG_CSP="$(cat "$T/log/csp.log" 2>/dev/null || true)"
ma "csp-raport: raport w logu csp.log" "$LOG_CSP" "violated-directive"
ma "csp-raport: raport wysłany kawałkami w logu z treścią" "$LOG_CSP" "style-src-chunked"
nie_ma "csp-raport: bez wpisów z pustą treścią (403, 413, pusty POST)" "$LOG_CSP" '"raport":""'
[ "$(grep -c . "$T/log/csp.log" 2>/dev/null || echo 0)" = "2" ] && ok "csp-raport: w logu dokładnie 2 przyjęte raporty" || zle "csp-raport: w logu inna liczba wpisów niż 2"
nie_ma "csp-raport: log bez adresu IP" "$LOG_CSP" "203.0.113.9\|127.0.0.1"
nie_ma "csp-raport: brak w ogólnym logu dostępu" "$(cat "$T/log/access.log" 2>/dev/null || true)" "csp-raport"
# #359: Markdown na „Accept: text/markdown” pod tym samym adresem, HTML dla przeglądarek, Vary: Accept
md() { curl -s -o /dev/null -m 10 -D - -H 'Host: revagy.pl' -H "Accept: $1" "http://127.0.0.1:$PORT$2" || true; }
H="$(md 'text/markdown' /agenci-ai.html)"
ma "Accept markdown: /agenci-ai.html → text/markdown" "$H" "^content-type: text/markdown; charset=utf-8"
ma "Accept markdown: lustro z canonical na stronę HTML" "$H" '^link: <https://revagy.pl/agenci-ai.html>; rel="canonical"'
ma "Accept markdown: Vary Accept" "$H" "^vary: Accept"
ma "Accept markdown: CORS" "$H" "^access-control-allow-origin: \\*"
case "$(curl -s -m 10 -H 'Host: revagy.pl' -H 'Accept: text/markdown' "http://127.0.0.1:$PORT/agenci-ai.html")" in "# Agenci AI"*) ok "Accept markdown: treść lustra" ;; *) zle "Accept markdown: treść nie z lustra" ;; esac
case "$(curl -s -m 10 -H 'Host: revagy.pl' -H 'Accept: text/markdown' "http://127.0.0.1:$PORT/")" in "# REVAGY"*) ok "Accept markdown: / → /index.html.md" ;; *) zle "Accept markdown: / nie oddało lustra" ;; esac
ma "Accept markdown: wpis bloga" "$(md 'text/markdown' /wiedza/ai-a-rodo.html)" "^content-type: text/markdown"
ma "Accept markdown;q=0.9 też" "$(md 'text/markdown;q=0.9, */*;q=0.1' /agenci-ai.html)" "^content-type: text/markdown"
H="$(md 'text/html,application/xhtml+xml,text/markdown;q=0.5' /agenci-ai.html)"
ma "Accept z text/html: HTML" "$H" "^content-type: text/html"
ma "HTML: Vary Accept" "$H" "^vary: Accept"
# Główna idzie przez dyrektywę index do location = /index.html; po wydaniu 54475a1 brakowało tam Vary.
H="$(md 'text/html,*/*;q=0.8' /)"
ma "Główna /: Vary Accept" "$H" "^vary: Accept"
[ "$(printf '%s' "$H" | grep -ci '^vary:')" = "1" ] && ok "Główna /: Vary dokładnie raz" || zle "Główna /: Vary brak albo powtórzony"
ma "Accept markdown na /: Vary Accept" "$(md 'text/markdown' /)" "^vary: Accept"
ma "Accept z text/html na /: HTML" "$(md 'text/html,*/*;q=0.8' /)" "^content-type: text/html"
ma "Accept */*: HTML" "$(md '*/*' /agenci-ai.html)" "^content-type: text/html"
ma "Accept markdown, strona bez lustra: HTML" "$(md 'text/markdown' /bez-lustra.html)" "^content-type: text/html"
oczekuj "Accept markdown, brak strony: 404" 404 "$(curl -s -o /dev/null -m 10 -H 'Host: revagy.pl' -H 'Accept: text/markdown' -w '%{http_code}' "http://127.0.0.1:$PORT/nie-ma.html" || true)"
ma "Accept markdown, bez .html: 301 jak dotąd" "$(md 'text/markdown' /agenci-ai)" "^location: /agenci-ai.html"
oczekuj "Accept markdown: /index.html nadal 301" 301 "$(curl -s -o /dev/null -m 10 -H 'Host: revagy.pl' -H 'Accept: text/markdown' -w '%{http_code}' "http://127.0.0.1:$PORT/index.html" || true)"
# #359: CORS GET/HEAD dla llms*.txt i luster .md
for U in /llms.txt /llms-full.txt /llms-oferta.txt /index.html.md; do
    H="$(naglowki revagy.pl "$U")"
    oczekuj "agenci: GET $U" 200 "$(kod revagy.pl GET "$U")"
    ma "agenci: $U z CORS" "$H" "^access-control-allow-origin: \\*"
    ma "agenci: $U z metodami GET i HEAD" "$H" "^access-control-allow-methods: GET, HEAD"
    ma "agenci: $U z nosniff" "$H" "^x-content-type-options: nosniff"
    oczekuj "agenci: POST $U zablokowany" 403 "$(kod revagy.pl POST "$U")"
done
ma "llms.txt jako text/plain UTF-8" "$(naglowki revagy.pl /llms.txt)" "^content-type: text/plain; charset=utf-8"
oczekuj "llms: brak pliku" 404 "$(kod revagy.pl GET /llms-nie-ma.txt)"
nie_ma "strona HTML bez CORS" "$(naglowki revagy.pl /agenci-ai.html)" "^access-control-allow-origin"
# #121: brotli, gdy moduł jest na maszynie testowej; bez br w Accept-Encoding dalej gzip
if [ -n "$LOAD_BROTLI" ]; then
    H="$(curl -s -o /dev/null -m 10 -D - -H 'Host: revagy.pl' -H 'Accept-Encoding: br, gzip' "http://127.0.0.1:$PORT/assets/css/duzy.css?v=1a2b3c4d" || true)"
    ma "brotli: arkusz wysłany jako br" "$H" "^content-encoding: br"
    ma "brotli: Vary Accept-Encoding" "$H" "^vary: Accept-Encoding"
    BR_SERWER="$(curl -s -m 10 -H 'Host: revagy.pl' -H 'Accept-Encoding: br' -o - "http://127.0.0.1:$PORT/assets/css/duzy.css?v=1a2b3c4d" | wc -c | tr -d ' ')"
    [ "$BR_SERWER" -gt 0 ] && [ "$BR_SERWER" -lt "$GZ_SERWER" ] && ok "brotli: mniej niż gzip ($BR_SERWER B < $GZ_SERWER B)" || zle "brotli: nie mniej niż gzip ($BR_SERWER B, gzip $GZ_SERWER B)"
    ma "brotli: bez br w Accept-Encoding dalej gzip" "$(curl -s -o /dev/null -m 10 -D - -H 'Host: revagy.pl' -H 'Accept-Encoding: gzip' "http://127.0.0.1:$PORT/assets/css/duzy.css?v=1a2b3c4d")" "^content-encoding: gzip"
    ma "brotli: arkusz bez ?v= też" "$(curl -s -o /dev/null -m 10 -D - -H 'Host: revagy.pl' -H 'Accept-Encoding: br' "http://127.0.0.1:$PORT/assets/css/duzy.css" || true)" "^content-encoding: br"
else
    echo "POMINIĘTE brotli: brak modułu $BROTLI_SO (apt-get install libnginx-mod-http-brotli-filter)"
fi

echo "== Caddy przed nginx (deploy/caddy/revagy.caddy)"
if command -v caddy >/dev/null 2>&1; then
    CPORT=18093
    export XDG_DATA_HOME="$T/caddy-dane" XDG_CONFIG_HOME="$T/caddy-konf"
    if caddy validate --adapter caddyfile --config "$ROOT/deploy/caddy/revagy.caddy" >"$T/log/caddy-validate.log" 2>&1; then
        ok "caddy validate wzorca"
    else
        zle "caddy validate wzorca"; sed "s|$T|<tmp>|g" "$T/log/caddy-validate.log" | tail -5
    fi
    # Wersja testowa: bez TLS i bez API administracyjnego, domeny z wzorca na lokalnym porcie, proxy do testowego nginx.
    {
        printf '{\n\tauto_https off\n\tadmin off\n}\n'
        sed -e "s|127.0.0.1:8092|127.0.0.1:$PORT|" \
            -e "/^revagy.pl, /s|.*|http://:$CPORT {|" "$ROOT/deploy/caddy/revagy.caddy"
    } > "$T/conf/Caddyfile"
    grep -q "^http://:$CPORT {" "$T/conf/Caddyfile" || zle "Caddy: nie znaleziono wiersza domen we wzorcu"
    caddy run --adapter caddyfile --config "$T/conf/Caddyfile" >"$T/log/caddy.log" 2>&1 &
    echo $! > "$T/caddy.pid"
    i=0
    until curl -s -o /dev/null -m 2 "http://127.0.0.1:$CPORT/" || [ "$i" -ge 50 ]; do sleep 0.2; i=$((i + 1)); done
    kod_c() { curl -s -o /dev/null -m 10 -H "Host: $1" -w '%{http_code}' "http://127.0.0.1:$CPORT$2" || true; }
    nagl_c() { curl -s -o /dev/null -m 10 -D - -H "Host: $1" "http://127.0.0.1:$CPORT$2" || true; }
    oczekuj "Caddy → nginx: strona główna" 200 "$(kod_c revagy.pl /)"
    H="$(nagl_c revagy.pl /)"
    nie_ma "Caddy → nginx: bez nagłówka Server (#84)" "$H" "^server:"
    ma "Caddy → nginx: CSP z nginx przechodzi" "$H" "^content-security-policy: default-src 'self'"
    [ "$(printf '%s' "$H" | grep -ci '^strict-transport-security')" = "1" ] && ok "Caddy → nginx: HSTS dokładnie raz" || zle "Caddy → nginx: HSTS brak albo powtórzony"
    nie_ma "Caddy → nginx: 404 bez nagłówka Server" "$(nagl_c revagy.pl /nie-ma.html)" "^server:"
    oczekuj "Caddy → nginx: panel statystyk bez Basic Auth" 502 "$(kod_c stats.revagy.pl /)"
    ma "Caddy → nginx: www → domena główna" "$(nagl_c www.revagy.pl /)" "^location: https://revagy.pl/"
    # #359 i #121: negocjacja Markdown i kompresja nginx przechodzą przez Caddy bez zmian
    ma "Caddy → nginx: Accept markdown" "$(curl -s -o /dev/null -m 10 -D - -H 'Host: revagy.pl' -H 'Accept: text/markdown' "http://127.0.0.1:$CPORT/agenci-ai.html" || true)" "^content-type: text/markdown"
    if [ -n "$LOAD_BROTLI" ]; then
        ma "Caddy → nginx: brotli z nginx" "$(curl -s -o /dev/null -m 10 -D - -H 'Host: revagy.pl' -H 'Accept-Encoding: br, gzip' "http://127.0.0.1:$CPORT/assets/css/duzy.css?v=1a2b3c4d" || true)" "^content-encoding: br"
    fi
else
    echo "POMINIĘTE: brak caddy w PATH (apt-get install caddy); tylko nginx."
fi

echo "== podgląd PR (podglad.revagy.pl)"
tresc_p() { curl -s -m 10 -u test:haslo-testowe -H "Host: podglad.revagy.pl" "http://127.0.0.1:$PORT$1" || true; }
kod_p() { curl -s -o /dev/null -m 10 -u test:haslo-testowe -X "$1" -H "Host: podglad.revagy.pl" -w '%{http_code}' "http://127.0.0.1:$PORT$2" || true; }
oczekuj "podgląd: bez hasła" 401 "$(kod podglad.revagy.pl GET /)"
ma "podgląd: noindex także przy 401" "$(naglowki podglad.revagy.pl /)" "^x-robots-tag: noindex, nofollow"
oczekuj "podgląd: robots.txt bez hasła" 200 "$(kod podglad.revagy.pl GET /robots.txt)"
case "$(curl -s -m 10 -H 'Host: podglad.revagy.pl' "http://127.0.0.1:$PORT/robots.txt")" in *"Disallow: /"*) ok "podgląd: robots.txt zakazuje wszystkiego" ;; *) zle "podgląd: robots.txt bez Disallow: /" ;; esac
oczekuj "podgląd: strona z hasłem" 200 "$(kod_p GET /)"
case "$(tresc_p /)" in *"podglad PR"*) ok "podgląd: treść z katalogu podglądu, nie z produkcji" ;; *) zle "podgląd: zła treść strony" ;; esac
H="$(curl -s -o /dev/null -m 10 -D - -u test:haslo-testowe -H 'Host: podglad.revagy.pl' "http://127.0.0.1:$PORT/" || true)"
ma "podgląd: noindex z hasłem" "$H" "^x-robots-tag: noindex, nofollow"
ma "podgląd: bez pamięci podręcznej" "$H" "^cache-control: no-store"
# Nagłówki produkcji (snippets/revagy-naglowki.conf) także na podglądzie: CSP jak na revagy.pl, bez duplikatów.
ma "podgląd: CSP jak na produkcji" "$H" "^content-security-policy: default-src 'self'"
[ "$(printf '%s' "$H" | grep -i '^content-security-policy')" = "$(naglowki revagy.pl / | grep -i '^content-security-policy')" ] && ok "podgląd: CSP identyczny z produkcją" || zle "podgląd: CSP różni się od produkcji"
for NAGL in strict-transport-security referrer-policy x-content-type-options x-frame-options content-security-policy; do
    [ "$(printf '%s' "$H" | grep -ci "^$NAGL:")" = "1" ] && ok "podgląd: $NAGL dokładnie raz" || zle "podgląd: $NAGL brak albo powtórzony"
done
ma "podgląd: CSP także przy 401" "$(naglowki podglad.revagy.pl /)" "^content-security-policy: default-src 'self'"
# Bez hasła: /api/ daje 401 (strona błędu za hasłem), skrypty analityki tylko stałą pustą treść.
oczekuj "podgląd: /api/kontakt bez hasła" 401 "$(kod podglad.revagy.pl POST /api/kontakt)"
case "$(curl -s -m 10 -H 'Host: podglad.revagy.pl' "http://127.0.0.1:$PORT/assets/js/analytics.js")" in *prawdziwa_analityka*) zle "podgląd: analytics.js bez hasła oddaje plik z PR" ;; *"analityka wylaczona"*) ok "podgląd: analytics.js bez hasła tylko pusty skrypt" ;; *) zle "podgląd: analytics.js bez hasła nieoczekiwana treść" ;; esac
oczekuj "podgląd: inny skrypt bez hasła" 401 "$(kod podglad.revagy.pl GET /assets/js/inny.js)"
for S in analytics clarity; do
    case "$(tresc_p /assets/js/$S.js)" in *prawdziwa_analityka*) zle "podgląd: $S.js nie jest wyłączony" ;; *"analityka wylaczona"*) ok "podgląd: $S.js zastąpiony pustym skryptem" ;; *) zle "podgląd: $S.js nieoczekiwana treść" ;; esac
done
oczekuj "podgląd: formularz POST /api/kontakt nie istnieje" 404 "$(kod_p POST /api/kontakt)"
oczekuj "podgląd: POST /api/capi/pageview nie istnieje (podgląd niczego nie wysyła do Meta)" 404 "$(kod_p POST /api/capi/pageview)"
oczekuj "podgląd: /mcp nie istnieje (zdalny MCP tylko na produkcji)" 404 "$(kod_p POST /mcp)"
oczekuj "podgląd: nieistniejący adres" 404 "$(kod_p GET /nie-ma.html)"
oczekuj "podgląd: plik ukryty" 403 "$(kod_p GET /.git/config)"
oczekuj "podgląd: stary adres produkcji nie przekierowuje" 404 "$(kod_p GET /oferta.html)"
oczekuj "produkcja: bez hasła i bez zmian" 200 "$(kod revagy.pl GET /)"
nie_ma "produkcja: bez nagłówka noindex" "$(naglowki revagy.pl /)" "^x-robots-tag"

echo
if [ "$BLEDY" -gt 0 ]; then echo "Test nginx: $BLEDY z $N sprawdzeń nie przeszło."; exit 1; fi
echo "Test nginx: $N z $N przeszło."
