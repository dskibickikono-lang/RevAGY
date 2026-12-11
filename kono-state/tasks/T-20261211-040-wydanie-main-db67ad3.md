---
id: T-20261211-040
title: Wydanie main db67ad3 na revagy.pl (pkt 3b: 9 kolejnych wpisów Wiedzy), tylko paczka strony
channel: pm-local
requested_by: owner
status: plan-do-akceptacji
created: 2026-12-11
updated: 2026-12-11
branch: agent/wydanie-main-db67ad3
base: main (db67ad3)
depends_on: T-20261211-020 (wydanie 7c3fb87), pkt 3b (PR #254–#258)
sha: db67ad3
---

# T-20261211-040 — plan wydania `main` db67ad3 na produkcję

**Stan: plan do akceptacji. Bez SSH (także Fazy 0) i bez zmian na hoście** do pisemnej zgody właściciela w wątku
wydania (sekcja 7). Zlecenie właściciela 11.12.2026 20:23 CET: „Tak” (wydać całą serię po merge #258). Procedura jak
T-20261211-020: **bez zmian nginx**, między `7c3fb87` a `db67ad3` nic w `deploy/`.

## 1. Co wydajemy

| Pole | Wartość |
|---|---|
| `NEW_SHA` | `db67ad3ba8ee2157b83f25c5cd737655e373b0ee` (merge PR #258, głowa `main`) |
| `OLD_SHA` | `7c3fb87dc906698782e85a5e77ea134ad904973b` (T-20261211-020, wdrożone 11.12.2026 16:16 CET) — potwierdzenie w Fazie 0 |
| CI | [run 48857640414](https://github.com/dskibickikono-lang/RevAGY/actions/runs/48857640414) (`push`): `success` (zakres, build/testy/artefakt, atestacja) |
| Artefakt | `revagy-dist-db67ad3ba8ee2157b83f25c5cd737655e373b0ee` (ważny do 10.01.2027), `SHA256SUMS` sprawdzone na Windows |
| Manifest | 216 plików, `9fa39839dff63c62b7f1918f7d629cf60294d3e8114de9226d74eab7b9dd190b` |
| Paczka `.tar.gz` | `a2c4c06b29916c8b67a4b23eca26e8854389a9937bb1af27e7a76f2fd3fab02d` |
| Piksel Meta | `data-meta-piksel="2699529653836588"` w 52/52 HTML |
| nginx (`dca64ef1…`, `0e527c32…`), `wydanie.sh` (`b64675a9…`), bramka, Caddy | bez zmian — Faza 0 tylko sprawdza sumy |

Nie wchodzi: #226 (otwarte). #242 (plan monitoringu i DNS) to tylko notatki w `kono-state/`.

## 2. Zakres `7c3fb87` → `db67ad3`

- #255–#258 (pkt 3b): 9 nowych wpisów `/wiedza/`: `uzgodnienia-bankowe-bez-recznego-parowania`, `oferta-z-danych-crm`,
  `przygotowanie-do-wdrozenia-automatyzacji`, `utrzymanie-automatyzacji-po-wdrozeniu`, `raport-zmianowy-bez-przepisywania`,
  `agent-ai-w-back-office`, `api-plik-czy-baza-danych`, `offboarding-pracownika`,
  `umowa-powierzenia-z-wykonawca-automatyzacji` (każdy z lustrem `.md` i obrazem OG `.jpg`).
- Powiązania: linki w 10 istniejących wpisach i 7 hubach (z lustrami `.md`), bloki poradników na 7 stronach usług,
  listing `wiedza.html`, `rss.xml`, `sitemap.xml` (42 → 51), `llms*.txt`, `api-static`, `.well-known`, `openapi.json`.
- #254: plan wpisów; `tools/rejestr-twierdzen.json` (3 wiersze, bez wpływu na `dist`).

Diff manifestów (artefakty CI): **75 pozycji: 48 zmienionych, 27 dodanych, 0 usuniętych.** Dodane: 9 × (`.html`,
`.html.md`) i 9 obrazów `assets/img/wiedza/*.jpg` (razem 900 KB). Bez zmian: `index.html`, `kontakt.html`, CSS, JS,
wideo. Inny wynik na hoście = stop.

## 3. Faza 0 — odczyt (po zgodzie)

1. `/var/www/revagy.pl`, `releases/`, `manifests/` = `root:root 755`; `current` → `releases/7c3fb87…`, manifest `f4762b1e…`.
2. Sumy `revagy.pl.conf` = `dca64ef1…`, `revagy-naglowki.conf` = `0e527c32…`, Caddyfile = `945e3365…`. Różnica = stop.
3. `nginx -t`, `caddy validate`, `systemctl is-active caddy nginx docker`, wolne miejsce, bramka `/v1/health` 200.
4. Nagłówki `https://revagy.pl/` do pliku; skibilabs.pl, skoben.pl.

## 4. Faza 1–2 — artefakt i przełączenie

Artefakt z CI, `gh attestation verify`, `scp` do `~/revagy-release/<NEW_SHA>/` z `wydanie.sh`, `chmod go-w`; na hoście
sumy, `dist` = manifest, diff z sekcji 2. Backup wydania `7c3fb87` do `~/revagy-backup/`. Przełączenie bez reloadu nginx:

```sh
sudo sh ~/revagy-release/db67ad3ba8ee2157b83f25c5cd737655e373b0ee/wydanie.sh "$WORK/dist" \
  db67ad3ba8ee2157b83f25c5cd737655e373b0ee 7c3fb87dc906698782e85a5e77ea134ad904973b \
  "$WORK/revagy-dist-db67ad3ba8ee2157b83f25c5cd737655e373b0ee.manifest.sha256" \
  9fa39839dff63c62b7f1918f7d629cf60294d3e8114de9226d74eab7b9dd190b
```

## 5. Kontrole po wydaniu (GET/HEAD)

1. Sitemap: 51 adresów, każdy `200` bez przekierowania.
2. 9 nowych wpisów: `200`, bez `noindex`, lustro `.md` `text/markdown`, obraz OG `200 image/jpeg`, piksel.
3. `/wiedza/rss.xml` `200` z nowymi wpisami; `/llms.txt` `200`.
4. Strona główna i sekcja „Z bloga” bez zmian; 301 jednym skokiem bez zmian; nagłówki `/` identyczne jak w Fazie 0.
5. Workflow „Kontrola produkcji” z testem dymnym. Formularza nie wysyłamy.
6. Bramka `/v1/health` 200; skibilabs.pl, skoben.pl bez zmian.

## 6. Wycofanie (do `7c3fb87`)

```sh
sudo sh ~/revagy-release/db67ad3ba8ee2157b83f25c5cd737655e373b0ee/wydanie.sh --rollback \
  7c3fb87dc906698782e85a5e77ea134ad904973b db67ad3ba8ee2157b83f25c5cd737655e373b0ee
```

Bez nginx, bez reloadu. Po wycofaniu 9 nowych adresów daje 404 (nie były wcześniej publiczne).

## 7. Zgoda właściciela (do napisania w wątku wydania)

„Zgoda na wydanie main db67ad3 na skibiai: tylko paczka strony przez wydanie.sh, bez zmian nginx.”
