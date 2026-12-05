# 03 — Audyt: co odbiega od zwykłej pracy nad stroną Astro (main e9ee248, 05.12.2026)

Miara „normalności”: w typowym projekcie Astro nowa podstrona = 1 plik `.astro` (albo `.md`) + 1 wpis w menu;
weryfikacja = build, testy e2e zachowania, kontrola linków/SEO, porównanie zrzutów, podgląd PR do kliknięcia.

Werdykty: **ZOSTAJE** (chroni, tanie) · **UPROŚCIĆ** (chroni, za drogie) · **ZASTĄPIĆ** (chroni złą rzecz)
· **USUNĄĆ** (ceremonia).

## 1. Strażniki w tools/ i CI

| Mechanizm | Co robi | Koszt (dowód) | Co realnie chroni | Werdykt |
|---|---|---|---|---|
| `htmlBaseline` (SHA 13 stron) w `dom-contract.json` | każda strona HTML bajt w bajt | pęka po każdej zmianie CSS/JS (`?v=`), tekstu, komponentu; kontrakt 25 zmian od 25.11 | nic, czego nie widać w diffie `src/` | **USUNĄĆ** |
| `publicFiles` (SHA 63 plików) | każdy plik z `public/` bajt w bajt | każda zmiana stylu/skryptu/obrazu = aktualizacja kontraktu | kompletność plików (to warto) | **UPROŚCIĆ**: tylko „plik jest, nie jest pusty, mieści się w budżecie wagi” |
| `pages` (pełny DOM 13 stron) | struktura, atrybuty, SEO | +2 275 linii przy 1 nowej stronie | SEO: title, description, canonical, H1, robots, hreflang | **UPROŚCIĆ** do pól SEO liczonych z buildu, bez zapisu całego DOM |
| Migawka bajtowa głównej `tools/baseline/index.html` (validate-dist + compare-home krok 1) | `dist/index.html` = migawka | 12 zmian od 25.11; fałszywe alarmy po zmianie wspólnego CSS/JS | „nikt po cichu nie zmienił głównej” | **ZASTĄPIĆ** porównaniem zrzutów (wygląd = litera D-015/D-021) + tabelą zmian tekstu w PR |
| compare-home krok 2 + `etapy/zmiana-strony-glownej.json` (liczniki „razy”) | każda różnica DOM głównej musi mieć wpis z liczbą wystąpień | 15 zmian listy od 25.11; rundy poprawek PR 152/153 | widoczność zmian głównej | **UPROŚCIĆ**: tabela w PR zostaje, nie blokuje |
| Geometria głównej w smoke | wysokości sekcji w 3 szerokościach | wyjątki w tym samym JSON co lista zmian | realne rozjazdy (złapała stopkę w PR 153) | **ZOSTAJE**; wyjątki do osobnego pliku |
| Wyrocznia menu `NAWIGACJA_D064` + sztywne `13` (`tools/lib/smoke.cjs`) | menu zgodne z kopią w testach | zmiana menu = 2 miejsca + migawka | spójność menu | **UPROŚCIĆ**: jedno źródło `src/config/nawigacja.mjs`; zostają: brak duplikatów, 0 martwych linków, klawiatura, wariant bez JS |
| „Dokładnie 1 link do agenci-ai w `<main>`” | 1 asercja | ~0 | D-060/D-067 | **ZOSTAJE** |
| `tools/podstrony.json` + `lighthouse.json` + scena `tools/scenes/*` + plik testu per strona | rejestracja strony w narzędziach | 4–5 plików przy każdej nowej stronie | kontrola treści i wydajności nowej strony | **UPROŚCIĆ**: lista stron z buildu, wyjątki tylko gdy potrzebne |
| Pole `film` obowiązkowe (`null` dozwolone) | świadoma decyzja o filmie | 1 linia na stronę | D-022 | **ZOSTAJE** (zmiana nic nie da) |
| Rejestr twierdzeń (`rejestr-twierdzen.json`, `check-tresc`) | każda liczba w treści musi mieć potwierdzony wiersz | 10 zmian od 25.11 | zmyślone liczby (złapał „50–250”, „4,33 tygodnia”) | **ZOSTAJE** |
| Cenzor nazw (`nazwy-systemow.json`, `tresc.cjs`, `tresc-maszynowe.cjs`, `dowody-sprzedaz.test.cjs:39`) | brak nazw systemów poza taśmą | 2 zmiany od 25.11 | D-033/D-059 (ryzyko prawne zgód) | **ZOSTAJE**; Wariant 1 D-059 (lista per strona) po liście od właściciela |
| Zakazane frazy, `{{…}}`, daty JSON-LD | lint treści | ~0 | wpadki redakcyjne | **ZOSTAJE** |
| validate-dist: brak symlinków, plików wykonywalnych, skryptów inline | bezpieczeństwo artefaktu | ~0 | wydanie na VPS | **ZOSTAJE** |
| validate-dist: sitemap ⇄ canonical, JSON-LD, `llms*.txt`, budżet mediów | SEO/AEO | niski | widoczność w wyszukiwarkach i AI | **ZOSTAJE** |
| `check-podstrony-css`, `compare-film` + 8 × `etapy/film-*.json` | porównanie stylów podstron i etapów filmów | średni | historyczne etapy filmów (zamknięte) | **UPROŚCIĆ**: etapy filmów zamknięte → przenieść do archiwum testów |
| Testy narzędzi 2× w CI | `test:tools` + krok 6 `check-all` | ~1–2 min na przebieg | nic | **USUNĄĆ** duplikat |
| Smoke (1 853 linie, ~5 min) | JS, przewijanie, klawiatura, kontrast, geometria | długi, 2 testy niestabilne (pamięć projektu) | regresje zachowania | **ZOSTAJE**; później podział na szybki/pełny |
| Test formularza, `deploy/wydanie.sh`, nginx, kopia Matomo | infrastruktura | niski | produkcja | **ZOSTAJE** |
| Pułapka klucza Turnstile (build lokalny musi mieć klucz z migawki) | skutek migawek bajtowych | 32 testy pomijane, fałszywe błędy lokalnie | nic | **ZNIKA** razem z migawkami |

## 2. Architektura strony (src/)

| Element | Odchylenie od zwykłego Astro | Werdykt |
|---|---|---|
| CSS/JS w `public/assets/` z ręcznym `?v=` przez `src/config/zasoby.mjs`; zakaz `_astro/` | Astro nie bundluje stylów ani skryptów | **NA RAZIE ZOSTAJE** — zmiana ryzykowna dla wyglądu głównej (D-015); osobna decyzja po zrzutach |
| Adresy względne tylko na głównej (`Pytania.astro`, `Clarity.astro`) | obejście pod migawkę | **UPROŚCIĆ** po zastąpieniu migawki |
| `BaseLayout.astro` (165) i `PodstronaLayout.astro` (194) | częściowy dubel | **UPROŚCIĆ** później (D-031: osobny układ podstron zostaje, wspólne części do komponentów) |
| Blog: content collections, Markdown, schemat | wzorcowo | **WZORZEC** dla nowych stron treściowych |

## 3. Proces i instrukcje dla agentów

| Element | Stan | Koszt | Werdykt |
|---|---|---|---|
| Rejestr decyzji (28 KB, 67 wierszy, wszystkie „obowiązuje”) | miesza decyzje biznesowe z regułami narzędzi (np. dopisek D-067) | agent musi czytać całość; brak „co dziś obowiązuje” | **UPROŚCIĆ**: streszczenie na górze, statusy zaktualizowane po zgodzie, reguły narzędzi do `README`/docs |
| Test `agentic-web.test.cjs:237` czyta rejestr | kod zależy od dokumentu procesu | zmiana rejestru może dać czerwone CI | **UPROŚCIĆ**: test sprawdza tylko format numeru |
| Karty `kono-state/tasks/` (81 + 2026-12, 336 plików, 22 MB) | reguła 2 właściciela | statusy rozjeżdżają się z PR (T-051…053, T-056, T-058 nadal „w-toku”/„w-przegladzie”) | **ZOSTAJE** (reguła właściciela); statusy z PR automatycznie — propozycja |
| `CLAUDE.md` (2,9 KB, tylko skille), `README.md` (18 KB), `PRODUCT.md` (4,2 KB, 18 × D-0xx) | brak jednej strony „jak dodać stronę / zmienić tekst” | agent odtwarza ścieżkę z testów | **DOPISAĆ** `docs/jak-pracujemy.md`: 5 kroków dla nowej strony, co blokuje, co raportuje |
| Reguła „plan → zgoda” bez progu (reguła 8 właściciela, `CLAUDE.md` pkt 3) | każda poprawka = runda | największy koszt czasu właściciela | **DECYZJA WŁAŚCICIELA** (pytanie 3 w wątku) |
| Brak podglądu PR | właściciel nie widzi zmian przed merge | maszyny zastępują oko → przerost strażników | **DODAĆ** po zgodzie na serwer (pytanie 1) |
| `.claude/` 12 tys. linii skilli | design, nie proces | brak | **ZOSTAJE** |

## Komendy (do powtórzenia)

```
grep -rnE 'D-0[0-9]{2}' --exclude-dir={kono-state,node_modules,.git,dist} . | wc -l      # 406
node -e 'const c=require("./tools/dom-contract.json");for(const k in c)console.log(k,Object.keys(c[k]||{}).length)'
git log --oneline --since=2026-11-25 -- tools/dom-contract.json | wc -l                    # 25
git log --since=2026-12-04 --no-merges --format=%h -- tools/dom-contract.json tools/baseline tools/etapy/zmiana-strony-glownej.json | wc -l   # 9
gh api 'repos/dskibickikono-lang/RevAGY/actions/workflows/ci.yml/runs?per_page=100&created=>=2026-11-27'
```
