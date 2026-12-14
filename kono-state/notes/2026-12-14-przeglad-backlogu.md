# Przegląd backlogu RevAGY — 14.12.2026 (karta T-20261214-010)

Baza: `main` 7b92834. Tylko odczyt: nic nie zmienione, żadne issue nie zamknięte.
Dowody: opisy scalonych PR-ów (odniesienia `#N`), komentarze na issues, `curl` produkcji (sprawdzone tylko #92 i #122).

## 1. Otwarte issues: 41

| Grupa | Liczba | Issues |
|---|---|---|
| Zrobione na main/produkcji, do zamknięcia | 10 | #90, #92, #100, #103, #105, #122, #126, #128, #129, #130 |
| Odrzucone na stałe decyzją, do zamknięcia jako „nie będzie robione” | 2 | #82 (monitoring), #83 (kopie poza serwer) |
| Odłożone decyzją (zostają otwarte) | 4 | #56 (pakiet B), #75 (a11y), #81 (ochrona main, wycofana 05.12), #93 (DNS etap 2 ~04.01.2027) |
| Częściowo zrobione | 16 | niżej |
| Aktualne, nieruszone | 9 | niżej |

### Do zamknięcia (zrobione)

| # | P | Dowód |
|---|---|---|
| 90 | P3 | PR 177: D-07…D-11 w `wydanie.sh` (blokada, sygnały, --prune) |
| 92 | P3 | PR 171; produkcja: `/.well-known/security.txt` 200 (Expires 30.11.2027) |
| 100 | P2 | PR 159 + 185: w CI brak builda = błąd |
| 103 | P3 | PR 186: Lighthouse na paczce wydania, cache Chromium, status każdego PR |
| 105 | P3 | PR 184: Node 22.23.5 w `.nvmrc`, Lighthouse z lockfile |
| 122 | P2 | PR 174; produkcja: `/agenci-ai` → 301 `/agenci-ai.html` |
| 126 | P3 | PR 205 + 243 (C2): LCP 390 px 1,3–1,5 s → 0,3–0,4 s (lokalnie) |
| 128 | P3 | PR 204 (og:image z kadru, separator) + 229 (tytuł kontaktu) |
| 129 | P3 | PR 230 (BlokKonwersji, D-073) |
| 130 | P3 | PR 203 (cele dotykowe); fokus Turnstile = ramka Cloudflare, poza naszym CSS |

### Częściowo zrobione (co zostało)

| # | P | Zostało |
|---|---|---|
| 84 | P2 | wzorzec Caddy w repo (PR 176), nie wgrany: produkcja nadal 2× `Server` (Caddy + nginx) |
| 121 | P2 | immutable dla `?v=` jest (PR 174); brotli/zstd brak — produkcja `gzip` (Caddy, SSH) |
| 91 | P3 | HSTS 2 lata + includeSubDomains na produkcji; brak raportów CSP |
| 87 | P2 | akcje przypięte do SHA (PR 183); Dependabot w ustawieniach = krok właściciela |
| 102 | P2 | tsconfig/astro check/ESLint jako raport bez blokady (PR 188) |
| 95 | P3 | pkt 1–2 (PR 189, 177); pkt 3 retencja = #83, wykluczone → kandydat do zamknięcia |
| 108 | P2 | kopia treści usunięta (PR 140); przeniesienie struktur do `src/data` czekało na decyzję |
| 109 | P3 | meta i JSON-LD wspólne (PR 187); zostały preload krojów i API układów |
| 112 | P2 | ciasteczka Clarity czyszczone (PR 179); wspólna konfiguracja zgody — pasuje do #261 |
| 114 | P3 | wspólny moduł czytania HTML w integracjach |
| 115 | P3 | wspólny moduł UTM (`kontakt.js` + `wejscie.js`) |
| 116 | P3 | nazwa filmu 2× na podstronach, walidacja plików danych |
| 117 | P2 | README nieaktualny (CLAUDE.md i `docs/jak-pracujemy.md` są) |
| 118 | P3 | 182 gałęzie zdalne, auto-usuwanie po merge wyłączone (ustawienie właściciela) |
| 119 | P3 | wspólne pomocniki są (PR 172); resztki w `smoke-test.cjs` |
| 127 | P3 | AVIF/WebP + fetchpriority są; minifikacja CSS i hero MP4 (główna, D-015) |

### Aktualne, nieruszone

| # | P | Uwagi |
|---|---|---|
| 261 | P2 | podwójny baner zgody (statystyki + Meta) — nowe 12.12 |
| 97 | P2 | `smoke-test.cjs` monolit, sztywne pauzy |
| 101 | P2 | brak testów jednostkowych `public/assets/js` |
| 85, 88, 89 | P2 | weryfikacja tylko na hoście (bramka, Matomo/MariaDB, SSH/zapora) |
| 86 | P2 | maskowanie Clarity = ustawienie panelu (właściciel) |
| 94 | P3 | zgoda bez wygasania i wersji — pasuje do #261 |
| 125 | P3 | tablist „Model współpracy” na głównej (D-015) |

## 2. Otwarte PR-y: 3

| PR | Stan | Na co czeka |
|---|---|---|
| 283 karta wydania 7b92834 | CI 3 OK / 1 pominięty, bez konfliktów | wydanie trwa teraz (Faza 1–2 OK 00:13); po wyniku merge Dawid |
| 263 D-075 Lead CAPI tylko po zgodzie (Dawid) | **konflikty** od 12.12, 10 plików | rozwiązanie konfliktów. Dziś main i produkcja wysyłają Lead do CAPI bez zgody marketingowej (`kontakt.js:94`) — PR to odwraca |
| 226 bot „Zespół REVAGY” | **konflikty** od 07.12 | nieaktualny: używa D-072 (zajęte przez ceny) i ID karty T-20261207-010 (zajęte) → do zamknięcia albo przepisania |

## 3. Karty kono-state z nieaktualnym statusem: 9

| Karta | Jest | Powinno być |
|---|---|---|
| T-20261206-010 backlog kodu | w-przegladzie | zmergowane (5a04e0f) |
| T-20261207-010 ceny | w-przegladzie | wdrozone (b5c3682, wydanie 552e00e) |
| T-20261210-020 paczka C | w-przegladzie | wdrozone (0c9ee43) |
| T-20261211-040 pkt 3b | w-przegladzie | wdrozone (wydanie db67ad3) |
| T-20261212-045 spójność warstw | w-przegladzie | zmergowane (42b2500) |
| T-20261213-020 K4–K8 | w-przegladzie | zmergowane (1f56c4b); po bieżącym wydaniu: wdrozone (7b92834) |
| T-20261206-005 dowody nazw | czeka-na-decyzje-wlasciciela | zmergowane (17c6a7a, krok 9 zamknięty 06.12) |
| T-20261212-040 plan recenzji | zaakceptowany | do sprawdzenia: tory scalone 12–13.12 |
| T-20261212-010 indeksacja | czeka-na-wlasciciela | do potwierdzenia u Dawida (GSC) |

Zdublowane ID kart: T-20261204-013, T-20261204-015, T-20261210-030 (pkt 3 i wydanie 0c9ee43).
Dokument `2026-12-06-nastepny-pakiet-backlogu.md` jest nieaktualny (stan 06.12; paczki A–D zrobione).

## 4. Wątki projektu

- W toku: „Release main to production” (wydanie 7b92834, nie utknęło).
- Czeka: „Plan monitoring and DNS hardening” — DNS etap 2 ~04.01.2027 + alias dmarc@revagy.pl.
- Do zamknięcia (praca skończona, wątek otwarty): „Add Meta Pixel and Conversions API”, „Deploy Meta CAPI to production”, „Restore a normal Astro workflow”, „Uruchomić podgląd PR”, „Release blog to production server”.

## 5. Propozycja pakietu (do akceptacji)

1. **Porządek kono-state** (1 PR, tylko `kono-state/`): 9 statusów kart, 3 zdublowane ID, odświeżony dokument backlogu.
2. **Zamknięcie 12 issues** z komentarzem-dowodem: 10 zrobionych + #82, #83 jako „nie będzie robione”; #95 do zamknięcia po decyzji.
3. **PR 263 (D-075)**: rozwiązać konflikty z main, CI, merge Dawid, potem wydanie. Zmienia zachowanie RODO na produkcji.
4. **Jeden panel zgód** (#261 + #94 + reszta #112), po 263: wygląd banera = plan ze zrzutami do zgody.
5. **Testy JS i smoke** (#101 + #97): testy jednostkowe `public/assets/js`, podział smoke bez sztywnych pauz; tylko repo.

Poza pakietem: zamknięcie PR 226; Caddy (#84, #121 brotli) przy najbliższym wydaniu za zgodą SSH.
