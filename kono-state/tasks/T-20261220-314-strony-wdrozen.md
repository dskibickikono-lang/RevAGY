---
id: T-20261220-314
title: Osobne strony wdrożeń /wdrozenia/<slug>.html i lista z filtrem działów (#314)
channel: pm-local
requested_by: owner
status: zmergowane (PR #410 b9dde4f)
created: 2026-12-20
updated: 2026-12-26
branch: agent/wdrozenia-314
base: main (3617b50)
---

# T-20261220-314 — strony wdrożeń i lista na /wdrozenia

Zlecenie: decyzja właściciela 18.12.2026 17:21 UTC na #314 („Tak, plus lista na /wdrozenia”); 20.12.2026 16:13 UTC
wybór wydania W2 „oferta i dowody”, start od #314. Merge PR: tylko właściciel. Bez wydania na serwer.

## Etap 1: plan i makieta (ten commit)

- Plan: `kono-state/notes/2026-12-20-plan-wdrozenia-314.md` (kopia i zrzuty 390/1280 w `/mnt/project-files/wdrozenia-314/`).
- Makieta zbudowana prawdziwym buildem Astro z niezacommitowanego prototypu (`makieta-prototyp.patch` w folderze projektu).
- Czeka na: zgodę właściciela na szablon i listę (reguła 8) oraz zgodę koordynatora na pliki spoza zakresu (sekcja 4 planu).

## Etap 2: kod

Zgoda właściciela: 20.12.2026 16:31 UTC „Ok” na karcie „Zatwierdzasz szablon strony wdrożenia i listę jak na makiecie?”
(odczytane jako rekomendowana opcja „Tak, buduj jak na makiecie”). Zakres plików spoza kontraktu L1 rozszerzył
koordynator (16:19, 16:36, 16:39 UTC): layout podstron, podstrony.css, OpisWdrozenia, rejestr twierdzeń, agentic-web,
validate-dist, check-tresc, testy agentic-web/nawigacja/spojnosc-warstw, jeden tekst linku na głównej.

- `src/pages/wdrozenia/[slug].astro`: 9 stron z `src/data/dowody.mjs` (Article, okruszki 3-poziomowe); 2 z `noindex`
  (brak sytuacji przed: `sprzedaz-crm`; brak „Jak mierzone”: `sprzedaz-zapytania`).
- `src/pages/wdrozenia.astro`: lista wszystkich opisów z filtrem działów (kotwice), dawne kotwice na kartach; bez „cztery”.
- `src/data/dowody.mjs`: pola `slug`, `dzial`, `sytuacja`, `polaczylismy`, `dopiski`, `liczby`, `naglowek` (teksty dosłownie
  ze stron), pomocniki `listaWdrozen`, `kompletnyOpis`, `adresWdrozenia`, `DZIALY_WDROZEN`; 4 opisy z /wdrozenia.html
  mają pełny opis na stronie wdrożenia (dawna sekcja w `takzeNa`).
- `src/components/OpisWdrozenia.astro`: odnośnik „Zobacz całe wdrożenie” na stronach działów.
- `src/layouts/PodstronaLayout.astro`: prop `posrednie` (okruszki i BreadcrumbList).
- `src/pages/index.astro:395`: tekst linku „Zobacz cztery wdrożenia” → „Zobacz przykłady wdrożeń” (adres bez zmian).
- `integrations/agentic-web.mjs`: pole `url` w `case-studies.json`, kontrola cytatów na stronach wdrożeń.
- `tools/validate-dist.cjs`, `tools/check-tresc.cjs`: strony `wdrozenia/*.html` dopuszczone wzorcem i sprawdzane
  jak podstrona bez filmu; strony z `noindex` bez wymogu mapy, lustra i llms-full.
- `tools/rejestr-twierdzen.json`: nowe adresy w `strony` 65 wierszy (te same frazy), usunięte 5 wierszy „cztery …”.
- Rejestr decyzji: wiersz `D-099`; `D-020` i `D-083` → „zmieniona (D-099)”.

## Wynik

- PR: #410
- SHA: 9348570 (kod), c4abd94 (plan)
- Testy lokalne (kontener Linux, Node 22): build OK; test:tools 400/400 (5 pominiętych); check:dist OK; smoke 609/610
  (1 pominięty); lint 0; astro check 0 błędów; zrzuty głównej: różnica tylko w tekście linku (ok. 900 px, wymiary bez zmian).
  Pełny przebieg przed merge: CI / KONO Boss.
