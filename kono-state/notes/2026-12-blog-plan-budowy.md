# Blog REVAGY — plan budowy wieloetapowej (karta T-20261204-004)

Stan: 04.12.2026, `main` = `f27e012`. Plan bez kodu. Budowa rusza po słowie „buduj” od Dawida i po odpowiedziach z sekcji 9.
Plany wejściowe: `2026-12-blog-plan-podstaw.md` (002), `2026-12-blog-plan-designu.md` (003) z makietami.

## 1. Jak ten plan różni się od zestawu „rój” (i dlaczego)

Zestaw zakłada jedną lokalną sesję Claude Code z dowolną liczbą podsesji. Ten projekt działa inaczej:

| Zestaw | Tutaj | Rozstrzygnięcie |
|---|---|---|
| 5 strumieni A–E naraz, 8 sesji treści naraz | stała reguła projektu: najwyżej **3** równoległe wątki robocze, każdy z najwyżej 2 terminalnymi podagentami | etapy zaprojektowane na 3 wątki (sekcja 3); podniesienie limitu to pytanie P-5 |
| gałęzie `agent/*` | wątek może pushować tylko na własną gałąź `claude/project-thread-*` | w tabeli własności kolumna „gałąź” = „gałąź wątku”; nazwa znana dopiero po starcie wątku |
| orkiestrator czyta zużycie planu poleceniem `/usage` | ten wątek **nie ma dostępu** do licznika zużycia planu Claude.ai | Z0 i pomiary etapów odczytuje Dawid w ustawieniach Claude.ai (pytanie P-3); nie podaję żadnej liczby |
| Reviewer = osobna sesja | osobny wątek albo podagent innego wątku | Reviewer liczy się do limitu 3; nie budował danego PR-a |

## 2. Role

- **Koordynator projektu** (czat projektu): uruchamia wątki etapu z blokiem WORKER CONTRACT, pilnuje limitu 3, zbiera raporty.
- **Integrator** (wątek z karty 005, trwa do końca programu albo przekazuje rolę jawnie): jedyny właściciel plików wspólnych:
  `astro.config.mjs`, `package.json`, `package-lock.json`, `.github/workflows/*`, `tools/podstrony.json`,
  `tools/lighthouse.json`, `tools/dom-contract.json`, `tools/rejestr-twierdzen.json`, `tools/etapy/zmiana-strony-glownej.json`,
  `tools/baseline/*`, `src/layouts/*`, `src/config/nawigacja.mjs`, `src/config/podstrony.mjs`, `tools/lib/smoke.cjs`.
  Inne wątki zgłaszają mu potrzebne zmiany w opisie PR-a, a on wprowadza je w małych PR-ach.
- **Wątki strumieni**: tylko pliki ze swojej kolumny w sekcji 4. Plik spoza zakresu = stop i zgłoszenie.
- **Reviewer**: werdykt APPROVE-CANDIDATE / CHANGES na konkretnym HEAD PR-a według bramki z sekcji 6. Bez approve i merge.
- **Dawid**: odpowiedzi na pytania, zgody, merge, zlecenie wydania.

## 3. Etapy

| Etap | Karty | Wątki naraz | Warunek startu | Wynik |
|---|---|---|---|---|
| 0. Decyzje | 001 | 0 | — | odpowiedzi P-1…P-12, „buduj”, Z0 |
| 1. Fundament | 005 | 1 (integrator) + ewent. 1 na #96/#104 | „buduj” | PR 1a, 1b (sekcja 5) |
| 2. Strumienie | 006, 007, 009, 010, 008 | 3 | PR 1b scalony | 6 PR-ów |
| 3. Nawigacja i migracja | 011, 012 | 1 | etap 2 scalony, „tak” na E0-5 (011) | 2 PR-y; nginx czeka na drugie „tak” |
| 4. Treść fali 1 | 013 | 3 (po 2–3 wpisy, 1 PR na wpis) | 005 + 010 scalone (może iść równolegle z etapem 3, gdy wolne są wątki) | 8 PR-ów + 1 PR rejestru twierdzeń |
| 5. Pomiar i przegląd końcowy | 015 + review | 2 | etapy 3–4 scalone | 1 PR + raport |
| — Sekcja na głównej | 014 | — | **odłożona** (E0-6: ≥ 6 wpisów i osobna decyzja) | — |

Przydział wątków w etapie 2 (limit 3):
- Wątek A — integrator: 006 (dane strukturalne i okruszki; blisko layoutu), potem 008 (obrazy OG; meta w `<head>`).
- Wątek B: 007 (sitemap, RSS, `llms*`, pliki agentów).
- Wątek C: 010 (style i komponenty według makiet), potem 009 (strażnicy; testy sprawdzają gotowe szablony).

W etapie 4 trzy wątki piszą po 2–3 wpisy kolejno: (1) wpisy 1–3 Finanse, (2) 4, 5, 6, (3) 7, 8. Rejestr twierdzeń:
wątki treści podają wiersze w opisie PR-a; integrator dodaje je jednym PR-em przed scaleniem wpisów (bez konfliktów w JSON).

## 4. Własność plików (zero nakładania)

| Karta | Wątek | Gałąź | Pliki na wyłączność | Zgłasza integratorowi |
|---|---|---|---|---|
| 005 szkielet | integrator | gałąź wątku | `src/content.config.*`, `src/content/wiedza/` (szkic), `src/pages/wiedza.astro`, `src/pages/wiedza/**`, `src/layouts/WiedzaLayout.astro`, `src/lib/wiedza/**` (moduły kolekcji i linkowania) + wszystkie pliki wspólne z sekcji 2 | — |
| 006 dane strukturalne | integrator | gałąź wątku | `src/lib/wiedza/schema*.mjs`, `tools/tests/wiedza-schema.test.cjs` | — |
| 007 mapa, RSS, pliki maszynowe | B | gałąź wątku | `integrations/sitemap.mjs`, `integrations/llms-txt.mjs`, `integrations/agentic-web.mjs`, `src/pages/wiedza/rss.xml.*`, `tools/tests/{sitemap,llms*,agentic*,rss}*.test.cjs` | `<link rel="alternate">` w layoucie, wpisy kontraktu |
| 008 obrazy OG | integrator | gałąź wątku | `tools/scenes/og-wpis.html`, rozszerzenie `tools/render-images.cjs`, `public/assets/img/wiedza/` | skrypt npm i krok CI, `mediaBudget` |
| 009 strażnicy | C | gałąź wątku | `tools/tests/wiedza-*.test.cjs` (poza 006/007), `tools/lib/wiedza-kontrole.cjs`, rozszerzenie `tools/check-tresc.cjs` i `tools/check-podstrony-css.cjs` | kroki CI, `podstrony.json`, `lighthouse.json` |
| 010 style i komponenty | C | gałąź wątku | `public/assets/css/wiedza.css`, `src/components/wiedza/**` | ładowanie CSS w layoucie |
| 011 menu, stopka, bloki usług | integrator | gałąź wątku | `src/config/nawigacja.mjs`, `src/components/{Naglowek,Stopka}.astro`, bloki „Poradniki do tego tematu” w 7 stronach usług, odnośniki FAQ w `index.astro` (D-058), migawka i lista zmian głównej, wyrocznia D-064 | — |
| 012 migracja + 301 | integrator | gałąź wątku | 4 × `src/pages/<poradnik>.astro` (usunięcie), `src/content/wiedza/<4 poradniki>.md`, `deploy/nginx/revagy.pl.conf`, `tools/test-nginx.sh`, odnośniki w `src/pages/*.astro` | — |
| 013 treść | 1–3 | gałąź wątku | wyłącznie `src/content/wiedza/<slug>.md` i `public/assets/img/wiedza/<slug>.*` | wiersze rejestru twierdzeń |
| 015 pomiar | dowolny wolny | gałąź wątku | `public/assets/js/analytics.js` (blok zdarzeń bloga), `tools/tests/pomiar-wiedza.test.cjs` | skrót zasobu na głównej (lista zmian) |

011 i 012 robi ten sam wątek po kolei, bo oba zmieniają `nawigacja.mjs` i listę zmian głównej.

## 5. Kolejność PR-ów

Każdy PR od aktualnego `main`, przed oddaniem zaktualizowany do `main` przez merge (bez rebase opublikowanych gałęzi), CI zielone.

1. **PR 1a (005, przygotowanie, bez zmiany wyglądu):** adresy od `/` w `PodstronaLayout` i odnośnikach podstron, rozszerzony wzorzec
   `PLIK` i `okruszkiStrony` na podkatalogi, kontrola w `validate-dist`, że wewnętrzne `href`/`src` nie są względne (**#110**);
   liczby stron w testach wyliczane z `tools/podstrony.json` (**#119**). `dist/index.html` bez zmian (BaseLayout nietknięty);
   16 podstron zmienia bajty, wygląd nie.
2. **PR 1b (005, szkielet):** kolekcja, szablony listingu, huba, wpisu i strony o redakcji, szkic niewidoczny w produkcji.
3. Etap 2, w dowolnej kolejności scalenia, ale każdy PR zielony sam: **006 → 007**, **010 → 009**, **008** (po 006).
4. **011** (po „tak” na E0-5), potem **012** (kod i nginx w repo; wdrożenie nginx po drugim „tak”).
5. **PR rejestru twierdzeń fali 1** (integrator), potem **8 PR-ów wpisów** (Finanse najpierw: 1 filar, 2, 3).
6. **015**, potem przegląd końcowy.

Wydanie na produkcję: Dawid zleca osobno po scaleniu etapu. Rekomendacja: pierwsze wydanie dopiero z 011 + 012 + co najmniej
3 wpisami (pusty blog nie wychodzi). Do tego czasu `/wiedza.html` nie jest linkowany z menu.

## 6. Bramka jakości (każdy PR)

- `npm run build` (z `PUBLIC_TURNSTILE_SITEKEY` z migawki), `test:tools`, `check:dist`, smoke, `test:form`, `test:deploy`,
  `test:nginx` — zielone na Linuksie (CI). Celowo zepsuty wpis zatrzymuje CI (dowód w PR 009).
- Lighthouse 90 / 95 / 100 dla listingu, huba i każdego wpisu; bez spadku na 17 obecnych stronach.
- `dist/index.html` bajtowo bez zmian, chyba że PR jest w zakresie zatwierdzonego wyjątku i lista zmian pokrywa różnice.
- Zrzuty 320, 390, 844×390, 1280 px w PR, porównanie z makietami z planu 003. WCAG 2.2 AA (axe bez naruszeń), działanie bez JS,
  `prefers-reduced-motion`.
- Treść: D-033 (bez nazw systemów), rejestr twierdzeń, D-034/D-054/D-055, D-060 (1 link do `/agenci-ai.html` w `<main>` głównej),
  D-062, D-063; prawo ze źródłem i datą stanu.
- Opcjonalnie druga opinia: `/impeccable critique` / `audit` (skille z T-058), w kolejności nadrzędności z `CLAUDE.md`.
- Werdykt Reviewera przed merge. Raport po PR: link, SHA, wyniki CI, otwarte pytania.

## 7. Issues z przeglądu T-056, które dotyczą bloga

| Issue | Co | Kiedy |
|---|---|---|
| **#110** ścieżki względne | blokuje każdą stronę w `/wiedza/` | **przed** pierwszą stroną: PR 1a |
| **#119** liczby stron zaszyte w testach | każda nowa strona psuje testy | PR 1a |
| **#96** dwa testy czasowe smoke | szum w CI przy wielu równoległych PR-ach | **przed etapem 2** (mała karta, może iść obok etapu 1) |
| **#104** CI anuluje przebieg `main` | przy serii scaleń SHA może nie mieć artefaktu wydania | **przed etapem 2** (zmiana workflow; integrator) |
| **#81** `main` bez ochrony | przy 15+ PR-ach od wielu wątków — wymagane testy przed scaleniem | **przed etapem 2**, ustawienie w GitHub po stronie Dawida (pytanie P-7) |
| **#109** zdublowane meta i graf w layoutach | blog nie dokłada trzeciej kopii | w 005/006 dla nowego layoutu; refaktor obecnych layoutów osobno |
| **#108** `agentic-web.mjs` trzecia kopia treści | blog nie może dokładać ręcznej kopii | w 007 (lista wpisów z kolekcji, kontrola na `<main>`); pełna naprawa osobno |
| **#98**, **#99** porównanie strony głównej | 011, 012 i 015 zmieniają `index.html` (menu, adresy, skrót `analytics.js`) | **przed etapem 3** (inaczej ręczna synchronizacja 3 plików i ryzyko czerwonego `main` po scaleniu) |
| **#100** ciche pominięcia testów bez `dist/` | strażnicy bloga mogliby się nie wykonać | w 009 |
| **#107** fakty właściciela w wielu plikach | wpisy powtarzają „1 990 zł”, „14 dni roboczych” | przed etapem 4 albo ramka „W skrócie” bierze wartości z `src/data/oferta.mjs` (w 010) |
| **#121** cache CSS/JS 1 dzień | nowy `wiedza.css` | razem ze zmianą nginx w 012 (ta sama zgoda na host) — opcjonalnie |
| **#122** adresy bez `.html` → 404 | `/wiedza` i `/wiedza/` | 012: dwa 301 na `/wiedza.html`; ogólne rozwiązanie razem z tym wydaniem, jeśli Dawid zgodzi się na zmianę hosta |
| **#123** tabele przewijane bez klawiatury | tabele we wpisach | rozwiązanie w komponencie tabeli 010; obecne 7 stron osobnym PR-em |
| **#128** jeden `og:image` | blog | 008 dla wpisów |
| **#117** brak CLAUDE.md | wątki potrzebują procedur weryfikacji | częściowo zamknięte przez T-058; procedury testów warto dopisać przed etapem 2 (poza zakresem tej karty) |
| #102 brak lintu i typów | „typecheck” w kontrakcie wątku nie ma narzędzia | bez blokady; dodanie `astro check` to nowa zależność (P-11) |
| #106 formularz w 2 kopiach | blog nie zmienia formularza | bez wpływu |

## 8. Budżet

Odczyt zużycia planu Claude.ai (Z0) **nie jest możliwy z tego wątku**: nie mam polecenia `/usage` ani wglądu w ustawienia konta.
Nie podaję liczby. Proponuję podział z `budzet.md` bez zmian (procent z 50 pp ponad Z0):

| Etap | Karty | Udział | ≈ pp | Punkt kontrolny |
|---|---|---|---|---|
| Plany | 002–004 | 15% | 7,5 | ten PR |
| Fundament | 005 | 10% | 5 | po PR 1b |
| Strumienie | 006–010 | 25% | 12,5 | po 6 PR-ach etapu 2 |
| Nawigacja i migracja | 011–012 | 8% | 4 | po 012 |
| Treść fali 1 | 013 | 30% | 15 | po 4 i po 8 wpisach |
| Pomiar, przegląd, poprawki | 015 + review | 12% | 6 | koniec |

Na każdym punkcie kontrolnym koordynator prosi Dawida o odczyt zużycia (jedna liczba %) i zapisuje `etap, plan pp, zużyte pp, suma`.
Reguły stopu z `budzet.md` bez zmian (Z0 > 50% = pytanie przed startem; etap, który przekroczyłby Z0 + 50 pp, nie startuje).
Przy limicie 3 wątków zużycie rozkłada się na dłuższy czas niż w zestawie — mniejsze ryzyko skoku w jednym oknie.

## 9. Pytania do Dawida (odpowiedź jednym słowem)

1. **P-1** Dwa poradniki przekrojowe („Jak wybrać pierwszy proces”, „Ile kosztuje audyt”): siódmy klaster „Automatyzacja procesów” → `/dla-firm.html` (**A**, rekomendacja) czy do „Integracje i agenci AI” (**B**)?
2. **P-2** Okruszki 3–4-poziomowe tylko na stronach bloga są zgodne z D-064? (**tak**, rekomendacja / nie)
3. **P-3** Z0: ile % limitu planu Claude.ai jest zużyte teraz? (liczba)
4. **P-4** 011 i 012 w jednym wydaniu (jedna zmiana strony głównej)? (**tak**, rekomendacja / nie)
5. **P-5** Limit 3 równoległych wątków zostaje? (**zostaje**, rekomendacja / liczba)
6. **P-6** Wpis 2 „…w firmie do 50 osób” stoi obok D-044 (nowe treści dla firm 50–250 osób). Zmieniamy na „…w firmie 50–250 osób”? (**tak**, rekomendacja / nie)
7. **P-7** Włączysz ochronę `main` (#81: wymagane CI, bez force-push) przed etapem 2? (**tak**, rekomendacja / nie)
8. **P-8** „Podgląd” z E0-10 = zrzuty 4 szerokości w PR i artefakt `dist` z CI, bez osobnego hostingu podglądu? (**tak**, rekomendacja / nie)
9. **P-9** Pierwsze wydanie bloga dopiero z menu, migracją i ≥ 3 wpisami? (**tak**, rekomendacja / nie)
10. **P-10** Pakiet faktów z zestawu (`stan-strony.md`, `seo-podstawy.md`) ma trafić do repo? (**nie**, rekomendacja: plany cytują, co potrzebne; GSC i szkic strategii nie powinny być w publicznym repo)
11. **P-11** Dodać kontrolę typów `astro check` jako nową zależność (#102) w 005? (**nie teraz**, rekomendacja / tak)
12. **P-12** Kolejność treści: najpierw 3 wpisy Finanse (okno KSeF)? (**tak**, rekomendacja / nie)

## 10. Dwie osobne zgody (poza „buduj”)

1. **Przekierowania 301 w nginx na produkcji** (karta 012): 4 poradniki → `/wiedza/<slug>.html`, przepięcie `/porownanie.html`,
   `/wiedza` i `/wiedza/` → `/wiedza.html`. Kod w repo powstaje w 012; zapis na hoście `skibiai` tylko po „tak” i razem z wydaniem.
2. **Zmiana menu i stopki** (karta 011, E0-5): w grupie „Wiedza” „Wszystkie artykuły” zamiast „Ile kosztuje audyt automatyzacji”
   (4/4/4 zostaje), link „Kanał RSS” w stopce, adresy poradników po migracji; nagłówek i stopka są wspólne, więc zmienia się
   też strona główna. To **wyjątek od D-015** i **zmiana D-064** pkt 1 (lista „Wiedza” = 4 poradniki). Podgląd: `zrzuty/menu-wiedza-1280.jpg`
   i stopki na zrzutach makiet. Po „tak” wpis do rejestru jako nowa decyzja.

## 11. Forma PR-ów planów

Jeden PR na trzy plany: plany są od siebie zależne (adresy z 002 → makiety 003 → własność plików 004), więc akceptacja jednego
bez pozostałych nie ma sensu, a jeden PR to jedna recenzja i jeden merge. Karty 002–004 w tym samym PR.

## 12. Odpowiedzi właściciela (05.12.2026, 09:12 UTC) i ich skutki

Właściciel w czacie projektu: „1. A 2. Tak 3. 60% (ultra) 4. Tak 5. Nie 6. Tak 7. Nie, mimo to działaj 8. Tak 9. Tak 10. Nie
11. Nie teraz 12. Tak. Dwie osobne decyzje: zgoda x2. Budujemy”.

| Pytanie | Odpowiedź | Skutek w planach |
|---|---|---|
| P-1 | A | siódmy klaster „Automatyzacja procesów” → `/dla-firm.html`, hub `/wiedza/automatyzacja-procesow.html`, `noindex` do 3 wpisów; `jak-wybrac-pierwszy-proces` i `ile-kosztuje-audyt-automatyzacji` w nim |
| P-2 | tak | okruszki 3–4-poziomowe na stronach bloga; D-064 bez zmiany w tym punkcie |
| P-3 | Z0 = 60% (plan Ultra) | Z0 > 50%: reguła z `budzet.md` kazała zapytać, właściciel podał wartość i napisał „Budujemy” — traktuję to jako zgodę na start. Budżet nie może przekroczyć 100%, więc dostępne jest **40 pp** zamiast 50 pp; udziały z sekcji 8 liczone od 40 pp (fundament ≈ 4, strumienie ≈ 10, nawigacja i migracja ≈ 3,2, treść ≈ 12, pomiar i przegląd ≈ 4,8; plany już wykonane). Odczyt na każdym punkcie kontrolnym; przy odczycie ≥ 95% żaden nowy etap nie startuje |
| P-4 | tak | 011 i 012 w jednym wydaniu |
| P-5 | nie | odczytanie: właściciel chce więcej niż 3 równoległe wątki, ale nie podał liczby; limit 3 jest stałą regułą w instrukcjach projektu, więc obowiązuje do zmiany instrukcji. Pytanie o liczbę idzie do właściciela; plan działa na 3 |
| P-6 | tak | wpis 2: „Obieg faktur kosztowych w firmie 50–250 osób” (fraza `50–250 osób` jest w rejestrze dla `kadry-i-place.html` — integrator rozszerza wiersz na wpis) |
| P-7 | nie, mimo to działaj | ochrona `main` (#81) nie jest warunkiem etapu 2; kompensacja: każdy PR przed merge ma zielone CI na aktualnym HEAD i werdykt Reviewera (sekcja 6) |
| P-8 | tak | podgląd = zrzuty w PR + artefakt `dist` z CI |
| P-9 | tak | pierwsze wydanie bloga: 011 + 012 + ≥ 3 wpisy |
| P-10 | nie | pakiet faktów zostaje poza repo |
| P-11 | nie teraz | bez `astro check`; „typecheck” w kontraktach wątków = build Astro + `test:tools` |
| P-12 | tak | etap 4 zaczyna wątek wpisów 1–3 (Finanse) |
| Zgoda 1 | zgoda | 301 w nginx na produkcji (sekcja 10 pkt 1) — wykonanie na hoście dalej tylko w wątku wydania, po zleceniu wydania przez właściciela |
| Zgoda 2 | zgoda | zmiana menu i stopki (E0-5): wyjątek od D-015 i zmiana D-064 pkt 1; karta 011 dopisuje nową decyzję do rejestru |
| „Budujemy” | start | etap 1 (karta 005: PR 1a, 1b) i obok mała karta #96 + #104 (sekcja 7) |
