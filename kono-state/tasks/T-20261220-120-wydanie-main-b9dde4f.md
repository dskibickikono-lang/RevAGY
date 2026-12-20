---
id: T-20261220-120
title: Wydanie main b9dde4f na revagy.pl (strony wdrożeń /wdrozenia/<slug>.html), tylko paczka strony
channel: pm-local
requested_by: owner
status: plan-do-akceptacji
created: 2026-12-20
updated: 2026-12-20
branch: agent/wydanie-main-b9dde4f
base: main (0b2eced)
depends_on: T-20261220-090 (wydanie 3617b50), PR #410 (#314)
sha: b9dde4f
---

# T-20261220-120 — plan wydania `main` b9dde4f na produkcję

**Stan: plan do akceptacji. Bez SSH (także Fazy 0) i bez zmian na hoście** do pisemnej zgody właściciela w wątku
wydania (sekcja 7). Zlecenie właściciela 20.12.2026 18:28 CET: „scalone można wdrażać”. **Bez zmian nginx:** PR #413
i #415 (nagłówki izolacji, CSP Report-Only, brotli) oraz #414 (blog) są jeszcze otwarte i nie wchodzą.

## 1. Co wydajemy

| Pole | Wartość |
|---|---|
| `NEW_SHA` | `b9dde4f47d6baba65e4f5f08bdb1c1f3c9417b56` (merge PR #410) |
| `OLD_SHA` | `3617b50cd7e1bee1a11b2c6518b51f821667acfc` (T-20261220-090, wdrożone 20.12.2026 14:36 CET) — potwierdzenie w Fazie 0 |
| CI | [run 50654305740](https://github.com/dskibickikono-lang/RevAGY/actions/runs/50654305740) (`push`): `success` (Gitleaks, zakres, build/testy/artefakt, atestacja, „CI gotowe”) |
| Artefakt | `revagy-dist-b9dde4f47d6baba65e4f5f08bdb1c1f3c9417b56` (ważny do 19.01.2027), 4 pliki z `wydanie-<SHA>.sh` |
| Manifest | 255 plików, `30248f1466eae66c2336c9ea2e52df52a234d3918b607b7320d367aaa25b3780` |
| Paczka `.tar.gz` | `b53d4c9c6d0d859fcd7db0684bcb2a3566aac56768e2c5b4131e949255e92198` |
| `wydanie-<SHA>.sh` | `b64675a9…0980` (bez zmian) |
| Piksel / wersja informacji | 66/66 HTML; `revagy-2026-11-v1` (bez zmian) |
| nginx (`revagy.pl.conf` `1c864e42…`, `revagy-naglowki.conf` `0e527c32…`), `revagy-mcp`, bramka, Caddy | bez zmian |

Głowa `main` to `0b2eced`; commity po `b9dde4f` (#409, #411, #412) zmieniają tylko `kono-state/` — treść strony = `b9dde4f`.

## 2. Zakres `3617b50` → `b9dde4f`

- #410 (#314): 9 nowych stron `/wdrozenia/<slug>.html` i lista `/wdrozenia.html` z filtrem działów; `podstrony.css`.
  7 stron w indeksie (z lustrem `.md`, w mapie strony), 2 celowo z `noindex` i poza mapą:
  `lead-i-crm-z-komunikatora`, `zapytanie-u-handlowca-z-regionu`.
- Dane dla AI: `case-studies.json`, `facts.json`, `offerings.json`, `.well-known/*`, `openapi.json`, `llms*.txt`, lustra `.md`.

Diff manifestów: **88 pozycji: 72 zmienione, 16 dodanych (9 HTML + 7 luster), 0 usuniętych.** Sitemap 56 → 63.
Bez zmian: JS, `styles.css`, obrazy, wideo. Inny wynik na hoście = stop.

**Skutek uboczny (do poprawki w nginx, osobny PR):** powstaje katalog `/wdrozenia/`. Dziś `/wdrozenia` (bez `.html`)
daje `301 → /wdrozenia.html`; po wydaniu `try_files $uri/` trafi w katalog bez `index.html`, więc `/wdrozenia` i
`/wdrozenia/` dadzą najpewniej **403**. Dla `/wiedza` jest to rozwiązane regułami `location = /wiedza` i `= /wiedza/`
(D-066); dla `/wdrozenia` potrzebne analogiczne dwie linie w `revagy.pl.conf`. Strony `.html` i lista działają normalnie.
Sprawdzam to po wydaniu i zgłaszam do poprawki.

## 3. Faza 0 — odczyt (po zgodzie)

1. `/var/www/revagy.pl`, `releases/`, `manifests/` = `root:root 755`; `current` → `releases/3617b50…`, manifest `c2eccc72…`.
2. Sumy `revagy.pl.conf` = `1c864e42…`, `revagy-naglowki.conf` = `0e527c32…`. Różnica = stop.
3. `nginx -t`, `caddy validate`, `systemctl is-active caddy nginx docker forms-gateway revagy-mcp`, wolne miejsce
   (po 20.12 14:36: 14 GB), bramka 200.
4. Nagłówki `/` do pliku; skibilabs.pl, skoben.pl.

## 4. Faza 1–2 — artefakt i przełączenie

Artefakt z CI, `gh attestation verify`, `scp`, `chmod go-w`; na hoście sumy, `dist` = manifest, diff z sekcji 2.
Backup wydania `3617b50`. Przełączenie bez reloadu nginx:

```sh
sudo sh ~/revagy-release/b9dde4f47d6baba65e4f5f08bdb1c1f3c9417b56/wydanie-b9dde4f47d6baba65e4f5f08bdb1c1f3c9417b56.sh \
  "$WORK/dist" b9dde4f47d6baba65e4f5f08bdb1c1f3c9417b56 3617b50cd7e1bee1a11b2c6518b51f821667acfc \
  "$WORK/revagy-dist-b9dde4f47d6baba65e4f5f08bdb1c1f3c9417b56.manifest.sha256" \
  30248f1466eae66c2336c9ea2e52df52a234d3918b607b7320d367aaa25b3780
```

## 5. Kontrole po wydaniu

1. 9 stron `/wdrozenia/<slug>.html` `200`; 7 bez `noindex` z lustrem `.md` (`noindex` w nagłówku, canonical), 2 z `noindex`;
   `/wdrozenia.html` z filtrem; nowe `podstrony.css?v=` `200`.
2. Sitemap 63/63 `200`; `/wdrozenia`, `/wdrozenia/` — zapis kodu (oczekiwane 403, zgłoszenie do poprawki).
3. Nagłówki `/` jak w Fazie 0 (1× HSTS); MCP `get_verified_case_studies` 200; bramka 200; skibilabs.pl, skoben.pl bez zmian.
4. „Kontrola produkcji” z testem dymnym; IndexNow tylko przy drugim zdaniu zgody (inaczej `indexnow=false`).

## 6. Wycofanie (do `3617b50`)

```sh
sudo sh ~/revagy-release/b9dde4f47d6baba65e4f5f08bdb1c1f3c9417b56/wydanie-b9dde4f47d6baba65e4f5f08bdb1c1f3c9417b56.sh \
  --rollback 3617b50cd7e1bee1a11b2c6518b51f821667acfc b9dde4f47d6baba65e4f5f08bdb1c1f3c9417b56
```

## 7. Zgoda właściciela (do napisania w wątku wydania)

„Zgoda na wydanie main b9dde4f na skibiai: tylko paczka strony przez wydanie.sh, bez zmian nginx.”

Opcjonalnie: „Zgoda na zgłoszenie zmienionych adresów do IndexNow po wydaniu.”
