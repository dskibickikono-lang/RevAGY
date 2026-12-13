---
id: T-20261213-010
title: Wydanie main 828fbac na revagy.pl (poprawki po recenzji agenta, D-080–D-082), tylko paczka strony
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-12-13
updated: 2026-12-13
branch: agent/wydanie-main-828fbac
base: main (828fbac)
depends_on: T-20261212-090 (wydanie 2a6cf18), T-20261212-040…044 (recenzja agenta), PR #273–#275
sha: 828fbac
---

# T-20261213-010 — plan wydania `main` 828fbac na produkcję

**Stan: wdrożone 13.12.2026, 15:10:41 CET.** Zgoda właściciela w wątku wydania 13.12.2026 15:08 CET (zdanie z sekcji 7).
Przebieg i wyniki: sekcja 8. Zlecenie właściciela 13.12.2026 02:39 CET: „tak” (wydać main z poprawkami po recenzji). Procedura
jak T-20261212-090: **bez zmian nginx**, między `2a6cf18` a `828fbac` nic w `deploy/`.

## 1. Co wydajemy

| Pole | Wartość |
|---|---|
| `NEW_SHA` | `828fbaca69094d715ae9fdbbcb43ffadd36fbcba` (merge PR #275, głowa `main`) |
| `OLD_SHA` | `2a6cf18d5e0fd28e7c0511e325993936d3f5ca43` (T-20261212-090, wdrożone 12.12.2026 23:56 CET) — potwierdzenie w Fazie 0 |
| CI | [run 49045955654](https://github.com/dskibickikono-lang/RevAGY/actions/runs/49045955654) (`push`): `success` (zakres, build/testy/artefakt, atestacja) |
| Artefakt | `revagy-dist-828fbaca69094d715ae9fdbbcb43ffadd36fbcba` (ważny do 12.01.2027), `SHA256SUMS` sprawdzone na Windows |
| Manifest | 216 plików, `17f6a1a41058bb496d6d0aaa7d068b8fc4bfc325bd1f600f17c7fd714df5e30b` |
| Paczka `.tar.gz` | `34e572e3fb6bfd06b2b0467bb79ed58c0f5b74832bf399be3f0dbb038c78ebd1` |
| Piksel Meta | `data-meta-piksel="2699529653836588"` w 52/52 HTML |
| Wersja informacji przy formularzu | `revagy-2026-12-v1` (bez zmian, aktywna w bramce — brak ryzyka 409) |
| nginx (`dca64ef1…`, `0e527c32…`), `wydanie.sh` (`b64675a9…`), bramka, Caddy | bez zmian — Faza 0 tylko sprawdza sumy |

Rezerwacja terminu to zwykły link do `https://calendar.app.google/…` w nowej karcie (bez iframe), więc CSP i nginx
bez zmian. Nie wchodzą (otwarte): #276 (test spójności, tylko `tools/` i karty — nie zmienia `dist`; jeśli wejdzie
przed wydaniem, wydajemy dalej `828fbac`), #263 (CAPI `Lead` po zgodzie marketingowej), #226.

## 2. Zakres `2a6cf18` → `828fbac`

- #274 (D-080): strona główna — chip „50–250 osób”, zwrot za audyt w FAQ, przycisk „Wybierz termin”.
- #275 (D-081, D-082): `/kontakt` — przycisk „Wybierz termin” (Kalendarz Google, nowa karta), po wysłaniu formularza
  link do wyboru terminu; formularz wstępnie wypełniany z odnośnika agenta (`?temat=&wielkosc=&proces=`, tylko
  dozwolone opcje, bez automatycznej wysyłki). `kontakt.js` zmieniony. Polityka prywatności: wiersz o rezerwacji
  przez Kalendarz Google, data aktualizacji 12.12.2026 (`sitemap.xml` lastmod).
- #273: dane maszynowe — 9 opisów wdrożeń, akcja „przygotuj zgłoszenie” (`.well-known`, `api-static`, `openapi.json`,
  `llms*.txt`).
- #260, #268, #270–#272: karty, rejestr, IndexNow (bez wpływu na `dist`).

Diff manifestów (artefakty CI): **16 zmienionych, 0 dodanych, 0 usuniętych.** `index.html` (+ `.md`), `kontakt.html`
(+ `.md`), `polityka-prywatnosci.html` (+ `.md`), `assets/js/kontakt.js`, `sitemap.xml`, `llms*.txt`,
`api-static/{case-studies,facts,offerings}.json`, `.well-known/{agent,mcp}.json`, `openapi.json`. Bez zmian: CSS,
pozostałe JS, podstrony, wpisy. Inny wynik na hoście = stop.

## 3. Faza 0 — odczyt (po zgodzie)

1. `/var/www/revagy.pl`, `releases/`, `manifests/` = `root:root 755`; `current` → `releases/2a6cf18…`, manifest `65a7d27e…`.
2. Sumy `revagy.pl.conf` = `dca64ef1…`, `revagy-naglowki.conf` = `0e527c32…`, Caddyfile = `945e3365…`. Różnica = stop.
3. `nginx -t`, `caddy validate`, `systemctl is-active caddy nginx docker`, wolne miejsce, bramka `/v1/health` 200.
4. Nagłówki `https://revagy.pl/` do pliku; skibilabs.pl, skoben.pl.

## 4. Faza 1–2 — artefakt i przełączenie

Artefakt z CI, `gh attestation verify`, `scp` do `~/revagy-release/<NEW_SHA>/` z `wydanie.sh`, `chmod go-w`; na hoście
sumy, `dist` = manifest, diff z sekcji 2. Backup wydania `2a6cf18` do `~/revagy-backup/`. Przełączenie bez reloadu nginx:

```sh
sudo sh ~/revagy-release/828fbaca69094d715ae9fdbbcb43ffadd36fbcba/wydanie.sh "$WORK/dist" \
  828fbaca69094d715ae9fdbbcb43ffadd36fbcba 2a6cf18d5e0fd28e7c0511e325993936d3f5ca43 \
  "$WORK/revagy-dist-828fbaca69094d715ae9fdbbcb43ffadd36fbcba.manifest.sha256" \
  17f6a1a41058bb496d6d0aaa7d068b8fc4bfc325bd1f600f17c7fd714df5e30b
```

## 5. Kontrole po wydaniu (GET/HEAD)

1. `/` i `/kontakt.html`: link „Wybierz termin” do `calendar.app.google/E5uMoi8Bxre3qy8Y6` z `target="_blank"`;
   `/`: chip „50–250 osób”, zwrot w FAQ; `revagy-2026-12-v1` przy formularzu; nowy `kontakt.js?v=` `200`.
2. `/polityka-prywatnosci.html`: wiersz o Kalendarzu Google.
3. Sitemap 51/51 `200`; 301 jednym skokiem bez zmian; nagłówki `/` identyczne jak w Fazie 0 (1× HSTS); piksel.
4. Workflow „Kontrola produkcji” z testem dymnym. Formularza nie wysyłamy (wstępne wypełnienie sprawdza test dymny / CI).
5. Bramka `/v1/health` 200; skibilabs.pl, skoben.pl bez zmian.

## 6. Wycofanie (do `2a6cf18`)

```sh
sudo sh ~/revagy-release/828fbaca69094d715ae9fdbbcb43ffadd36fbcba/wydanie.sh --rollback \
  2a6cf18d5e0fd28e7c0511e325993936d3f5ca43 828fbaca69094d715ae9fdbbcb43ffadd36fbcba
```

Bez nginx, bez reloadu, w pełni odwracalne (ta sama wersja informacji przy formularzu w obu wydaniach).

## 7. Zgoda właściciela (do napisania w wątku wydania)

„Zgoda na wydanie main 828fbac na skibiai: tylko paczka strony przez wydanie.sh, bez zmian nginx.”

## 8. Wykonanie (13.12.2026, czasy UTC)

**Faza 0 (14:10):** `/var/www/revagy.pl`, `releases/`, `manifests/` `root:root 755`; `current` → `releases/2a6cf18…`,
manifest bieżący `65a7d27e…` zgodny; sumy `revagy.pl.conf`, `revagy-naglowki.conf`, Caddyfile zgodne; `nginx -t`,
`caddy validate` OK; `caddy`, `nginx`, `docker` `active`; wolne 17 GB; bramka `/v1/health` 200.

**Faza 1–2:** `SHA256SUMS` i `gh attestation verify` na Windows OK; `scp`; `chmod go-w`; na hoście sumy paczki, manifestu
(`17f6a1a4…`) i `wydanie.sh` OK; `dist` 216 plików = manifest; diff: 16 zmienionych, 0 dodanych/usuniętych, bez CSS,
obrazów, wideo, wpisów i JS poza `kontakt.js`. Backup `~/revagy-backup/release-2a6cf18…-20261213T141039Z.tar.gz`.
`wydanie.sh` **14:10:41**: `current` → `releases/828fbaca69094d715ae9fdbbcb43ffadd36fbcba`; `diff -qr dist current`:
0 różnic. Nginx bez zmian i bez reloadu.

**Kontrole (observed_at 2026-12-13T15:11:43+01:00):**
- `/` i `/kontakt.html`: link „Wybierz termin” do `calendar.app.google/E5uMoi8Bxre3qy8Y6` z `target="_blank"`;
  `revagy-2026-12-v1` przy formularzu; piksel obecny. `/`: „50–250 osób”, `#z-bloga`, ceny „od”.
- `kontakt.js?v=ba775071` `200`, zawiera link do terminu; polityka z wierszem o Kalendarzu Google.
- Sitemap 51/51 `200`; 301 jednym skokiem bez zmian; nagłówki `/` identyczne jak przed wydaniem, 1× HSTS;
  bramka `/v1/health` 200; skibilabs.pl, skoben.pl, www.skoben.pl bez zmian; usługi `active`.
- „Kontrola produkcji” z testem dymnym: [run 49119886303](https://github.com/dskibickikono-lang/RevAGY/actions/runs/49119886303)
  `success`, nagłówki 33/33, test dymny 526/527, 0 błędów, 1 pominięty (submit `kontakt.js` z atrapą bramki, tylko
  lokalnie). Formularza nie wysyłano; wstępnego wypełnienia z odnośnika nie sprawdzano ręcznie na produkcji.

Wycofanie: sekcja 6.
