---
id: T-20261206-070
title: Wydanie main 856bdeb na revagy.pl z HSTS includeSubDomains (2 pliki nginx)
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-12-06
updated: 2026-12-07
branch: agent/wydanie-main-856bdeb
base: main (856bdeb)
depends_on: T-20261206-040 (wydanie 11337c3), T-20261206-060 (D-071), PR #214, #217, #218, #221, #222
sha: 856bdeb
---

# T-20261206-070 — plan wydania `main` 856bdeb na produkcję

**Stan: wdrożone 07.12.2026, 09:44:07 CET.** Zgoda właściciela w wątku wydania 07.12.2026 09:42 CET (zdanie z sekcji 8).
Przebieg i wyniki: sekcja 9. Procedura jak w T-20261206-040; różnice: dwa pliki nginx zamiast jednego, bez podglądu.

## 1. Co wydajemy

| Pole | Wartość |
|---|---|
| `NEW_SHA` | `856bdebf2b0a706fd2a375bec58e77b68f17a333` (merge PR #221) |
| `OLD_SHA` | `11337c345aed5f72db2a992bf6c2ece6452a559e` (T-20261206-040, wdrożone 06.12.2026 18:09 CET) — potwierdzenie w Fazie 0 |
| CI | [run 47711837160](https://github.com/dskibickikono-lang/RevAGY/actions/runs/47711837160): `success` (zakres, build/testy/artefakt, atestacja) |
| Artefakt | `revagy-dist-856bdebf2b0a706fd2a375bec58e77b68f17a333` (ważny do 05.01.2027), `SHA256SUMS` sprawdzone na Windows |
| Manifest | 147 plików, `b370095ca789a96e3f1b5fab7fc10d757612b0748b531b16e874c24daf2c59f3` |
| Paczka `.tar.gz` | `062b097881b32a6eb5d11fc0512f7b56cb17aaf4a33d7f59fbc3c9b278d6948f` |
| `revagy.pl.conf` | `4ffa5f6a…3a2e` (ma być na hoście) → `c943e4e20a8d5082d458b5271c6c715363d040c56d7086521eb281daa49c4b6b` |
| `revagy-naglowki.conf` | `7ff93e7d…cc43` (ma być na hoście) → `7770275360c1d86885c61681c2aaa0537a62dbd36024d40928b3b49cb1d6d528` |
| `wydanie.sh` | bez zmian, `b64675a9…0980` |
| Podgląd, Caddy, Docker, Matomo, bramka | bez zmian (`podglad.revagy.pl.conf` bez zmian; dołącza ten sam `revagy-naglowki.conf`, więc dostaje nowy HSTS) |

Otwarty #223 (`tools/etapy/strona-glowna.json`, tylko deklaracja testu) nie zmienia `dist`. Jeśli wejdzie przed
wydaniem, można wydać jego merge zamiast `856bdeb` pod warunkiem zielonego CI i identycznej sumy manifestu
(`b370095c…`); inaczej wydajemy `856bdeb`. #201 (Dependabot) nie dotyczy strony.

## 2. Zakres `11337c3` → `856bdeb`

- #217 (D-071): segment „50–250 osób” w tekstach `dla-firm`, `finanse`, `sprzedaz`, `wdrozenia` i w danych usług
  (`api-static`, `llms*.txt`).
- #221 (#124, wariant B): etykieta pola o skali „Ile osób pracuje w Waszej firmie?” w formularzu (strona główna
  i `/kontakt`). Nazwa pola, wartości, CRM i bramka formularza bez zmian.
- #218 (#91): HSTS `max-age=63072000; includeSubDomains` (2 lata, bez `preload`) w `revagy-naglowki.conf` i we
  wszystkich 6 miejscach `revagy.pl.conf`. Właściciel potwierdził HTTPS na wszystkich subdomenach. Subdomeny
  w Caddy: `www`, `stats`, `podglad` — wszystkie z certyfikatem.
- #214: test dymny mierzy CLS nagłówka bez podmiany kroju (T-20261206-041); #222 test pola `wyglad`.
- Karty i rejestr: #213, #215, #216, #219, #220.

Diff manifestów (artefakty CI): zmienione 14 plików — `index.html`, `kontakt.html`, `dla-firm`, `finanse`, `sprzedaz`,
`wdrozenia` (`.html` i `.html.md`), `llms.txt`, `llms-full.txt`, `api-static/facts.json`, `api-static/offerings.json`.
Dodanych i usuniętych 0; CSS, JS i wideo bez zmian. Inny wynik na hoście = stop.

## 3. Faza 0 — odczyt (po zgodzie)

1. `stat -c '%U:%G %a' /var/www/revagy.pl` = `root:root 755`; `current` → `releases/11337c3…`, manifest obecny.
2. Sumy: `revagy.pl.conf` = `4ffa5f6a…`, `snippets/revagy-naglowki.conf` = `7ff93e7d…`, Caddyfile = `945e3365…`.
   Różnica = stop.
3. `nginx -t`, `caddy validate`, `systemctl is-active caddy nginx docker`, wolne miejsce (06.12 było 3,2 GB).
4. Baseline HTTP z runbooka, nagłówki `https://revagy.pl/`, `https://stats.revagy.pl/`, `https://podglad.revagy.pl/`
   do pliku; skibilabs.pl, skoben.pl.

## 4. Faza 1 — artefakt

Pobranie na Windows, `sha256sum -c SHA256SUMS`, `gh attestation verify`, `scp` do `~/revagy-release/<NEW_SHA>/` razem
z blobami 2 plików nginx; **`chmod go-w` katalogu i plików operatora** (06.12 umask konta zatrzymał `wydanie.sh`);
na hoście sumy paczki, manifestu i blobów, rozpakowanie do `dist/`, zgodność `dist` z manifestem, diff manifestów
z sekcji 2.

## 5. Faza 2–3 — nginx i przełączenie

Backup: `revagy.pl.conf.bak-<UTC>`, `/etc/nginx/snippets/revagy-naglowki.conf.bak-<UTC>`, wydanie `11337c3` do
`~/revagy-backup/`. Instalacja obu plików (root:root 644), sumy z sekcji 1, `nginx -t` (bez reloadu). Potem jednym
łańcuchem:

```sh
sudo sh ~/revagy-release/11337c345aed5f72db2a992bf6c2ece6452a559e/wydanie.sh "$WORK/dist" \
  856bdebf2b0a706fd2a375bec58e77b68f17a333 11337c345aed5f72db2a992bf6c2ece6452a559e \
  "$WORK/revagy-dist-856bdebf2b0a706fd2a375bec58e77b68f17a333.manifest.sha256" \
  b370095ca789a96e3f1b5fab7fc10d757612b0748b531b16e874c24daf2c59f3 \
  && sudo nginx -t && sudo systemctl reload nginx
```

(`wydanie.sh` bez zmian, ta sama suma `b64675a9…`.) Błąd = przywrócenie obu plików z backupu bez reloadu, `nginx -t`,
raport. Po sukcesie `diff -qr dist current` = 0.

## 6. Kontrole po wydaniu (GET/HEAD)

1. `Strict-Transport-Security: max-age=63072000; includeSubDomains` (bez `preload`) na: `https://revagy.pl/`,
   stronie HTML, `/assets/css/styles.css?v=…`, 301 (`/agenci-ai`), 404, `http://` → https, `www`,
   `stats.revagy.pl/` (401), `stats.revagy.pl/logi/`, `stats.revagy.pl/matomo.js`, `podglad.revagy.pl/` (401).
   Jeden nagłówek HSTS w odpowiedzi (bez duplikatu z Caddy).
2. Sitemap: każdy `<loc>` `200` bez przekierowania; 301 jednym skokiem jak w T-20261206-040.
3. Pozostałe nagłówki `/` bez zmian względem Fazy 0 (poza HSTS).
4. Treść: segment „50–250” na 4 podstronach; etykieta „Ile osób pracuje w Waszej firmie?” na `/` i `/kontakt`;
   formularza nie wysyłamy.
5. Workflow „Kontrola produkcji” z testem dymnym (po #214 oczekiwane 512/512) i `check-produkcja.cjs`
   (porównuje z nowym `revagy-naglowki.conf`).
6. skibilabs.pl, skoben.pl jak w baseline (HSTS revagy.pl ich nie dotyczy).

## 7. Wycofanie

```sh
sudo cp -p /etc/nginx/sites-available/revagy.pl.conf.bak-<UTC> /etc/nginx/sites-available/revagy.pl.conf \
  && sudo cp -p /etc/nginx/snippets/revagy-naglowki.conf.bak-<UTC> /etc/nginx/snippets/revagy-naglowki.conf \
  && sudo nginx -t \
  && sudo sh ~/revagy-release/11337c345aed5f72db2a992bf6c2ece6452a559e/wydanie.sh --rollback \
     11337c345aed5f72db2a992bf6c2ece6452a559e 856bdebf2b0a706fd2a375bec58e77b68f17a333 \
  && sudo systemctl reload nginx
```

**Uwaga o HSTS:** wycofanie przywraca stary nagłówek, ale przeglądarki, które już zobaczyły `includeSubDomains`,
pamiętają go do 2 lat. Dla każdej subdomeny `revagy.pl` HTTP przestaje być możliwe w tych przeglądarkach. Tego nie da
się cofnąć z serwera (można tylko wysłać `max-age=0` i czekać na ponowne wejścia). To jedyny element wydania, który
nie jest w pełni odwracalny.

## 8. Zgoda właściciela (do napisania w wątku wydania)

„Zgoda na wydanie main 856bdeb na skibiai: podmiana revagy.pl.conf i revagy-naglowki.conf (HSTS includeSubDomains)
z nginx -t i reloadem.”

Bez SSH do tego czasu. Wydanie merge #223 zamiast `856bdeb` tylko na warunkach z sekcji 1, z podaniem SHA w raporcie.

## 9. Wykonanie (07.12.2026, czasy UTC)

Przed zgodą tylko odczyt z zewnątrz (08:41): HSTS `max-age=31536000` na `revagy.pl`, `www`, `stats`, `podglad`.
PR #223 scalony jako `92c36fd`: CI zielone, suma manifestu identyczna (`b370095c…`). Wydano `856bdeb`, bo ten SHA
jest w zdaniu zgody; treść strony identyczna.

**Faza 0 (08:43):** `/var/www/revagy.pl`, `releases/`, `manifests/` `root:root 755`; `current` → `releases/11337c3…`,
manifest obecny; `revagy.pl.conf` `4ffa5f6a…`, `revagy-naglowki.conf` `7ff93e7d…`, Caddyfile `945e3365…`,
`podglad.revagy.pl.conf` `420fe51a…` (bez zmian); `nginx -t`, `caddy validate` OK; `caddy`, `nginx`, `docker` `active`;
wolne 12 GB. Baseline nagłówków `/` i domen skibilabs.pl, skoben.pl, www.skoben.pl zapisany na hoście.

**Faza 1:** `SHA256SUMS` i `gh attestation verify` na Windows OK; `scp`; `chmod go-w` katalogu operatora; na hoście sumy
paczki, manifestu, `revagy.pl.conf` `c943e4e2…`, `revagy-naglowki.conf` `77702753…`, `wydanie.sh` `b64675a9…` OK;
`dist` 147 plików = manifest. Diff manifestów identyczny z sekcją 2 (14 zmienionych, 0 dodanych/usuniętych).

**Faza 2–3 (08:44:06):** backupy `revagy.pl.conf.bak-20261207T084406Z`, `snippets/revagy-naglowki.conf.bak-20261207T084406Z`,
`~/revagy-backup/release-11337c3…-20261207T084406Z.tar.gz`; oba pliki zainstalowane (root:root 644, sumy OK),
`nginx -t` OK; `wydanie.sh` + `nginx -t` + reload jednym łańcuchem, **08:44:07**. `current` →
`releases/856bdebf2b0a706fd2a375bec58e77b68f17a333`; `diff -qr dist current`: 0 różnic.

**Kontrole (observed_at 2026-12-07T09:44:27+01:00):**
- HSTS `max-age=63072000; includeSubDomains`, dokładnie 1 nagłówek, bez `preload`: `revagy.pl/` 200, `/kontakt.html`,
  `styles.css?v=84ed8751`, `/agenci-ai` 301, `/nie-istnieje` 404, `www.revagy.pl/` 301, `stats.revagy.pl/` 401,
  `stats.revagy.pl/logi/` 401, `stats.revagy.pl/matomo.js` 200, `podglad.revagy.pl/` 401.
  `http://revagy.pl/` 301 (Caddy) bez HSTS — tak jak przed wydaniem; HSTS po HTTP i tak jest ignorowany.
- Sitemap 28/28 `200` bez przekierowania; 301 jednym skokiem (`/agenci-ai`, `/kontakt`, poradnik, `/porownanie.html`,
  `/wiedza`, `/oferta.html`); `/nie-istnieje` 404, `/.git/config` 403, `security.txt` 200.
- Pozostałe nagłówki `/` identyczne jak przed wydaniem.
- Treść: „50–250” na `dla-firm`, `finanse`, `sprzedaz`; `wdrozenia`: „od 50 do 250 osób”; etykieta „Ile osób pracuje
  w Waszej firmie?” na `/` i `/kontakt.html`. Formularza nie wysyłano.
- skibilabs.pl 200, skoben.pl 200, www.skoben.pl 301: kody, skróty treści i nagłówki bez zmian względem odczytu sprzed
  wydania. `caddy`, `nginx`, `docker` `active`.
- „Kontrola produkcji” z testem dymnym: [run 47783213555](https://github.com/dskibickikono-lang/RevAGY/actions/runs/47783213555)
  `success` — nagłówki 33/33 (zgodne z nowym `revagy-naglowki.conf`), test dymny 512/512.

Wycofanie: sekcja 7 z `<UTC>` = `20261207T084406Z` (z zastrzeżeniem o HSTS w przeglądarkach).
