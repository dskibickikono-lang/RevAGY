---
id: T-20261205-008
title: Audyt kodu i plan przywrócenia normalnej ścieżki pracy nad stroną Astro
channel: pm-local
requested_by: owner
status: w-toku
created: 2026-12-05
updated: 2026-12-05
branch: agent/normalna-sciezka-astro
base: main (e9ee248)
pr:
sha:
---

# T-20261205-008 — normalna ścieżka Astro (audyt + plan, bez zmian w kodzie)

Zlecenie właściciela 05.12.2026 22:08 (czas lokalny): krytyk → ponowna analiza → brainstorming i plan →
rzetelny audyt kodu → plan przywrócenia normalnej ścieżki powstawania stron w Astro, przyjaznej ludziom i agentom.

## Granice

- Do akceptacji planu przez właściciela: zero zmian w `src/`, `tools/`, CI, rejestrze decyzji i ustawieniach repo.
- Zakres zapisu: ta karta, `kono-state/notes/normalna-sciezka-astro/`, kopie w `/mnt/project-files/normalna-sciezka-astro/`.
- Skille „brainstorming” i „writing-plans” nie są dostępne w tej sesji ani w `.claude/skills/` repo
  (są tylko `impeccable` i `design-taste-frontend`). Proces równoważny przeprowadzony ręcznie i opisany w plikach.

## Pliki

- `00-material-dla-krytyka.md` — materiał (4 wypowiedzi + ocena-propozycji.md)
- `01-uwagi-krytyka.md` — niezależny krytyk (subagent, świeży kontekst, tylko odczyt)
- `02-analiza.md` — fakty z kodu / opinie / sporne
- `03-audyt.md` — audyt mechanizmów: koszt i realna ochrona
- `04-plan.md` — plan PR-ów z ryzykiem i wycofaniem

## Stan

- 05.12.2026: krytyk zakończony; analiza, pytania do właściciela, audyt i plan w toku.
