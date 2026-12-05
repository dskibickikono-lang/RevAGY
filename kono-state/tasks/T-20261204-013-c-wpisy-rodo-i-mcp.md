---
id: T-20261204-013-c
title: Blog /wiedza/ — fala 1, wpisy 7–8 (AI a RODO, protokół MCP po ludzku)
channel: pm-local
requested_by: owner
status: czeka-na-zaleznosci
created: 2026-12-05
updated: 2026-12-05
branch: claude/project-thread-098k98
base: main (079b4ef)
pr: — (otwierany od main po scaleniu karty 012 i wierszy rejestru)
sha: —
---

# T-20261204-013-c — wpisy 7 i 8 fali 1

Część karty T-20261204-013 (plan 002, sekcja 12, wpisy 7 i 8), wątek treści 3 z 3. Zakres wyłącznie:
`src/content/wiedza/ai-a-rodo.md`, `src/content/wiedza/jak-ai-laczy-sie-z-systemami.md`,
`public/assets/img/wiedza/<te dwa slugi>.jpg`, ta karta.

## Wpisy

| # | Slug | Klaster | Usługa | Powiązane |
|---|---|---|---|---|
| 7 | `ai-a-rodo` | Dane i bezpieczeństwo | `/dane-i-bezpieczenstwo.html` | `jak-ai-laczy-sie-z-systemami`, `porownanie-rozwiazan`, `jak-wybrac-pierwszy-proces` |
| 8 | `jak-ai-laczy-sie-z-systemami` | Integracje i agenci AI | `/integracja-systemow.html` | `ai-a-rodo`, `porownanie-rozwiazan`, `koszt-recznego-przepisywania-danych` |

- Wpis 7: temat prawny, źródła z datą stanu 2026-12-05 (EUR-Lex RODO, UODO, EROD, Rada UE — stanowisko w sprawie
  zmian RODO; zmiany nieuchwalone, obowiązuje obecne brzmienie). Zdania o AI zgodne z D-063 (brzmienie
  `aiNaDanychKlienta`), fakty o umowie powierzenia, dzienniku i progach z `/dane-i-bezpieczenstwo.html`.
  Zastrzeżenie „to nie jest porada prawna” w ramce W skrócie (szablon dodaje stopkę redakcyjną).
- Wpis 8: specyfikacja MCP (wersja bieżąca 2026-07-28): trzy rodzaje elementów serwera, zalecenia bezpieczeństwa
  (człowiek może odrzucić wywołanie, dziennik, adnotacje z nieznanych serwerów niezaufane). „MCP” nie jest na liście
  `tools/nazwy-systemow.json`; nazw dostawców modeli nie ma (D-033). Przykład: serwer `tools/mcp-revagy` (tylko odczyt).
- Liczby w treści tylko w odwołaniach do artykułów RODO i w tezach; pozostałe liczebniki słownie.

## Zależności (poza zakresem wątku)

1. PR karty 012 (migracja 4 poradników) — `porownanie-rozwiazan`, `jak-wybrac-pierwszy-proces`,
   `koszt-recznego-przepisywania-danych` muszą być opublikowanymi wpisami, inaczej build przerywa `sprawdzWpisy`.
2. Wiersze rejestru twierdzeń (integrator): `wiedza-rodo-art-28`, `-art-35`, `-art-9`, `-art-22`, `wiedza-mcp-3-rodzaje`
   (gotowe w opisie PR i w `/mnt/project-files/blog-013-rodo-mcp/wiersze-rejestru.json`). Bez nich `check-tresc`
   zgłasza 5 liczb: 28 (wpis i listing), 35, 9, 22.

## Testy (Linux, kontener chmurowy, 05.12.2026)

Próba lokalna na kopii main 079b4ef + oba wpisy + 3 wpisy zastępcze w miejscu poradników 012 + 5 wierszy rejestru
(bez commita): `npm run build` OK (27 stron, 5 wpisów), `npm run check:dist` 6/6 OK (310 pass, 0 fail, 1 skip —
test sceny OG bez headless shell w kontenerze), `test:tools` 310/0/1, obrazy OG bez przycięć
(`render-images.cjs --wiedza`). Bez wierszy rejestru: `check-tresc` zgłasza dokładnie 5 liczb z pkt 2 zależności.
Zrzuty 320×800, 390×844, 844×390, 1280×900 (bez przewijania poziomego): `/mnt/project-files/blog-013-rodo-mcp/`.
Pełny przebieg CI po otwarciu PR od main.
