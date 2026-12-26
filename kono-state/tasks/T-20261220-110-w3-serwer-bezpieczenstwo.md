---
id: T-20261220-110
title: W3 — serwer i bezpieczeństwo (#354 #121 #91 #359 #360 #349 #355 #357 #335)
channel: pm-local
requested_by: owner
status: zmergowane (PR #411 d8f13c6, PR #413 8035155, PR #415 01b136f, PR #424 5b96a06, PR #427 d8e0e20)
created: 2026-12-20
updated: 2026-12-26
branch: agent/w3-serwer-a (część A), agent/w3-serwer-b (część B), agent/w3-poprawki-po-wydaniu
base: main
---

# T-20261220-110 — W3: serwer i bezpieczeństwo

Zlecenie: właściciel 20.12.2026 17:33 lokalnie („Tak” na uruchomienie paczki W3 z
`/mnt/project-files/backlog-priorytety/2026-12-20-propozycja-wydan.md`). Najpierw plan, kod po akceptacji.

## Zakres wątku

`deploy/`, wzorce nginx/Caddy, `public/.well-known/`, `tools/test-nginx*`, `tools/test-wydanie*`, ta karta i notatka.
Bez SSH, wdrożeń, zmian na hoście i merge. Bez monitoringu dostępności i kopii zapasowych.

## Plan

`kono-state/notes/2026-12-20-plan-w3-serwer.md` (część A w zakresie, część B wymaga poszerzenia zakresu, 3 decyzje).

## Akceptacja

Właściciel 20.12.2026 18:04 lokalnie: „Tak, z rekomendacjami” (raporty CSP do własnego logu nginx, brotli w nginx,
część B w tym wątku). Koordynator poszerzył zakres o część B (bez `tools/validate-dist.cjs` do scalenia PR 410)
i o `tools/tests/check-produkcja.test.cjs` (lista nagłówków).

## Wynik

- Plan: PR #411 (scalony, d8f13c6).
- Część A: gałąź `agent/w3-serwer-a` (PR 411 scalony przed kodem, więc nowa gałąź bez force-push).
  Dopisane na prośbę koordynatora: `/wdrozenia` i `/wdrozenia/` → 301 `/wdrozenia.html` (katalog z PR 410).
  Testy na Linuksie (Ubuntu 24.04, nginx 1.24, moduł brotli, Caddy 2.6.2): `sh tools/test-nginx.sh` 299/299,
  bez modułu brotli 280/280; `node tools/test-wydanie.cjs` 24/24; `sh tools/test-matomo-kopia.sh` 9/9;
  `node --test tools/tests/check-produkcja.test.cjs` 3/3; shellcheck -S warning (deploy/**/*.sh, tools/test-*.sh) i ruff czyste.
- Nic nie wdrożone. Po merge „Kontrola produkcji” czerwona do wydania (nowe nagłówki we wzorcu).
- Część B: gałąź `agent/w3-serwer-b` (zawiera część A, scalać po PR 413):
  - #357: kategoria best-practices w `tools/lighthouse.cjs`, próg 95 na 15 stronach `tools/lighthouse.json`
    (pomiar lokalny 20.12.2026: 100 na wszystkich 15, 1 przebieg), blog bez progu.
  - #335: ponowienie przebiegu najwyżej 2 razy tylko przy awarii przeglądarki (wzorce komunikatów, PROTOCOL_TIMEOUT);
    wynik poniżej progu i limit czasu bez ponowień; licznik `ponowienia` w wynik.json.
  - #355: krok „Lint skryptów powłoki i Pythona” w ci.yml (shellcheck -S warning, ruff 0.16.9); moduł brotli w CI.
  - #349: Dependabot npm raz w miesiącu, grupa minor/patch, wersje główne osobno, limit 3 PR.
  - #359: zdanie o `Accept: text/markdown` i CORS w `llms.txt`.
  - Testy (Linux): `npm run test:tools` 404/404 (5 pominiętych), `npm run check:dist` 5/5 OK (build z kluczem
    Turnstile produkcji), ESLint zmienionych plików czysty, Lighthouse 15 stron bez błędów.
- PR #413 i #415 scalone przez właściciela 20.12.2026 (main 01b136f). Nie wdrożone (wydanie = osobne zlecenie + dosłowna zgoda SSH).
- #360: gałąź `agent/w3-llms-oferta` (po scaleniu PR 414 koordynator przydzielił `tools/validate-dist.cjs` i `tools/dom-contract.json`).
  `llms-oferta.txt` = sekcje llms-full.txt bez bloga i bez polityki prywatności: 144 540 B wobec 475 561 B pełnego
  (cel z issue < 120 KB nieosiągnięty bez wycinania stron oferty; sama treść 21 stron usług i wdrożeń to tyle).
  Kontrakt: maxBytes 200 000, ostrzeżenie od 150 000; llms-full.txt ostrzeżenie od 500 000 (dziś 475 561, blisko progu).
  Testy (Linux): `npm run test:tools` 406/406 (7 pominiętych), `npm run check:dist` 5/5, `sh tools/test-nginx.sh` 304/304.
- PR #424 (#360) scalony; wydanie 54475a1 na produkcji (wątek wydania, 20.12.2026).
- Poprawka po wydaniu 54475a1 (gałąź `agent/w3-poprawki-po-wydaniu`, zgłoszenie wątku wydania przez koordynatora):
  - Pusta treść w `csp.log`: odtworzone na nginx 1.24. Puste wpisy dają odrzucone żądania (GET/HEAD/OPTIONS 403,
    ponad 16 KB 413, limit 429) i pusty POST. Prawdziwe raporty (Content-Length, chunked, w dwóch zapisach TCP,
    `Expect: 100-continue`, 0,5–15 KB) zapisywały się z treścią. Poprawka: `access_log … if=$revagy_csp_zapis`
    (map na `$request_body`), do logu tylko raporty z treścią.
  - Główna bez `Vary: Accept`: `/` trafia przez dyrektywę index do `location = /index.html`, gdzie nie było Vary. Dopisane.
  - Testy (Linux): `sh tools/test-nginx.sh` 313/313; na konfiguracji sprzed poprawki 4 nowe sprawdzenia padają.
  - Nie wdrożone: wgranie `revagy.pl.conf` w najbliższym oknie SSH (osobna zgoda).
