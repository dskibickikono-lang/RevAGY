---
id: T-20261219-020
title: Krótszy Lighthouse w CI na PR (#356)
channel: pm-local
requested_by: owner
status: w-przegladzie (PR, merge właściciel)
created: 2026-12-19
updated: 2026-12-19
branch: agent/ci-lighthouse-356
base: main (cb933a4)
issue: https://github.com/dskibickikono-lang/RevAGY/issues/356
---

# T-20261219-020 — krótszy Lighthouse w CI (#356)

Zlecenie: wiadomość właściciela 19.12.2026 08:51 UTC („Wracamy do normalnego trybu pracy… startuj sesje”), wątek
„Speed up CI Lighthouse runs”. Tryb normalny: plan zmian do akceptacji, potem PR; merge robi właściciel. Bez SSH i wdrożeń.

Zakres zapisu: `.github/workflows/`, `tools/lighthouse.cjs`, `tools/lighthouse.json`, `tools/tests/lighthouse.test.cjs`, ta karta.

## Pomiar przed zmianą (PR #347, run 50363618327)

- Build i testy 6,6 min; „Lighthouse podstron” 28,3 min (krok pomiaru 27,6 min); CI razem 35,6 min.
- 48 stron × 3 przebiegi = 144 przebiegi, ok. 11,5 s na przebieg; 39 z 48 stron to blog (`wiedza`).
- Wydajność: 47 stron 100, 1 strona 93. Blog: 1 szablon wpisu, 1 hubu, lista, strona redakcji.

## Plan i zgoda

Plan pkt 1–4 zaakceptowany przez właściciela 19.12.2026 09:16 UTC (karta decyzji w wątku, opcja „Cały plan (pkt 1–4)”).

1. Próbka bloga w PR: `wiedza.probka` w `tools/lighthouse.json` (lista, hub `finanse`, najdłuższy wpis z 2 tabelami
   `ai-act-w-firmie`, wpis bez tabeli `ile-kosztuje-audyt-automatyzacji`, redakcja `jak-powstaja-materialy`) + wpisy
   zmienione w PR (`src/content/wiedza/<id>.md(x)` → `wiedza/<id>.html`). Progi i liczba przebiegów bez zmian.
2. Macierz 2 jobów „Lighthouse podstron (1/2)” i „(2/2)”, każdy co drugą stronę listy (`--grupa=N/2`); „CI gotowe”
   czeka na oba (needs: lighthouse = cała macierz).
3. Pełny zestaw: `workflow_dispatch` i harmonogram nocny `30 2 * * *` (03:30 czasu polskiego) na `main`.
4. `tools/lighthouse.cjs`: `--zestaw=pelny|probka`, `--zmienione=<plik>`, `--grupa=N/M`; strona próbki, której nie ma
   wśród indeksowanych stron bloga w dist/, to błąd uruchomienia (kod 2). Domyślnie zestaw pełny (lokalnie bez zmian).

## Wynik

Zmienione pliki: `.github/workflows/ci.yml`, `tools/lighthouse.cjs`, `tools/lighthouse.json`,
`tools/tests/lighthouse.test.cjs`, ta karta.

Testy lokalne (Linux, kontener): `node --test tools/tests/lighthouse.test.cjs` 26/26; `npm run test:tools` 375 testów,
308 zaliczonych, 0 błędów, 67 pominiętych (bez dist/ w kontenerze); ESLint na zmienionych plikach czysto; YAML poprawny.
Na paczce dist z PR #347: zestaw próbki = 14 stron (7 + 7 w grupach), pełny = 48 (24 na grupę).
PR: https://github.com/dskibickikono-lang/RevAGY/pull/382 (kod: 500d282).

CI na PR 382 @ 500d282 (19.12.2026, Linux, GitHub Actions): wszystko zielone, „CI gotowe” success.
- Cały CI 12,0 min (09:19:11–09:31:14 UTC) zamiast 35,6 min (PR #347).
- „Lighthouse podstron (1/2)” 4,6 min, „(2/2)” 4,7 min (równolegle) zamiast 28,3 min; po 7 stron.
- Wyniki jak przed zmianą: index.html wydajność 93 (próg 80), pozostałe 13 stron 100; wszystkie progi spełnione.
- Pełny zestaw (nocny/ręczny) jeszcze nieuruchomiony na tej gałęzi: pierwszy przebieg po merge (02:30 UTC).

## Zależności poza zakresem

- `README.md:125` opisuje jeden job Lighthouse „ok. 20–30 min” i artefakt `lighthouse-<sha>`: do aktualizacji
  (teraz 2 joby, artefakty `lighthouse-<sha>-1` i `-2`, próbka w PR, pełny zestaw nocą).
- Nocny przebieg uruchamia cały workflow CI (build, testy, Gitleaks); błąd przychodzi mailem z GitHuba.
