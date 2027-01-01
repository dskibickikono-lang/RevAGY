---
id: T-20261230-060
title: Baza wiedzy, 4 wpisy na podstawie przykładu AI w IKEA
channel: pm-local
requested_by: owner
status: wdrozone (PR #678, wydanie 913b0fb, T-20270101-690)
created: 2026-12-30
updated: 2026-12-30
branch: skibiai/project-thread-2fnnsg
base: main (b18919f)
---

# T-20261230-060: 4 wpisy na podstawie przykładu AI w IKEA

Podstawa: zlecenie właściciela 30.12.2026 (research tematu ze zrzutu, potem 2–4 wpisy). Wpisy są poza kalendarzem z D-095,
kalendarz bez zmian. Publikacja w repo = merge właściciela (D-065); na revagy.pl przy osobnym wydaniu.

## Zmiana (wyłączne pliki)
- `src/content/wiedza/ikea-ai-w-obsludze-klienta.md`: przypadek IKEA sprawdzony w źródłach.
- `src/content/wiedza/chatbot-ai-w-obsludze-klienta.md`: co oddać botowi, a co zostawić ludziom.
- `src/content/wiedza/mierniki-wdrozenia-ai.md`: miary kosztu i jakości, przykład Klarny.
- `src/content/wiedza/odzyskany-czas-po-automatyzacji.md`: na co przeznaczyć odzyskany czas.
- Obrazy udostępnień `public/assets/img/wiedza/<slug>.jpg`.
- `tools/rejestr-twierdzen.json`: 14 dopisanych wierszy z publicznymi źródłami, tylko dla dwóch nowych stron. Istniejące bez zmian.

## Do decyzji właściciela przy merge
- Nazwy IKEA i Klarna w treści (IKEA także w tytule) i liczby z publicznych źródeł. We wpisie jest zdanie, że IKEA nie jest klientem REVAGY.

## Ustalenia z researchu
- 74% (nie „75% zapytań”): klienci, którym bot pomógł, spośród korzystających z niego (Fortune, 30.07.2026).
- 8 500 osób: potwierdza Ingka (29.06.2023) i Fortune.
- 89%: wewnętrzny wskaźnik IKEA, metoda nieopisana.
- 1,25 mld euro: cały kanał zdalny, nie przychód z AI. Ingka podawała 1,3 mld euro już za rok obrotowy 2022.
- Komunikat Klarny potwierdzony przez wyszukiwarkę; strona nie oddała treści do bezpośredniego odczytu.

## Wycofanie
Revert jednego PR.

## Wynik
- PR: https://github.com/dskibickikono-lang/RevAGY/pull/678, commit wpisów 7ea327c.
- Linux lokalnie: build, `check:dist` 6/6, `typecheck`, `lint` OK. `test:tools` 494/504, 9 pominiętych, 1 błąd na Node 22 (brak `URLPattern`), ten test przechodzi na Node 24. Smoke bez błędów, w częściach. Lighthouse tylko w CI.
