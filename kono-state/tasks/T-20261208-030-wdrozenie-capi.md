---
id: T-20261208-030
title: Wdrożenie Meta Pixel + Conversions API na produkcję (bramka f02c324, nginx i strona z main ddc0fe2)
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-12-08
updated: 2026-12-08
branch: agent/wdrozenie-capi
base: main (ddc0fe2)
depends_on: T-20261208-001, T-20261208-002 (RevAGY PR #237, #239), forms-gateway PR #14, #15, T-20261208-020 (wydanie 61f24f9)
sha: ddc0fe2
---

# T-20261208-030 — wdrożenie Meta Pixel + CAPI na `skibiai`

**Stan: wdrożone 09.12.2026 00:55:53 CET (sekcje 10–11); env Meta w bramce czeka na właściciela.** Do zgody: zero operacji na serwerze (także odczytu przez SSH)
i zero zmian w GitHub Variables. Procedura szczegółowa: `docs/meta-capi.md` (sekcja „Kolejność wdrożenia”),
`deploy/PROMPT-AGENT-VPS.md`, forms-gateway `docs/ops/RUNBOOK.md` §2.

Sekretów nie czytamy i nie logujemy: `/etc/forms-gateway/env` (token `META_CAPI_ACCESS_TOKEN`) uzupełnia wyłącznie
właściciel na serwerze. Formularza testowego nie wysyłamy bez osobnej zgody.

## 1. Co wdrażamy

| Element | Teraz na produkcji (do potwierdzenia w Fazie 0) | Docelowo |
|---|---|---|
| forms-gateway | `c968a1b` (PR #13, `crm_company_size = true`; wg T-20261208-020) | `f02c324c8e2eead87762f17150b153705c6aee66` (merge PR #15) |
| `revagy.pl.conf` (sites-available) | `c943e4e2…` | `dca64ef1b2667d90debeefe9f839294b10cdd46358fc5675567c7c05fb2a4212` (main `ddc0fe2`) |
| `snippets/revagy-naglowki.conf` | `77702753…` | `0e527c320e0017d7d79243baa7c6fe8ac5553d8e622d17a642359a82638dfa41` (main `ddc0fe2`) |
| `wydanie.sh` | `b64675a9…` | bez zmian |
| strona (`current`) | `61f24f91f42f038be7d7fc66e88069b027897341` | `ddc0fe243e184ccdf9bfa761dbc4831a574e698c` (merge PR #239), build z `PUBLIC_META_PIXEL_ID` |
| GitHub Variable | brak `PUBLIC_META_PIXEL_ID` (zakładane) | `PUBLIC_META_PIXEL_ID=2699529653836588` (ID publiczne) |

**Bramka `c968a1b` → `f02c324`:** PR #14 (krok `capi`, migracja V4 przebudowuje `lead_steps` z zachowaniem danych,
egress `graph.facebook.com` w `scripts/egress_refresh.py`), PR #12 (RUNBOOK), PR #15 (informacja `revagy-2026-12-v1`,
`revagy-2026-11-v1` zostaje dozwolona). Jeśli Faza 0 pokaże inny HEAD niż `c968a1b` → STOP i raport
(np. `2877419` oznaczałoby dodatkowo włączenie `crm_company_size`, poza tym planem).

**Strona `61f24f9` → `ddc0fe2` (13 commitów):** CAPI część A+B (#237, #238 w gałęzi #237, #239 `ci.yml`) oraz pomiar
bloga z T-20261204-015 (`wiedza/[strona].astro`). Pliki źródłowe: `analytics.js`, `kontakt.js`, `kontakt.ts`
(wersja informacji `revagy-2026-12-v1`), `meta.ts`, 3 layouty (atrybut `data-meta-piksel`), polityka prywatności, `wiedza/[strona].astro`.

**Ważne:** artefakt CI dla `ddc0fe2` z 08.12 21:54 UTC powstał przed ustawieniem zmiennej, więc jest **bez piksela**.
Po ustawieniu zmiennej trzeba ręcznie uruchomić CI na `main` (`workflow_dispatch`); dopiero ten przebieg daje paczkę
z pikselem i jej sumę manifestu, którą właściciel zatwierdza drugim zdaniem (sekcja 9, zasada 1 runbooka VPS).

## 2. Kolejność (obowiązkowa)

1. Bramka `f02c324` (inaczej nowa strona dostanie 409 `notice_outdated`).
2. Właściciel: `META_PIXEL_ID` i `META_CAPI_ACCESS_TOKEN` w `/etc/forms-gateway/env`, potem restart; w Events Managerze
   wyłączone Automatic Advanced Matching dla zbioru `2699529653836588`.
3. nginx (`/api/capi/pageview`, CSP dla Meta).
4. GitHub Variable + `workflow_dispatch` CI na `main` → artefakt z pikselem.
5. Strona przez `wydanie.sh` (osobne zdanie zgody z sumą manifestu).

Krok 2 może poczekać: bez env krok `capi` = `skipped`, PageView = 503, strona działa.

## 3. Faza 0 — odczyt (po zgodzie 1)

1. Strona: `current` → `releases/61f24f9…`; `root:root 755`; sumy `revagy.pl.conf` = `c943e4e2…`,
   `revagy-naglowki.conf` = `77702753…`, Caddyfile jak w T-20261208-020; `nginx -t`, `caddy validate`,
   `systemctl is-active caddy nginx docker forms-gateway`; wolne miejsce.
2. Bramka: `git -C /opt/forms-gateway/app rev-parse HEAD` = `c968a1b…`, `git status` czysty;
   `curl -s 127.0.0.1:8095/v1/health` = 200. Bez czytania env.
3. Baseline: nagłówki `https://revagy.pl/` do pliku, `/kontakt.html`, sitemap, skibilabs.pl, skoben.pl.

## 4. Krok 1 — bramka `f02c324`

```sh
sudo systemctl start forms-gateway-job@backup
journalctl --namespace=forms-gateway -u forms-gateway-job@backup -n 5   # integrity ok, nazwa pliku do karty
cd /opt/forms-gateway/app && sudo git fetch && sudo git checkout f02c324c8e2eead87762f17150b153705c6aee66
sudo /opt/forms-gateway/venv/bin/pip install -r requirements.txt       # requirements.txt bez zmian względem c968a1b
sudo systemctl restart forms-gateway                                    # ExecStartPre: migrate (V4, notice_versions)
systemctl is-enabled forms-gateway-egress.timer && sudo systemctl start forms-gateway-egress.service   # od razu set z graph.facebook.com
```

Kontrole: `systemctl is-active forms-gateway`, `/v1/health` 200, journal restartu bez błędów migracji, w tabeli
`notice_versions` (tylko ta tabela, `sqlite3 -readonly`) `revagy-2026-11-v1` i `revagy-2026-12-v1` aktywne.
Stara strona `61f24f9` wysyła `revagy-2026-11-v1`, więc formularz działa dalej bez zmian.

## 5. Krok 3 — nginx (z `main` `ddc0fe2`)

```sh
TS=$(date -u +%Y%m%dT%H%M%SZ); B=~/revagy-backup/nginx-$TS; mkdir -p "$B"
sudo cp -a /etc/nginx/sites-available/revagy.pl.conf /etc/nginx/snippets/revagy-naglowki.conf "$B"/
# scp plików z main ddc0fe2, sprawdzenie sum z sekcji 1, potem:
sudo install -m 644 -o root -g root revagy-naglowki.conf /etc/nginx/snippets/revagy-naglowki.conf
sudo install -m 644 -o root -g root revagy.pl.conf /etc/nginx/sites-available/revagy.pl.conf
sudo nginx -t && sudo systemctl reload nginx
```

`nginx -t` z błędem → przywrócenie z `$B` przed reloadem. Kontrole: CSP z `connect.facebook.net` i `www.facebook.com`,
1× HSTS, reszta nagłówków jak baseline; `curl -X POST https://revagy.pl/api/capi/pageview` (puste ciało) = 400/503 z bramki,
nie 404 (bramka odrzuca walidacją, nic nie idzie do Meta); `GET` = 403; `/api/` = 404; `/api/kontakt` bez zmian (tylko OPTIONS/HEAD,
bez wysyłki); Caddy bez zmian; domeny współdzielone bez zmian. Potem „Kontrola produkcji” (nagłówki = wzorzec z `main`).

## 6. Krok 4–5 — zmienna, build, strona

1. `gh variable set PUBLIC_META_PIXEL_ID --body 2699529653836588 -R dskibickikono-lang/RevAGY`.
2. `gh workflow run ci.yml --ref main` → przebieg na `ddc0fe2`; artefakt `revagy-dist-ddc0fe2…` z tego przebiegu,
   `SHA256SUMS`, `gh attestation verify`. Kontrola paczki: `data-meta-piksel="2699529653836588"` w HTML.
3. Diff manifestów `61f24f9` → nowy: oczekiwane `assets/js/analytics.js`, `assets/js/kontakt.js`,
   `polityka-prywatnosci.html`, wszystkie strony HTML z layoutów (atrybut + nowe `?v=` skryptów), wpisy `wiedza/*.html`
   (T-20261204-015). Bez zmian: `styles.css`, `podstrony.css`, wideo, lustra `.md`, `llms*.txt`. Inny wynik = stop.
4. Raport do właściciela: suma manifestu + lista plików → **zgoda 2** → backup `releases/61f24f9…` do `~/revagy-backup/`,
   `wydanie.sh <dist> ddc0fe2… 61f24f9… <manifest> <suma>`.

## 7. Kontrole po wydaniu strony

1. `/`, `/kontakt.html`, polityka: `data-meta-piksel` obecny, `analytics.js?v=` / `kontakt.js?v=` nowe i 200; polityka z Meta.
2. Przeglądarka bez zgody i z „statystyki tak, marketing nie” (Playwright, tylko GET, bez wysyłki formularza):
   **zero żądań** do `connect.facebook.net`/`www.facebook.com`, zero POST `/api/capi/pageview`.
3. Matomo i Clarity: po zgodzie na statystyki żądania jak przed wydaniem (`stats.revagy.pl`, Clarity); bez zgody zero.
4. Formularz: strona wysyła `notice_version = revagy-2026-12-v1`, a bramka ma ją aktywną (krok 1) → brak 409.
   Rzeczywista wysyłka tylko za osobną zgodą (jedno zgłoszenie testowe: 202, `capi` `done`/`skipped`, Lead w Events Managerze).
5. „Kontrola produkcji” z testem dymnym zielona; sitemap 200; 301 jednym skokiem; domeny współdzielone bez zmian; `/v1/health` 200.
6. Test PageView z deduplikacją w Events Managerze (zgoda marketingowa w przeglądarce właściciela) — robi właściciel.

## 8. Wycofanie (odwrotna kolejność)

1. Strona: `sudo sh …/wydanie.sh --rollback 61f24f91f42f038be7d7fc66e88069b027897341 ddc0fe243e184ccdf9bfa761dbc4831a574e698c`
   (bez nginx). Stara strona wysyła `revagy-2026-11-v1`, którą `f02c324` przyjmuje.
2. nginx: `install` plików z `$B`, `nginx -t`, reload. Z nowym nginx i starą stroną nic się nie psuje (dodatkowe CSP/trasa są nieużywane).
3. Bramka: najpierw strona (pkt 1), bo `c968a1b` nie zna `revagy-2026-12-v1`. Szybkie wyłączenie CAPI bez rollbacku kodu:
   właściciel usuwa `META_*` z env + restart (`skipped: not_configured`). Rollback kodu do `c968a1b` tylko gdy brak
   niezakończonych kroków `capi` (RUNBOOK §2); schematu nie cofamy, backup z kroku 1 zostaje.
4. Zmienna: `gh variable delete PUBLIC_META_PIXEL_ID` → kolejne buildy bez piksela.

## 9. Zgoda właściciela (do napisania w wątku wdrożenia)

Zgoda 1 (bramka, nginx, zmienna i build):

„Zgoda na SSH skibiai i wdrożenie CAPI etap 1 wg T-20261208-030: forms-gateway f02c324 z backupem, nginx z main ddc0fe2 z backupem, zmienna PUBLIC_META_PIXEL_ID i ponowny build CI main.”

Zgoda 2 (po buildzie, z sumą manifestu z raportu):

„Zgoda na wydanie main ddc0fe2 z pikselem Meta na skibiai, manifest <suma>, wg T-20261208-030.”

Opcjonalnie, osobno: „Zgoda na jedno zgłoszenie testowe formularza po wydaniu.”

Nie obejmuje: czytania i edycji `/etc/forms-gateway/env`, tokenu, Events Managera, `--apply` w Attio, zmian Caddy, Dockera, Matomo.

## 10. Wykonanie etapu 1 (zgoda 09.12.2026 00:04 CET; czasy UTC 08.12)

**Faza 0 (23:05):** `current` → `releases/61f24f9…`; katalogi `root:root 755`; sumy `revagy.pl.conf` `c943e4e2…`,
`revagy-naglowki.conf` `77702753…`, Caddyfile `945e3365…`; `nginx -t`, `caddy validate` OK; caddy, nginx, docker,
forms-gateway `active`; wolne 23 GB. Bramka HEAD `c968a1b`, czysta, health 200, timer egress włączony.
Baseline: 1× HSTS, `/kontakt.html` 200, `POST /api/capi/pageview` 404, skibilabs.pl i skoben.pl 200.

**Bramka (23:05–23:06):** backup `forms-gateway-20261208T230525Z.sqlite3.age` (integrity ok, 15 leadów, schema 3).
`git fetch` z GitHub na hoście nie działa (brak poświadczeń, jak w T-20261208-010), więc commity jako `git bundle`
(`c968a1b..origin/main`) z Windows; checkout `f02c324` bez `--force`, pip bez zmian, restart: `migrated version 4`,
`active`, health 200. `forms-gateway-egress.service` `success`. `notice_versions` (odczyt `mode=ro`, tylko ta tabela):
`revagy-2026-11-v1` i `revagy-2026-12-v1` aktywne, draft1 wycofany. Kroki w kolejce: tylko `alert`/`autoreply`/`crm`.

**nginx (23:07):** backup `~/revagy-backup/nginx-20261208T230716Z/` (sumy starych plików zgodne), sumy nowych zgodne
z sekcją 1, `nginx -t` OK, reload. CSP: `script-src` + `connect.facebook.net`, `connect-src` + `connect.facebook.net
www.facebook.com`, `img-src` + `www.facebook.com`; poza CSP nagłówki bez zmian, 1× HSTS. `POST /api/capi/pageview`:
bez Origin 403 `origin_not_allowed`, z Origin i `{}` 400 `validation` (obie odpowiedzi z bramki, nic do Meta);
`GET` 403, `/api/` 404, `/kontakt.html` 200, stats/skibilabs/skoben bez zmian, Caddyfile bez zmian.
„Kontrola produkcji”: [run 48183586196](https://github.com/dskibickikono-lang/RevAGY/actions/runs/48183586196) `success`.

**Zmienna i build (23:07):** `PUBLIC_META_PIXEL_ID=2699529653836588` ustawiona; CI `workflow_dispatch` na `main`
[run 48183596294](https://github.com/dskibickikono-lang/RevAGY/actions/runs/48183596294): build, testy i artefakt `success`.
Atestacja `skipped` (job działa tylko dla `push`), więc `gh attestation verify` dla tej paczki zwraca 404; `SHA256SUMS` OK.

| Paczka | Wartość |
|---|---|
| Manifest (147 plików) | `52b3f23ca1465ba52bafe981cf82151d41d65050594e15d5737dd0f14fbe9666` |
| `.tar.gz` | `50b74bcbff56f955569e7e19c8d39a8b4f8c8be2ee91a539d1cc8302a1c0e17e` |
| HTML z `data-meta-piksel="2699529653836588"` | 34/34 |

Diff manifestów `61f24f9` → nowy: 45 zmienionych, 0 dodanych i usuniętych. 34 HTML (atrybut piksela, nowe `?v=`
skryptów, polityka), `assets/js/analytics.js`, `assets/js/kontakt.js` oraz pochodne zmiany polityki prywatności i daty
modyfikacji: `polityka-prywatnosci.html.md`, `llms-full.txt` (tekst polityki), `sitemap.xml` (lastmod polityki),
`.well-known/agent.json`, `.well-known/mcp.json`, `api-static/{facts,offerings,case-studies}.json`, `openapi.json`
(data `2026-12-05` → `2026-12-08`). Korekta sekcji 6.3: lustra `.md`, `llms-full.txt` i `api-static` zmieniają się
przez nową politykę i datę; `styles.css`, `podstrony.css` i wideo bez zmian.

## 11. Wydanie strony (zgoda 2: 09.12.2026 00:55 CET; czasy UTC 08.12)

**Paczka na hoście (23:55):** `SHA256SUMS` OK, manifest `52b3f23c…` OK, `wydanie.sh` `b64675a9…` OK; `dist` = manifest
(147 plików), `chmod go-w`; diff manifestów z `61f24f9` na hoście: 45 zmienionych (jak w sekcji 10). Backup
`~/revagy-backup/release-61f24f9…-20261208T235537Z.tar.gz` (10,6 MB).

**Przełączenie 23:55:53:** `current` → `releases/ddc0fe243e184ccdf9bfa761dbc4831a574e698c`; `diff -qr dist current`: 0 różnic.
Nginx bez zmian i bez reloadu.

**Kontrole (GET, bez wysyłki formularza):**
- `/`, `/kontakt.html`, polityka: `data-meta-piksel="2699529653836588"`; `/` i `/kontakt.html` z `revagy-2026-12-v1`
  (bramka ma ją aktywną → brak 409); polityka z „Meta Platforms”. `analytics.js?v=94d3628a` i `kontakt.js?v=3d68a821` 200,
  `kontakt.js` z `event_id`. 1× HSTS, sitemap 28/28 200, bramka health 200, skibilabs.pl i skoben.pl 200.
- Playwright (Windows, `/`, `/kontakt.html`, polityka): bez decyzji, „nie/nie”, „statystyki tak, marketing nie”
  i „statystyki tak, marketing bez decyzji”: **0 żądań** do `facebook.net`/`facebook.com`, 0 POST `/api/capi/pageview`,
  0 POST `/api/kontakt`. Matomo i Clarity tylko po zgodzie na statystyki (8 i 11 żądań), bez niej 0. Baner marketingowy
  pokazuje się dopiero po decyzji o statystykach.
- „Kontrola produkcji” po wydaniu: [run 48191508433](https://github.com/dskibickikono-lang/RevAGY/actions/runs/48191508433) `success`.

Do zrobienia przez właściciela: `META_PIXEL_ID` i `META_CAPI_ACCESS_TOKEN` w `/etc/forms-gateway/env` + restart
(stan 09.12 00:54 CET: env niezmieniany od 28.11, więc PageView z serwera = 503, Lead `capi` = `skipped`);
wyłączenie Automatic Advanced Matching; test deduplikacji w Events Managerze. Wycofanie: sekcja 8.

**10.12.2026:** właściciel wpisał `META_PIXEL_ID` i token (pierwszy token: Meta `capi_auth`; drugi z 17:11 CET OK).
Restart bramki 17:12 CET, health 200. Wizyta testowa ze zgodą marketingową: `POST /api/capi/pageview` 200 `{"ok": true}`,
piksel wysyła `www.facebook.com/tr/`. CSP blokuje dodatkowe połączenia piksela do `*.on.aws` / `*.cloud.run`
(openbridge Meta) i obrazek `connect.facebook.net/log/error` — bez wpływu na PageView; CSP celowo bez zmian.
Automatic Advanced Matching i zdarzenia automatyczne w Events Managerze: już `Wył.` (sprawdzone, bez zmian).
Zgłoszenie testowe (zgoda właściciela 10.12, Chrome właściciela, zgoda marketingowa „tak”, firma „TEST CAPI – usunąć”):
17:21 CET „zapytanie dotarło”, kroki `crm`, `alert`, `autoreply`, `capi` = `done` (1 próba). Do usunięcia: deal testowy w Attio.
Przeglądarka w aplikacji nie przechodzi Turnstile (traktowana jak automat); zwykły Chrome przechodzi bez kliknięcia.
