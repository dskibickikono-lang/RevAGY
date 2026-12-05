# 02 — Ponowna analiza materiału z uwagami krytyka (main e9ee248, 05.12.2026)

Krytyk: `01-uwagi-krytyka.md`. Liczby poniżej sprawdzone ponownie w tej sesji (komendy w `03-audyt.md`).

## A. Ustalone faktem z kodu

- `src/` nie ma logiki opartej na numerach decyzji. Ma za to obejścia pod zamrożenie bajtów strony głównej
  (adresy względne tylko na głównej: `Pytania.astro`, `Clarity.astro`, `validate-dist.cjs` ok. l. 809).
- Wzmianki D-0xx poza `kono-state/`: 406 linii / 599 wystąpień (drugi agent: 389, rząd wielkości OK).
- Rozmiar: `tools/` 14,0 tys. linii JS/CJS + `dom-contract.json` 25 038 linii; `src/` 5,8 tys. linii.
- `dom-contract.json` przypina: `htmlBaseline` 13 stron (SHA), `pages` 13 stron (pełny DOM/SEO),
  `publicFiles` 63 pliki (SHA), `generatedFiles` 20. Plus migawka bajtowa `tools/baseline/index.html`.
- Zmiany od 25.11: kontrakt 25×, lista zmian głównej 15×, migawka 12×, rejestr twierdzeń 10×.
- Od 04.12: 9 z 72 commitów (12,5%) dotyka kontraktu, migawki lub listy zmian głównej (13 zmian plików).
- Dodanie `/agenci-ai.html` (997ddf7): 22 pliki, 11 w `tools/`, kontrakt +2 275 linii.
- CI od 27.11: 67 sukcesów (~6 min), 10 porażek, 23 anulowane. Testy narzędzi idą 2× w jednym przebiegu
  (`npm run test:tools` i krok 6 `check-all.cjs`).
- compare-home już dziś pisze tabelę zmian do podsumowania PR (`GITHUB_STEP_SUMMARY`); „tryb raportu” = tylko
  nie zwracać kodu 1.
- Wyjątki geometrii smoke czyta z `tools/etapy/zmiana-strony-glownej.json` (`tools/lib/dane.cjs`).
- Wyrocznia menu `NAWIGACJA_D064` w `tools/lib/smoke.cjs` dubluje `src/config/nawigacja.mjs`; sztywne `13`.
- `film: null` przechodzi; klucz `film` jest obowiązkowy w `tools/podstrony.json`. 9/9 stron ma film.
- `agentic-web.test.cjs:237` czyta plik rejestru; `integrations/agentic-web.mjs` publikuje numery decyzji w JSON.
- Rejestr: 67/67 wierszy ma status „obowiązuje”, choć m.in. D-009 zastąpiono częściowo 6 razy (D-023…D-029).
- Klauzulę D-067 „każda zmiana HTML strony głównej z wpisem w … zmiana-strony-glownej.json i nową migawką”
  dopisał commit bota (a681ba3); cytat właściciela w kolumnie „Źródło” jej nie zawiera.
- Astro jest używane jako generator szablonów: CSS i JS leżą w `public/assets/` (2,3 tys. linii), walidator
  zabrania katalogu `_astro/` i skryptów inline. Blog stoi na content collections (`src/content.config.ts`) —
  to jedyna część repo zbudowana „po astro'owemu”.
- Brak żywego podglądu PR: CI daje tylko artefakt ze zrzutami.

## B. Opinie (rozsądne, ale nie fakty)

- „Testy powinny sprawdzać zachowanie i wygląd, nie bajty” (drugi agent, krytyk). Zgadzam się; to standard
  projektów webowych.
- „Rejestr przestraszył agentów” (drugi agent). Prawdopodobne, nie do zmierzenia.
- „Plomba realnie daje widoczność, nie ochronę, bo agent odnowi ją odruchowo” (koordynator). Trafne.
- „Narzut procesu (karty, rejestr, plan→zgoda, L0/L1/L2) ≥ narzut kodu” (krytyk). Spójne z liczbami, ale
  to ocena.

## C. Sporne / do rozstrzygnięcia przez właściciela

1. **Co chroni D-015/D-021**: wygląd (zrzuty) czy każdy bajt. Brzmienie decyzji mówi o wyglądzie; bajty dodały
   narzędzia, a D-058 i dopisek D-067 je utrwaliły. Zmiana = nowa decyzja właściciela.
2. **Tryb raportu compare-home** jest sprzeczny z literą D-058 („z migawką, listą zmian… fail-closed”) i D-067.
   Koordynator rekomendował go bez wskazania, że to zmiana decyzji. Wymaga nowego wpisu w rejestrze.
3. **Nazwy systemów „wszędzie”** (drugi agent) vs „per strona” (D-059 Wariant 1). D-059 rozstrzyga: per strona.
   Brak w repo listy „nazwa → strona”; podać musi właściciel. `/wiedza/` = osobna decyzja (D-065 pkt 8).
4. **Metki w rejestrze**: krytyk — korekta stanu faktycznego; koordynator — zmiana statusu decyzji. Bezpieczniej:
   każdą metkę wypisać i dać właścicielowi do zatwierdzenia jedną listą.
5. **Archiwum rejestru**: odrzucone przez wszystkich poza drugim agentem (łamie test, bota, publiczne JSON,
   regułę nr 1). Zmiana roli rejestru — tak; zmiana ścieżki pliku — nie.

## D. Fałszywa alternatywa

Spór „Opcja A / B” dotyczy 1 z 13 przypiętych stron i pomija 63 przypięte pliki. Którakolwiek wygra, każda zmiana
wspólnego CSS lub komponentu dalej wymaga `update-contract` i diffu kontraktu na tysiące linii. Sedno ma 4 warstwy:
(1) testy na bajty zamiast na wygląd i zachowanie, (2) rejestr miesza decyzje biznesowe z regułami narzędzi,
(3) brak podglądu PR, (4) reguła „plan → zgoda” bez progu wielkości zmiany.
