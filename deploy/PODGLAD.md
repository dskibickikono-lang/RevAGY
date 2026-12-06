# Podgląd PR: podglad.revagy.pl

Jeden PR naraz, za hasłem, bez indeksowania. Serwer sam pobiera gotowy artefakt z CI; CI nie ma dostępu do serwera.
Produkcja (`/var/www/revagy.pl`, `deploy/wydanie.sh`) nie zależy od podglądu.

**Każdy krok z sekcji „Uruchomienie na serwerze” wymaga pisemnej zgody właściciela w wątku wydania.**
W repo są tylko szablony i skrypt; nic z tego nie działa, dopóki nie zostanie zainstalowane.

## Jak z tego korzystać (po uruchomieniu)
1. Nadaj PR-owi etykietę `podglad`.
2. Poczekaj na zielone CI. Najpóźniej 5 minut później `https://podglad.revagy.pl/` pokazuje ten PR.
3. Który PR i commit jest pokazywany: `https://podglad.revagy.pl/_podglad.txt`.
4. Zdejmij etykietę, gdy skończysz. Bez etykiety jest strona „brak aktywnego podglądu”.

Gdy etykietę ma kilka PR-ów, pokazywany jest ostatnio zmieniony. PR z forków są pomijane.
Na podglądzie formularz kontaktowy nie wysyła niczego, a analityka jest wyłączona (formularz sprawdza CI).

## Pliki w repo
| Plik | Miejsce na serwerze |
|---|---|
| `deploy/nginx/podglad.revagy.pl.conf` | `/etc/nginx/sites-available/` + dowiązanie w `sites-enabled` |
| `deploy/nginx/revagy-naglowki.conf` (wspólny z produkcją, już zainstalowany) | `/etc/nginx/snippets/` |
| `deploy/podglad.py` | `/usr/local/lib/revagy/podglad.py` |
| `deploy/systemd/revagy-podglad.service`, `.timer` | `/etc/systemd/system/` |

## Uruchomienie na serwerze (lista dla wątku wydania)
Przed startem właściciel przygotowuje poza repo i poza rozmową:
- rekord DNS `podglad.revagy.pl` → adres serwera;
- token GitHub typu fine-grained, tylko to repozytorium, tylko odczyt: „Actions” i „Pull requests”;
- hasło podglądu.

Kroki:
1. Konto bez uprawnień: `useradd --system --no-create-home --shell /usr/sbin/nologin revagy-podglad`.
2. Katalog: `/var/www/podglad.revagy.pl`, właściciel `revagy-podglad`, czytelny dla nginx.
3. `/etc/revagy-podglad.env` (tryb 600, root): `PODGLAD_TOKEN=…`, `PODGLAD_REPO=<właściciel>/<repozytorium>`.
4. Plik haseł: `htpasswd -c /etc/nginx/revagy-podglad.htpasswd <login>` (hasło wpisuje właściciel).
5. Skrypt, vhost nginx i jednostki systemd z tabeli wyżej; `nginx -t`, potem `systemctl reload nginx`.
6. Caddy: wpis `podglad.revagy.pl` → `127.0.0.1:8092` (tak jak `revagy.pl`), przeładowanie Caddy; certyfikat wystawi się sam.
7. `systemctl enable --now revagy-podglad.timer`, jedno ręczne `systemctl start revagy-podglad.service`.
8. Kontrola: bez hasła 401 (także `/api/`); `/robots.txt` z `Disallow: /`; nagłówek `X-Robots-Tag: noindex`; `https://revagy.pl/` bez zmian.

## Aktualizacja po zmianie plików w repo
Też za pisemną zgodą właściciela w wątku wydania. Skrypt i jednostki podmienia się tak:
1. kopia zapasowa trzech plików z tabeli wyżej (vhost, `podglad.py`, `revagy-podglad.service`);
2. nowe pliki na ich miejsce; `nginx -t`, potem `systemctl reload nginx`;
3. `systemctl daemon-reload`, `systemd-analyze security revagy-podglad.service` (do wglądu), jedno ręczne
   `systemctl start revagy-podglad.service` i `journalctl -u revagy-podglad.service -n 20` bez błędów;
4. kontrola z punktu 8 „Uruchomienia” oraz nagłówek `Content-Security-Policy` na `https://podglad.revagy.pl/`.
Wycofanie: przywrócenie kopii z punktu 1 i te same przeładowania.

## Wyłączenie
`systemctl disable --now revagy-podglad.timer`, usunięcie dowiązania vhosta i `systemctl reload nginx`, usunięcie wpisu w Caddy
i rekordu DNS, unieważnienie tokenu w GitHub. Katalog `/var/www/podglad.revagy.pl` można skasować.

## Zabezpieczenia
- hasło + `X-Robots-Tag: noindex, nofollow` + `robots.txt` z zakazem;
- pokazywany jest tylko artefakt z zakończonego powodzeniem przebiegu workflow `ci.yml` (zdarzenie PR, ten sam commit,
  to samo repozytorium), po sprawdzeniu sumy SHA-256;
- paczka z plikiem wychodzącym poza katalog albo z dowiązaniem jest odrzucana; limity: 300 MB artefaktu i paczki,
  1 GB plików po rozpakowaniu, 20 000 wpisów (dzisiejsza paczka ma ok. 10 MB);
- token tylko do odczytu, nie trafia do logów; żądania z tokenem nie idą za przekierowaniami
  (pobranie z magazynu plików idzie bez tokenu); konto skryptu może pisać wyłącznie w katalogu podglądu,
  a usługa systemd nie ma uprawnień jądra, urządzeń ani innych rodzin gniazd niż IP i lokalne;
- nagłówki bezpieczeństwa, w tym CSP, z tego samego pliku co produkcja: błąd CSP widać już na podglądzie;
- bez hasła odpowiadają tylko `/robots.txt` i puste `analytics.js`/`clarity.js` (stała treść); reszta, także `/api/`, daje 401.

## Testy
`npm run test:nginx` (vhost: hasło, noindex, wyłączona analityka, brak `/api/`) i `tools/tests/podglad.test.cjs`
(skrypt na atrapie API GitHub: wybór PR, sumy, fork, zdjęcie etykiety, tylko przebiegi `ci.yml`, brak przekierowań
z tokenem, limity po rozpakowaniu, błędy).
