---
id: T-20261204-009
title: Strażnicy bloga /wiedza/ — testy i kontrole treści gotowych szablonów
channel: pm-local
requested_by: owner
status: zmergowane (fda9353)
created: 2026-12-05
updated: 2026-12-05
branch: claude/project-thread-afmrej (po merge PR #142, karta 010)
base: main (1c8415b, po PR #142)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/145
sha: 4493285 (kod), 1cc73bf (karty)
---

# T-20261204-009 — Strażnicy bloga

Zlecenie: etap 2 planu 004 (wątek C, po karcie 010), „Budujemy” właściciela z 05.12.2026. Plan 004: sekcje 4, 6, 7 (#100).

## Zakres na wyłączność

`tools/lib/wiedza-kontrole.cjs`, `tools/tests/wiedza-*.test.cjs` (poza `wiedza-schema.test.cjs`), rozszerzenie
`tools/check-tresc.cjs` i `tools/check-podstrony-css.cjs`.

## Co sprawdzają strażnicy

1. Źródła `src/content/wiedza/*.md` (przed buildem): bez `# ` w treści, bez `<script>`/`<iframe>`/`<style>`/`<form>`,
   odnośniki od `/`, `#` albo `https://` (#110), bez `?temat=` w adresie kontaktu, obrazy z `alt`,
   ramka „W skrócie” tylko z miejscami `{{oferta.<pole>}}` (#107), wpis opublikowany bez `[Szkic…]`, `[Tekst…]`,
   `[liczba]`, `TODO`.
2. Strony bloga w `dist/`: reguły treści z `tools/lib/tresc.cjs` (tryb „kontakt”: D-033, zakazane frazy, `{{…}}`,
   rejestr twierdzeń, nagłówki, JSON-LD; liczniki szablonu i `<time>` pominięte), żadnej strony szkicu w `dist/`,
   tabele w przewijanym regionie z nazwą (#123), obrazy z `alt`, wymiarami i `loading="lazy"`, `wiedza.css` w `<head>`.
3. `check-podstrony-css` domyślnie sprawdza `podstrony.css` i `wiedza.css`.
4. #100: test produkcyjnego `dist/` w `wiedza-kontrole.test.cjs` pomija się bez builda tylko lokalnie;
   z `CI=true` (GitHub Actions) albo `REVAGY_WYMAGAJ_DIST=1` brak builda to błąd.

Kontrole działają w `check:dist` (krok `check-tresc`, tryb pełny), więc obejmują CI bez zmian w workflow.

## Dowód: celowo zepsuty wpis zatrzymuje kontrole

Trzy poprawne opublikowane wpisy kontrolne (lokalnie, poza commitem): `check-tresc --tylko-wiedza` → kod 0, wszystkie
strony bloga OK. Ten sam wpis zepsuty (`# ` w treści, „HubSpot”, „37%”, odnośnik względny i `http://`, `?temat=`,
„1 990 zł netto” w „W skrócie”, „[Tekst makiety]”) → kod 1, 12 błędów (`/mnt/project-files/blog-009/dowod-zepsuty-wpis.txt`).
Build ze szkicami (`REVAGY_SZKICE=1`) → kod 1: „strona szkicu w dist/”.

## Testy (Linux, kontener chmurowy, Node 22.23.5, main 1c8415b + ta karta)

- `npm run build` (klucz Turnstile z migawki): 17 stron; `npm run check:dist`: 6/6; `npm run test:tools`: 308/308, 0 pominiętych.
- `wiedza-kontrole.test.cjs`: 10/10; bez `dist/` lokalnie 1 pominięty, z `CI=true` ten sam test kończy się błędem (#100).
- Dowód powtórzony na main 1c8415b (z łatką podpięcia 010): poprawne wpisy kod 0, zepsuty wpis kod 1, te same 12 błędów.
- Uwaga: dopóki szablon nie ładuje `wiedza.css` (łatka integratora), pierwszy opublikowany wpis zatrzyma `check:dist`
  błędem „brak stylu bloga” — to zamierzone.
