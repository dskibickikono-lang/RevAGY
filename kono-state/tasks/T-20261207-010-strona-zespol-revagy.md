---
id: T-20261207-010
title: Strona „Zespół REVAGY” jako autor bloga
channel: pm-local
requested_by: owner
status: do przeglądu (PR nie otwarty, commit robi koordynator)
created: 2026-12-07
updated: 2026-12-07
branch: agent/strona-zespol-revagy
base: main (48429bb)
decisions: [D-014, D-018, D-033, D-034, D-048, D-054, D-055, D-062, D-065, D-070, D-072]
---

# T-20261207-010 — Strona „Zespół REVAGY” jako autor bloga

## Podstawa
Decyzja marketingowa właściciela z 07.12.2026 15:41 (Europe/Warsaw): autorem bloga jest marka, na blogu jest strona
zespołu z liczbą wdrożeń, branżami, liczbami i zrzutami z wdrożeń, bez nazwisk. Zgoda na PR jest. Rejestr: propozycja
D-072 (merge = zgoda, D-069).

## Adres
`/wiedza/zespol-revagy.html` (obok `/wiedza/jak-powstaja-materialy.html`). Powód: to strona typu AboutPage bloga,
którą już obsługują trasa `src/pages/wiedza/[strona].astro`, mapa witryny, lustra Markdown i kontrola treści bloga.
Strona w katalogu głównym (`/zespol-revagy.html`) wymagałaby zmian w `integrations/agentic-web.mjs` i
`tools/lib/podstrona.cjs`, które zakładają, że każda podstrona z `tools/podstrony.json` to oferta (Service).
Dlatego bez wiersza w `tools/podstrony.json` (lista podstron ofertowych) i bez `uslugi.mjs`.

## Zmiany
1. `src/components/wiedza/StronaZespolu.astro` (treść), `src/data/zespol.mjs` (pola właściciela, null = ramka „do uzupełnienia”).
2. `src/components/wiedza/PodpisAutora.astro`: podpis we wpisach linkuje do strony zespołu; `[strona].astro`: nowa strona,
   link w „Kto pisze” (data strony o redakcji 2026-12-07).
3. `src/lib/wiedza/schema.mjs`: `author` = Organization (`@id`, `name`, `url`) ze stroną zespołu; AboutPage z `mainEntity`.
4. `kolekcja.mjs` (slug zarezerwowany), `integrations/sitemap.mjs` (kolejność), `tools/rejestr-twierdzen.json` (3 wiersze).
5. Testy: `tools/tests/zespol-revagy.test.cjs`; poprawki `wiedza-schema.test.cjs`, `sitemap-wiedza.test.cjs`.
6. Rejestr: propozycja D-072.

## Do uzupełnienia przez właściciela (widoczne na stronie)
- łączna liczba wdrożeń REVAGY (`ZESPOL.lacznaLiczbaWdrozen`), liczba branż (`ZESPOL.liczbaBranz`),
- zrzuty z wdrożeń (`ZESPOL.zrzuty`, wymagają pisemnej zgody klienta, D-034).

## Do decyzji
- Zdania o AI i o zatwierdzaniu przez właściciela (sekcja „Jak powstają teksty”) do potwierdzenia.
- Niezależność HR KADRA (D-054) kontra rejestr KRS: strona nie nazywa jej „niezależną”; wątek w raporcie autor-bloga, sekcja 6.1.
- Zdanie „ludzie, którzy automatyzują…” w leadzie strony o redakcji koliduje z D-014; nie zmienione w tym zakresie.
