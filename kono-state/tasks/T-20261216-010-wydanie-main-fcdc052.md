---
id: T-20261216-010
title: Wydanie main fcdc052 na revagy.pl (jeden panel zgód, Lead CAPI tylko po zgodzie marketingowej), tylko paczka strony
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-12-16
updated: 2026-12-16
branch: agent/wydanie-main-fcdc052
base: main (fcdc052)
depends_on: T-20261213-030 (wydanie 7b92834), T-20261214-010 (pakiet 14.12), T-20261208-030 (bramka f02c324), D-075, PR #263, #284–#287
sha: fcdc052
---

# T-20261216-010 — plan wydania `main` fcdc052 na produkcję

**Stan: wdrożone 16.12.2026, 13:57:19 CET.** Zgoda właściciela w wątku wydania 16.12.2026 13:56 CET (zdanie z sekcji 7).
Przebieg i wyniki: sekcja 8. Zlecenie właściciela 16.12.2026 13:43 CET: „Scalony / Wydawaj”. Procedura jak T-20261213-030:
**bez zmian nginx**, między `7b92834` a `fcdc052` nic w `deploy/`.

## 1. Co wydajemy

| Pole | Wartość |
|---|---|
| `NEW_SHA` | `fcdc052dfbf98aa9776961e9182f5e4814d0f9cd` (merge PR #287, głowa `main`) |
| `OLD_SHA` | `7b928342676cf97725d641923ffc17cd20e55cc4` (T-20261213-030, wdrożone 14.12.2026 00:13 CET) — potwierdzenie w Fazie 0 |
| CI | [run 49798700982](https://github.com/dskibickikono-lang/RevAGY/actions/runs/49798700982) (`push`): `success` (zakres, build/testy/artefakt, atestacja) |
| Artefakt | `revagy-dist-fcdc052dfbf98aa9776961e9182f5e4814d0f9cd` (ważny do 15.01.2027), `SHA256SUMS` sprawdzone na Windows |
| Manifest | 216 plików, `3639b562ba5bfeddd2b9bc7b83fd7a4dafd3d9e23c61571f671a515ee0ad4c8b` |
| Paczka `.tar.gz` | `31992b0a5e308ff54e00c2c270100f550712e7a8c71ee28c1330347209352352` |
| Piksel Meta | `data-meta-piksel="2699529653836588"` w 52/52 HTML |
| Wersja informacji przy formularzu | **`revagy-2026-12-v1` → `revagy-2026-11-v1`** (#263, D-075: Meta poza odbiorcami formularza) |
| Bramka | `forms-gateway` `f02c324` na hoście (T-20261208-030): krok `capi` z PR #14 pomija Lead bez `event_id`; w tabeli `notice_versions` aktywne `revagy-2026-11-v1` i `revagy-2026-12-v1` (stan z 08.12, **do potwierdzenia w Fazie 0**, inaczej 409 `notice_outdated`) |
| nginx (`dca64ef1…`, `0e527c32…`), `wydanie.sh` (`b64675a9…`), Caddy | bez zmian — Faza 0 tylko sprawdza sumy |

Nie wchodzi (otwarte): #226. #283 to karta poprzedniego wydania.

## 2. Zakres `7b92834` → `fcdc052`

- #263 (D-075): `kontakt.js` dołącza pola CAPI (`event_id`, `event_source_url`, `fbp`, `fbc`) do `POST /api/kontakt`
  tylko przy ważnej zgodzie marketingowej; bez niej bramka nie wysyła Lead do Meta. Informacja przy formularzu
  `revagy-2026-11-v1` (bez Meta w odbiorcach). Polityka prywatności zaktualizowana.
- #286 (#261, #94, #112): jeden panel „Prywatność i pomiar” (statystyki + pomiar reklam Meta, oba domyślnie puste,
  opisy pod „Szczegóły”); zgoda `revagy-zgoda-meta` `{wersja: "2026-12", data}` wygasa po 365 dniach lub przy zmianie
  wersji; `clarity.js` bez własnej kopii konfiguracji; `styles.css` (panel).
- #285, #287: testy JS i podział testu dymnego (bez wpływu na `dist`). #284: karty.

Diff manifestów (artefakty CI): **58 zmienionych, 0 dodanych, 0 usuniętych.** Treść: `assets/js/{analytics,clarity,kontakt}.js`,
`assets/css/styles.css`, `polityka-prywatnosci.html.md`, `llms-full.txt`; wszystkie 52 HTML (nowe `?v=` skryptów i stylów,
w `index.html`/`kontakt.html` wersja informacji, w polityce treść). Bez zmian: obrazy, wideo, `sitemap.xml`. Inny
wynik na hoście = stop.

## 3. Faza 0 — odczyt (po zgodzie)

1. `/var/www/revagy.pl`, `releases/`, `manifests/` = `root:root 755`; `current` → `releases/7b92834…`, manifest `0316c0d4…`.
2. Sumy `revagy.pl.conf` = `dca64ef1…`, `revagy-naglowki.conf` = `0e527c32…`, Caddyfile = `945e3365…`. Różnica = stop.
3. `nginx -t`, `caddy validate`, `systemctl is-active caddy nginx docker forms-gateway`, wolne miejsce, bramka `/v1/health` 200.
4. **Bramka:** `git -C /opt/forms-gateway rev-parse --short HEAD` = `f02c324` (albo nowszy z PR #14);
   `sudo sqlite3 -readonly /var/lib/forms-gateway/gateway.sqlite3 'select * from notice_versions'` (tylko ta tabela):
   `revagy-2026-11-v1` aktywna. Brak = **stop** (wydanie dałoby 409 na formularzu).
5. Nagłówki `https://revagy.pl/` do pliku; skibilabs.pl, skoben.pl.

## 4. Faza 1–2 — artefakt i przełączenie

Artefakt z CI, `gh attestation verify`, `scp` do `~/revagy-release/<NEW_SHA>/` z `wydanie.sh`, `chmod go-w`; na hoście
sumy, `dist` = manifest, diff z sekcji 2. Backup wydania `7b92834` do `~/revagy-backup/`. Przełączenie bez reloadu nginx:

```sh
sudo sh ~/revagy-release/fcdc052dfbf98aa9776961e9182f5e4814d0f9cd/wydanie.sh "$WORK/dist" \
  fcdc052dfbf98aa9776961e9182f5e4814d0f9cd 7b928342676cf97725d641923ffc17cd20e55cc4 \
  "$WORK/revagy-dist-fcdc052dfbf98aa9776961e9182f5e4814d0f9cd.manifest.sha256" \
  3639b562ba5bfeddd2b9bc7b83fd7a4dafd3d9e23c61571f671a515ee0ad4c8b
```

## 5. Kontrole po wydaniu (GET/HEAD i przeglądarka bez wysyłki)

1. `/` i `/kontakt.html`: `revagy-2026-11-v1` przy formularzu; nowe `?v=` dla `analytics.js`, `clarity.js`,
   `kontakt.js`, `styles.css` — każdy `200`; piksel obecny.
2. Panel zgód (Playwright na Windows, `/` i `/kontakt.html`): bez decyzji, „Odrzucam”, tylko statystyki — **0 żądań**
   do `facebook.net`/`facebook.com` i 0 POST `/api/capi/pageview`; Matomo/Clarity tylko po zgodzie na statystyki.
3. Sitemap 51/51 `200`; 301 jednym skokiem bez zmian; nagłówki `/` identyczne jak w Fazie 0 (1× HSTS).
4. Workflow „Kontrola produkcji” z testem dymnym. **Formularza nie wysyłamy** (zgłoszenie testowe tylko za osobną zgodą).
5. Bramka `/v1/health` 200; skibilabs.pl, skoben.pl bez zmian.

## 6. Wycofanie (do `7b92834`)

```sh
sudo sh ~/revagy-release/fcdc052dfbf98aa9776961e9182f5e4814d0f9cd/wydanie.sh --rollback \
  7b928342676cf97725d641923ffc17cd20e55cc4 fcdc052dfbf98aa9776961e9182f5e4814d0f9cd
```

Bez nginx, bez reloadu. Stara strona wysyła `revagy-2026-12-v1`, też aktywną w bramce. Uwaga: zgody zapisane w nowym
panelu (`revagy-zgoda-meta`) zostają w przeglądarkach; stara strona ich nie czyta i pokaże swoje banery.

## 7. Zgoda właściciela (do napisania w wątku wydania)

„Zgoda na wydanie main fcdc052 na skibiai: tylko paczka strony przez wydanie.sh, bez zmian nginx.”

Faza 0 obejmuje tylko odczyt bramki (wersja i tabela `notice_versions`, bez zmian).

## 8. Wykonanie (16.12.2026, czasy UTC)

**Faza 0 (12:56–12:57):** `/var/www/revagy.pl`, `releases/`, `manifests/` `root:root 755`; `current` → `releases/7b92834…`,
manifest bieżący `0316c0d4…` zgodny; sumy `revagy.pl.conf`, `revagy-naglowki.conf`, Caddyfile zgodne; `nginx -t`,
`caddy validate` OK; `caddy`, `nginx`, `docker`, `forms-gateway` `active`; wolne 19 GB; bramka `/v1/health` 200.
**Bramka (tylko odczyt):** `/opt/forms-gateway` nie jest repozytorium git, więc wersji kodu nie dało się odczytać przez
`git` (`null`, powód: brak `.git` na hoście; wg T-20261208-030 od 08.12 działa `f02c324` z PR #14). Tabela
`notice_versions` (`sqlite3 -readonly`): `revagy-2026-11-v1` `withdrawn=0`, bez `accept_until` (aktywna),
`revagy-2026-12-v1` aktywna, `revagy-2026-11-draft1` wycofana. Bramka przyjmuje wersję po nazwie (`intake.py`,
`accepted_notice`), a tekst `revagy-2026-11-v1` w `kontakt.ts` jest identyczny jak w wydaniu `61f24f9`, które już go wysyłało.

**Faza 1–2:** `SHA256SUMS` i `gh attestation verify` na Windows OK; `scp`; `chmod go-w`; na hoście sumy paczki, manifestu
(`3639b562…`) i `wydanie.sh` OK; `dist` 216 plików = manifest; diff: 58 zmienionych, 0 dodanych/usuniętych, bez obrazów,
wideo, `app.js`/`nav.js`/`wejscie.js` i `sitemap.xml`. Backup `~/revagy-backup/release-7b92834…-20261216T125718Z.tar.gz`.
`wydanie.sh` **12:57:19**: `current` → `releases/fcdc052dfbf98aa9776961e9182f5e4814d0f9cd`; `diff -qr dist current`:
0 różnic. Nginx bez zmian i bez reloadu.

**Kontrole (observed_at 2026-12-16T13:57:46+01:00):**
- `/` i `/kontakt.html`: `revagy-2026-11-v1` przy formularzu, piksel obecny; `styles.css?v=dde03677`,
  `analytics.js?v=cfe26412`, `clarity.js?v=4893d6fc`, `kontakt.js?v=a72aa4eb` — `200`. `analytics.js` z
  `revagy-zgoda-meta`; polityka ze zdaniem o 12 miesiącach.
- Panel zgód (Playwright na Windows, świeży profil, `/` i `/kontakt.html`): bez decyzji i „Odrzucam” — 0 żądań do
  `facebook.*`, 0 `/api/capi/`, 0 Matomo, 0 Clarity. Tylko „Statystyki odwiedzin” + „Zapisz”: `revagy-zgoda-marketing`
  = `nie`, `revagy-zgoda-meta` = `{wersja: "2026-12"}`, 0 żądań do Meta i CAPI, Matomo i Clarity działają.
  (Pierwszy przebieg skryptu kliknął przycisk akceptacji wszystkiego zamiast „Zapisz” i pokazał żądania do Meta —
  to zgodne z wyborem „wszystko”, nie błąd strony.)
- Sitemap 51/51 `200`; 301 jednym skokiem bez zmian; nagłówki `/` identyczne jak przed wydaniem, 1× HSTS;
  bramka `/v1/health` 200; skibilabs.pl, skoben.pl, www.skoben.pl bez zmian.
- „Kontrola produkcji” z testem dymnym: [run 49802201343](https://github.com/dskibickikono-lang/RevAGY/actions/runs/49802201343)
  `success`, nagłówki 33/33, test dymny 526/527, 0 błędów, 1 pominięty (submit `kontakt.js` z atrapą bramki, tylko
  lokalnie). Formularza nie wysyłano, więc przyjęcie `revagy-2026-11-v1` przez bramkę na żywo nie jest sprawdzone
  zgłoszeniem (tylko odczyt tabeli).

Wycofanie: sekcja 6.
