---
id: T-20261217-030
title: astro check i ESLint blokują PR (#102), zasada zmian strony głównej (D-089), zamknięcie kart nocy
channel: pm-local
requested_by: owner
status: zmergowane (PR #303, 42a1b3b; sprostowanie #338 20.12.2026)
created: 2026-12-17
updated: 2026-12-20
branch: agent/blokada-102-zasada-glownej
base: main (a560d5e)
issue: "#102, #86"
---

# T-20261217-030

Zlecenie właściciela 17.12.2026 (15:43 czasu lokalnego): trzy zadania w jednym PR, bez merge i bez wydania.

## 1. #102: typy i lint blokują PR

- `.github/workflows/jakosc-kodu.yml`: bez `continue-on-error`; job `Typy i lint` (workflow „Jakość kodu”) jest
  czerwony przy błędzie `astro check` albo ESLint. ESLint biegnie także po błędzie typów (komplet błędów naraz).
- Usunięty filtr ścieżek `paths-ignore`, żeby check zawsze dostał status, kiedy będzie wymagany. Zamiast niego lekki
  job `Zakres zmian (jakość kodu)` jak w `ci.yml`: PR tylko z `kono-state/` albo `README.md` ma `Typy i lint`
  ze statusem „skipped”, co nie blokuje scalenia.
- Opisy: README, `docs/jak-pracujemy.md` (polecenie lokalne i wiersz w tabeli „co zatrzymuje PR”).
- Ochrona `main` (17.12.2026, API): brak rulesetów (`GET /rulesets` = `[]`, `GET /rules/branches/main` = `[]`)
  i brak klasycznej ochrony gałęzi (404 „Branch not protected”). Żaden check nie jest wymagany. Po scaleniu
  właściciel może dodać wymagany check `Typy i lint`.

## 2. Zasada strony głównej (D-089)

- Rejestr: nowy wiersz D-089, streszczenie pkt 4 przepisane, status D-015 → „zmieniona (D-089)”. Pozostałe
  historyczne wpisy bez zmian.
- Instrukcje: `CLAUDE.md` (zasada 1 i 3), `PRODUCT.md`, `README.md`, `docs/jak-pracujemy.md` (sekcja strony
  głównej, zasady, macierz autonomii: drobna poprawka = agent bez pytania, większa zmiana = plan i zgoda).
- Poza zakresem (nie ruszane, tylko komentarze w kodzie o „bajtach zamrożonych”, #110): `src/components/Pytania.astro`,
  `tools/validate-dist.cjs`. Notatki archiwalne w `kono-state/notes/` bez zmian.

## 3. Karty nocy

T-20261217-010 → „zmergowane (6aea474)”, T-20261217-021 → „zmergowane (a560d5e)”, w obu sekcja „Akceptacja
właściciela (17.12.2026)”: wszystkie nocne ustalenia z PR #302, Clarity „Strict” w panelu (#86), #102 blokujące.

## Testy (Linux, kontener, 17.12.2026, klucz Turnstile produkcji)

- `npm run typecheck`: 0 błędów, 0 ostrzeżeń (1 wskazówka).
- `npm run lint`: 0 problemów.
- `npm run build`: OK, 52 strony.
- `check:dist` z bazą `origin/main`: 4/4.
- `test:tools`: 361/366, 0 błędów, 5 pominiętych (js-*, brak headless shell w kontenerze).
- YAML workflow: poprawny składniowo (parser). Pełny przebieg na GitHub Actions: w PR.

## Wynik

PR [#303](https://github.com/dskibickikono-lang/RevAGY/pull/303) (commit z kodem 2a6a58f). Komentarze: #86, #102. Merge: właściciel.
