---
id: T-049
title: Badanie nazw systemów (D-033) i projekt klastra „Agent AI do firmy” (/agenci-ai.html i 3 artykuły)
channel: pm-local
requested_by: owner
status: w-toku
created: 2026-11-30
updated: 2026-11-30
branch: docs/t049-d033-systemy-klaster-ai
base: feat/t048-agentic-web-mcp-aeo (PR #64; badanie na stanie main 79324f2)
depends_on: T-025, T-032, T-035, T-047, T-048
pr: (uzupełnia commit z numerem PR)
decisions: [D-015, D-018, D-019, D-021, D-022, D-027, D-028, D-033, D-034, D-038, D-041, D-044, D-050, D-052, D-053, D-055]
---

# T-049 — Nazwy systemów (D-033) i klaster „Agent AI do firmy”

Status `w-toku` oznacza tu: dokumenty gotowe, czekają na decyzje właściciela. PR #3 programu T-047–T-049 zawiera wyłącznie
dokumenty (`kono-state/`): niczego nie zmienia w kodzie ani na stronie.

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

## Decyzje do podjęcia przez właściciela

Pełna lista z rekomendacjami: rozdział 5 notatki. W skrócie:

1. Wariant D-033 — rekomendacja: Wariant 0 teraz, Wariant 1 po potwierdzeniu pozycji z Koszyka B, Wariant 2 nie teraz.
2. Potwierdzenie 20 nazw z taśmy (wdrożenie, droga, zgoda klienta na wzmiankę).
3. Brzmienie atrybutu taśmy „z którymi integrujemy” albo ograniczenie taśmy do nazw potwierdzonych.
4. Lead Engine: u kogo działa, czy zawiera AI, czy potrzebne zdanie ujawnienia (D-055).
5. Odpowiedź o modelach AI na danych klienta (`aiNaDanychKlienta`).
6. Utworzenie `/agenci-ai.html` i odstępstwo od zasady tonu nr 4 (fraza „agent AI” w tytule i H1).
7. Odnośnik do `/agenci-ai.html` ze strony głównej (wyjątek od D-015).
8. Audyt 1 990 zł: netto czy brutto, lista elementów raportu, czy wizyta u klienta (D-052) jest częścią audytu.
9. Pliki maszynowe (`llms.txt`, `llms-full.txt`) a D-033.
10. Autor w danych strukturalnych `Article`: organizacja czy osoba.
11. Czy REVAGY buduje automaty klikające po ekranie (`odpowiedzAutomatEkranowy`).
12. L13 — przyjęcie skrótów; L6 — najpierw pomiar, zmiana `styles.css` tylko po pomiarze.
13. Kolejność publikacji — rekomendacja: artykuły (b) i (a) przed `/agenci-ai.html`.

## Czego NIE zmieniono

- D-033 i D-018 obowiązują bez zmian; D-050 (taśma na stronie głównej) bez zmian.
- Żadnych zmian na stronie, w kodzie, w `tools/`, w rejestrze decyzji ani w rejestrze twierdzeń. Wpisy rejestru
  w notatce to propozycje ze statusem „do-potwierdzenia”.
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

Dokumenty gotowe 30.11.2026. Czeka na decyzje właściciela (lista wyżej). Następna karta (wykonawcza) powstaje dopiero po
decyzjach 1, 4, 5 i 6.
