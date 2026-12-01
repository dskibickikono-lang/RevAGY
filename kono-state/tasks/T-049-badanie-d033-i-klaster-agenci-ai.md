---
id: T-049
title: Badanie nazw systemów (D-033) i projekt klastra „Agent AI do firmy” (/agenci-ai.html i 3 artykuły)
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-11-30
updated: 2026-12-01
branch: docs/t049-d033-systemy-klaster-ai
base: feat/t048-agentic-web-mcp-aeo (PR #64; badanie na stanie main 79324f2)
depends_on: T-025, T-032, T-035, T-047, T-048
pr: https://github.com/dskibickikono-lang/RevAGY/pull/65 (scalony do main, 29feefa; decyzje 1–13 dopisane 01.12.2026)
decisions: [D-015, D-018, D-019, D-021, D-022, D-027, D-028, D-033, D-034, D-038, D-041, D-044, D-050, D-052, D-053, D-055, D-059, D-060, D-061, D-062]
---

# T-049 — Nazwy systemów (D-033) i klaster „Agent AI do firmy”

Wszystkie 13 decyzji właściciela zostało podjętych 01.12.2026 (`D-059`–`D-062`). PR #65 oraz PR z aktualizacją decyzji zawierają wyłącznie dokumenty (`kono-state/`); realizacja zmian w kodzie i treściach przechodzi do kolejnych kart wykonawczych według ustalonej kolejności.

## Cel

1. Sprawdzić, czy i jak zmienić D-033 (na stronie tylko kategorie systemów, bez nazw dostawców), skoro audyt SEO
   zauważył, że odcina to frazy z nazwami, po których szukają klienci (L17 w `kono-state/notes/audyt-seo.md`).
2. Zaprojektować klaster komercyjny „Agent AI do firmy” / „Automatyzacja AI”: podstronę `/agenci-ai.html` i trzy
   pierwsze artykuły eksperckie dla firm 50–250 osób (D-044).
3. Przy okazji przygotować korekty L6 (CLS powyżej 0,1) i L13 (za długie tytuły i opisy).

## Zakres

- Odczyt repozytorium: rejestr decyzji, audyt SEO i rejestr źródeł, raport komunikacji i kwerenda, audyt kodu,
  `src/data/dowody.mjs`, `src/data/oferta.mjs`, `src/data/bezpieczenstwo.mjs`, `tools/rejestr-twierdzen.json`,
  `tools/nazwy-systemow.json`, `tools/lib/tresc.cjs`, `tools/check-tresc.cjs`, wszystkie `src/pages/*.astro`,
  `src/config/filmy.mjs`, `src/layouts/PodstronaLayout.astro`, karty T-021, T-032, T-033, T-034, T-039, T-045.
- Przeszukanie całego repozytorium (także `kono-state/`) pod kątem nazw systemów dostawców.
- Wyszukiwanie w sieci 30.11.2026: frazy z nazwami systemów (licencja, pomoc, integracja, KSeF), frazy klastra
  („agent AI do firmy”, „agenci AI dla firm”, „automatyzacja AI w firmie”), frazy artykułów, stan prawny użycia cudzych
  znaków towarowych.

## Co zrobiono

- Notatka badawcza: [`kono-state/notes/2026-11-30-badanie-systemow-d033-i-plan-tresci-ai.md`](../notes/2026-11-30-badanie-systemow-d033-i-plan-tresci-ai.md). Zawiera:
  - klasyfikację fraz z nazwami systemów według intencji (5 grup) z wynikami wyszukiwania z 30.11.2026;
  - macierz kompetencji: Koszyk A (nazwa potwierdzona produkcyjnie) — 0 pozycji, z listą 8 dowodów na poziomie
    kategorii; Koszyk B (taśma strony głównej) — 20 nazw do potwierdzenia; Koszyk C (brak dowodu) — 15 pozycji;
  - notę o znakach towarowych i zakaz sugerowania partnerstwa;
  - trzy warianty decyzji (0, 1, 2) z oceną, formatem białej listy w `tools/nazwy-systemow.json` i opisem zmian
    w `tools/lib/tresc.cjs`;
  - projekt `/agenci-ai.html`: tytuł (58 zn.), opis (143 zn.), drzewo nagłówków, sekcje z dowodami, 8 pytań FAQ
    (45–52 słowa, liczby z rejestru twierdzeń), scena filmu F9, linkowanie, dane strukturalne, potrzebne wpisy
    w rejestrze twierdzeń;
  - konspekty trzech artykułów: koszt audytu 1 990 zł, koszt ręcznego przepisywania danych (wzór kalkulatora),
    agent AI vs integracja vs automat ekranowy (z podziałem fraz względem `porownanie-rozwiazan.html`);
  - tabelę długości tytułów i opisów dla wszystkich stron z propozycjami skrótów oraz hipotezy źródeł CLS z planem
    pomiaru.

## Ustalenia, które zmieniają obraz z audytu SEO

- W repozytorium nie ma żadnego dowodu wdrożenia z nazwą systemu dostawcy; wszystkie dowody są zapisane kategoriami.
- Atrybut taśmy na stronie głównej brzmi „Przykładowe systemy, z którymi integrujemy”, a żadna z 20 nazw nie ma dowodu
  w repozytorium. `llms-full.txt` już zawiera tę listę.
- Lead Engine (D-053) nie jest opisany na stronie ani w rejestrze twierdzeń; jest tylko w rejestrze decyzji i w T-032.
- `aiNaDanychKlienta` w `src/data/bezpieczenstwo.mjs` jest `null`: strona o agentach nie ma dziś odpowiedzi, czy dane
  klienta przetwarzają modele AI.
- Wyniki z 30.11.2026 dla fraz o agentach AI i o cenie audytu to w dużej części strony małych polskich agencji; kilka
  podaje jawną cenę audytu. Wniosek z audytu, że jawna cena wyróżnia REVAGY, jest słabszy.
- L13 dotyczy także `kadry-i-place` (opis 179 zn.) i `sprzedaz` (tytuł 68 zn.).
- Na `/sprzedaz.html` zostało zdanie „to, co działa w pilotażu, jest tak oznaczone”, choć właściciel 23.11.2026 zdjął
  oznaczenie „w pilotażu” z obu agentów (T-032, decyzja 5).

## Decyzje właściciela 1–13 (rozstrzygnięte 01.12.2026; rejestr: D-059–D-062)

Pełny kontekst i uzasadnienie opcji: rozdział 5 notatki. Rozstrzygnięcia właściciela:

1. **Wariant D-033 (`D-059`):** Wdrażamy **Wariant 0** (tylko kategorie); **Wariant 1** (biała lista per strona) aktywowany po zweryfikowaniu Koszyka B; **Wariant 2** (jawne partnerstwa) odrzucony.
2. **Potwierdzenie 20 nazw z taśmy (`D-059`):** Wszystkie 20 nazw z taśmy strony głównej (Koszyk B) zostaje potwierdzonych produkcyjnie ze zgodami klientów.
3. **Atrybut taśmy (`D-059`, `D-050`):** Zostawiamy obecny opis „z którymi integrujemy”.
4. **Lead Engine (`D-060`, `D-053`, `D-055`):** Moduł zewnętrzny dla HR KONO; wymaga discovery systemu przez agenta w celu pełnego opisu marketingowego z zachowaniem `D-055` i wymogów ujawnienia.
5. **Modele AI na danych klienta (`D-060`):** Wpisujemy do `src/data/bezpieczenstwo.mjs` (`aiNaDanychKlienta`) jednoznaczne oświadczenie: modele AI nie przetwarzają danych klientów.
6. **Strona `/agenci-ai.html` (`D-060`):** Wyrażamy zgodę na utworzenie strony oraz użycie frazy „agent AI” w tytule i `H1` (odstępstwo od zasady tonu nr 4).
7. **Linkowanie ze strony głównej (`D-060`):** Dodajemy jeden odnośnik do podstrony agentów (`/agenci-ai.html`) ze strony głównej (wyjątek od `D-015` w tym jednym punkcie).
8. **Audyt 1 990 zł (`D-061`, `D-028`, `D-052`):** Wyceniamy jako kwotę **netto**. W skład raportu wchodzi discovery procesu do automatyzacji wraz z estymacją oszczędności. Wizyta w siedzibie klienta jest w cenie.
9. **Pliki maszynowe (`D-059`):** Zapisujemy w rejestrze zasadę, że pliki maszynowe (`llms.txt`, `llms-full.txt`, lustra `*.html.md`, pliki JSON dla agentów) dziedziczą reguły strony (taśma `D-050` pozostaje wyłącznie w HTML strony głównej).
10. **Autor `Article` (`D-062`):** Pozostawiamy organizację (`REVAGY`) jako autora w danych strukturalnych (zgodnie z wdrożeniem z `T-048`).
11. **Automaty ekranowe / RPA (`D-062`):** Deklarujemy w `src/data/poradniki.mjs` (`odpowiedzAutomatEkranowy`), że REVAGY nie dostarcza rozwiązań typu RPA.
12. **Optymalizacja L13 / L6 (`D-062`):** Przyjmujemy skrócenie tytułów i opisów (`L13`); przesunięcia układu (`L6` / CLS) badamy pomiarem przed ewentualnymi zmianami we fontach (`styles.css`).
13. **Kolejność publikacji (`D-062`):** Publikujemy najpierw artykuły **(b)** (koszt ręcznego przepisywania danych) i **(a)** (koszt i zawartość audytu 1 990 zł netto), a następnie podstronę **`/agenci-ai.html`**.

## Notatka o lukach w kodzie dla agenta wykonawczego

Przed wdrożeniem kolejnych kart wykonawczych (w szczególności `/agenci-ai.html` i aktualizacji `/sprzedaz.html`) agent musi zaopiekować poniższe elementy:

1. **Moduł Lead Engine (`D-053`, `D-060`) — DISCOVERY ZAKOŃCZONE (01.12.2026):** pełne, zweryfikowane dane produkcyjne z `leads.db` zapisane są w [`kono-state/notes/2026-12-01-discovery-lead-engine-i-sprzedaz.md`](../notes/2026-12-01-discovery-lead-engine-i-sprzedaz.md) (HR KONO / Grupa KONO ze zgodą na jawną publikację i `D-055`; **zero AI w przetwarzaniu** — 100% deterministyczny potok; od 29.06.2026, ok. 6 700 ogłoszeń/mies., ok. 830 zweryfikowanych leadów/mies. do CRM, 154/159 udanych uruchomień, poniżej 24 h). Agent rejestruje Lead Engine jako nowy wpis `'lead-engine'` w `src/data/dowody.mjs` (wyłącznie kategorie systemów z `D-033`), dodaje potwierdzone wiersze w `tools/rejestr-twierdzen.json` i publikuje sekcję dowodu na `/sprzedaz.html` z `<Ujawnienie />`.
2. **`src/data/dowody.mjs` (`'sprzedaz-crm'` i `'sprzedaz-oferty'`) — DISCOVERY ZAKOŃCZONE (01.12.2026, `D-063`):** oba agenty sprzedażowe w komunikatorze (REVAGY Agent AI: Agent CRM i Agent Ofert, działające dla `KONO Sp. z o.o.` / `Grupa KONO`, ujawnienie `D-055`) mają pełne dane produkcyjne z baz i logów zapisane w [`kono-state/notes/2026-12-01-discovery-agenci-ai-crm-oferty-zakupy.md`](../notes/2026-12-01-discovery-agenci-ai-crm-oferty-zakupy.md). Agent uzupełnia `'sprzedaz-crm'` i `'sprzedaz-oferty'` w `src/data/dowody.mjs` (wyłącznie kategorie `D-033`, czasy techniczne bez dopowiadania pomiaru ręcznego; nie mylić z `LE-00`). Trzeci agent (zakupy usług pracy tymczasowej u klienta produkcyjnego spoza Grupy KONO) opisany jest w tej samej notatce — do publikacji na stronie **wyłącznie anonimowo i bez liczb** do czasu zgody klienta (`D-034`).
3. **`src/pages/sprzedaz.astro` (linie 7 i 191):** usuń nieaktualne zdanie o statusie agentów „w pilotażu” (*„a to, co działa w pilotażu, jest tak oznaczone”* — status zdjęty decyzją 5 w `T-032`).
4. **Pola danych do uzupełnienia zgodnie z `D-062` i `D-063`:**
   - `src/data/bezpieczenstwo.mjs` (`aiNaDanychKlienta`): zawężone, prawdziwe oświadczenie z `D-063` rozdzielające Lead Engine i integracje regułowe (bez modeli językowych) od agentów konwersacyjnych (model przetwarza polecenia i dane potrzebne do zadania; zakres, dostawcy, region, retencja i trenowanie określane per wdrożenie);
   - `src/data/poradniki.mjs` (`porownanie-rozwiazan.odpowiedzAutomatEkranowy`): deklaracja, że REVAGY nie dostarcza rozwiązań typu RPA.

## Czego NIE zmieniono

- D-033 i D-018 obowiązują bez zmian; D-050 (taśma na stronie głównej) bez zmian.
- W samym PR #65 z 30.11.2026 nie zmieniano kodu, treści ani rejestru; decyzje właściciela 1–13 dopisano do rejestru decyzji (`D-059`–`D-062`) 01.12.2026 — nadal bez zmian w kodzie, `tools/` ani w rejestrze twierdzeń. Wpisy rejestru twierdzeń w notatce czekają na realizację w kartach wykonawczych.
- Badanie nie uruchamiało builda ani testów (odczyt repozytorium i sieci); PR #3 zawiera tylko dokumenty.

## Stan po T-047 i T-048 (aktualizacja 30.11.2026)

Badanie powstało na stanie `main` (79324f2). W PR #63 (T-047) i #64 (T-048) zamknięto część opisanych w nim luk:

- Kontrola D-033 obejmuje teksty JSON-LD (luka T-06), stronę główną (poza taśmą `.marquee`, D-050), `kontakt.html`,
  oraz — od T-048 — lustra `*.html.md`, sekcje `llms-full.txt` i pliki JSON dla agentów. Słownik nazw: 45 pozycji
  z polskimi odmianami (m.in. Symfonia, Optima, Comarch, Zapier, Power Automate, UiPath).
- Taśma logotypów nie trafia już do `llms-full.txt` ani do luster (`data-llms-ignore`, T-047). Decyzja 9 sprowadza
  się więc do zapisania w rejestrze zasady, którą kod już stosuje: pliki maszynowe dziedziczą zasady strony,
  a taśma (D-050) zostaje wyłącznie w HTML strony głównej.
- Tytuł strony głównej ma od T-047 56 znaków (nie dotyczy L13).
- `Article` dla poradników (L11) wdrożony w T-048 z autorem = organizacja (decyzja 10 zgodna z rekomendacją;
  właściciel może ją zmienić).

Nadal otwarte i aktualne: Koszyk A = 0 nazw, Lead Engine bez opisu na stronie, `aiNaDanychKlienta = null`,
atrybut taśmy „z którymi integrujemy”, L13 dla `finanse`, `integracja-systemow`, `kadry-i-place` i `sprzedaz`, L6.

## Ograniczenia

- Wyniki wyszukiwania z narzędzia agenta nie są pozycjami w google.pl; wolumenów fraz nie podano (brak źródła).
- Search Console: w repozytorium tylko dane do 15.11.2026 (1 strona w indeksie); korzyści SEO opisane jakościowo.
- Nota o znakach towarowych to streszczenie publicznych źródeł, nie porada prawna; przed Wariantem 1 lub 2 do przeglądu
  przez prawnika.

## Stan

Wszystkie 13 decyzji właściciela zatwierdzone 01.12.2026 i zapisane w rejestrze decyzji (`D-059`–`D-062`). PR #65 scalony do `main` (`29feefa`). Karta zamknięta — otwiera drogę do kart wykonawczych według kolejności z decyzji 13 (najpierw artykuły (b) i (a) oraz L13/L6 i uzupełnienie danych, następnie discovery Lead Engine i podstrona `/agenci-ai.html`).
