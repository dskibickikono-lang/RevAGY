# 04 — Plan przywrócenia normalnej ścieżki pracy nad stroną Astro

Stan: **propozycja do akceptacji**. Nic z tego nie jest wykonane. Każdy krok = osobny PR, osobna gałąź
`agent/…`, merge tylko właściciel, pełny CI na Linuksie przed merge. Wycofanie każdego kroku: `git revert`
commita merge (pliki usunięte wracają z historii; kontrakt da się odtworzyć `node tools/update-contract.cjs`).

Odpowiedzi właściciela na pytania 1–4 (05.12.2026 22:58 czasu lokalnego: „Tak wszystkie domyślne”): podgląd PR —
tak, osobno, po zgodzie na serwer; strona główna — wygląd chronią zrzuty (blokują), tekst tylko w tabeli; drobne
zmiany bez osobnego planu; rejestr tylko decyzje biznesowe, każda zmiana statusu do zatwierdzenia osobno.
Akceptacja wykonania kroków 1–6: zadana osobno na karcie w wątku, do czasu odpowiedzi kod i rejestr bez zmian.

## Cel końcowy (jak ma wyglądać praca po planie)

Nowa podstrona = plik w `src/pages/` (albo wpis Markdown dla treści), wpis w `src/config/nawigacja.mjs`, wiersze
w rejestrze twierdzeń dla liczb. CI sprawdza: build, linki, SEO, JSON-LD, liczby, nazwy, JS i klawiaturę, wygląd
głównej na zrzutach. Właściciel ogląda podgląd i tabelę zmian, klika Merge. Bez sum SHA, migawek i liczników „razy”.

## Kroki

| # | PR | Zakres (pliki) | Wielkość | Zysk | Ryzyko i jak je ograniczamy | Wycofanie | Wymaga decyzji |
|---|---|---|---|---|---|---|---|
| 1 | Raport zamiast blokady na głównej | `tools/compare-home.cjs` (krok 2 zwraca 0, tabela w PR zostaje); wyjątki geometrii do `tools/etapy/geometria-glownej.json` (`tools/lib/dane.cjs`); usunięcie kroku 6 z `tools/check-all.cjs` (testy 2×); testy tych plików | S | koniec liczników „razy”; CI krótsze o czas drugiego przebiegu testów | zmiana tekstu głównej przejdzie bez blokady → tabela w podsumowaniu PR + migawka bajtowa zostaje do kroku 4 | revert | **D-1** |
| 2 | Menu z jednego źródła | `tools/lib/smoke.cjs`, `tools/smoke-test.cjs`, `tools/tests/nawigacja.test.cjs`: wyrocznia czytana z `src/config/nawigacja.mjs`, liczba stron wyliczana | S | zmiana menu = 1 plik | test mniej „niezależny” od configu → zostają kontrole zachowania (duplikaty, martwe linki, klawiatura, bez JS, okruszki = BreadcrumbList) | revert | nie (D-064, D-067 bez zmian) |
| 3 | Kontrakt bez sum bajtowych | `tools/validate-dist.cjs`, `tools/update-contract.cjs`, `tools/dom-contract.json`: usunąć `htmlBaseline`; `publicFiles` → obecność + budżet wagi; `pages` → pola SEO liczone z buildu (title, description, canonical, H1, robots, JSON-LD typy); blog-wyjątek `validate-dist.cjs:838-842` znika | M | znika ~25 tys. linii kontraktu i główne źródło fałszywych alarmów | utrata wykrycia „cichej” zmiany podstrony → diff `src/` w PR + podgląd (krok 7) + zrzuty (krok 4) | revert; kontrakt w historii | nie (reguła narzędzia, nie decyzja) |
| 4 | Zrzuty zamiast migawki bajtowej głównej | nowy test Playwright `toHaveScreenshot` dla `/` w 320/390/844/1280 px (animacje i filmy zatrzymane), wzorce generowane w CI na Linuksie; potem usunięcie `tools/baseline/index.html` i kroku 1 compare-home; adresy względne w `Pytania.astro`/`Clarity.astro` ujednolicone | M | wygląd chroniony wprost (litera D-015/D-021); koniec pułapki klucza Turnstile | niestabilne zrzuty (fonty, wideo) → przez 1 tydzień tryb raportu, blokada po 5 zielonych przebiegach; próg różnicy pikseli | revert; wzorce zrzutów w historii | **D-1** |
| 5 | Nowa podstrona bez rejestracji w tools/ | lista stron z buildu zamiast `tools/podstrony.json`/`lighthouse.json` (wyjątki tylko gdy potrzebne); etapy filmów `tools/etapy/film-*.json` + `compare-film` do archiwum testów | M | nowa strona = 1–3 pliki zamiast 11 w `tools/` | nowa strona bez kontroli treści → domyślnie każda strona w trybie „podstrona” (fail-closed) | revert | nie |
| 6 | Instrukcja pracy | `docs/jak-pracujemy.md` (nowa strona w 5 krokach, co blokuje, co raportuje, jak uruchomić lokalnie), skrót w `README.md` i `CLAUDE.md` | S | ludzie i agenci mają jedną ścieżkę zamiast odtwarzać ją z testów | brak | revert | nie |
| 7 | Podgląd PR | wariant do wyboru: (a) `podglad.revagy.pl` na skibiai z artefaktu CI (noindex, hasło), (b) zewnętrzny statyczny hosting podglądów | M | właściciel klika zmianę przed merge | (a) zmiana na serwerze = osobna zgoda na SSH; (b) zewnętrzny serwis | wyłączenie vhosta / workflow | **D-2** |
| 8 | Rejestr decyzji: rola i stan | `REJESTR_DECYZJI_BIZNESOWYCH.md` (ta sama ścieżka): na górze „Co dziś obowiązuje” (10–12 punktów), statusy wg listy D-3, reguły narzędzi wyniesione do `docs/jak-pracujemy.md`; `agentic-web.test.cjs` sprawdza tylko format numeru | S | agent czyta 1 ekran; rejestr = tylko biznes | konflikt z botem KONO Boss piszącym do pliku → PR mały, szybki merge; nowe decyzje nadal na końcu tabeli | revert | **D-3**, **D-4** |
| 9 | Nazwy systemów wg D-059 Wariant 1 | `tools/nazwy-systemow.json` (lista dozwolonych per strona), `tools/lib/tresc.cjs`, `tresc-maszynowe.cjs`, `dowody-sprzedaz.test.cjs` | S | nazwy tam, gdzie właściciel zdecyduje | ryzyko prawne zgód → tylko nazwy z listy właściciela; opisy wdrożeń bez nazw (D-018); `/wiedza/` poza zakresem | revert | **D-5** (lista nazwa → strona) |
| 10 | (później, opcjonalnie) Style i skrypty po astro'owemu | przeniesienie CSS/JS z `public/assets/` do komponentów i bundla Astro | L | pełna „normalność” Astro | zmiana wyglądu głównej → dopiero gdy zrzuty (krok 4) blokują; osobny plan | revert | osobna |

Kolejność: 1 → 2 → 3 → 4 → 5 → 6 (to rdzeń, bez serwera); 8 równolegle po zgodzie D-3/D-4; 9 po liście D-5;
7 po decyzji D-2; 10 nie teraz. Kroki 1–6 dotykają tylko `tools/`, CI i dokumentów, nie zmieniają strony.

## Decyzje właściciela (jawnie; żadna nie zostanie wpisana bez Twojego „tak”)

- **D-1** — nowy wpis w rejestrze zastępujący w D-058 i D-067 wymóg „każda zmiana HTML strony głównej z migawką
  i listą zmian, fail-closed”: wygląd głównej chronią zrzuty (blokują), zmiany tekstu i atrybutów pokazuje tabela
  w PR (nie blokuje). D-015 i D-021 bez zmian. Klauzula w D-067 pochodzi z commita bota (a681ba3), nie z cytatu.
- **D-2** — podgląd PR: wariant (a) własny serwer czy (b) zewnętrzny hosting; dla (a) zgoda na SSH w osobnym wątku.
- **D-3** — statusy wierszy rejestru (propozycje do zatwierdzenia jedną listą): D-009 „częściowo zastąpiona”
  (D-023–D-029); D-016 „zawężona” (D-044); D-033 „doprecyzowana” (D-050, D-059); D-046, D-057 „wykonane”
  (do sprawdzenia w kodzie przed wpisem). Reszta „obowiązuje”.
- **D-4** — rola rejestru: tylko decyzje biznesowe (oferta, ceny, nazwy, zgody, kierunek, wyjątki wyglądu głównej);
  reguły działania narzędzi opisuje dokumentacja kodu i zmieniają się w PR bez wpisu w rejestrze.
- **D-5** — lista „nazwa systemu → strona” dla Wariantu 1 D-059.
- Poza planem, Twoja reguła: próg „plan → zgoda” (reguła 8 i `CLAUDE.md` pkt 3). Plan zakłada, że kroki 1–6
  przechodzą jako jeden zatwierdzony pakiet, bez osobnego planu do każdego PR.

## Czego plan celowo nie rusza

Rejestr twierdzeń, cenzor nazw (poza Wariantem 1), zakazane frazy, test „1 link w `<main>`”, pole `film`,
smoke zachowania i geometrii, testy formularza, wydania, nginx i kopii, kontrole SEO/JSON-LD/`llms*.txt`,
bezpieczeństwo artefaktu, karty `kono-state/tasks/`, ścieżka pliku rejestru, `/wiedza/`.
