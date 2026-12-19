# Backlog nocny 19.12.2026: 31 nowych issues z planami

Zlecenie właściciela 19.12.2026 01:38 UTC (02:38 CET): „Powtarzamy z poprzedniej nocy. Do rana masz uprawnienia, jedź z
robotą” (powtórka zlecenia z 17/18.12: co najmniej 30 nowych rzeczy do backlogu w issues i plan dla każdego po kolei).

Karta: `kono-state/tasks/T-20261219-010-backlog-noc.md`. Etykieta wszystkich issues: `backlog-noc-1219`.

## Jak szukano

- 21 otwartych alertów CodeQL (domyślna konfiguracja od 17.12) i 3 alerty Dependabot; dzienniki nieudanych zadań Dependabota,
- Gitleaks 8.30.1 na całej historii (643 commity): **brak wycieków**, więc z tego źródła nie ma issue,
- build `main` @ `60c88a1` (Linux, kontener) i skan `dist/` (52 strony: tytuły, opisy, nagłówki, JSON-LD, odnośniki wewnętrzne,
  głowa strony, RSS, pliki dla agentów); `test:tools` 365/365 (5 pominiętych bez przeglądarki), `check:dist` OK z 24 ostrzeżeniami,
- Playwright na 52 stronach × 320 i 1280 px: błędy konsoli, nieudane żądania, poziome przewijanie, zepsute obrazy — **czysto**,
- odczyt nagłówków produkcji (`curl -I`, tylko GET/HEAD), czasy jobów CI z ostatnich 40 przebiegów, ustawienia repo przez API,
- `npm outdated`, `npm audit`, harmonogram Node.js i wersje specyfikacji MCP (wyszukiwanie w sieci).

Każdy kandydat porównany z 90 istniejącymi issues (otwarte i zamknięte, w tym #312–#344). Pominięte tematy odrzucone przez
właściciela: waga strony i media (#127), gradient, ręczne testy dostępności (#75), monitoring dostępności (#82), kopie zapasowe
(#83), kwota pilota Enterprise (#322). Pominięte jako duble: HSTS `preload` (#91), notatki i znaczniki wydań (#340), więcej stron
w Lighthouse (#334), daty w mapie (#324), 25 MB w `kono-state` (#118), monolit testu dymnego (#97).

## Lista

| Issue | Priorytet | Tytuł |
|---|---|---|
| #348 | P2 | Alerty Dependabot css-what (3× moderate) przez astro → svgo; automatyczne poprawki bezpieczeństwa npm padają |
| #349 | P3 | Zależności npm bez cyklu aktualizacji: astro 7.5.2, lighthouse 13.9.1, playwright 1.66.1 i TypeScript 7 czekają |
| #350 | P3 | Node 22 kończy wsparcie 30.04.2027: plan przejścia CI i narzędzi na Node 24 albo 26 |
| #351 | P3 | CodeQL: niepełne ucieczki znaków w generatorach plików dla agentów (llms-txt, agentic-web, treść wpisów) |
| #352 | P3 | CodeQL: 17 alertów „high/medium” w narzędziach i testach do poprawy albo odrzucenia z uzasadnieniem |
| #353 | P3 | Publiczne repo bez SECURITY.md i z wyłączonym prywatnym zgłaszaniem podatności |
| #354 | P3 | Nagłówki izolacji: brak Cross-Origin-Opener-Policy i Cross-Origin-Resource-Policy na revagy.pl |
| #355 | P3 | Brak lintu skryptów powłoki i Pythona: ShellCheck i ruff dla deploy/ i tools/ (ok. 1 280 wierszy) |
| #356 | P2 | Lighthouse w PR trwa 28 minut (48 stron × 3 przebiegi): pełne CI na PR 35–37 min zamiast 6–8 min na main |
| #357 | P3 | Lighthouse w CI nie sprawdza kategorii „Best practices” (błędy konsoli, przestarzałe API) |
| #358 | P3 | Lustra Markdown *.html.md bez noindex ani nagłówka canonical: 51 duplikatów treści do indeksu |
| #359 | P3 | Pliki dla agentów: brak odpowiedzi Markdown na „Accept: text/markdown” i brak CORS dla llms.txt oraz luster .md |
| #360 | P3 | llms-full.txt ma 393 KB: za dużo dla wielu agentów, brak wersji skróconej per sekcja |
| #361 | P3 | Metadane głowy: manifest tylko na stronie głównej, og:image:alt na żadnej z 51 stron |
| #362 | P2 | Ceny „od” i audyt 1 990 zł netto nie trafiają do JSON-LD: Offer bez ceny w katalogu ofert i na /dla-firm |
| #363 | P3 | Serwer MCP REVAGY deklaruje protokół 2025-06-18; nowsze wydania specyfikacji MCP i brak wpisu w rejestrze serwerów |
| #364 | P2 | 24 twierdzenia o wynikach wdrożeń bez opisu „jak mierzone” (ostrzeżenia check:dist przy każdym buildzie) |
| #365 | P3 | Decyzja: n8n i Make na liście systemów podstron i w plikach dla agentów (D-079: „poza decyzją”) |
| #366 | P2 | Lead Engine (D-053, „kluczowy produkt”) nie ma własnej podstrony: 9 wzmianek na /agenci-ai, 1 na /sprzedaz |
| #367 | P3 | Obsługa klienta: kafel działu na stronie głównej bez podstrony i bez klastra bloga |
| #368 | P3 | Wynik kalkulatora oszczędności nie przechodzi do formularza kontaktowego |
| #369 | P3 | Długie wpisy bez spisu treści: 1 500 słów i 12 nagłówków H2 bez skoku do sekcji |
| #370 | P3 | README i komentarz ESLint opisują stan sprzed decyzji: grupa docelowa „agencje pracy” i lint „tylko raport” |
| #371 | P3 | Brak szablonów issue i PR w .github: struktura Dowód/Skutek/Plan trzymana tylko w głowie agentów |
| #372 | P3 | Repo na GitHubie bez opisu, adresu strony i tematów (opis „Website”), choć ma budować widoczność marki (D-051) |
| #373 | P3 | Decyzja: licencja publicznego repozytorium (brak pliku LICENSE) |
| #374 | P3 | Search Console: dokończyć zgłoszenie mapy z karty T-20261212-010 i comiesięczny odczyt indeksu wobec 51 adresów |
| #375 | P3 | Kanał RSS bloga: 20 z 30 wpisów, bez pełnej treści i z Content-Type text/xml |
| #376 | P3 | Rytm publikacji bloga: ostatnie wpisy 11.12, brak kalendarza kolejnych tematów w repo |
| #377 | P3 | Notatki kono-state/notes bez spisu: 29 plików i 8 katalogów, agenci szukają planów po nazwach |
| #378 | P3 | Gałęzie zdalne po zamkniętych i odrzuconych pracach (monitoring, podglądy, Dependabot): 13 poza main |

Plan wykonania każdego issue jest w pierwszym komentarzu pod issue (kroki, pliki, kto decyduje wg macierzy autonomii, kontrole,
szacunek, ryzyko).

## Co wymaga właściciela

- Decyzje biznesowe: #362 (kwoty w JSON-LD), #364 (metoda pomiaru wyników wdrożeń), #365 (n8n i Make), #366 (strona Lead Engine),
  #367 (obsługa klienta; odnośnik z kafla głównej do `/agenci-ai.html` wykluczony przez D-060), #373 (licencja repo), #376 (rytm publikacji bloga).
- Ustawienia GitHub i kont (kliknięcia): #353 (prywatne zgłaszanie podatności), #372 (opis i tematy repo; treść zatwierdza właściciel),
  #374 (dokończenie kroków Search Console z karty T-20261212-010).
- Zmiana wiersza rejestru: #350 (D-010 wymienia Node 22).
- Zgoda na zewnętrzną publikację: #363 (rejestr serwerów MCP). Zgoda na usunięcie gałęzi: #378.
- Wydanie nginx (dosłowna zgoda SSH): #354, #358, #359, część #375.

## Co agent może zrobić bez pytania (macierz autonomii)

#348, #349, #350, #351, #352, #355, #356, #357, #360, #361, #368, #369, #370, #371, #377 oraz części repo w #353, #354, #358, #359,
#363, #375 (narzędzia, CI, dokumentacja, drobne poprawki techniczne; strona główna bez zmiany wyglądu, D-089).

## Proponowana kolejność (top 5)

1. #356 — Lighthouse 28 min w każdym PR: skrócenie CI przyspiesza wszystkie kolejne prace.
2. #348 — alerty css-what i padające poprawki bezpieczeństwa npm.
3. #351 + #352 — triage 21 alertów CodeQL (prawdziwe luki w walidatorach oddzielone od szumu).
4. #362 — ceny w JSON-LD (po decyzji): bezpośredni wpływ na odpowiedzi wyszukiwarek i asystentów o kosztach.
5. #364 — metoda pomiaru wyników wdrożeń (dane właściciela, potem 1 h agenta).

## Przegląd

Niezależny przegląd (subagent, tylko odczyt) 19.12: REQUEST_CHANGES z 4 ustaleniami blokującymi w treści issues, wszystkie
poprawione w issues przed scaleniem:
- #356: Lighthouse mierzy 48 stron (9 + 39 stron bloga przez pole `wiedza`), nie 9; propozycja przepisana (próbka bloga, macierz).
  Dowód w #334 uzupełniony komentarzem.
- #357: kategoria best-practices nie jest dziś liczona (`--only-categories`), więc dodanie wydłuży pomiar.
- #374: Search Console istnieje; issue przeformułowane jako dokończenie karty T-20261212-010.
- #367: odnośnik z kafla do `/agenci-ai.html` sprzeczny z D-060 (jeden link w `<main>`); tylko jako decyzja.

Poprawione też ustalenia nieblokujące: #350 (harmonogram Node i D-010), #352 (fałszywe alarmy nr 20/21, nr 6 w bibliotece),
#354 (skutek COOP), #355 (liczby wierszy), #361 (51 stron), #362 (kwoty w FAQ JSON-LD), #364 (grupy i pozycje jakościowe),
#365 (D-059, D-084), #368 (mechanizm D-081), #372 (treść opisu zatwierdza właściciel), #377 (liczby plików).
