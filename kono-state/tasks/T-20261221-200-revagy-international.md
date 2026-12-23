---
id: T-20261221-200
title: REVAGY International — wersje językowe (en, de-DE, de-AT, cs-CZ, nl-NL); etap 1 rdzeń i ochrona PL
channel: pm-local
requested_by: owner
status: wdrozone (etap 3, PR #441, wydanie T-20261223-010)
created: 2026-12-21
updated: 2026-12-23
branch: agent/revagy-international-publikacja-en
base: main (18ea1a9)
---

# T-20261221-200 — REVAGY International

Zlecenie: właściciel 21.12.2026 18:51 (czas lokalny), wątek „Plan REVAGY International”. Merge: tylko właściciel.
Bez wydania, domen, DNS, serwera i Matomo. Plan i inwentaryzacja: prywatne pliki projektu (poza repo).

## Decyzje właściciela (21–22.12.2026, czas lokalny)
1. 19:03 adresy: katalogi na revagy.pl (`/en/`, `/de-de/`, `/de-at/`, `/cs-cz/`, `/nl-nl/`), revagy.eu po pilotażu.
2. 21:17 pilotaż: angielski, droga Marketing i RevOps → wdrożenie „jeden wlot leadów z reklam” (100/100, HR KONO S.A.)
   → O REVAGY → kontakt → potwierdzenie; 8 stron, noindex do odbioru.
3. 00:11 konsultacje po angielsku prowadzi właściciel; 00:11 wizyta u klienta także za granicą, dojazd osobno (bez kwoty).
4. 00:13 klienci spoza Polski: te same liczby w EUR netto; klienci z Polski w PLN bez zmian.
5. 00:14 „Tak, buduj etap 1”. Wpis D-103 w rejestrze: osobny PR, scalany na końcu.

## Etap 1 (ten PR)
- `src/config/rynki.mjs`, `src/i18n/strony.mjs` (pusty rejestr wersji), `src/components/Alternatywy.astro`.
- Układy Base/Podstrona/Wiedza i MetaUdostepnien: `lang`, adres kanoniczny, `og:locale`, `inLanguage`, hreflang i
  noindex z katalogu rynku. `integrations/sitemap.mjs`: xhtml:link tylko przy hreflang.
- Kontrole: `tools/lib/wersje-jezykowe.cjs` w validate-dist (wzajemność, x-default, noindex, de-at ≠ de-de; lang
  i canonical wg rynku; strony z katalogów rynków), `tools/check-tlumaczenia.cjs` (krok 6 check-all, zmiana źródła PL
  = ostrzeżenie), `tools/porownaj-dist-pl.cjs`, testy `tools/tests/wersje-jezykowe.test.cjs` (16).
- Dokumentacja: `docs/jak-pracujemy.md`, sekcja „Wersje językowe (D-103)”.

## Wynik testów (Linux, Node 26.15.1, kontener)
- dist PL z gałęzi = dist z main 930ad2b: 285 plików bajt w bajt (HTML, JSON-LD, sitemap, llms, lustra, api-static,
  .well-known, openapi). Zrzuty głównej 320/390/844x390/1280: 0 px różnicy.
- build OK, check:dist 6/6 OK, test:tools 425/432 (7 pominiętych: brak przeglądarki w kontenerze, w CI działają),
  typecheck 0 błędów, lint 0.
- Próba z atrapą strony EN (niecommitowana): hreflang wzajemny, x-default, sitemap z xhtml:link, de-de w budowie z noindex.

Etap 1 scalony 22.12.2026 (#436, D-103 w #437), niewydany.

## Etap 2: pilotaż EN (noindex, w budowie)
Zgoda właściciela 22.12.2026 09:24 (czas lokalny): „Tak, buduj strony EN” na tekst z prywatnego pliku projektu.
- 7 stron w `src/pages/en/` (start, marketing-revops, case study 100/100, about, contact, privacy-policy, 404),
  wpisy `w-budowie` w `src/i18n/strony.mjs`. Bez linku do EN na stronach PL (menu PL bez zmian).
- Nagłówek, stopka, okruszki i menu EN tylko na `/en/` (`NAWIGACJA_RYNKOW.en`); PL bajt w bajt.
- Formularz i baner zgód: teksty EN wybierane przez `lang="en"`; logika, pola, wersja informacji, zdarzenia bez zmian.
- Rejestr twierdzeń: frazy EN (`tlumaczenia.en`) przy istniejących ID, tylko na stronach EN.
- Kontrole: strony rynków z rejestru w validate-dist i check-tresc (noindex, poza sitemap/llms/facts/MCP, formularz
  jak PL), testy `tools/tests/strony-rynkow.test.cjs` (testy negatywne każdej reguły).

## Wynik testów etapu 2 (Linux, Node 26.15.1, kontener)
- dist PL = main 0258ca1 poza `?v=` analytics.js/kontakt.js w 74 plikach; sitemap, llms, facts, MCP bez zmian.
- build OK, check:dist 6/6, test:tools 440/447 (7 pominiętych: przeglądarka), typecheck 0 błędów, lint 0,
  test:form 25/25. Formularz i zgody PL+EN na atrapach: zero żądań przed zgodą i po odmowie, po zgodzie 1× odsłona,
  1× Formularz/Przyjęty.

## Otwarte (osobne zgody)
Adres `/en/` na serwerze (nginx), link do EN na stronach PL, e-mail potwierdzenia i strona rezerwacji po angielsku,
llms/facts/MCP dla EN przy publikacji, przegląd prawny tłumaczenia polityki.

Etap 2 scalony 22.12.2026 (#438), wydany 22.12 21:36 (ukryty, noindex). Menu i baner EN zatwierdzone 22.12 23:01.

## Etap 3: publikacja EN (ten PR)
Decyzja właściciela 23.12.2026 01:25 (czas lokalny), karta „Publikujemy wersję angielską razem z częścią dla agentów
według planu?” → „Tak, z linkiem w stopce PL”. Plan: prywatny plik projektu „plan-publikacji-en.md”.
- `src/config/rynki.mjs` (en publiczny), `src/i18n/strony.mjs` (6 stron zatwierdzonych, 404 w budowie): indeksowanie,
  hreflang pl↔en + x-default, wpisy w mapie strony (bez zmian `integrations/sitemap.mjs`, zajęty przez PR 226).
- Część dla agentów: `integrations/llms-txt.mjs` (lustra EN, `en/llms.txt`, `en/llms-full.txt`, linia „Wersje
  językowe” w `llms.txt`; polskie llms-full i llms-oferta bez stron EN), `integrations/agentic-web.mjs` (facts.json
  `wersjeJezykowe`, schemat OpenAPI; MCP i karta agenta z lustrami EN z mapy), `src/config/marka.mjs`
  (`availableLanguage: ['pl', 'en']`), oferta audytu w EUR netto w JSON-LD `src/pages/en/marketing-revops.astro`.
  Źródła facts.json i OpenAPI: `integrations/agentic-web.mjs`.
- Stopka PL: link „English” w wierszu prawnym (`src/components/Stopka.astro`, `WERSJE_STOPKI` w
  `src/config/nawigacja.mjs`), deklaracja `tools/etapy/strona-glowna.json`.
- Kontrole: `tools/validate-dist.cjs`, `tools/lib/wersje-jezykowe.cjs` (pliki maszynowe rynku), `tools/check-tresc.cjs`
  (sekcje EN w `en/llms-full.txt`), testy `nawigacja` i `wersje-jezykowe`; `tools/smoke-test.cjs`: serwer testowy
  podaje index.html katalogu jak nginx (katalog bez index.html = 404).

## Wynik testów etapu 3 (Linux, Node 26.15.1, kontener)
- build OK, check:dist 6/6 (baza main 18ea1a9), test:tools 440/447 (7 pominiętych: przeglądarka), typecheck 0 błędów,
  lint OK, smoke 632/633 (1 pominięty), zrzuty strony głównej: różnica tylko w stopce (zadeklarowana).

Etap 3 scalony 23.12.2026 (#441, b5e22ee), wydany 23.12.2026 10:53 (T-20261223-010). Otwarte osobne zgody: IndexNow i Google,
e-mail potwierdzenia po angielsku; przegląd prawny polityki EN po stronie właściciela.
