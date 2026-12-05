---
id: T-20261204-011
title: Blog /wiedza/ — menu, stopka z RSS, bloki poradników na stronach usług, FAQ głównej (integrator)
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-12-05
updated: 2026-12-05
branch: claude/blog-011-nawigacja-1796488957
base: main (724f402, po PR 152 i 150)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/153
sha: b002735
---

# T-20261204-011 — blog w nawigacji

Zgoda: D-067 (wyjątek od D-015 dla nagłówka i stopki, zmiana D-064 pkt 1), D-058 (linki w FAQ głównej). Plan 002 sekcja 9.

## Zakres

- `src/config/nawigacja.mjs`: w grupie „Wiedza” „Wszystkie artykuły” (/wiedza.html) zamiast „Ile kosztuje audyt
  automatyzacji”, układ 4/4/4 bez zmian; `KANAL_RSS`. Wyrocznia NAWIGACJA_D064 w tools/lib/smoke.cjs tak samo.
- `Naglowek.astro` + wyrocznia: strony bloga (/wiedza.html, /wiedza/…) podświetlają grupę „Wiedza”.
- `Stopka.astro`: „Kanał RSS” (/wiedza/rss.xml) w dolnym wierszu, obok polityki prywatności.
- Blok „Poradniki do tego tematu” (`src/components/wiedza/PoradnikiTematu.astro`, wybór `poradnikiUslugi` w
  kolekcja.mjs) przed wezwaniem na 8 stronach usług klastrów; tylko opublikowane wpisy, do 3, bez wpisów brak bloku.
  Wygląd .trio/.trust ze styles.css; na kartach klaster i tytuł (bez opisu: liczby w opisach wymagałyby wierszy rejestru).
- `index.astro`: odnośnik pod odpowiedzią „Ile kosztuje audyt?” do /wiedza/ile-kosztuje-audyt-automatyzacji.html.
- Kontrakt: blok poradników poza sumą strony (validate-dist: sumaStrony w htmlBaseline i pageComparison; nowa kontrola
  sprawdzPoradnikiUslug: 1–3 odnośniki do opublikowanych wpisów). Bez tego każdy nowy wpis zmieniałby sumy stron usług
  i wymagał PR-a integratora z kontraktem.
- Migawka strony głównej + lista zmian (7 zmian: 2 teksty, 2 href, 3 dodane).
- Testy: poradnikiUslugi (szkielet-bloga), RSS w stopce i aktywna grupa na stronach bloga (nawigacja), suma strony
  i kontrola bloku (validate-dist-blog).
- Zrzuty kontrolne: /mnt/project-files/blog-011/.

## Testy (Linux, kontener chmurowy, 05.12.2026, baza = origin/main 724f402)

- build + `REVAGY_BAZA_REF=origin/main npm run check:dist`: 6/6 OK, 319 pass, 0 fail, 1 pominięty.
- smoke: 508 z 509, 0 błędów, 1 pominięty.
- Blok widoczny na 6 stronach usług (z wpisami 012 i PR 150).

### Poprawka po czerwonym CI (merge main 8885064 z PR 149)

- Przyczyna: tytuł wpisu „Obieg faktur kosztowych w firmie 50–250 osób” trafiał w bloku na finanse.html, do lustra
  finanse.html.md i llms-full.txt; check-tresc zgłaszał liczbę „50” bez wiersza rejestru.
- Poprawka: sekcja bloku ma `data-llms-ignore` (poza lustrami Markdown i llms-full.txt), check-tresc sprawdza podstrony
  bez bloku (`bezPoradnikow`); tytuły wpisów sprawdza strażnik bloga na stronach wpisów. Kontrakt: nowe sumy luster .md.
- build + `REVAGY_BAZA_REF=origin/main npm run check:dist`: 6/6 OK, 319 pass, 0 fail, 1 pominięty.
- smoke: 508 z 509, 0 błędów, 1 pominięty.

### Poprawka po recenzji (geometria stopki strony głównej)

- Smoke z bazą origin/main (`REVAGY_BAZA_REF=origin/main`) pokazał stopkę niższą o 22,5 px (1280) i 12,5 px (390):
  wcześniejszy przebieg bez bazy pominął ten test. Dopisano `geometria.sekcje` = `footer` z opisem D-067
  w tools/etapy/zmiana-strony-glownej.json; nagłówek i sekcje <main> nadal porównywane.
- build + check:dist (baza origin/main): 6/6 OK, 319 pass, 0 fail, 1 pominięty.
- smoke z bazą origin/main: 510 z 510, 0 błędów, 0 pominiętych.

- 05.12.2026: PR scalony na main jako b002735 (status zmergowane, poprawka zbiorcza integratora).
