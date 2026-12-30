---
id: T-20261226-510
title: Pełny przegląd kodu wieloma agentami, plany napraw i backlog w GitHub Issues
channel: pm-local
requested_by: owner
status: zmergowane (PR #506, 7199039)
created: 2026-12-26
updated: 2026-12-27
branch: skibiai/compassionate-dirac-r7ux76
base: main (5052ab9)
depends_on: brak
decisions: []
---

# T-20261226-510 — przegląd kodu, plany napraw, issues

Zlecenie: właściciel, 26.12.2026 (wątek sesji): overview projektu, plan przeglądu kodu na jak największą liczbę
agentów, polecenia dla agentów, `/code-review` w każdym zakresie, przegląd wyników, podział pracy nad planami
napraw, plan naprawy do każdego znaleziska, wszystkie znaleziska z planami jako issues w GitHubie.

Zadanie bez zmian w kodzie strony, narzędziach, CI i `deploy/`: wynikiem są issues i ta karta.
Bez wdrożeń, bez SSH, bez zmian rejestru decyzji. Naprawy to osobne zlecenia po wyborze właściciela.

## Stan

- 2026-12-26: karta założona, rejestr decyzji (D-001…D-106) przeczytany, baza zbudowana lokalnie.
- 2026-12-27: przegląd zakończony, issues założone. Czeka na merge karty i wybór napraw przez właściciela.

## Wynik

- Przegląd na `5052ab9`: 64 z 67 zakresów przez `/code-review`, 1002 zgłoszenia. Pominięte ze względu na zużycie planu:
  osobny przegląd dostępności, test na żywo w przeglądarce, język tekstów.
- Po sprawdzeniu w kodzie: 458 zgłoszeń z planem naprawy (2 × P1, 99 × P2, 357 × P3); 332 odrzucone albo zgodne
  z rejestrem, 212 duplikatów. Sprawdzenie to odczyt kodu bez uruchamiania; poza punktami o bezpieczeństwie każde zgłoszenie ma status
  „potwierdzone” albo „prawdopodobne”.
- 137 issues: #508–#644, etykieta `przegląd-T-20261226-510`. P1 i P2 osobno, P3 w 27 grupach (#618–#644),
  każdy punkt z własnym planem.
- 19 punktów o bezpieczeństwie opisano w issues bez szczegółów (repo publiczne); pełne opisy ma właściciel.
- 82 zgłoszenia z planem wymagają zgody właściciela przed naprawą. 21 dotyczy plików zmienionych na `main`
  po `5052ab9` (z uwagą w issue).

## Kontrole (`5052ab9`, Linux, Node 22.24; projekt wymaga Node 26)

- `build`, `check:dist`, `typecheck`, `lint`: zielone; `npm audit`: 0 podatności.
- `test:tools`: 494 testy, 484 zielone, 8 pominiętych (brak przypiętej przeglądarki), 2 czerwone: brak `URLPattern`
  w Node 22 oraz build bez klucza Turnstile (ten plik testu zielony po buildzie z kluczem testowym). Całość nie była
  powtórzona. Testy dymne, formularza, Lighthouse, nginx i wydania nie były uruchamiane.
- PR: #506. Kod strony, narzędzia, CI i `deploy/` bez zmian.
