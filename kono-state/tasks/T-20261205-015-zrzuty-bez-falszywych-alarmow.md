---
id: T-20261205-015
title: Zrzuty strony głównej bez fałszywych alarmów (poprawka kroku 4)
channel: pm-local
requested_by: owner
status: zmergowane (91c4f98)
created: 2026-12-05
updated: 2026-12-05
branch: agent/normalna-4b-zrzuty-stabilne
base: main
pr: https://github.com/dskibickikono-lang/RevAGY/pull/165
sha: 33f955f
---

# T-20261205-015 — Zrzuty strony głównej bez fałszywych alarmów (poprawka kroku 4)

Część planu T-20261205-008 (`kono-state/notes/normalna-sciezka-astro/04-plan.md`), zgoda właściciela 05.12.2026
(karta „Tak, wykonuj kroki 1–6” w wątku „Restore a normal Astro workflow”).

## Cel
Usunąć fałszywy alarm zrzutów strony głównej (CI na `main` 020d127: 4 piksele przy 320 px bez żadnej zmiany w `src/` i `public/`), bez osłabiania blokady.

## Przyczyna (z artefaktu nieudanego przebiegu 47581243381)
- 102 piksele różne w ogóle, 4 powyżej progu kanału (największa różnica kanału 26 przy progu 24).
- Wszystkie leżą na krawędziach zaokrąglonych kształtów w „szklanej” karcie hero (`.hero-feed`, `backdrop-filter`): lewe krawędzie ikon (x 70–75), rogi pigułki „PRZYKŁAD” (x 184–194, 249–255). Tekst i tło są identyczne co do bajta, wymiary strony równe.
- To wygładzanie krawędzi warstwy złapane w stanie pośrednim (pojedyncze ujęcie tuż po ustawieniu strony), nie zmiana strony. Rotacja listy w hero i animacje są wyłączone (ograniczony ruch), czcionki i obrazy były wczytane.
- Lokalnie nie do odtworzenia: 17 przebiegów bez zmian (6 zwykłych, 6 pod obciążeniem 6 pętli CPU, 5 po poprawce) = 0 różnych bajtów. Hipotezy o warstwie nie umiem więc potwierdzić eksperymentem, tylko rozkładem pikseli z CI.

## Dlaczego nie próg pikseli
Pomiar: najmniejsza realna zmiana, jedna litera („ł” → „l”) w napisie 11 px, daje 6–7 różnych pikseli; szum z CI dał 4. Szum i prawdziwa zmiana nachodzą na siebie, więc żaden próg nie jest „wyraźnie powyżej szumu i wyraźnie poniżej zmiany”.

## Poprawka (`tools/zrzuty-glownej.cjs`)
1. Zrzut strony jest przyjęty dopiero, gdy dwa kolejne ujęcia są identyczne co do bajta (do 5 ujęć co 200 ms). Usuwa stan pośredni u źródła.
2. Różnica z bazą liczy się tylko wtedy, gdy powtarza się w każdej z 3 niezależnych prób (nowe karty, nowe zrzuty). Prawdziwa zmiana różni się zawsze, szum znika. Blokada zostaje, progu pikseli nie ma.
3. Tabela w podsumowaniu PR ma kolumnę „Próby”; gdy zadziałało powtórzenie albo zrzut się nie ustabilizował, w logu jest wiersz `UWAGA` z liczbami (zbieramy dowody z CI).

## Dowody (Linux, kontener)
- Bez zmian: 5 kolejnych przebiegów po poprawce, 4 szerokości, 0 różnych pikseli, kod 0, ok. 31 s na przebieg.
- Próba negatywna A, jedna litera w H1 („same” → „sama”), 2 przebiegi: 320: 138, 390: 195, 844: 281, 1280: 550 pikseli, we wszystkich 3 próbach identycznie, kod 1.
- Próba negatywna B, jedna litera w napisie 11 px („przykład” → „przyklad”), 2 przebiegi: 320: 6, 390: 6, 844: 6, 1280: 7 pikseli, we wszystkich 3 próbach identycznie, kod 1.
- Test jednostkowy logiki prób: szum [4, 0] przechodzi, zmiana [358, 361, 358] zatrzymuje.
- `npm run test:tools`: 314 testów, 313 OK, 0 błędów, 1 pominięty. `npm run check:dist`: 4/4.

## Ograniczenie
Szumu z CI nie odtworzyłem lokalnie, więc skuteczność na runnerze GitHub potwierdzą dopiero kolejne przebiegi CI (wiersze `UWAGA` w logu pokażą, czy powtórzenie było potrzebne). Koszt: przy prawdziwej różnicy krok trwa ok. 3 razy dłużej (ok. 90 s).

## Przy okazji
Karty T-20261205-008…014: status „zmergowane” z SHA merge.
