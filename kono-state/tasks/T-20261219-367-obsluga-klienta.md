---
id: T-20261219-367
title: Strona działu „Obsługa klienta” i odnośnik z kafla głównej (#367)
channel: pm-local
requested_by: owner
status: zmergowane (PR #389, 9b24d8b; sprostowanie #338 20.12.2026)
created: 2026-12-19
updated: 2026-12-20
branch: agent/obsluga-klienta-367
base: main (5cea664)
---

# T-20261219-367 — obsługa klienta w ofercie

Zgoda: właściciel 19.12.2026 18:16 czasu lokalnego, karta decyzji w wątku projektu: rekomendowana opcja
„Nowa podstrona + link z kafla” (menu później, razem z marketingiem #312); 18:17 „Tak” na plan zmian.
Wiersz rejestru: `D-092` (w tym PR, do zatwierdzenia; `D-091` zarezerwowany przez stronę Lead Engine #366).
Merge PR: tylko właściciel. Bez wydania na serwer.

## Zmiana

- `src/pages/obsluga-klienta.astro`: nowa podstrona (kierunek A, D-048): scena tytułowa, miejsce na film, sekcje
  statusy zamówień i dostaw, reklamacje z kompletem danych, przekazanie do człowieka z kontekstem (układ
  „Dziś / Po wdrożeniu / Co zostaje człowiekowi” jak na /kadry-i-place.html), kroki współpracy, dane i umowa
  powierzenia (zdanie `aiNaDanychKlienta` z `src/data/bezpieczenstwo.mjs`), 7 pytań, blok poradników, wezwanie.
  Bez wyników i liczb z wdrożeń (w `src/data/dowody.mjs` nie ma wdrożenia z obsługi klienta), bez nazw systemów.
- `tools/scenes/obsluga-klienta.html` + `public/assets/video/obsluga-klienta-kadr.jpg` (124 620 B, limit 150 000 B):
  kadr miejsca na film (`node tools/render-kadr.cjs obsluga-klienta`), scena na wzór sceny /sprzedaz; dane poglądowe.
- `src/config/filmy.mjs`: wpis `obsluga-klienta` (stan „kadr”, bez czasu i daty filmu).
- `src/data/uslugi.mjs`: usługa `obsluga-klienta.html` i pozycja w `KATALOG_OFERT` (JSON-LD głównej).
- `tools/podstrony.json`: wiersz strony (sitemap, llms, lustro Markdown, pliki dla agentów).
- `src/pages/index.astro`: odnośnik „Zobacz, jak to działa” w kaflu „Obsługa klienta”; deklaracja w
  `tools/etapy/strona-glowna.json` (`wyglad`; poprzedni wpis #261 już scalony, więc zastąpiony).
- `kono-state/decisions/REJESTR_DECYZJI_BIZNESOWYCH.md`: wiersz `D-092`.

Poza zakresem: menu „Dla działów” i stopka (razem z #312), wpisy na blogu o obsłudze klienta (osobny etap),
film zamiast kadru (etap filmowy).

## Testy (Linux, kontener; build z kluczem Turnstile z produkcji)

- `dist/` vs baza `origin/main` (`tools/zbuduj-baze.cjs`): nowe pliki `obsluga-klienta.html`, `.html.md`, kadr;
  zmienione tylko `index.html` (odnośnik + usługa w JSON-LD), `index.html.md`, `sitemap.xml`, `llms*.txt` i pliki
  dla agentów (nowa strona, data). Inne podstrony bez zmian.
- Zrzuty głównej (`tools/zrzuty-glownej.cjs`): 320, 390, 844x390 bez różnic; 1280: 955 pikseli (0,005%) w kaflu
  (odnośnik), wymiary strony bez zmian, różnica zadeklarowana.
- `check:dist` 4/4 OK; `test:tools` 375 zaliczonych, 0 błędów, 5 pominiętych; `astro check` 0 błędów.
- `smoke-test --serve=dist`: 557 z 558, 0 błędów (1 pominięty = geometria bez bazy); geometria głównej z bazą `origin/main`: 2/2 OK (1280, 390).
- Pełne CI na PR (zielone na f54c2f5).
- Po scaleniu #388 (Lead Engine, main a6a994f) main wciągnięty merge'em; konflikty w rejestrze (D-092 po D-091), `filmy.mjs`, `uslugi.mjs`, `podstrony.json` i `strona-glowna.json` (obie deklaracje połączone). Ponownie: `check:dist` 4/4, `test:tools` 375/0/5, zrzuty z bazą a6a994f (320/390/844 bez różnic, 1280: 955 px w kaflu), smoke z bazą 584/584.
- Scalanie: wyjątek właściciela 19.12.2026 18:27–18:30 czasu lokalnego (PR-y z dzisiejszej serii decyzji scala agent, po zielonym CI, bez wdrożeń).

PR: https://github.com/dskibickikono-lang/RevAGY/pull/389 (commit kodu 3980322)
