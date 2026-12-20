---
id: T-20261219-378
title: Usunięcie gałęzi zdalnych po zamkniętych i odrzuconych pracach (#378)
channel: pm-local
requested_by: owner
status: zmergowane (PR #391, 1cc75d5; sprostowanie #338 20.12.2026)
created: 2026-12-19
updated: 2026-12-20
branch: claude/project-thread-o1o951
base: main (5cea664)
---

# T-20261219-378 — gałęzie zdalne po zamkniętych pracach

Decyzja właściciela 19.12.2026 17:29 UTC (wątek „Decide old branch cleanup”): opcja 1 — usunąć 5 gałęzi scalonych
i 2 gałęzie odrzuconego monitoringu; kartę wydania fcdc052 przenieść do `main`, a jej gałąź usunąć po scaleniu tego PR.
Gałęzie zrzutów (`podglad/etap-8-finanse`, `podglad/etap-9-sprzedaz`, `podglad/t-024-baner`) i gałęzie otwartych PR zostają.

## Gałęzie do usunięcia (SHA do odtworzenia)

Odtworzenie: `git push origin <SHA>:refs/heads/<gałąź>` albo z zamkniętego PR (`refs/pull/<nr>/head`).

| Gałąź | SHA | PR | Powód |
|---|---|---|---|
| `dependabot/github_actions/akcje-github-ac0bec43ef` | f3a8d997ceecec836dc6df7bfc542298f7a65c63 | #201 scalony | treść w main |
| `agent/utwardzenie-hosta-88-89` | 2c35faa4ab2e507c0fe71c54b86f7b694bddd12e | #308 scalony | treść w main |
| `agent/wdrozenie-capi` | 36f20f8253c220a51860a8cb12e8fc0c6ffdde32 | #240 scalony | treść w main |
| `claude/project-thread-8s7gpe` | 5c806ffd79214285529717f5a66be7691bfaabb2 | #237 scalony | treść w main |
| `agent/paczka-a-atestacja` | cb74608cc0af8b1afef813a11e73efd08d2bc5de | #189 scalony | treść w main (ci.yml od tego czasu zmieniony w main) |
| `agent/monitoring-kontrola-6h` | 406893195a8a4f74acde17cc06a7a71319e63ec0 | #252 zamknięty | monitoring odrzucony 11.12 |
| `agent/monitoring-skrypt-hosta` | c91ef75c57a82a6b10ca417af37deef5fce56f13 | #253 zamknięty | monitoring odrzucony 11.12 |
| `agent/wydanie-main-fcdc052` | 43e04150e25ebee850f4625ab7d24cb8aa9cdde2 | #288 scalony | końcowy zapis karty przeniesiony w tym PR |

## Zmiany w tym PR

- `kono-state/tasks/T-20261216-010-wydanie-main-fcdc052.md`: wersja końcowa z gałęzi `agent/wydanie-main-fcdc052`
  (status „wdrozone”, sekcja 8 z przebiegiem), której nie było w `main`.
- `docs/jak-pracujemy.md`: zasada usuwania gałęzi zamkniętych PR (punkt 4 planu z #378).

## Stan usuwania

Usuwanie z sesji w chmurze odrzuca proxy GitHuba (HTTP 403, API i git push --delete). Usunięcie wykonuje sesja na komputerze właściciela albo właściciel w GitHubie; wynik dopisuje się tutaj.
