---
id: T-20261224-080
title: Porządek w starych PR-ach (226, 419, 420, 421) i alert domutils
channel: pm-local
requested_by: owner
status: zmergowane (PR #461 99067a7, PR #483 2f8b416)
created: 2026-12-24
updated: 2026-12-26
branch: skibiai/project-thread-95xvx1
base: main (e42b789)
depends_on: brak
pr: https://github.com/dskibickikono-lang/RevAGY/pull/461
sha: 8cabc8c (zmiana)
---

# T-20261224-080 — stare PR-y

Do 25.12.2026 karta miała numer T-20261224-060 i tak występuje w starszych commitach PR 461. Numer 060 ma karta z PR 457.

**Zlecenie:** właściciel, 24.12.2026 14:51 czasu lokalnego („te stare PR-y ogarnij”). Bez scalania; main zostaje na e42b789 do wydania.

## Wynik dla każdego PR

| PR | Co to jest | Decyzja | Powód |
|---|---|---|---|
| 226 | strona „Zespół REVAGY” z 07.12 | zamknięty 24.12.2026 bez scalania, gałąź zostaje | zastąpiona przez `/o-revagy.html` (D-101); konflikty, widoczne ramki „do uzupełnienia”, zajęty numer D-072 |
| 419 | astro 7.5.2, eslint 10.17.0, lighthouse 13.9.0, playwright 1.66.0 | zastąpiony przez PR tej karty, bez Lighthouse | padał 1 test (#105), a sam Lighthouse 13.9.0 zatrzymałby CI (niżej) |
| 420 | @babel/parser 8.1.8 | do scalenia po PR tej karty | CI zielone; parser używany tylko w `tools/test-formularz.cjs` |
| 421 | typescript 7.0.2 | odłożyć | `npm ci` kończy się ERESOLVE: `@astrojs/check` 0.9.12 (najnowszy) dopuszcza TypeScript 5 i 6; po wymuszeniu `astro check` odmawia pracy z 7.0 |

Z 226 nie ma na main jednego wątku: zdania, że przy tekstach bloga pomagają narzędzia AI. Karta 226 oznaczyła je jako
do potwierdzenia przez właściciela.

## Zmiana w tym PR

- Commit Dependabota z 419 (`package.json`, `package-lock.json`): astro, eslint, playwright. Lighthouse zostaje na 13.6.0.
- README: wersje Astro i Playwrighta.

## Dlaczego Lighthouse zostaje na 13.6.0

Pierwszy przebieg CI (0f961a0) z Lighthouse 13.9.0: `kontakt.html` SEO 92 przy progu 100. Nowa wersja audytu `link-text` nie
zalicza odnośnika, którego tekstem jest pełny adres. Taki odnośnik do polityki prywatności jest w informacji RODO przy
formularzu (`/kontakt.html`, `/`, `/en/contact.html`). Ta informacja ma wersję zgodną z bramką formularza
(`src/config/kontakt.ts`, `KONTAKT_NOTICE`), więc jej zmiana to osobna decyzja właściciela. Progów nie obniżono.
Na 13.6.0 obie polskie strony mają SEO 100 (1 przebieg lokalnie).

## Alert Dependabota nr 4 (domutils, GHSA-qx47-vpjg-465w)

- Łańcuch: astro → svgo 4.1.0 → css-select 6.0.0 → domutils 3.2.2. Astro 7.5.2 tego nie zmienia.
- Astro ładuje svgo dopiero przy włączonym optymalizatorze SVG. Repo go nie włącza, więc kod nie działa ani na stronie, ani przy
  budowaniu; w `dist/` go nie ma.
- Próba `overrides.domutils = ^4.1.0`: `npm audit` 0, `dist/` bez zmian, `svgo.optimize` z selektorem CSS działa.
- Rekomendacja: ten sam sposób co przy css-what (T-20261219-348), osobno i po zgodzie właściciela. Bez pośpiechu. Alertu nie odrzucać.

## Testy (Linux, Node 26.15.1)

| Kontrola | Zakres | Wynik |
|---|---|---|
| build | ta gałąź oraz ta gałąź + 420 | `dist/` 313 plików identycznych z main e42b789 |
| typecheck, lint, check:dist | ta gałąź | OK (6 z 6 kroków check:dist) |
| test:tools | ta gałąź | 499 z 499, powtórzone po cofnięciu Lighthouse |
| test:smoke | ta gałąź + 420 | 675 z 677, 0 błędów, 2 pominięte |
| zrzuty strony głównej | ta gałąź + 420 | 4 szerokości, 0 różnic |
| test:form | ta gałąź + 420 | 26 grup OK, uruchomiony osobno |

`test:form` uruchomiony równolegle z innym testem padał na limitach czasu, tak samo na main; osobno przechodzi na obu.
Smoke, zrzuty i formularz lokalnie na Chromium z kontenera; właściwą wersję Playwrighta 1.66.0 sprawdza CI tego PR.
Lokalnie nie uruchomiono: test:deploy, test:nginx, test:kopia, Lighthouse (robi je CI).

## Wycofanie

`git revert` commitów tego PR. Strona się nie zmienia, więc osobne wydanie nie jest potrzebne.

## Uzupełnienie 26.12.2026
Po scaleniu PR 468 (obraz testów `deploy/ci-runner`) test `ci-runner.test.cjs` pilnuje, żeby `PLAYWRIGHT_VERSION` w Dockerfile
była równa wersji z `package.json`. PR 461 zatrzymałby więc CI. Gałąź `agent/zaleznosci-419-dockerfile` zawiera commity PR 461,
aktualny main i `ARG PLAYWRIGHT_VERSION=1.66.0`; jej PR zastępuje 461.
Test (Linux, Node 26.15.1): test:tools 522/522, typecheck 0 błędów, lint, check:dist 6/6, `dist/` identyczny z main a9289dc.
