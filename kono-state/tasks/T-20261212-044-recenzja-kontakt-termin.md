---
id: T-20261212-044
title: Tor T3 po recenzji agenta — „Wybierz termin” (Kalendarz Google) i formularz wypełniany z odnośnika agenta
channel: pm-local
requested_by: owner
status: zmergowane (828fbac)
created: 2026-12-12
updated: 2026-12-13
branch: agent/recenzja-t3-kontakt
base: main (46e3c4c)
pr: 275 (3656e1c)
decisions: [D-081, D-082, D-023, D-073, D-015, D-080]
---

# T-20261212-044 — tor T3: kontakt i termin

## Podstawa
Plan `kono-state/notes/2026-12-12-plan-recenzja-agenta.md` (karta `T-20261212-040`, PR 270), sekcja 3, tor T3.
Właściciel 12.12.2026 23:53 czasu lokalnego: „Tak, wszystkie rekomendacje” (R1A, R2A). Adres strony rezerwacji
od właściciela 13.12.2026 00:02 czasu lokalnego: `https://calendar.app.google/E5uMoi8Bxre3qy8Y6` (slot 25 min).

## Zmiany
- `src/config/kontakt.ts`: `REZERWACJA_TERMINU` (adres strony rezerwacji) i `PROCES_Z_ODNOSNIKA_MAX = 500`.
- `src/pages/kontakt.astro`: zdanie wstępu „Wybierz termin bezpłatnej konsultacji w kalendarzu albo napisz do nas ze
  służbowej skrzynki, a wrócimy z terminem.” i przycisk „Wybierz termin” (nowa karta, `rel="noopener"`, bez iframe,
  bez zmian CSP, `data-track="Kontakt: Wybierz termin"`). Bez nowych liczb, bez zmian CSS.
- `public/assets/js/kontakt.js`:
  - podziękowanie po 202 dopisuje „Termin rozmowy możesz też wybrać od razu: Wybierz termin” z odnośnikiem
    (najpierw zgłoszenie w CRM, potem termin; D-082). Dotyczy formularza na /kontakt.html i na głównej.
  - wstępne wypełnienie z `?temat=&wielkosc=&proces=` (D-081): `temat` i `wielkosc` tylko z opcji list na stronie,
    `proces` do pola wiadomości przez `value` (nigdy HTML), CR → LF, znaki sterujące → spacja, do 500 znaków;
    pola już wypełnione zostają; formularz nie wysyła się sam.
- `src/pages/polityka-prywatnosci.astro`: wiersz „Rezerwujesz termin…” bez „(po uruchomieniu kalendarza)”, z opisem
  strony rezerwacji Kalendarza Google; odbiorca Google: „poczta, powiadomienia i Kalendarz Google ze stroną rezerwacji
  terminów konsultacji”; wersja z 12 grudnia 2026.
  Informacja pod formularzem (`KONTAKT_NOTICE`, revagy-2026-12-v1) bez zmian, więc bramka bez zmian (brak 409).
- `tools/test-formularz.cjs`: nowy tekst podziękowania + odnośnik; 4 nowe grupy (przycisk, wypełnienie, wartości
  spoza list, wysłanie formularza z odnośnika przez człowieka); zgodność adresu config ↔ kontakt.js i limitu 500.

## Zależności poza zakresem (do koordynatora)
- T2 (strona główna, D-080): zdanie w `#kontakt` z „Wybierz termin” — adres z `REZERWACJA_TERMINU` w `src/config/kontakt.ts`.
- `tools/mcp-revagy/server.mjs:115` ma stare `zdanieKontaktu` („Napisz do nas… Wrócimy z terminem…”) — do zmiany
  razem z T2.
- T1: kontrakt parametrów zgodny z D-081 (`temat` ∈ audyt/wdrozenie/kalkulator-roi/inne, `wielkosc` ∈ 1-49/50-250/251-1000/1001-plus,
  `proces` do 500 znaków).

## Wynik
Testy na Linuksie (kontener, build z kluczem Turnstile produkcji) na 3656e1c: `test:form` 24/24 grup OK; `check:dist` 4/4 OK; `test:tools` 333 (332 pass, 0 fail, 1 pominięty); smoke 533/534 (0 błędów, 1 pominięty); lint 53 błędy jak na main, 0 nowych. Zrzuty: /mnt/project-files/recenzja-agenta/t3-kontakt/.
Merge: właściciel. Na serwerze nic (wydanie w osobnym wątku).
