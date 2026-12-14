# Następny pakiet prac — stan backlogu na 06.12.2026

> **Nieaktualne (stan 06.12.2026).** Bieżący stan: `kono-state/notes/2026-12-14-przeglad-backlogu.md`.

Karta: `T-20261206-004`. Baza: `main` 6e0f810. Produkcja: b002735 (między b002735 a 6e0f810 brak zmian
w `src/`, `public/`, `integrations/` — wydanie nie jest potrzebne).

## 1. Liczby

- Otwarte issues przed przeglądem: 47 (#55, #56, #75, #81–#95, #97, #100–#103, #105–#130 bez #104).
- Zamknięte teraz: 1 — #110 (PR #134 ae7b2b1 + kontrola `adresyWzgledne` w `tools/validate-dist.cjs`).
- Częściowo zrobione (komentarz ze stanem na issue, zostają otwarte): 7 — #100, #103, #117, #118, #119, #122, #123.
- W toku w wątku „Fix backlog code issues”: 5 — #111, #112, #113, #115 (część), #116 (część); plus #119 (część).
- Odłożone decyzją właściciela (bez zmian): 4 — #55, #56 (pakiet B), #75 (a11y ręczne), #81 (ochrona main).
- Czekają na decyzję treści/wyglądu: 3 — #124, #125, #129.
- Aktualne, nieruszone: 27.

## 2. Stan każdego otwartego issue (dowód na main 6e0f810)

| # | P | Stan | Dowód / co zostało |
|---|---|---|---|
| 55, 56 | P1/P2 | odłożone | decyzja właściciela 04.12 („Nie”) |
| 75 | – | odłożone | a11y ręczne nie teraz |
| 81 | P1 | odłożone | ochrona main wycofana 05.12 |
| 82 | P1 | aktualne | `kontrola-produkcji.yml` bez `schedule`; brak monitoringu zewn. |
| 83 | P1 | aktualne | kopie tylko na hoście (wymaga serwera) |
| 84 | P2 | aktualne | brak `deploy/caddy/` |
| 85, 89 | P2 | aktualne | weryfikacja tylko na hoście |
| 86 | P2 | aktualne | ustawienie panelu Clarity (krok właściciela) |
| 87 | P2 | aktualne | brak `.github/dependabot.yml`; akcje `@v4` bez SHA |
| 88 | P2 | aktualne | obrazy Matomo/MariaDB bez przypięcia |
| 90, 95 | P3 | aktualne | `deploy/wydanie.sh` bez zmian od 04.12 |
| 91 | P3 | aktualne | `revagy-naglowki.conf` bez `includeSubDomains`, bez raportów CSP |
| 92 | P3 | aktualne | brak `public/.well-known/security.txt` |
| 93 | P3 | aktualne | DNS (krok właściciela) |
| 94 | P3 | aktualne | zgoda bez wygasania i wersji |
| 97 | P2 | aktualne | `smoke-test.cjs` 1853 wiersze, 91 pauz (PR #135 usunął tylko niestabilność czasową #96) |
| 100 | P2 | częściowo | podwójny przebieg usunięty (PR #159); twarde `dist/` tylko w 1 z 6 plików |
| 101 | P2 | aktualne | brak testów jednostkowych `public/assets/js` |
| 102 | P2 | aktualne | brak `tsconfig`, ESLint, `astro check` |
| 103 | P3 | częściowo | 2 buildy na PR (ci + lighthouse), Chromium bez cache |
| 105 | P3 | aktualne | `.nvmrc` = `22`; Lighthouse przez skrypt poza lockfile |
| 106 | P2 | aktualne | `<form>` w `kontakt.astro` i `index.astro` |
| 107 | P2 | aktualne | „1 990” w 14 plikach, „14 dni roboczych” w 12 |
| 108 | P2 | aktualne | `integrations/agentic-web.mjs` 951 wierszy |
| 109 | P3 | aktualne | og/twitter w `BaseLayout` i `PodstronaLayout` osobno |
| 111–113, 115, 116 | P2–P3 | w toku | wątek „Fix backlog code issues” (osobne PR-y) |
| 114 | P3 | aktualne | integracje bez wspólnego modułu HTML |
| 117 | P2 | częściowo | jest `CLAUDE.md` + `docs/jak-pracujemy.md` (PR #164); README nieaktualny |
| 118 | P3 | częściowo | statusy kart poprawione w tym PR; 70 gałęzi zdalnych, auto-usuwanie wyłączone |
| 120 | P2 | aktualne | Turnstile ładowany przy wejściu na `/kontakt.html` |
| 121 | P2 | aktualne | `/assets/css|js/` `max-age=86400`; brak brotli/zstd |
| 122 | P2 | częściowo | 301 bez `.html` tylko `/wiedza` (`revagy.pl.conf:111`) |
| 123 | P2 | częściowo | tabele bloga OK (`tresc.mjs:31`); 8 tabel na podstronach bez `tabindex` |
| 124 | P2 | decyzja | pole formularza vs D-044, kontrakt bramki i CRM (D-036) |
| 125 | P3 | decyzja | strona główna (D-015) |
| 126, 127 | P3 | aktualne | LCP / waga podstron; hero MP4 = strona główna (D-015) |
| 128 | P3 | aktualne | 1 `og:image` na podstronach (`MARKA.obraz`); tytuł kontaktu = tekst właściciela |
| 129 | P3 | decyzja | zmiana treści podstron |
| 130 | P3 | aktualne | cele dotykowe stopki (D-064), fokus Turnstile |

## 3. Paczki (rozłączne zakresy plików)

Wąskie gardło: przegląd i merge (merge tylko Dawid). Max 5 wątków L1. Paczki A–C mogą iść od razu do PR,
D–E czekają na Dawida.

### A. CI, narzędzia, zależności — od razu, P2, ok. 6–8 PR, L
- #100 (reszta: twarde `dist/` w 5 plikach), #97 (smoke: filtr, raport, pauzy → oczekiwanie na stan), #102 (tsconfig + `astro check` + ESLint bez blokady na start), #103 (Lighthouse jako job na artefakcie, cache Chromium), #105 (`.nvmrc` pełna wersja, Lighthouse w lockfile), #87 część w repo (`dependabot.yml` dla actions, SHA akcji, `persist-credentials: false`).
- Zakres: `tools/` (bez `podglad*`), `.github/`, `package.json`, `package-lock.json`, `.nvmrc`, `tsconfig.json`. Blokada wspólnego rdzenia (package.json) tylko w tej paczce.
- Zależność: po scaleniu #119 z wątku „Fix backlog code issues” (te same pliki `tools/lib/`).
- Dawid: tylko przełącznik Dependabot w Settings (#87 pkt 1).

### B. Formularz i dane źródłowe — od razu, P2, 4–5 PR, M–L
- #107 (fakty właściciela w `src/config/` jednym źródle), #106 (jeden komponent formularza, listy opcji raz), #120 (Turnstile przy pierwszej interakcji), #101 (testy jednostkowe `kontakt.js`, kalkulatora), #108 + #114 (agentic-web i integracje na wspólnym module).
- Zakres: `src/config/`, `src/data/`, `src/components/Formularz*`, `src/pages/kontakt.astro`, `public/assets/js/kontakt.js`, `integrations/`.
- Strona główna: `index.astro` dotknięty tylko przez #106 — HTML może się zmienić, wygląd chronią zrzuty (D-068). Zmiana pól formularza nie wchodzi (to #124).
- Zależność: po PR-ach #111–#115 wątku „Fix backlog code issues” (`public/assets/js`).

### C. Układy i podstrony bez zmiany wyglądu — od razu, P3, 3–4 PR, M
- #109 (wspólny `MetaUdostepnien`, graf strony), #123 (reszta: komponent tabeli z `tabindex`, `role=region`, `:focus-visible` na 8 tabelach podstron), #128 część techniczna (`og:image` = kadr filmu podstrony), #126 (bez animacji `opacity` elementu LCP na podstronach), #127 część (`fetchpriority`, AVIF/WebP plakatów; bez hero MP4), #116/#115 reszta po wątku Fix.
- Zakres: `src/layouts/`, `src/components/` (bez formularza), `src/pages/*.astro` poza `index.astro` i `kontakt.astro`, `public/assets/css/` podstron, `public/assets/img/`.
- Kierunek A (D-048): tylko dopracowanie, bez nowych stylów.

### D. Serwer i nagłówki — repo od razu, instalacja po zgodzie, P2–P3, 3 PR + 1 wydanie, M
- W repo: #92 (`public/.well-known/security.txt`), #121 (immutable dla `?v=`), #122 (`$uri.html` → 301 + test nginx), #91 (HSTS, `/logi/`), #84 (`deploy/caddy/` wzorzec + `caddy validate`), #90 i #95 (`wydanie.sh`, atestacja artefaktu).
- Zakres: `deploy/nginx/revagy*.conf`, `deploy/caddy/`, `deploy/wydanie.sh`, `public/.well-known/`, `tools/test-nginx.sh`. Bez `deploy/podglad*` i `podglad.revagy.pl.conf` (wątek „Harden PR preview script”).
- Dawid: pisemna zgoda na SSH i reload nginx/Caddy w wątku wydania; HSTS `includeSubDomains` wymaga potwierdzenia, że wszystkie subdomeny mają TLS.

### E. Decyzje i kroki właściciela — bez PR do czasu odpowiedzi
| Temat | Issue / źródło | Co potrzebne od Dawida |
|---|---|---|
| Monitoring produkcji | #82 | wybór: harmonogram w GitHub (0 zł) czy zewn. usługa + adres powiadomień |
| Kopie poza serwer | #83 | miejsce (Storage Box / S3), koszt, klucz szyfrowania |
| Weryfikacja hosta | #85, #88, #89 | uruchomienie komend z issues na hoście |
| DNS i poczta | #93 | CAA, DMARC `rua`, SPF u rejestratora |
| Clarity maskowanie | #86 | ustawienie w panelu Clarity |
| Zgoda wygasa | #94 | czas ważności zgody (np. 6 lub 12 mies.) — zmiana polityki prywatności |
| Pole formularza | #124 | nowe brzmienie zgodne z D-044 + zmiana bramki/CRM |
| Strona główna | #125, #127 (hero MP4), #130 (stopka) | wyjątek od D-015/D-064 albo zostawić |
| Treść podstron | #129, #128 (tytuł kontaktu) | zgoda na skrócenie kroków i nowy tytuł |
| Gałęzie | #118 | usunięcie 3 gałęzi `podglad/*` i scalonych, włączenie auto-usuwania |
| Nazwy systemów | krok 9, D-059 | zgody klientów na nazwy (Wariant 1) |
| Kwoty | D-029, D-030 | ceny „od” pakietów i pilota Enterprise |

## 4. Proponowana kolejność

1. Teraz (równolegle, 3 wątki + 2 trwające): A, B (po wątku Fix), D-część w repo.
2. Po scaleniu A–B: C.
3. Jedno wydanie D na serwer po zgodzie Dawida (nginx + security.txt + Caddy), razem z kontrolą produkcji.
4. E: Dawid odpowiada punkt po punkcie; każdy „tak” = osobna mała karta.
