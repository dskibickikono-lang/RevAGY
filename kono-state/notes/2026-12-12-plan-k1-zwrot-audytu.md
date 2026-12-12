# Plan zmian K1: zwrot za audyt do dnia wizyty (T-20261212-030)

Decyzja właściciela 12.12.2026 17:53 CET (karta): pełny zwrot do dnia wizyty roboczej, najpóźniej 14 dni od zapłaty.
Zmienia D-028 w części „zwrot w 14 dni”. Stan sprawdzony na `main` bc8dc0c. Plan czeka na akceptację (reguła 8).

## Brzmienie

- Wersja w listach kroków (zamiast „14 dni na rezygnację z pełnym zwrotem”):
  **„pełny zwrot przy rezygnacji do dnia wizyty roboczej, najpóźniej 14 dni od zapłaty”**
- FAQ `/dla-firm.html` „Co jeśli się rozmyślimy?”: „Po konsultacji nic nie płacisz, a karta procesu zostaje u Ciebie.
  Z audytu zrezygnujesz z pełnym zwrotem do dnia wizyty roboczej, najpóźniej w ciągu 14 dni od zapłaty.”
- FAQ wpisu o audycie: „Z pełnym zwrotem zrezygnujesz do dnia wizyty roboczej, najpóźniej w ciągu 14 dni od zapłaty.
  Karta procesu …” (reszta bez zmian).

## Pliki (14 miejsc)

| Plik | Miejsce |
|---|---|
| `src/pages/dla-firm.astro` | :49 FAQ, :131 krok „Audyt” |
| `src/pages/finanse.astro` | :175 |
| `src/pages/sprzedaz.astro` | :189 |
| `src/pages/kadry-i-place.astro` | :182 (brak na liście koordynatora) |
| `src/pages/integracja-systemow.astro` | :237 |
| `src/pages/wdrozenia.astro` | :203 |
| `src/pages/agenci-ai.astro` | :53 FAQ, :247 |
| `src/content/wiedza/ile-kosztuje-audyt-automatyzacji.md` | :7 opis, :27 FAQ, :36, :92 |
| `src/content/wiedza/porownanie-rozwiazan.md` | :31 |
| `src/content/wiedza/jak-wybrac-pierwszy-proces.md` | :125 |
| `integrations/agentic-web.mjs` | :71, :203 (llms, `*.html.md`, api-static) — robi wątek „Fix site and docs inconsistencies from audit” |
| `tools/tests/agentic-web.test.cjs` | :216 asercja frazy — jw. |
| `tools/rejestr-twierdzen.json` | `audyt-zwrot`, `df-audyt-zwrot-14-dni-faq`, `por-audyt-zwrot-14-dni`: nowe frazy, źródło D-028 + nowy wiersz |

Wpis z opisem `:7` ma limit 160 znaków; nowy opis: „Audyt procesu: 1 990 zł netto, 3–5 dni roboczych, wizyta u Ciebie
w cenie, zwrot do dnia wizyty. Sprawdź, co dostajesz i czego audyt nie obejmuje.”

## Kontrole

`npm run build`, `npm run check:dist`, `npm run test:tools`, `npm run lint` lokalnie; pełny pytest/CI na Linuksie w PR.
Strona główna bez zmian (nie ma tam tej frazy). Wydanie na serwer osobnym zleceniem.

## Wiersz rejestru (do wątku „Fix site and docs inconsistencies from audit”)

| D-077 | 2026-12-12 | Zwrot za audyt (zmienia D-028 w części „zwrot w 14 dni”; uzupełnia D-052, D-061): klient może zrezygnować z audytu z pełnym zwrotem do dnia wizyty roboczej, najpóźniej w ciągu 14 dni od zapłaty. Po wizycie zwrotu nie ma. Kwota 1 990 zł netto i wliczenie audytu we wdrożenie bez zmian. Karta `T-20261212-030`. | właściciel, 12.12.2026 17:53 czasu lokalnego, wybór „Do dnia wizyty, max 14 dni” na karcie decyzji (audyt z 12.12.2026, K1) | obowiązuje |

W streszczeniu „Co dziś obowiązuje” pkt 1 bez zmian (nie wspomina zwrotu).

---

# Plan zmian K2: warunki zakończenia wdrożenia i opieki

Decyzja właściciela 12.12.2026 17:53 CET (karta): opcja A.

- `src/data/oferta.mjs:49`: `warunkiZakonczeniaUmowy: 'wdrożenie możesz przerwać po każdym etapie i płacisz tylko za etapy wykonane, opiekę wypowiadasz z miesięcznym wyprzedzeniem na koniec miesiąca'`.
- Efekt: jedno zdanie dopisane do odpowiedzi FAQ „Co jeśli się rozmyślimy?” na `/dla-firm.html` (także w FAQPage). Bez cyfr,
  więc bez wiersza w rejestrze twierdzeń. Inne strony pola nie używają.
- Wiersz rejestru (do wątku „Fix site and docs inconsistencies from audit”):

| D-078 | 2026-12-12 | Warunki zakończenia wdrożenia i opieki (uzupełnia D-041 i D-072; pole `warunkiZakonczeniaUmowy` w `src/data/oferta.mjs`): wdrożenie klient może przerwać po każdym etapie i płaci tylko za etapy wykonane; opiekę wypowiada z miesięcznym wyprzedzeniem na koniec miesiąca, bez minimalnego okresu. Karta `T-20261212-030`. | właściciel, 12.12.2026 17:53 czasu lokalnego, wybór „Etapy + miesiąc wypowiedzenia” na karcie decyzji (audyt z 12.12.2026, K2) | obowiązuje |

Uwaga: to samo musi być w szablonie umowy (poza repozytorium).

---

# Dodatek: sekcja `#systemy` w plikach dla AI (D-079, decyzja C, zlecone przez koordynatora 12.12.2026)

- `src/pages/integracja-systemow.astro`, `sprzedaz.astro`, `finanse.astro`, `kadry-i-place.astro`: zdjąć
  `data-llms-ignore="true"` z `<section id="systemy">`; komentarz nad sekcją: „… nazw nie ma w nagłówkach ani w opisach
  wdrożeń (D-018). Sekcja trafia do plików maszynowych (D-079).”
- Produkcja, dane i bezpieczeństwo, `check-tresc` i generator robi wątek „Fix site and docs inconsistencies from audit”.
- Numeracja w rejestrze: D-077 = K1, D-078 = K2, D-079 = nazwy w plikach dla AI.
