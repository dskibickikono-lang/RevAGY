---
id: T-20261223-020
title: Agent codziennych poprawek UI/UX na platformie OpenAI (definicja)
channel: pm-local
requested_by: owner
status: w-przegladzie
created: 2026-12-23
updated: 2026-12-23
branch: skibiai/project-thread-t5g5fp
base: main
---

# T-20261223-020 — agent „REVAGY UI/UX Reviewer & Product Designer”

Zlecenie: właściciel 23.12.2026 14:19 UTC w wątku projektu: utworzyć na platform.openai.com agenta, który codziennie
dostarcza jedną poprawkę UI/UX strony revagy.pl i panelu klienta, z poziomem revolut.com jako wzorcem jakości.

## Stan

- Definicja agenta zapisana na platformie OpenAI (organizacja REVAGY, Build → Agents), model domyślny platformy,
  narzędzie: wyszukiwarka. Bez sesji, bez harmonogramu, bez podłączonych kont i bez kosztów.
- Agent tylko czyta i proponuje. Wdrożenie każdej poprawki idzie zwykłą drogą: plan, zgoda, PR, merge właściciela.
- W instrukcji agenta: granice z rejestru (D-048, D-089, gradient, film w hero, taśma logotypów), zakaz wysyłania
  formularzy i tworzenia zdarzeń analityki, rytm tygodnia, pamięć poprawek, karta ocen, radar trendów,
  miesięczne zestawienie przed/po.

## Otwarte (decyzje właściciela)

1. Pierwsza próbna sesja na revagy.pl (koszt z salda platformy).
2. Codzienny harmonogram: platforma uruchamia go przez API (zapisany harmonogram cron), do czego potrzebny jest
   klucz API utworzony przez właściciela.
3. Przeglądarka: środowisko platformy z pulpitem i dostępem do sieci ograniczonym do wskazanych domen.
4. Panel klienta: adres środowiska testowego i konto demonstracyjne; bez danych prawdziwych klientów.
5. Gdzie agent trzyma pamięć między dniami i gdzie trafia raport dnia.

Testy: nie dotyczy (brak zmian w kodzie strony). Wycofanie: usunięcie agenta na platformie.
