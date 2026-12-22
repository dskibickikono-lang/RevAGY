---
id: T-20261221-200
title: REVAGY International — wersje językowe (en, de-DE, de-AT, cs-CZ, nl-NL); etap 1 rdzeń i ochrona PL
channel: pm-local
requested_by: owner
status: w-przegladzie
created: 2026-12-21
updated: 2026-12-22
branch: agent/revagy-international-rdzen
base: main (930ad2b)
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

## Następny etap (osobna zgoda)
Treść pilotażu EN; rejestracja stron rynków w `tools/podstrony.json`; dane maszynowe (llms, facts, MCP) per język;
formularz i potwierdzenie po angielsku.
