---
id: T-20261218-010
title: Wydanie main 8f3cbda na revagy.pl (nginx gzip i cache matomo.js, zakładki na głównej, porządki), paczka + revagy.pl.conf
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-12-18
updated: 2026-12-18
branch: agent/wydanie-main-8f3cbda
base: main (5f7bf66)
depends_on: T-20261216-010 (wydanie fcdc052), T-20261217-042 (nagłówki #91; dawniej -040), T-20261217-125 (zakładki), T-20261217-010…021 (noc), PR #289–#310
sha: 8f3cbda
---

# T-20261218-010 — plan wydania `main` 8f3cbda na produkcję

**Stan: wdrożone 18.12.2026, 00:58:32 CET.** Zgoda właściciela w wątku wydania 18.12.2026 00:57 CET (zdanie z sekcji 7).
Przebieg i wyniki: sekcja 8. Zlecenie właściciela 18.12.2026 00:49 CET: „Tak” (przygotować wydanie main). Procedura jak
T-20261206-070: paczka przez `wydanie.sh` **oraz podmiana `revagy.pl.conf`** z `nginx -t` i reloadem jednym łańcuchem.

## 1. Co wydajemy

| Pole | Wartość |
|---|---|
| `NEW_SHA` | `8f3cbda87db1c7cd2894b115cb8cec4d50073e47` (merge PR #310) |
| `OLD_SHA` | `fcdc052dfbf98aa9776961e9182f5e4814d0f9cd` (T-20261216-010, wdrożone 16.12.2026 13:57 CET) — potwierdzenie w Fazie 0 |
| CI | [run 50130713239](https://github.com/dskibickikono-lang/RevAGY/actions/runs/50130713239) (`push`): `success` (zakres, build/testy/artefakt, atestacja) |
| Artefakt | `revagy-dist-8f3cbda87db1c7cd2894b115cb8cec4d50073e47` (ważny do 16.01.2027), 4 pliki (z `wydanie-<SHA>.sh`, #95), `SHA256SUMS` sprawdzone na Windows |
| Manifest | 216 plików, `bcac1e0253b2b2bad6544027045314e350e392904730eb86612f92678cfb2c6a` |
| Paczka `.tar.gz` | `32ae0cbe34e3015b3d5f8dc33c6d16c4ec5ad5c40347fad1071cc5650983b64d` |
| `wydanie-<SHA>.sh` | `b64675a9…0980` (bez zmian względem poprzednich wydań) |
| `revagy.pl.conf` | `dca64ef1…4212` (ma być na hoście) → `e0a267b8d48148e431536975324aa055ce8e46a7b436021c4361f9d48e44e440` |
| `revagy-naglowki.conf` | bez zmian, `0e527c32…` |
| Piksel Meta / wersja informacji | 52/52 HTML; `revagy-2026-11-v1` (bez zmian) |
| Caddy, Docker/Matomo, fail2ban, bramka | **bez zmian w tym wydaniu** (zmiany hosta z #308 wykonane osobno 17.12, T-20261217-060; wzorzec Caddy w repo opisuje stan hosta) |

Głowa `main` to `5f7bf66` (#309, tylko karta `T-20261217-118`); CI go pomija, treść = `8f3cbda`. Nie wchodzi: #226.

## 2. Zakres `fcdc052` → `8f3cbda`

**nginx (#304, #91):** `gzip_comp_level 5` (pomiar 17.12: `styles.css` 21,0 → 16,7 KB, HTML głównej 19,0 → 16,3 KB);
`Cache-Control: public, max-age=86400` dla `stats.revagy.pl/matomo.js`.

**Strona:** #310 zakładki „Model współpracy” na głównej jako ARIA tabs (strzałki, Home/End; `app.js`, zrzuty 0 px
różnicy); #302 maska Clarity; #291 dane filmów; #292–#300 porządki (układy, UTM wspólne, plakaty, typy, lint);
#307 jedno źródło treści oferty; #305 skrypt wydania w artefakcie (#95).
**Tylko repo/CI/host-docs:** #289, #290, #301, #303, #306, #308 (HOST.md, fail2ban, compose Matomo — na hoście osobno), #309.

Diff manifestów (artefakty CI): **55 zmienionych, 0 dodanych, 0 usuniętych.** `assets/js/{analytics,app,wejscie}.js`
oraz 52 HTML (nowe `?v=` skryptów, atrybuty zakładek na `index.html`, drobne zmiany znaczników). Bez zmian: CSS,
lustra `.md`, `llms*.txt`, `sitemap.xml`, obrazy, wideo. Inny wynik na hoście = stop.

## 3. Faza 0 — odczyt (po zgodzie)

1. `/var/www/revagy.pl`, `releases/`, `manifests/` = `root:root 755`; `current` → `releases/fcdc052…`, manifest `3639b562…`.
2. Sumy: `revagy.pl.conf` = `dca64ef1…`, `revagy-naglowki.conf` = `0e527c32…`, Caddyfile do raportu (po 17.12 może
   się różnić od `945e3365…` — tylko zapis, bez stopu, bo Caddy nie jest zmieniany). Różnica w plikach nginx = stop.
3. `nginx -t`, `caddy validate`, `systemctl is-active caddy nginx docker forms-gateway`, wolne miejsce, bramka 200.
4. Nagłówki i rozmiar gzip `/` oraz `styles.css`, nagłówki `stats.revagy.pl/matomo.js` do pliku; skibilabs.pl, skoben.pl.

## 4. Faza 1–3 — artefakt, nginx, przełączenie

Artefakt z CI, `gh attestation verify`, `scp` do `~/revagy-release/<NEW_SHA>/` z blobem `revagy.pl.conf`, `chmod go-w`;
na hoście sumy (w tym `wydanie-<SHA>.sh`), `dist` = manifest, diff z sekcji 2. Backup
`revagy.pl.conf.bak-<UTC>` i wydania `fcdc052` do `~/revagy-backup/`. Instalacja vhosta (root:root 644), suma,
`nginx -t` (bez reloadu). Potem jednym łańcuchem:

```sh
sudo sh ~/revagy-release/8f3cbda87db1c7cd2894b115cb8cec4d50073e47/wydanie-8f3cbda87db1c7cd2894b115cb8cec4d50073e47.sh \
  "$WORK/dist" 8f3cbda87db1c7cd2894b115cb8cec4d50073e47 fcdc052dfbf98aa9776961e9182f5e4814d0f9cd \
  "$WORK/revagy-dist-8f3cbda87db1c7cd2894b115cb8cec4d50073e47.manifest.sha256" \
  bcac1e0253b2b2bad6544027045314e350e392904730eb86612f92678cfb2c6a \
  && sudo nginx -t && sudo systemctl reload nginx
```

Błąd = przywrócenie vhosta z backupu bez reloadu, `nginx -t`, raport.

## 5. Kontrole po wydaniu (GET/HEAD)

1. Gzip: `/` i `styles.css` z `Accept-Encoding: gzip` mniejsze niż w Fazie 0 (oczekiwane ok. 16 KB);
   `stats.revagy.pl/matomo.js` ma `Cache-Control: public, max-age=86400`, HSTS i `noindex` jak wcześniej.
2. `/`: zakładki z `role="tab"`, `aria-controls`; nowe `?v=` `app.js`, `analytics.js`, `wejscie.js` `200`.
3. Sitemap 51/51 `200`; 301 jednym skokiem; nagłówki `/` poza `Content-Length` identyczne jak w Fazie 0 (1× HSTS).
4. Workflow „Kontrola produkcji” z testem dymnym. Formularza nie wysyłamy.
5. Bramka `/v1/health` 200; skibilabs.pl, skoben.pl bez zmian.

## 6. Wycofanie (do `fcdc052`)

```sh
sudo cp -p /etc/nginx/sites-available/revagy.pl.conf.bak-<UTC> /etc/nginx/sites-available/revagy.pl.conf \
  && sudo nginx -t \
  && sudo sh ~/revagy-release/8f3cbda87db1c7cd2894b115cb8cec4d50073e47/wydanie-8f3cbda87db1c7cd2894b115cb8cec4d50073e47.sh \
     --rollback fcdc052dfbf98aa9776961e9182f5e4814d0f9cd 8f3cbda87db1c7cd2894b115cb8cec4d50073e47 \
  && sudo systemctl reload nginx
```

W pełni odwracalne.

## 7. Zgoda właściciela (do napisania w wątku wydania)

„Zgoda na wydanie main 8f3cbda na skibiai: paczka strony przez wydanie.sh oraz podmiana revagy.pl.conf z nginx -t i reloadem.”

## 8. Wykonanie (17.12.2026, czasy UTC)

**Faza 0 (23:58):** `/var/www/revagy.pl`, `releases/`, `manifests/` `root:root 755`; `current` → `releases/fcdc052…`,
manifest bieżący `3639b562…` zgodny; `revagy.pl.conf` `dca64ef1…` i `revagy-naglowki.conf` `0e527c32…` zgodne;
Caddyfile `7f07b5e9…` (inny niż `945e3365…` z 16.12 — zmiana Caddy z 17.12, T-20261217-060; tylko zapis, Caddy nie
zmieniany); `nginx -t`, `caddy validate` OK; `caddy`, `nginx`, `docker`, `forms-gateway` `active`; wolne 9,9 GB (87%);
bramka 200. Przed: gzip `/` 19 047 B, `styles.css` 21 042 B; `stats.revagy.pl/matomo.js` bez `Cache-Control`.

**Faza 1–3:** `SHA256SUMS` i `gh attestation verify` na Windows OK; `scp`; `chmod go-w`; na hoście sumy paczki, manifestu
(`bcac1e02…`), `wydanie-<SHA>.sh` (`b64675a9…`) i bloba vhosta (`e0a267b8…`) OK; `dist` 216 plików = manifest; diff:
55 zmienionych, 0 dodanych/usuniętych, bez CSS, luster, `llms`, `sitemap`, obrazów. Backupy
`/etc/nginx/sites-available/revagy.pl.conf.bak-20261217T235830Z` i
`~/revagy-backup/release-fcdc052…-20261217T235830Z.tar.gz`. Nowy vhost (root:root 644, suma OK), `nginx -t` OK;
`wydanie-<SHA>.sh` + `nginx -t` + reload jednym łańcuchem **23:58:32**: `current` →
`releases/8f3cbda87db1c7cd2894b115cb8cec4d50073e47`; `diff -qr dist current`: 0 różnic.

**Kontrole (observed_at 2026-12-18T00:58:53+01:00):**
- Gzip po: `/` 16 378 B (−14%), `styles.css?v=…` 16 744 B (−20%), zgodnie z pomiarem z #304.
- `stats.revagy.pl/matomo.js`: `200`, `Cache-Control: public, max-age=86400`, HSTS i `noindex` bez zmian.
- `/`: 2× `role="tab"`, `role="tabpanel"`, `aria-controls`; `app.js?v=6518ec51` i `analytics.js?v=20a50eff` `200`;
  piksel i `revagy-2026-11-v1` bez zmian.
- Sitemap 51/51 `200`; 301 jednym skokiem bez zmian; nagłówki `/` identyczne jak przed wydaniem, 1× HSTS;
  bramka 200; skibilabs.pl, skoben.pl, www.skoben.pl bez zmian; usługi `active`.
- „Kontrola produkcji” z testem dymnym: [run 50188094995](https://github.com/dskibickikono-lang/RevAGY/actions/runs/50188094995)
  `success`, nagłówki 33/33, test dymny 526/527, 0 błędów, 1 pominięty (submit `kontakt.js` z atrapą bramki, tylko
  lokalnie). Formularza nie wysyłano.
- Do obserwacji: wolne miejsce na `/` 9,9 GB (87%), mniej niż przy poprzednich wydaniach (19–23 GB).

Wycofanie: sekcja 6 z `<UTC>` = `20261217T235830Z`.
