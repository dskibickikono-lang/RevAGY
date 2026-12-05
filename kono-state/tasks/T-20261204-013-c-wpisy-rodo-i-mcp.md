---
id: T-20261204-013-c
title: Blog /wiedza/ — fala 1, wpisy 7–8 (AI a RODO, protokół MCP po ludzku)
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-12-05
updated: 2026-12-05
branch: claude/project-thread-098k98
base: main (079b4ef)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/154
sha: 870fe64
---

# T-20261204-013-c — wpisy 7 i 8 fali 1

Część karty T-20261204-013 (plan 002, sekcja 12, wpisy 7 i 8), wątek treści 3 z 3. Zakres wyłącznie:
`src/content/wiedza/ai-a-rodo.md`, `src/content/wiedza/jak-ai-laczy-sie-z-systemami.md`,
`public/assets/img/wiedza/<te dwa slugi>.jpg`, ta karta.

## Wpisy

| # | Slug | Klaster | Usługa | Powiązane |
|---|---|---|---|---|
| 7 | `ai-a-rodo` | Dane i bezpieczeństwo | `/dane-i-bezpieczenstwo.html` | `jak-ai-laczy-sie-z-systemami`, `porownanie-rozwiazan`, `jak-wybrac-pierwszy-proces` |
| 8 | `jak-ai-laczy-sie-z-systemami` | Integracje i agenci AI | `/integracja-systemow.html` | `ai-a-rodo`, `porownanie-rozwiazan`, `ile-kosztuje-audyt-automatyzacji` |

- Wpis 7: temat prawny, źródła z datą stanu 2026-12-05 (EUR-Lex RODO, UODO, EROD, EUR-Lex — procedura 2025/0360/COD
  zmiany RODO; brak uchwalenia, obowiązuje obecne brzmienie). Zdania o AI zgodne z D-063 (brzmienie
  `aiNaDanychKlienta`), fakty o umowie powierzenia, dzienniku i progach z `/dane-i-bezpieczenstwo.html`.
  Zastrzeżenie „to nie jest porada prawna” w ramce W skrócie (szablon dodaje stopkę redakcyjną).
- Wpis 8: specyfikacja MCP (wersja bieżąca 2026-07-28): trzy rodzaje elementów serwera, zalecenia bezpieczeństwa
  (człowiek może odrzucić wywołanie, dziennik, adnotacje z nieznanych serwerów niezaufane). „MCP” nie jest na liście
  `tools/nazwy-systemow.json`; nazw dostawców modeli nie ma (D-033). Przykład: serwer `tools/mcp-revagy` (tylko odczyt).
- Liczby w treści tylko w odwołaniach do artykułów RODO i w tezach; pozostałe liczebniki słownie.

## Korekta merytoryczna (05.12.2026, na prośbę koordynatora)

- RODO sprawdzone w polskim tekście z EUR-Lex (CELEX 32016R0679): art. 4 pkt 1 i 5, motyw 26 (pseudonimizacja,
  anonimowość), art. 5 ust. 1 lit. b i c, art. 9 ust. 1, art. 22 ust. 1–2, art. 28 ust. 1 i 3, art. 30, art. 35 ust. 1–3,
  rozdział V. Brzmienia w tekście dopasowane do przepisów (art. 22: skutki prawne lub podobnie istotny wpływ, wyjątki;
  art. 35: „z dużym prawdopodobieństwem”, przed rozpoczęciem przetwarzania; art. 28: „zwykle” podmiot przetwarzający).
- UODO: strona „Zanim wdrożysz narzędzie AI…” (aktualność z 06.08.2026), przeczytana w przeglądarce (z chmury 503):
  cztery zestawy pytań, w tym dla MŚP z gotowymi systemami AI; pytania nie zastępują analizy ryzyka i oceny skutków,
  nie są wiążącą wykładnią i nie przesądzają o zgodności. Tekst mówi tylko to.
- EROD: streszczenie opinii 28/2024 (PDF) — anonimowość modelu oceniana indywidualnie, test w trzech krokach dla
  prawnie uzasadnionego interesu.
- Zmiana RODO (pakiet cyfrowy): komunikat Rady UE niedostępny do odczytu (403), więc źródłem jest strona procedury
  w EUR-Lex (wniosek COM(2025) 837, bez aktu przyjętego). Tekst: „w trakcie procedury, nie uchwalony według stanu”.
- Porada prawna: tabela opisana jako „nasza rekomendacja”, rekomendacje jako „zalecamy”, na końcu zdanie, że tekst nie jest
  poradą prawną i nie przesądza o zgodności wdrożenia. D-063: brzmienie z `aiNaDanychKlienta` bez obietnic regionu i retencji.
- MCP sprawdzone w dokumentacji bieżącej wersji 2026-07-28 (intro, server, tools, resources, prompts): „open-source
  standard”, prompts user-controlled, resources application-driven, tools model-controlled; zalecenia (SHOULD) opisane
  jako zalecenia, nie wymogi; adnotacje z niezaufanych serwerów jako niepewne; dodane źródło „czym jest protokół”.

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

## Po scaleniu zależności (05.12.2026, main 8885064)

- Gałąź zsynchronizowana z main przez merge (bez rebase). Karta 012 (#152) i wiersze rejestru (#149–#151) na main.
- Wpis 8: `koszt-recznego-przepisywania-danych` zamieniony w `powiazane` na `ile-kosztuje-audyt-automatyzacji`:
  karta tamtego wpisu ma w opisie „4,33 tygodnia”, a wiersz `kpd-4-33-tygodnia` nie obejmuje
  `wiedza/jak-ai-laczy-sie-z-systemami.html` (plik wspólny). Jeśli wolimy wrócić do tamtego wpisu, integrator dopisuje
  tę stronę do `strony` wiersza.
- Linux (kontener): `npm run build` OK (34 strony, 12 wpisów), `npm run check:dist` 6/6 (316 pass, 0 fail, 1 skip),
  smoke: patrz opis PR.

- 05.12.2026: PR scalony na main jako 870fe64 (status zmergowane, poprawka zbiorcza integratora).
