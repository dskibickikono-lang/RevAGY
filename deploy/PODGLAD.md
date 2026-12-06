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
8. Kontrola: bez hasła 401; `/robots.txt` z `Disallow: /`; nagłówek `X-Robots-Tag: noindex`; `https://revagy.pl/` bez zmian.

## Wyłączenie
`systemctl disable --now revagy-podglad.timer`, usunięcie dowiązania vhosta i `systemctl reload nginx`, usunięcie wpisu w Caddy
i rekordu DNS, unieważnienie tokenu w GitHub. Katalog `/var/www/podglad.revagy.pl` można skasować.

## Zabezpieczenia
- hasło + `X-Robots-Tag: noindex, nofollow` + `robots.txt` z zakazem;
- pokazywany jest tylko artefakt z zakończonego powodzeniem CI, po sprawdzeniu sumy SHA-256;
- paczka z plikiem wychodzącym poza katalog albo z dowiązaniem jest odrzucana;
- token tylko do odczytu, nie trafia do logów; konto skryptu może pisać wyłącznie w katalogu podglądu.

## Testy
`npm run test:nginx` (vhost: hasło, noindex, wyłączona analityka, brak `/api/`) i `tools/tests/podglad.test.cjs`
(skrypt na atrapie API GitHub: wybór PR, sumy, fork, zdjęcie etykiety, błędy).
