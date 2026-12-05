# Uwagi krytyka (main e9ee248, 05.12.2026)

## Werdykt w 5 zdaniach
1. Obie strony kłócą się o 4 strażniki i o plombę jednej strony (A/B), a największy ciężar leży gdzie indziej: `tools/dom-contract.json` (25 038 linii) przypina bajtowo **wszystkie 13 stron** (`htmlBaseline`), pełny DOM 13 stron (`pages`) i 63 pliki publiczne (`publicFiles`). Żadna strona tego nie rusza: koordynator odkłada sprawę „do osobnej oceny”, drugi agent o tym nie wspomina.
2. Kod pilnujący jest 2,5 raza większy od samej strony: `tools/` ma 14 206 linii JS w 101 plikach, `src/` ma 5 779 linii `.astro/.mjs/.ts` w 65 plikach. Od 01.11 pliki w `tools/` zmieniano 731 razy, w `src/` 582 razy.
3. Rejestr decyzji jest dziś pętlą: agenci wpisują do „decyzji właściciela” wymagania procesu dla własnych narzędzi. Przykład: D-067 „każda zmiana HTML głównej z wpisem w `zmiana-strony-glownej.json` i nową migawką” dopisał `kono-agent-bot` (a681ba3), a cytat właściciela brzmi tylko „Menu: tak, zgoda na wyjątek od D-015”. Potem kod uzasadnia się tą decyzją.
4. Koordynator ma rację w większości faktów i liczb, ale jego rekomendacja („compare-home w trybie raportu”) przeczy dosłownemu brzmieniu D-067 i D-058, na które sam się powołuje. Drugi agent ma słuszny kierunek („testy na zachowanie, nie na bajty”), ale podaje złe liczby, niepełną mapę strażników i ryzykowne skróty (nazwy „wszędzie”, archiwum rejestru).
5. Spór A/B nie odpowiada na pytanie właściciela. Normalna ścieżka Astro opiera się na podglądzie PR, wizualnej regresji zrzutami i lintach treści, a nie na sumach SHA plików wynikowych. Repo już ją ma dla bloga (content collections, blog poza `htmlBaseline`), ale nikt nie traktuje go jako wzorca.

## Tezy drugiego agenta: tabela
| Teza | Ocena | Dowód |
|---|---|---|
| 389 wzmianek D-0xx poza kono-state | **fałsz** (rząd wielkości OK) | `grep -rnE 'D-0[0-9]{2}' --exclude-dir={kono-state,node_modules,.git,dist} .` daje 406 linii i 599 wystąpień |
| Podział 160/140/26/14/49 | **nieweryfikowalne** (brak regexu, suma 389 nie zgadza się z 406) | j.w. |
| `src/` nie ma silnika decyzji | **prawda, niepełne** | brak warunków na numerach. Kształt kodu wynika jednak z zamrożenia bajtów: `src/components/Pytania.astro:12` (adresy względne tylko na głównej), `validate-dist.cjs:809` |
| Realne kajdanki to tylko 4 mechanizmy | **fałsz** | pomija `htmlBaseline` i `pages` dla 13 stron, `publicFiles` 63 (`validate-dist.cjs:1264-1269`), `check-podstrony-css`, `compare-film` z 8 plikami `etapy/film-*.json`, `rejestr-twierdzen` (wiersz w rejestrze dla każdej liczby) |
| Regresję głównej przejmie smoke | **fałsz** | smoke mierzy geometrię. Wyjątki geometrii czyta z tego samego pliku etapu (`tools/lib/dane.cjs:31-42`) |
| Test „1 link w `<main>`”: `agenci-ai.test.cjs:72-81` | **prawda** (linie i treść) | usunięcie łamie D-067 („dokładnie jeden link… bez zmian”) |
| Nawigacja na sztywno 4/4/4 w `smoke.cjs:204` | **prawda** | `smoke.cjs:202-209`, w tym sztywne `unikalne.size !== 13` w linii 209 |
| Film wymagany, `tresc.cjs:192` | **niepełne** | linia 192 wymaga obecności **klucza** `film`. Wartość `null` przechodzi (187-191). 9 z 9 stron ma film jako tekst |
| Cenzor nazw: `tresc.cjs:300`, `tresc-maszynowe.cjs:56` | **prawda** (miejsca) | pominięty `tools/tests/dowody-sprzedaz.test.cjs:39` |
| 20 systemów potwierdzonych | **prawda co do źródła** | D-059 (rejestr, linia 69): „Wszystkie 20 nazw… potwierdzone produkcyjnie ze zgodami klientów”. Brakuje przypisania nazwa → strona |
| Archiwum rejestru bez skutków ubocznych | **fałsz** | `agentic-web.test.cjs:237` czyta plik rejestru, `integrations/agentic-web.mjs:64-95` publikuje `decyzje: [D-0xx]` |

## Tezy koordynatora i oceny: tabela
| Teza | Ocena | Dowód |
|---|---|---|
| 406 linii / 599 wystąpień | **prawda** | grep jak wyżej |
| Film nie jest przymusowy, `null` działa | **prawda, niepełne** | pole jest obowiązkowe (`tresc.cjs:192`) |
| `null` zachowuje świadomą decyzję z D-022 | **autorytet naciągnięty** | D-022: „Każda nowa podstrona **ma** zarezerwowane miejsce na film”. Opcja `null` to wyjątek dodany w narzędziu, D-022 go nie przewiduje |
| compare-home chroni D-015, D-021, D-058, D-067 | **niepełne** | D-015 i D-021 mówią o wyglądzie, nie o bajtach. W D-047 i D-056 właściciel zgodził się na zmianę bajtów głównej bez zmiany wyglądu. Bajtowe zamrożenie wymyślili twórcy narzędzi |
| compare-home w trybie raportu (rekomendacja) | **sprzeczne z własnym źródłem** | D-067 i D-058 wprost żądają listy zmian i migawki. Rekomendacja wymaga zmiany decyzji, a koordynator tego nie mówi |
| Plomba łapie 18 parametrów `?v=` | **prawda, niepełne** | `grep -c` daje 18. Pęka tylko krok bajtowy. Porównanie strukturalne pomija `?v=` (`compare-home.cjs:12-13`) |
| Jedna komenda przelicza 13 stron i 63 pliki | **prawda** | klucze `dom-contract.json`: `htmlBaseline` 13, `pages` 13, `publicFiles` 63 |
| Kontrakt zmieniany 6 razy w 2 dni, migawka 2 razy | **prawda** | `git log --since=2026-12-04 -- tools/dom-contract.json` daje 6, dla migawki 2 |
| 65 z 81 kart cytuje D-0xx | **prawda** (81 z README) | `grep -lE 'D-0[0-9]{2}' kono-state/tasks/*` |
| Bot pisze do rejestru | **prawda** | a681ba3 `kono-agent-bot`. Autorzy rejestru: 5× Claude, 5× „D”, 1× bot |
| Test „1 link” kosztuje około 0 | **prawda** co do kodu | D-060 to **zgoda** na jeden link, a test robi z niej nakaz „dokładnie 1”. Utwardził to dopisek bota w D-067 |
| Metki statusu = zmiana decyzji, wymaga zgody | **niepełne** | 67 z 67 wierszy ma „obowiązuje”, choć D-009 zastąpiono w treści 6 razy (D-023…D-029). Oznaczenie tego to korekta stanu faktycznego, nie nowa decyzja |
| Rejestr twierdzeń złapał „50–250” i „4,33 tyg.” | **nieweryfikowalne** tutaj | PR 153/154 |

## Przemilczenia obu stron
- **Dodanie podstrony dziś** (T-052, commit 997ddf7): zmiana objęła 22 pliki, z czego 11 w `tools/`. Sama strona to 271 linii, a `dom-contract.json` urósł o 2 275 linii. Strona musi mieć wpisy w `podstrony.json` (z kluczem `film`), `filmy.mjs`, scenę `tools/scenes`, `lighthouse.json`, `rejestr-twierdzen.json` i własny plik testu. Do tego dochodzą migawka i lista zmian głównej, jeśli główna linkuje do nowej strony. Gdy strona wchodzi do menu: sztywne 13 i wyrocznia `NAWIGACJA_D064` w `smoke.cjs` (dubel `src/config/nawigacja.mjs`). Normalnie w Astro to 1 plik `.astro` i 1 wpis w menu.
- **Objaw złej architektury**: blog wymusił specjalny kod, który wycina blok „Poradniki” ze stron usług przed liczeniem sum (`validate-dist.cjs:838-842`). Bez tego każdy nowy wpis łamałby sumy SHA 7 stron.
- **Koszt testów**: 287 testów `node --test` (5 165 linii) i smoke (1 853 linie, około 598 sprawdzeń i około 5 min, 2 testy niestabilne; dane z pamięci projektu, nie sprawdzone w kodzie). Testy narzędzi idą w CI **dwa razy**: `npm run test:tools` oraz krok 6 w `check-all.cjs`. CI trwa około 7 min. Od 27.11 w PR: 10 porażek na 48 zakończonych przebiegów i 22 anulowane (`gh run list`).
- **Pułapka lokalna**: build musi mieć klucz Turnstile z migawki. Z innym kluczem 32 testy się pomijają, a compare-home i validate-dist zgłaszają błąd (pamięć projektu). Człowiek z zewnątrz nie sprawdzi zmian lokalnie bez tej wiedzy.
- **Brak podglądu PR**: CI wysyła tylko artefakt ze zrzutami (`ci.yml` „Zrzuty strony do podglądu”). Właściciel nie ma żywego adresu do kliknięcia, więc maszyny zastępują jego oko. Stąd przerost strażników.
- **Instrukcje dla agentów**: `.claude/` ma 11 992 linie skilli. CLAUDE.md ma regułę 3 „plan → zgoda” przy każdej zmianie po przeglądzie i wymaga lektury 28 KB rejestru przed pracą. Do tego dochodzą 81 kart, 333 pliki w kono-state i orkiestracja L0, L1, L2. Narzut procesu jest co najmniej tak duży jak narzut kodu.
- **D-004** („repo należy do agenta”): agenci zbudowali sobie biurokrację i sami ją zatwierdzają rękami bota.
- **CI ignoruje `kono-state/**`**, a mimo to test czyta plik z `kono-state`. To ukryta zależność kodu od dokumentu procesu.

## Fałszywe alternatywy i co jest sednem
- Opcje A i B dotyczą 1 z 13 przypiętych stron i pomijają 63 przypięte pliki. Która by nie wygrała, każda zmiana CSS lub wspólnego komponentu dalej wymaga `update-contract` i nowego diffu kontraktu na kilka tysięcy linii.
- „Poluzuj 2 testy” i „zdejmij 4 kajdanki” to optymalizacja lokalna. Sedno ma 4 warstwy:
  1. **Testy na bajty zamiast na zachowanie.** Normalny wzorzec to wizualna regresja zrzutami (Playwright `toHaveScreenshot` dla głównej w 3 szerokościach) plus raport różnic tekstu w PR. To chroni wygląd, czyli literę D-015 i D-021, bez sum SHA.
  2. **Rejestr miesza decyzje biznesowe** (ceny, nazwy, zgody, cytaty) z regułami procesu wpisywanymi przez agentów (migawki, listy, liczniki). Te drugie powinny się zmieniać razem z kodem bez „uchwały”.
  3. **Brak podglądu PR.** Podgląd (staging na VPS albo statyczny hosting podglądów) pozwala zrezygnować z większości strażników „ochrony przed zmianą niezauważoną”.
  4. **Reguła „plan → zgoda” bez progu.** Brak rozróżnienia drobnych i dużych zmian sprawia, że każda poprawka wymaga osobnej rundy.
- Wzorzec jest w repo: `src/content.config.ts` z kolekcją `wiedza`, wpisy w Markdownie, blog poza `htmlBaseline`, publikacja przez merge (D-065 pkt 9-10). To jest „normalna ścieżka”, którą da się rozciągnąć na podstrony.
- Co realnie warto zostawić jako lint treści: rejestr twierdzeń (liczby), cenzor nazw z białą listą per strona (D-059 Wariant 1), zakazane frazy, walidator linków i JSON-LD, smoke JS i klawiatury.

**Ryzyka bagatelizowane**
- Drugi agent: zmiana słowa lub linku na głównej przejdzie niezauważona bez podglądu. Nazwy „wszędzie” to ryzyko prawne, bo zgody dotyczą taśmy (D-050, D-059). Archiwum rejestru łamie publiczne `api-static/*.json`.
- Koordynator: „osobna ocena htmlBaseline” utrwala status quo. Pomija to, że właściciel zatwierdza krótkie „tak” na teksty pisane przez agentów (ryzyko zatwierdzania bez czytania). Nie widzi też konfliktu bota z ręcznymi zmianami rejestru jako problemu architektury, tylko jako ryzyko jednego PR.

## Czego nie dało się sprawdzić
- Treść rund w PR 152-154 i co faktycznie złapał rejestr twierdzeń.
- „Reguła nr 1 w stałych preferencjach właściciela” (poza repo) i kod bota KONO Boss.
- Czy istnieją zgody klientów na 20 nazw (repo ma tylko deklarację w D-059).
- Liczba sprawdzeń smoke (około 598) i niestabilne testy: tylko z pamięci projektu, nie uruchamiałem.
- Czy właściciel chciał klauzuli o migawce w D-067 (cytat jej nie zawiera).
- Podział 160/140/26/14/49 drugiego agenta (nie podał regexu).
