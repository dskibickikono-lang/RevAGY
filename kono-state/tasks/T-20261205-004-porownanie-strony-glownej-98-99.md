---
id: T-20261205-004
title: Porównanie strony głównej — baza z gita zamiast ręcznego pliku (#98), ?v=, ścisłe wpisy i przeniesienia (#99)
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-12-05
updated: 2026-12-05
branch: claude/porownanie-glownej-1796487667
base: main (079b4ef)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/148
sha: f7e7a87 (merge ec47084)
---

# T-20261205-004 — porównanie strony głównej (#98, #99)

Plan 004, sekcja 7: #98 i #99 przed etapem 3 bloga (karta 011 zmienia stronę główną: menu, stopka, odnośniki FAQ).

## Pliki (zakres)

- `tools/lib/baza.cjs`, `tools/compare-home.cjs`, `tools/lib/porownanie.cjs` — narzędzia porównania.
- `.github/workflows/ci.yml` — krok „Baza porównań (push do main)”.
- `tools/baseline/index.baza.html` — usunięty.
- `tools/etapy/zmiana-strony-glownej.json` — wyczyszczona lista (wpisy T-054 są na main), nowa sekcja `przeniesione`.
- `tools/tests/compare-home.test.cjs`, `tools/tests/smoke-lib.test.cjs` — testy.
- `README.md` — procedura zmiany strony głównej.

## #98

- Baza: `REVAGY_BAZA_PLIK` → `REVAGY_BAZA_REF` / `origin/$GITHUB_BASE_REF` → brak (tylko migawka). Bez pliku `index.baza.html`.
- CI na push do main: `git fetch --depth=1 origin ${{ github.event.before }}` i `REVAGY_BAZA_REF` w `GITHUB_ENV`
  (dotyczy też `compare-film` i geometrii w teście dymnym). Nieudany fetch = błąd joba (T-03).
- Migawka równa bazie, a lista niepusta: ostrzeżenie (nie błąd, żeby PR-y bez zmiany głównej nie musiały sprzątać listy).

## #99

- `?v=<8 znaków>` usuwany z wartości atrybutów przed porównaniem z bazą (skrót sprawdza `validate-dist`). Bajtowa migawka
  i `htmlBaseline` bez zmian (strażnik D-015 zostaje).
- Wpisy `dodane`/`usuniete`/`przeniesione`: wymagane `znacznik` i niepuste `klasa`/`href`/`tekst`.
- Nowy typ zmiany `przeniesione`: cały element z tekstem usunięty w jednym miejscu i identyczny dodany w innym; wyłączony
  z dopasowania po szkielecie. Przeniesienie ze zmianą w środku zostaje usunięciem + dodaniem.

## Testy (Linux, kontener chmurowy, 05.12.2026)

- `REVAGY_BAZA_REF=origin/main npm run check:dist`: 6/6 (314 testów, 1 pominięty: scena OG bez Chromium).
- `compare-home.test.cjs` + `smoke-lib.test.cjs`: 31/31 (5 nowych przypadków).
- Historia migawek: 59861c0→1de37c1 daje 6 zmian atrybutów (wcześniej 7, bez wpisu `nav.js?v=`); 997ddf7→59861c0,
  8a622c3→997ddf7, c2b6bea→032ca69 bez błędów, ≤52 ms.
