---
id: T-20261223-020
title: Agent codziennych poprawek UI/UX na platformie OpenAI (definicja)
channel: pm-local
requested_by: owner
status: zmergowane (PR #444 4845e83)
created: 2026-12-23
updated: 2026-12-26
branch: skibiai/project-thread-t5g5fp
base: main
---

# T-20261223-020 — agent „REVAGY UI/UX Reviewer & Product Designer”

Zlecenie: właściciel 23.12.2026 w wątku projektu: utworzyć na platform.openai.com agenta, który codziennie
dostarcza jedną poprawkę UI/UX strony revagy.pl, z poziomem revolut.com jako wzorcem jakości. Panelu klienta nie ma,
więc zakres to sama strona (doprecyzowanie właściciela 23.12).

## Stan (23.12.2026, 22:20 czasu lokalnego)

- Agent zapisany na platformie OpenAI (organizacja REVAGY, Build → Agents), model gpt-6.2-sol (wybór właściciela),
  narzędzie: wyszukiwarka. Środowisko z pełną siecią (zgoda właściciela), przeglądarka Chromium przez Playwright.
- Dwie próby 23.12: pierwsza bez przeglądarki (ok. 0,17 USD), druga z przeglądarką, 8 zrzutów przy 390 i 1440 px
  (0,41 USD). Szacunek: ok. 13 USD miesięcznie przy jednym przebiegu dziennie, budżet organizacji 100 USD.
- Harmonogram: codziennie 7:00 Europe/Warsaw, nowa sesja na każdy przebieg. Uruchomił go właściciel własnym kluczem
  (status „active”); klucz nie przeszedł przez czat, pliki ani repo. Raporty: platforma, Agents → Sessions.
- Agent tylko czyta i proponuje. Wdrożenie każdej poprawki idzie zwykłą drogą: plan, zgoda, PR, merge właściciela.
- W instrukcji agenta: granice z rejestru (D-048, D-089, gradient, film w hero, taśma logotypów), zakaz wysyłania
  formularzy i tworzenia zdarzeń analityki, rytm tygodnia, karta ocen, radar trendów, miesięczne zestawienie.
- Zgłoszone poprawki z prób (obie potwierdzone w kodzie, wdrożenie w osobnym wątku po zgodzie właściciela):
  oznaczenie błędu pola formularza znika dopiero przy ponownej wysyłce; przejście z kalkulatora nie ustawia tematu
  „Kalkulator zwrotu (ROI)”.

## Otwarte

1. Pamięć agenta między dniami i miejsce raportu dnia (dziś każda sesja startuje bez historii).
2. Sprawdzenie pierwszego przebiegu 24.12 o 7:00 i jego kosztu.

Testy: nie dotyczy (brak zmian w kodzie strony). Wycofanie: wstrzymanie lub usunięcie harmonogramu i agenta na
platformie.
