---
id: T-20261204-011
title: Blog /wiedza/ — menu, stopka z RSS, bloki poradników na stronach usług, FAQ głównej (integrator)
channel: pm-local
requested_by: owner
status: w-toku
created: 2026-12-05
updated: 2026-12-05
branch: claude/blog-011-nawigacja-1796488957
base: main po scaleniu PR 152 (karta 012)
pr: (uzupełnić)
sha: (uzupełnić)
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
- Migawka strony głównej + lista zmian (7 zmian: 2 teksty, 2 href, 3 dodane).
- Testy: poradnikiUslugi (szkielet-bloga), RSS w stopce i aktywna grupa na stronach bloga (nawigacja).
- Zrzuty kontrolne: /mnt/project-files/blog-011/.

## Testy (Linux, kontener chmurowy, 05.12.2026, baza = gałąź 012)

- build + `REVAGY_BAZA_REF=<gałąź 012> npm run check:dist`: 6/6 OK, 318 pass, 0 fail, 1 pominięty.
- smoke: 508 z 509, 0 błędów, 1 pominięty.
