---
id: T-048
title: Static Agentic Web — lustra Markdown, pliki JSON i OpenAPI dla agentów, lokalny serwer MCP, dynamiczna mapa witryny, Article i ContactPage
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-11-30
updated: 2026-12-01
branch: feat/t048-agentic-web-mcp-aeo
base: feat/t047-seo-aeo-glowna-llms-ci (PR #63)
depends_on: T-047
pr: https://github.com/dskibickikono-lang/RevAGY/pull/64
decisions: [D-011, D-013, D-019, D-024, D-025, D-028, D-033, D-041, D-055, D-058]
---

# T-048 — Static Agentic Web + serwer MCP tylko do odczytu + techniczne SEO/AEO wszystkich stron

## Cel

Drugi z trzech kaskadowych PR (T-047 → T-048 → T-049). Agenci AI i narzędzia CLI/IDE dostają statyczne,
maszynowe reprezentacje strony, które mówią dokładnie to samo co HTML, bo powstają przy buildzie z tych samych
źródeł i są pilnowane walidatorem. Bez nowych procesów na VPS i bez zależności npm. Żaden z tych plików
nie gwarantuje cytowania ani pozycji; usuwa bariery odczytu i rozjazdy.

## Co zostało zmienione

| Obszar | Pliki | Zmiana |
|---|---|---|
| Mapa witryny (L16) | `integrations/sitemap.mjs` (nowy), `public/sitemap.xml` (usunięty), `astro.config.mjs` | `dist/sitemap.xml` ze zbudowanych stron: adres kanoniczny i `<lastmod>` = `dateModified` strony (stała `aktualizacja`), bez `noindex`; strona bez adresu albo daty zatrzymuje build. Kolejność: główna, `tools/podstrony.json`, reszta. Wynik bajtowo równy dotychczasowemu plikowi. |
| Polityka robotów | `public/robots.txt` | Jawne `Allow: /` dla botów wyszukiwania i cytowania (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Googlebot, Bingbot, Applebot) i treningowych (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot), `User-agent: *`, `Sitemap:`, wskazówki do `llms.txt`, `llms-full.txt`, `.well-known/agent.json` i `mcp.json`. |
| Lustra Markdown | `integrations/llms-txt.mjs`, `src/layouts/BaseLayout.astro`, `src/layouts/PodstronaLayout.astro` | `dist/<plik>.md` dla 13 stron (nagłówek: tytuł, opis, adres, adres lustra, identyfikator encji, data, odnośnik do `llms-full.txt`; treść jak w `llms-full.txt`); `<link rel="alternate" type="text/markdown">` na stronie głównej, podstronach, kontakcie i polityce; `llms.txt` z sekcjami „Lustra Markdown” i „Dla agentów i narzędzi”. |
| Pliki dla agentów | `integrations/agentic-web.mjs` (nowy), `tools/mcp-revagy/definicje.mjs` (nowy) | `api-static/facts.json` (marka, warunki oferty z cytatami ze stron i wpisami rejestru: konsultacja 25 min, audyt 1 990 zł wliczany we wdrożenie z 14 dniami na rezygnację, 14 dni roboczych od dostępu do systemów, stała cena po audycie D-041; zasady; trzy drogi łączenia; wzór kalkulatora jak w `app.js`), `api-static/offerings.json` (usługi z `Service` podstron, poradniki z `Article`, pakiety, ścieżka współpracy, pilot produkcji), `api-static/case-studies.json` (wyłącznie `src/data/dowody.mjs`, `jakMierzone`, ujawnienie D-055), `.well-known/agent.json` (karta w stylu A2A: katalog statyczny tylko do odczytu, bez punktu wykonawczego), `.well-known/mcp.json`, `openapi.json` (OpenAPI 3.1.0). Data = największy `<lastmod>`; build sprawdza, że cytowane zdania nadal są na stronach. |
| Serwer MCP | `tools/mcp-revagy/server.mjs`, `tools/mcp-revagy/README.md` (nowe) | stdio JSON-RPC 2.0, MCP 2025-06-18, tylko do odczytu z `dist/`: `get_company_facts`, `list_offerings`, `get_verified_case_studies`, `calculate_roi_estimate`, `read_page_markdown` (tylko strony z mapy), `prepare_consultation_brief` (niczego nie wysyła; nazwy własne systemów zastępuje znacznikiem z ostrzeżeniem), `resources/list`, `resources/read`. |
| L11 i L12 | `src/layouts/PodstronaLayout.astro`, `src/pages/porownanie-rozwiazan.astro`, `src/pages/jak-wybrac-pierwszy-proces.astro`, `src/data/uslugi.mjs`, `src/layouts/BaseLayout.astro`, `src/pages/kontakt.astro`, `src/pages/polityka-prywatnosci.astro` | Poradniki: `Article` (autor i wydawca = organizacja, `dateModified`, bez wymyślonej daty publikacji) zamiast `Service`. Kontakt i polityka: `og:*`, `twitter:*`, JSON-LD `ContactPage` / `WebPage` + `BreadcrumbList` z `dateModified` (21.11 i 22.11 — daty z dotychczasowej mapy witryny). |
| nginx | `deploy/nginx/revagy.pl.conf`, `deploy/nginx/README.md`, `tools/test-nginx.sh` | `text/markdown; charset=utf-8` dla `*.md`; `application/json; charset=utf-8` + `Access-Control-Allow-Origin: *` (GET/HEAD, bez poświadczeń) dla `/.well-known/*.json`, `/openapi.json`, `/api-static/*.json`; nagłówki bezpieczeństwa w każdym bloku; 75 żądań kontrolnych (było 28). |
| Kontrole | `tools/validate-dist.cjs`, `tools/dom-contract.json`, `tools/check-tresc.cjs`, `tools/lib/tresc-maszynowe.cjs` (nowy), `tools/rejestr-twierdzen.json`, `tools/indexnow-ping.cjs` | Walidator: 22 pliki generowane (sitemap, 13 luster, 6 JSON, `llms*.txt`); lustro = adres kanoniczny, `<lastmod>`, `<link rel="alternate">`, parytet FAQ; JSON poprawny. `check-tresc`: lustra i sekcje `llms-full.txt` w trybie strony, pliki JSON — D-033 z odmianami, frazy, zaślepki, rejestr liczb (6 nowych wpisów: zakresy suwaków kalkulatora, „OpenAPI 3.1”, data stanu strony o bezpieczeństwie). IndexNow czyta mapę z `dist/`. |
| Strona główna | `tools/baseline/*`, `tools/etapy/zmiana-strony-glownej.json` | Jedna zmiana: `<link rel="alternate" type="text/markdown" href="index.html.md">` w `<head>`; geometria 0 px. |

## Testy (lokalnie, `/home/kono/work/revagy-t048`, Node 22.23.4, build z kluczem Turnstile)

- `npm run test:tools` — 235 testów (T-047: 184), w tym `agentic-web` (22), `mcp-revagy` (14, w tym na zbudowanym `dist/`), `agentic-tresc` (9), negatywne walidatora dla luster i JSON (7).
- `npm run check:dist`, `test:smoke`, `test:form`, `test:deploy`, `test:nginx` (75/75), `test:kopia`, `test:lighthouse`: wyniki w opisie PR.
- Determinizm: dwa kolejne buildy dają identyczne sumy wszystkich 95 plików `dist/` (także JSON i lustra).

## Pliki `dist/` do wydania (względem T-047)

Nowe (19): `index.html.md`, `integracja-systemow.html.md`, `wdrozenia.html.md`, `dla-firm.html.md`, `dane-i-bezpieczenstwo.html.md`,
`produkcja-i-logistyka.html.md`, `porownanie-rozwiazan.html.md`, `jak-wybrac-pierwszy-proces.html.md`, `finanse.html.md`,
`kadry-i-place.html.md`, `sprzedaz.html.md`, `kontakt.html.md`, `polityka-prywatnosci.html.md`, `api-static/facts.json`,
`api-static/offerings.json`, `api-static/case-studies.json`, `.well-known/agent.json`, `.well-known/mcp.json`, `openapi.json`.
Zmienione (15): 13 stron HTML poza `404.html`, `llms.txt`, `robots.txt`. Bez zmian: `404.html`, `llms-full.txt`, `sitemap.xml`
(teraz generowana, bajtowo ta sama). Usunięte: brak. Razem w artefakcie: 95 plików.
Na serwerze: nowy wzorzec vhosta (`deploy/nginx/revagy.pl.conf`, typy i CORS) — krok właściciela.

## Czego nie zmieniono

- Wygląd i treść stron; D-033 (pliki maszynowe są pod tą samą kontrolą nazw), D-050, D-036.
- Żadnych procesów serwerowych: serwer MCP działa lokalnie u użytkownika na kopii `dist/` albo repozytorium.
- Bez zależności npm; bez `new Date()` w artefaktach.

## Uwagi do decyzji

- `mcp.json` nie ma ustalonego standardu; format jest własny (klucze po angielsku, wartości po polsku), opisany w `tools/mcp-revagy/README.md`.
- `agent.json` celowo nie deklaruje punktu A2A (`url` = strona główna): katalog jest statyczny.
- W `facts.json` zakres „50–250 osób” jest przypisany do strony kadr i płac, bo tylko tam występuje na stronie (D-044); ogólny segment to „5–250 osób”.
