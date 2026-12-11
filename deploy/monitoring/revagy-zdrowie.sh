#!/bin/sh
# Skrypt zdrowia hosta skibiai (#82, plan T-20261210-010, warstwa 2). Uruchamiany co 5 min przez
# revagy-zdrowie.timer. Tylko czyta: bramka formularza, usługi, dysk, certyfikaty. Wynik wysyła na adres
# heartbeatu zewnętrznego monitoringu: sukces = adres, błąd = adres + "/fail" z krótkim opisem. Brak sygnału
# przez okres heartbeatu = alarm (padł cały host). Adres heartbeatu jest sekretem: tylko w pliku env na hoście.
#
# Zmienne (wszystkie opcjonalne poza ZDROWIE_URL; bez niego skrypt tylko wypisuje wynik):
#   ZDROWIE_URL         adres heartbeatu (np. Better Stack); nie logujemy go
#   ZDROWIE_BRAMKA      adres zdrowia bramki      (domyślnie http://127.0.0.1:8095/v1/health)
#   ZDROWIE_USLUGI      jednostki systemd         (domyślnie "caddy nginx docker forms-gateway revagy-podglad.timer")
#   ZDROWIE_DYSKI       punkty montowania         (domyślnie "/ /var /var/lib/docker"; nieistniejące pomijamy)
#   ZDROWIE_DYSK_PROG   alarm przy zajętości ≥ %  (domyślnie 80)
#   ZDROWIE_CERTY       hosty certyfikatów        (domyślnie revagy.pl www.revagy.pl stats.revagy.pl podglad.revagy.pl)
#   ZDROWIE_CERT_DNI    alarm, gdy certyfikat wygasa wcześniej niż za N dni (domyślnie 21)
#   ZDROWIE_TLS_ADRES   gdzie łączyć się po certyfikat (domyślnie 127.0.0.1:443, czyli Caddy na hoście)
# Kody wyjścia: 0 wszystko w porządku, 1 co najmniej jeden problem (opis w dzienniku i w sygnale /fail).
set -u

BRAMKA="${ZDROWIE_BRAMKA:-http://127.0.0.1:8095/v1/health}"
USLUGI="${ZDROWIE_USLUGI:-caddy nginx docker forms-gateway revagy-podglad.timer}"
DYSKI="${ZDROWIE_DYSKI:-/ /var /var/lib/docker}"
DYSK_PROG="${ZDROWIE_DYSK_PROG:-80}"
CERTY="${ZDROWIE_CERTY:-revagy.pl www.revagy.pl stats.revagy.pl podglad.revagy.pl}"
CERT_DNI="${ZDROWIE_CERT_DNI:-21}"
TLS_ADRES="${ZDROWIE_TLS_ADRES:-127.0.0.1:443}"
URL="${ZDROWIE_URL:-}"

PROBLEMY=""
problem() { PROBLEMY="${PROBLEMY}${PROBLEMY:+; }$1"; }

# 1. Bramka formularza (tylko lokalnie; z internetu niewidoczna).
if ! curl -fsS -m 10 -o /dev/null "$BRAMKA" 2>/dev/null; then problem "bramka: brak 200 z /v1/health"; fi

# 2. Usługi systemd.
for u in $USLUGI; do
  if ! systemctl is-active --quiet "$u"; then problem "usługa $u nieaktywna"; fi
done

# 3. Dysk.
for d in $DYSKI; do
  [ -d "$d" ] || continue
  p="$(df -P "$d" 2>/dev/null | awk 'NR==2 { sub(/%/, "", $5); print $5 }')"
  case "$p" in
    ''|*[!0-9]*) problem "dysk $d: brak odczytu" ;;
    *) if [ "$p" -ge "$DYSK_PROG" ]; then problem "dysk $d zajęty w $p%"; fi ;;
  esac
done

# 4. Certyfikaty (te, które Caddy faktycznie podaje dla nazwy).
SEK=$((CERT_DNI * 86400))
for h in $CERTY; do
  pem="$(echo | openssl s_client -connect "$TLS_ADRES" -servername "$h" 2>/dev/null | openssl x509 2>/dev/null)"
  if [ -z "$pem" ]; then problem "certyfikat $h: brak odczytu"; continue; fi
  if ! printf '%s\n' "$pem" | openssl x509 -noout -checkend "$SEK" >/dev/null 2>&1; then
    problem "certyfikat $h wygasa w ciągu $CERT_DNI dni"
  fi
done

# Wynik.
if [ -z "$PROBLEMY" ]; then
  echo "zdrowie: OK"
  KOD=0
  CEL="$URL"
else
  echo "zdrowie: PROBLEM: $PROBLEMY"
  KOD=1
  CEL="${URL:+${URL%/}/fail}"
fi
if [ -n "$CEL" ]; then
  if ! curl -fsS -m 10 --retry 2 -o /dev/null --data-raw "$(printf '%s' "${PROBLEMY:-OK}" | cut -c1-900)" "$CEL" 2>/dev/null; then
    echo "zdrowie: nie udało się wysłać sygnału do monitoringu"
  fi
else
  echo "zdrowie: brak ZDROWIE_URL, sygnał nie wysłany"
fi
exit "$KOD"
