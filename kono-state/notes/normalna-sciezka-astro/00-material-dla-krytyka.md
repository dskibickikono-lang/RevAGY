# Materiał dla krytyka (zebrany 05.12.2026, repo RevAGY, main e9ee248)

Kontekst: właściciel (nie-programista) czuje, że proces tworzenia strony w repo jest nienormalny i za ciężki
(strażniki w tools/, kontrakt DOM, kopia wzorcowa strony głównej, rejestr decyzji D-001…D-067, karty).
Cel właściciela: „rzetelny audyt kodu i przywrócenie normalnej ścieżki powstawania stron internetowych w Astro,
przyjaznej ludziom i agentom”.

Poniżej cztery wypowiedzi (skondensowane, bez zmiany tez i liczb) (dwie od „drugiego agenta” — lokalnego asystenta właściciela, dwie od koordynatora
projektu) oraz piąty dokument: ocena-propozycji.md (ocena napisana przez inną sesję).

---
## [1] Drugi agent — propozycja „4 kajdanki”

Spokojnie — nie masz 430 decyzji zaszytych w logice strony. Właśnie sprawdziłem wszystkie wystąpienia D-0xx w całym kodzie i rzeczywistość jest znacznie prostsza.

### 1. Co tak naprawdę siedzi w kodzie
Poza katalogiem kono-state/ w całym repozytorium jest 389 wzmianek D-0xx:
| Gdzie | Ile | Blokuje? |
|---|---:|---|
| Zwykłe komentarze | 160 | Nie |
| Pole "zrodlo": "D-024..." w JSON-ach (128 w tools/rejestr-twierdzen.json) | 140 | Nie, przypis historyczny |
| CLAUDE.md, PRODUCT.md i 2 pliki .md | 26 | Nie w kodzie, instrukcje dla agentów |
| Etykiety nazw testów | 14 | Nie |
| Komunikaty błędów i realne blokady w tools/ (+7 linii w integrations/agentic-web.mjs) | 49 | Tylko tutaj realne kajdanki — 4 mechanizmy |

Wniosek: src/ nie ma silnika decyzji. Uczucie utknięcia biorą 4 sztywne strażniki w tools/ oraz plik z 67 paragrafami, przez który agenci boją się ruszyć cokolwiek bez pisania kolejnej „uchwały”.

### 2. Odkręcić opieranie kodu o decyzje? Tak, w 100%.
Błędem było powiązanie testów z numerkami D-0xx i zamrożenie HTML bajt w bajt. Testy powinny pilnować jakości technicznej (build, błędy JS, 320–1440 px, klawiatura/WCAG, 404, czy AI nie zmyśliło wyników klientów). Komentarzy i pól "zrodlo" nie trzeba przepisywać. Zamiast 67 paragrafów: 1 krótki plik zasad (1 ekran). Stary rejestr do archiwum.

### 3. Kroki
Krok 1 (dokumenty): REJESTR_DECYZJI_BIZNESOWYCH.md → archiwum HISTORIA_DECYZJI.md, bez mapowania numerów. Na miejscu krótka karta zasad 10–12 punktów (uwzględnia /wiedza/). CLAUDE.md i PRODUCT.md: agent robi sam w PR naprawy, WCAG, wydajność, testy, refaktor, teksty zgodne z ofertą; właściciel decyduje o cenach (oferta.mjs), danych klientów i cytatach (dowody.mjs), kierunku/palecie, merge, VPS.
Krok 2 (4 kajdanki w tools/):
1. Koniec bajtowego zamrożenia głównej: wyłączyć tools/compare-home.cjs i ręczną listę w tools/etapy/zmiana-strony-glownej.json; regresję pilnuje Playwright (smoke-test.cjs).
2. Nawigacja: usunąć test „dokładnie 1 link w <main> głównej” (tools/tests/agenci-ai.test.cjs:72-81); w tools/lib/smoke.cjs:204 i tools/tests/nawigacja.test.cjs zamiast „4/4/4” sprawdzać tylko działanie linków, brak duplikatów, klawiaturę, wariant bez JS.
3. Film: w tools/lib/tresc.cjs:192 pole "film" z wymaganego na opcjonalne.
4. Cenzor nazw: tools/nazwy-systemow.json, tools/lib/tresc.cjs:300, tools/lib/tresc-maszynowe.cjs:56 — dopuścić 20 potwierdzonych systemów (Comarch, enova365, Subiekt, HubSpot, Pipedrive…) jako dozwolone; cenzor blokuje niepotwierdzone marki i nazwy w opisach wdrożeń bez zgody.
Rejestr twierdzeń (tools/rejestr-twierdzen.json) zostaje.
Krok 3 (osobny PR): treści — 5–250 → 50–250 w 6 plikach; nowe H1 głównej; nazwy systemów na podstronach i w llms-full.txt.
Krok 4: scalenie BaseLayout.astro i PodstronaLayout.astro; ceny w oferta.mjs.
Pytania: jedziemy z Krokiem 1 i 2? Odblokować 20 nazw także w /wiedza/ (nadpisując D-065 pkt 8)?

---
## [2] Koordynator — odpowiedź na [1]
Diagnoza trafna w połowie, plan popsułby CI.
Zgadza się: src/ bez logiki decyzji; wzmianek 406 (nie 389), głównie komentarze/przypisy. Koszt realny: porównanie głównej z kontraktem DOM i sztywny wzorzec menu 4/4/4 kosztowały dziś kilka rund. Rejestr twierdzeń zostaje — dziś złapał „50–250” i „4,33 tygodnia”.
Nie zgadza się: Film nie jest przymusowy (null już działa). Smoke nie zastąpi porównania głównej: nie widzi zmiany tekstu, linku, atrybutu; wyjątki geometrii czyta z tego samego pliku, więc usunięcie zepsuje smoke. Nazwy systemów mają ścieżkę w D-059: lista per strona, nie „wszędzie”; „20 potwierdzonych” opiera się tylko na deklaracji z 01.12, brak w repo listy klient-system-zgoda.
Pominięte: przeniesienie rejestru = czerwone CI (test czyta plik), rozjazd z regułą nr 1 właściciela, CLAUDE.md, PRODUCT.md, 65 z 81 kart, bot piszący do rejestru. Nazwy w /wiedza/ = zmiana D-065 pkt 8, decyzja właściciela.
Wariant: 1) rejestr zostaje + streszczenie 10–12 zasad na górze; 2) porównanie głównej tylko raportuje, geometria blokuje; 3) menu z jednego źródła; 4) nazwy przez listę per strona, /wiedza/ osobno.

---
## [3] Drugi agent — odpowiedź (Opcja A/B)
Trzy alarmy strony głównej:
1. „Upierdliwy urzędnik” (compare-home + ręczna lista zmian): każda zmiana na głównej wymaga ręcznego wpisu „zmieniłem to 3 razy”; pomyłka o 1 = czerwony test. Wyłączamy z blokowania, zostaje tabelka w PR.
2. „Odcisk palca” (validate-dist + kopia tools/baseline/index.html): plomba; zmiana głównej = test krzyczy, dopóki agent nie uruchomi jednej komendy nakładającej nową plombę.
3. „Miarka od wyglądu” (smoke w przeglądarce): zawsze zostaje na twardo.
Opcja A (polecana): zostaje plomba; przypadkowa zmiana głównej zatrzymana; świadoma = jedna komenda. Minus: w PR zmieniających główną dochodzi plik plomby.
Opcja B: bez plomby; tylko miarka + tabelka w PR; przypadkowa zmiana słowa przejdzie, wyłapie ją właściciel.
Ponadto w jednym PR: rejestr zostaje + ściąga „co dziś obowiązuje” + metki zastąpiona/wykonana; menu z jednego pliku; nazwy systemów per podstrona wg D-059, bez /wiedza/ i bez opisów wdrożeń.
„Napisz Opcja A albo B i od razu wdrażam.”

---
## [4] Koordynator — odpowiedź na [3]
Opis alarmów w zasadzie poprawny. Niepełne: plomba łapie każdy bajt głównej, także 18 znaczników wersji ?v= — pęka po zmianie wspólnych stylów/skryptów, choć główna się nie zmieniła. „Jedna komenda” (node tools/update-contract.cjs dist --snapshot) przelicza sumy 13 stron i 63 plików w dom-contract.json — kontrakt zmieniał się 6 razy w 2 dni, kopia głównej 2 razy. Miarka wyglądu sprawdza wysokości sekcji, nie treść.
A: przypadkowa zmiana głównej zatrzyma testy, ale agent może odnowić plombę odruchowo — realny zysk to widoczność zmiany w PR. B: miarka wysokości + tabelka + oko właściciela; zmiana słowa/linku przejdzie niezauważona.
Rekomendacja: A z warunkiem — plombę odnawia się tylko w PR deklarującym zmianę głównej.
Reszta: jedno źródło menu — zgoda; nazwy wg D-059 bez /wiedza/ — zgoda, ale listę „która nazwa na której stronie” podaje właściciel; metki w rejestrze = zmiana statusu decyzji, każda wymaga zgody właściciela, a do pliku pisze też bot.
Kolejność: 3 osobne PR (narzędzia; nazwy; rejestr), najpierw plan zmian do akceptacji.

---
## [5] ocena-propozycji.md (pełny tekst poniżej)
# Ocena propozycji „zdjęcia 4 kajdanek” (main e9ee248, 05.12.2026)

## Werdykt
Diagnoza jest w połowie trafna: src/ nie ma silnika decyzji, a koszt strażników jest realny. Ale 2 z 4 „kajdanek” to nieporozumienia (film już jest opcjonalny; cenzor nazw ma gotową ścieżkę w D-059), a Krok 1 (archiwum rejestru) zepsuje CI, regułę nr 1 właściciela i jedyne źródło „20 potwierdzonych systemów”. Sensowny jest wariant węższy: poluzować 2 mechanizmy, rejestr zostawić.

## Liczby (pkt 1)
- Dziś na main poza kono-state/: 406 linii / 599 wystąpień D-0xx (propozycja: 389 – rząd wielkości OK, różnica = dzisiejsze merge'e lub inny regex).
- Największe: rejestr-twierdzen.json 128 (pola „zrodlo” – zgadza się), PRODUCT.md 18, agenci-ai.test 14, dowody.mjs 14, agentic-web.mjs 12.
- src/: brak logiki warunkowej na numerach – zgadza się. Ale kod jest kształtowany przez D-015: względne ścieżki tylko na głównej (Clarity.astro, Pytania.astro, validate-dist:810) istnieją wyłącznie po to, żeby nie ruszać bajtów głównej.
- Pominięte: agentic-web.mjs publikuje pole „decyzje: [D-019…]” w publicznych api-static/*.json (schemat wymaga wzorca D-\d{3}), a test agentic-web.test.cjs:237 czyta plik rejestru.

## 4 strażniki (pkt 2)
### a) compare-home + zmiana-strony-glownej.json
- Chroni: każdą zmianę HTML głównej (teksty, atrybuty, linki) – D-015/D-021/D-058/D-067. Nie jest „zamrożeniem na zawsze”: migawka + lista zmian etapu (16 commitów listy, 4 tylko 04–05.12).
- Smoke NIE przejmie tej ochrony: sprawdza JS, przewijanie, kontrast, geometrię – nie wykrywa zmiany tekstu/linku/atrybutu bez zmiany wysokości.
- Pułapka: ten sam JSON trzyma wyjątki geometrii dla smoke (tools/lib/dane.cjs) – usunięcie pliku zepsuje smoke i smoke-lib.test. Do tego dom-contract.json/update-contract.cjs (kontrakt DOM) – propozycja go nie wymienia.
- Koszt realny: heurystyczne liczniki „razy”, migawka, rundy poprawek (PR 152/153).
- Najmniejsze poluzowanie: compare-home w trybie raportu (tabela różnic w podsumowaniu PR, bez kodu 1); geometria w smoke dalej fail-closed. Decyzja o D-015 zostaje u właściciela.

### b) nawigacja 4/4/4 i „1 link w <main>”
- Chroni: D-064, D-067 (2 dni temu) i D-060. Test „1 link do agenci-ai w <main>” to 1 asercja = wprost decyzja właściciela; koszt ~0.
- Realny koszt: wyrocznia NAWIGACJA_D064 w smoke.cjs dubluje src/config/nawigacja.mjs → zmiana menu = 2 miejsca + migawka głównej.
- Najmniejsze poluzowanie: wyrocznią staje się nawigacja.mjs (jedno źródło), zostają: brak duplikatów, 0 martwych linków, klawiatura, wariant bez JS, okruszki=BreadcrumbList. Liczba 13 / 4/4/4 wyliczana z configu, nie wpisana na sztywno.

### c) „przymus filmu”
- Nieprawda. tresc.cjs:187 już akceptuje "film": null (strona świadomie bez filmu). Dziś 0 z 9 stron go używa. Zmiana „wymagane → opcjonalne” niczego nie odblokowuje; zabrałaby jedynie wymuszenie świadomej decyzji (D-022).

### d) cenzor nazw systemów
- Źródło „20 potwierdzonych produkcyjnie”: tylko D-059 w rejestrze (deklaracja właściciela z 01.12). W dowody.mjs są wyłącznie kategorie; brak w repo listy klient↔system↔zgoda.
- D-059 już przewiduje to, co proponuje agent: Wariant 1 = biała lista PER STRONA w nazwy-systemow.json. Propozycja idzie szerzej („dopuszczamy wszędzie”).
- Mechanizm „nie wpisywać nazw w opisy wdrożeń bez zgody klienta” nie istnieje – trzeba go dopiero napisać.
- Pominięte miejsce cenzora: tools/tests/dowody-sprzedaz.test.cjs:39 (nazwy w dowodach).
- /wiedza/: D-065 pkt 8 mówi „kategorie, D-033/D-059 bez zmian” – zmiana wymaga decyzji właściciela, nie poluzowania testu.
- Najmniejsze poluzowanie: wdrożyć Wariant 1 z D-059 (lista dozwolonych nazw per strona), /wiedza/ osobno.

## Krok 1 – archiwum rejestru (pkt 4)
Co się rozjedzie po zmianie nazwy pliku:
- CI czerwone: agentic-web.test.cjs:237 czyta REJESTR_DECYZJI_BIZNESOWYCH.md.
- Reguła nr 1 w stałych preferencjach właściciela i CLAUDE.md („przeczytaj rejestr; rejestr wygrywa”) wskaże nieistniejący plik.
- README, PRODUCT.md (18 odwołań), 6 notatek, 65 z 81 kart cytuje numery D-0xx.
- Bot z kanału boss (KONO Boss) pisze do tego pliku – PR #137 z dziś dopisał D-065–D-067 (kodu bota nie widzę w repo, do sprawdzenia u Ciebie).
- Publiczne api-static/*.json odsyłają do numerów decyzji, których „aktualna” karta już nie zna.
- Wyjątki zapisane w decyzjach (D-050 taśma, D-059 20 nazw, D-063 brzmienia oświadczeń, D-034 zgody) to jedyne źródła twierdzeń – karta 1 ekranu ich nie pomieści.
Realny problem rejestru: 28 KB, 67 wierszy, wiele „wyjątków od D-015”. Lepiej: dodać na górze 1-ekranowe „streszczenie obowiązujących zasad” i zostawić rejestr pod tą samą ścieżką.

## Bilans: ochrona vs koszt (dziś)
- Złapały: geometria stopki po zmianie menu (PR 153), liczby „50–250” i „4,33 tygodnia” bez wiersza rejestru (PR 153, 154), zepsuty wpis = 13 błędów (PR 145).
- Kosztowały: kilka rund i dodatkowe PR na kontrakt DOM, listę zmian głównej, rejestr twierdzeń.
- Koszt > ochrona: tekstowa część compare-home + kontrakt DOM, zdublowana wyrocznia nawigacji.
- Ochrona > koszt: rejestr twierdzeń, geometria głównej, 1 link w <main>, cenzor nazw (do decyzji o Wariancie 1).

## Zalecany wariant
1. Rejestr zostaje; na górze streszczenie 10–12 zasad (bez zmiany ścieżki).
2. compare-home → tryb raportu; geometria fail-closed.
3. Nawigacja: jedno źródło (nawigacja.mjs), bez sztywnej wyroczni.
4. Film: bez zmian (null już działa).
5. Nazwy: Wariant 1 z D-059 per strona; /wiedza/ – osobna decyzja.

## Dopisek 21:10 UTC – odpowiedź drugiego agenta (Opcja A/B)
- „Plomba” = validate-dist: dist/index.html bajtowo = tools/baseline/index.html (to samo sprawdza też compare-home krok 1). Komenda istnieje: `node tools/update-contract.cjs dist --snapshot` (build z właściwym kluczem Turnstile).
- Plomba łapie KAŻDY bajt głównej, także 18 parametrów ?v= – zmiana wspólnego styles.css/app.js też ją łamie (fałszywe alarmy).
- Ta sama komenda przelicza w dom-contract.json sumy 13 stron (htmlBaseline) i 63 plików publicznych; dom-contract zmieniany 6× w 2 dni, migawka 2×. Opis „jedna plomba na głównej” pomija tę szerszą część.
- Opcja A: realna ochrona = przypadkowa zmiana głównej przy innym zadaniu + wymuszony diff migawki. Agent może odnowić plombę odruchowo; wtedy zostaje widoczność w diffie.
- Opcja B: bariery = geometria w smoke (tylko wysokości sekcji), tabelka w PR (informacyjna), Twój przegląd.
- Rekomendacja: A, z warunkiem: odnowienie migawki tylko w PR, który w opisie deklaruje zmianę głównej; htmlBaseline/publicFiles do osobnej oceny.
- Podział: PR1 tools (compare-home raport + jedno źródło menu); PR2 nazwy wg D-059 (lista nazw per strona od właściciela); PR3 kono-state (ściąga + metki – każda zmiana statusu decyzji do akceptacji właściciela, ryzyko konfliktu z botem boss).
