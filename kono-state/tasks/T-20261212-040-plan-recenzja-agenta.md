---
id: T-20261212-040
title: Plan poprawek po recenzji zewnętrznego agenta (6 punktów: zgłoszenie maszynowe, ceny, wdrożenia, zwrot audytu, termin, segment)
channel: pm-local
requested_by: owner
status: wdrozone (tory T0–T4: PR 271, 273–276; wydanie 7b92834)
created: 2026-12-12
updated: 2026-12-14
branch: agent/plan-recenzja-agenta
base: main (2a6cf18)
---

# T-20261212-040 — plan po recenzji agenta

**Zlecenie:** właściciel 12.12.2026 20:42 CET: „normalnie przygotuj plan, całościowy, i puszczaj swoje sesje”.
Źródło: recenzja agenta kolegi właściciela (6 punktów), zweryfikowana na `main` 2a6cf18.
**Zakres tej karty:** tylko plan `kono-state/notes/2026-12-12-plan-recenzja-agenta.md`. Bez zmian w kodzie,
rejestrze i na serwerze. Po akceptacji: tory T0–T4 jako osobne sesje L1 (rozłączne zakresy w planie, sekcja 3).

## Stan

- [x] Weryfikacja 6 punktów na main (pkt 2 naprawiony przez D-076, czeka na wydanie; pkt 3: JSON ma 6 z 9 opisów).
- [x] Plan z opcjami R1–R6 i torami T0–T5.
- [x] Decyzje właściciela R1–R6: wszystkie rekomendacje (R1A, R2A, R3A, R4A, R5A, R6). Adres strony rezerwacji (R2A): https://calendar.app.google/E5uMoi8Bxre3qy8Y6 (właściciel, 13.12.2026 00:02 CET).
- [ ] T0 wiersze rejestru → T1–T3 → T4 → wydanie (osobna zgoda).

## Decyzje właściciela

- 12.12.2026 23:53 CET: właściciel wybrał „Tak, wszystkie rekomendacje” na karcie decyzji w wątku „Plan fixes from external agent review” (R1A link do wypełnionego formularza, R2A strona rezerwacji Google, R3A pełny case-studies.json, R4A zwrot D-077 w FAQ głównej, R5A chip hero „…dla firm 50–250 osób”, R6 test spójności warstw). Adres strony rezerwacji podaje właściciel.

## Wynik

PR z planem: #270 (plan @ 2805e79). Testy: nie dotyczy (tylko pliki `kono-state/`).
