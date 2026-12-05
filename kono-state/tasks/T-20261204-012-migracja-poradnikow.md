---
id: T-20261204-012
title: Blog /wiedza/ — migracja 4 poradników do kolekcji i przekierowania 301 (integrator)
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-12-05
updated: 2026-12-05
branch: claude/blog-012-migracja-1796487828
base: main (c0b5dfc)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/152
sha: 150f91e
---

# T-20261204-012 — migracja poradników

Plan 002, sekcja 10; zgody: P-4 (011 i 012 w jednym wydaniu), „zgoda x2” (301 na produkcji, menu/stopka; D-067).
Tylko kod w repo: bez SSH i bez zmian na hoście. Wdrożenie nginx razem z wydaniem bloga, po zleceniu Dawida.

## Zakres

- 4 poradniki → `src/content/wiedza/<slug>.md`, treść 1:1 (zdania, liczby, tabele, FAQ z odnośnikami);
  dateModified 2026-12-01 bez zmian; datePublished z pierwszego commita (22.11.2026: jak-wybrac, porownanie;
  01.12.2026: ile-kosztuje, koszt-recznego). Przyciski pierwszego ekranu i końcowe wezwanie daje szablon wpisu.
- Klastry: jak-wybrac-pierwszy-proces i ile-kosztuje-audyt-automatyzacji → automatyzacja-procesow (/dla-firm.html);
  porownanie-rozwiazan i koszt-recznego-przepisywania-danych → integracje-i-agenci-ai (/integracja-systemow.html).
  Każdy wskazuje w `powiazane` 3 pozostałe. Obrazy OG: `npm run render:obrazy-wiedzy`.
- Schemat: opcjonalne `pytania[].odnosnik` (komponent Pytania już to obsługuje; nie trafia do FAQPage).
- Usunięte: 4 × `src/pages/<poradnik>.astro`, `src/data/poradniki.mjs` (odpowiedź D-062 jest w porownanie-rozwiazan.md).
- Odnośniki na `/wiedza/<slug>.html`: nawigacja (menu i stopka), FAQ strony głównej (2), strony usług
  (agenci-ai, dla-firm, finanse, integracja-systemow, kadry-i-place, sprzedaz), wyrocznia smoke NAWIGACJA_D064,
  cytaty integrations/agentic-web.mjs. W dist/ nie ma linku do starego adresu.
- tools/podstrony.json i tools/lighthouse.json bez poradników (Lighthouse bloga liczy je z dist/, PR 147).
- tools/rejestr-twierdzen.json: wiersze poradników na `wiedza/<slug>.html`; „4,33 tygodnia” także na listingu, hubie
  i w „Czytaj dalej” (liczba z opisu wpisu na kartach).
- tools/update-contract.cjs pomija pliki bloga (sprawdza je sprawdzBlog); kontrakt DOM bez stron poradników.
- Strona główna: migawka + 6 wpisów w tools/etapy/zmiana-strony-glownej.json (10 zmian href).
- deploy/nginx/revagy.pl.conf: 4 × 301 poradników, /porownanie.html wprost na /wiedza/porownanie-rozwiazan.html,
  /wiedza i /wiedza/ → /wiedza.html; tools/test-nginx.sh: przypadki dla wszystkich.
- tools/smoke-test.cjs:467: komunikat „brak bazy” bez usuniętego index.baza.html (uwaga Reviewera do PR 148).
- Karty T-20261205-003 i T-20261205-004 → zmergowane.

## Testy (Linux, kontener chmurowy, 05.12.2026)

- `npm run build` (PUBLIC_TURNSTILE_SITEKEY z migawki) + `REVAGY_BAZA_REF=origin/main npm run check:dist`: 6/6 OK,
  316 pass, 0 fail, 1 pominięty.
- `node tools/smoke-test.cjs --serve=dist`: 508 z 509, 0 błędów, 1 pominięty.
- `sh tools/test-nginx.sh` (nginx 1.24): 86 z 86.

- 05.12.2026: PR scalony na main jako 150f91e (status zmergowane, poprawka zbiorcza integratora).
