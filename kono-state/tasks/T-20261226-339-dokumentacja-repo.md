---
id: T-20261226-339
title: Dokumentacja repo: CLAUDE.md, README, szablony, SECURITY.md, spis notatek
channel: pm-local
requested_by: owner
status: zmergowane (PR #484 88fe512)
created: 2026-12-26
updated: 2026-12-26
branch: agent/dokumentacja-repo-339
base: main (a9289dc)
---

# T-20261226-339 — Dokumentacja repo: CLAUDE.md, README, szablony, SECURITY.md, spis notatek

Zlecenie: właściciel 26.12.2026 01:51 UTC (praca ciągła nad backlogiem do 9:00, z prawem scalania). Bez wydania.

## Cel
Osoba i agent zaczynający pracę w repo trafiają od razu na aktualny opis, zasady i obowiązujące plany.

## Zmiana
- `CLAUDE.md`: gdzie jest opis repo, spis notatek i lista kontroli (#339). Zasady skilli bez zmian.
- `README.md`: grupa docelowa według D-044 i D-071; `eslint.config.mjs`: komentarz zgodny ze stanem, lint blokuje (#370).
- `.github/`: formularze zgłoszeń (błąd, zadanie, decyzja), szablon PR (#371), `SECURITY.md` PL i EN (#353, część plikowa).
- `kono-state/notes/README.md`: spis notatek ze statusem i test, który go pilnuje (#377).

## Zostaje u właściciela
- #353: włączenie „Private vulnerability reporting” w ustawieniach repo.

## Wycofanie
Revert. Strona (`dist/`) bez zmian.
