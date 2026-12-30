---
id: T-20261223-020
title: Agent codziennych poprawek UI/UX na platformie OpenAI (definicja)
channel: pm-local
requested_by: owner
status: w-przegladzie (definicja zmergowana w PR #444 4845e83; issues od 30.12)
created: 2026-12-23
updated: 2026-12-30
branch: skibiai/project-thread-sqp128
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

## Zmiana 30.12.2026: agent zakłada issues

- Zlecenie właściciela 30.12: zebrać znalezione poprawki i zmienić instrukcję tak, żeby agent zakładał issues.
- Agent ma podpięty serwer GitHub z kluczem zapisanym wcześniej w sejfie platformy. Dozwolone tylko cztery narzędzia:
  `issue_read`, `list_issues`, `search_issues`, `issue_write`.
- Instrukcja: jedno issue dziennie, najpierw szukanie duplikatów (także w zbiorczych #508–#644), bez danych klientów,
  bez edycji i zamykania cudzych issues. Zapis sprawdzony po ponownym wczytaniu strony.
- Niesprawdzone: czy klucz ma prawo zapisu issues. Pokaże to przebieg 31.12 o 7:00.
- Sześć poprawek z 25–30.12: wszystkie nadal aktualne w kodzie main `ab3ec7b`, jedna jest już w #625 (punkt 14),
  dla pięciu pozostałych założono 30.12 issues #667–#671 (#670 czeka na zgodę właściciela). PR karty: #666.

## Otwarte

1. Wynik przebiegu 31.12 o 7:00: czy issue powstało.
2. Zgoda właściciela na #670 (odnośniki w wynikach na górze strony wdrożeń).

Testy: nie dotyczy (brak zmian w kodzie strony). Wycofanie: wstrzymanie lub usunięcie harmonogramu i agenta na
platformie.
