---
id: T-20270101-543
title: Opis procesu klienta poza logami serwera i trzy poprawki ustawień (#543, #526, #529, #514)
channel: pm-local
requested_by: owner
status: w-przegladzie
created: 2027-01-01
updated: 2027-01-01
branch: skibiai/project-thread-7678sj
base: main (913b0fb)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/687
sha: 3c24296 (kod)
---

# T-20270101-543 — Ustawienia serwera w jednym oknie

Zlecenie: właściciel 01.01.2027, wybór „Tak, razem z trzema innymi” na karcie decyzji w wątku projektu.
Scala właściciel. Wgranie na serwer i czyszczenie starych logów = osobne zgody.

## Zmiana
- #543 `deploy/nginx/revagy.pl.conf`: adres z parametrami odnośnika agenta (D-081) zapisuje się w logach jako `?ukryte`,
  także w stronie odsyłającej. Raport CSP z takim adresem nie jest zapisywany. Formularz działa bez zmian.
- #526 `deploy/logrotate/revagy-nginx`: logi znikają po 90 dniach także wtedy, gdy są dni bez wpisów.
- #529: brakujące adresy pod `/en/` dostają angielską stronę błędu.
- #514: limit prób logowania do panelu statystyk obejmuje więcej zapisów adresu. Raporty i widżety bez limitu.
- Kolejność wgrania, kontrola i wycofanie: `deploy/nginx/README.md`.

## Kontrole (Linux, nginx 1.24)
- `tools/test-nginx.sh`: 377 z 377; przed zmianą 19 sprawdzeń czerwonych.
- `tools/tests/logi-serwera.test.cjs`: 2 z 2; przed zmianą oba czerwone. Pilnuje też, żeby nowy parametr formularza trafił do reguł.
- `logrotate -d`: składnia poprawna, puste logi też są rotowane.
- `npm run lint` bez błędów. Pełny zestaw uruchamia CI na PR.

## Ryzyka
- `error.log` przy błędzie serwera zapisuje pełne żądanie; nginx nie pozwala tego zmienić.
- Pierwsza rotacja po wgraniu usunie logi starsze niż 90 dni.
- Po wgraniu sprawdzić panel statystyk (#514).

## Zostaje po scaleniu
1. Zgoda na SSH: porównanie ustawień na hoście z repo, liczba starych wpisów z opisem (bez treści), wgranie i kontrola.
2. Osobna zgoda na czyszczenie starych wpisów, jeśli jakieś są. Nieodwracalne.
3. Zamknięcie #543, #526, #529 i #514 po potwierdzeniu na serwerze.

## Wycofanie
Poprzednie pliki z kopii, `nginx -t`, `systemctl reload nginx`.
