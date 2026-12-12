# Audyt 12.12.2026: decyzje oferty, bloga i wiarygodności (do decyzji właściciela)

Karta: `T-20261212-030`. Stan sprawdzony na `main` `bc8dc0c` (12.12.2026). Zakres: audyt sekcja 2 pkt 5 (druga część),
pkt 6, pkt 7 i ranking pkt 4. Poza zakresem: pkt 1 (Meta, robi właściciel), pkt 2 i 4 (wątek „Fix site and docs
inconsistencies from audit”), pkt 3 (monitoring odrzucony 11.12.2026), pkt 5 część 1 (nazwy w plikach maszynowych).

Zasada: niczego tu nie wdrożono. Każda kwestia czeka na decyzję właściciela; po decyzji plan zmian idzie do akceptacji
(reguła 8), a nowy wiersz rejestru dopisuje wątek, który ma rejestr w zakresie. Progi negocjacyjne i stawki wewnętrzne
nie trafiają do repozytorium.

## Podsumowanie (rekomendacje)

| # | Kwestia | Rekomendacja | Pilność |
|---|---|---|---|
| K1 | Zwrot za audyt w 14 dni (D-028, D-061) | A: zwrot tylko do dnia wizyty roboczej | wysoka (ruch z reklam) |
| K2 | Wypowiedzenie opieki (`warunkiZakonczeniaUmowy`) | A: wdrożenie płatne za wykonane etapy, opieka z miesięcznym wypowiedzeniem | wysoka |
| K3 | Kolejne serie wpisów `/wiedza/` | A: pauza nowych serii do danych z Search Console (ok. 4 tygodnie) | średnia |
| K4 | Nazwy systemów we wpisach (D-065 pkt 8) | B: nazwy z białej listy D-070 w treści wpisu, bez tytułów i nagłówków | po K3 |
| K5 | Enterprise „Wdrożenie w Waszej chmurze” (issue #55) | A, jeśli to prawda: wpisać `wdrozenieUKlienta`; jeśli nie: B | średnia |
| K6 | Pola pilota Enterprise (5 × `null`) | C: zostawić do startu toru Enterprise (D-042), poza `zdanieRozdzialDanych` | niska |
| K7 | H1 głównej a lęk przed utratą kontroli | B: H1 zostaje, jedno zdanie o kontroli w tekście pod H1 | niska |
| K8 | Profil Google i twarz założyciela | GBP teraz; twarz: decyzja osobista, rekomendacja B (tylko `/kontakt.html`) | średnia |

---

## K1. Warunek zwrotu za audyt (D-028, D-052, D-061)

**Stan faktyczny.** Strona mówi w 6 miejscach: „1 990 zł … 14 dni na rezygnację z pełnym zwrotem”
(`dla-firm.astro:49` i `:131`, `finanse.astro:175`, `sprzedaz.astro:189`, `integracja-systemow.astro:237`,
`wdrozenia.astro:203`, `agenci-ai.astro:247`). Audyt trwa 3–5 dni roboczych i ma wizytę w siedzibie klienta w cenie
(D-061). Nigdzie nie ma: od kiedy liczy się 14 dni, czy zwrot obejmuje audyt już wykonany (raport oddany) i kto płaci
za dojazd. Dziś klient może dostać raport z wizytą i w terminie zażądać pełnego zwrotu. Audyt potwierdzony.

| Opcja | Co | Za / przeciw |
|---|---|---|
| **A (rekom.)** | Pełny zwrot do dnia wizyty roboczej, najpóźniej 14 dni od zapłaty | Zamyka darmowe delegacje i darmowe raporty; nadal mocna gwarancja przed startem pracy |
| B | 14 dni od zapłaty, przy rezygnacji po wizycie zwrot pomniejszony o koszt wizyty | Trzeba podać kwotę wizyty (nowa liczba na stronie) |
| C | Bez zmian | Najprostsze; ryzyko rośnie z płatnym ruchem |

Projekt tekstu (A): „Do dnia wizyty roboczej możesz zrezygnować z audytu z pełnym zwrotem, najpóźniej w ciągu 14 dni
od zapłaty.” Odpowiedź FAQ „Co jeśli się rozmyślimy?” na `/dla-firm.html`: „Po konsultacji nic nie płacisz, a karta
procesu zostaje u Ciebie. Z audytu zrezygnujesz z pełnym zwrotem do dnia wizyty roboczej, najpóźniej w ciągu 14 dni
od zapłaty.”
Wdrożenie: 7 plików w `src/pages/` (poza moim zakresem, potrzebne rozszerzenie zakresu albo inny wątek), nowy wiersz
rejestru zmieniający D-028, sprawdzenie rejestru twierdzeń dla frazy „14 dni”.

## K2. Warunki zakończenia wdrożenia i opieki (`oferta.mjs:49`)

**Stan faktyczny.** `warunkiZakonczeniaUmowy: null`, więc w FAQ „Co jeśli się rozmyślimy?” nie ma zdania o umowie.
Ceny opieki są publiczne od D-072 (1 490 i 4 990 zł netto/mies.). Pole przyjmuje ciąg dalszy zdania „Warunki
zakończenia wdrożenia i opieki: …”, małą literą, bez kropki. Audyt potwierdzony.

| Opcja | Projekt wartości pola | Za / przeciw |
|---|---|---|
| **A (rekom.)** | `wdrożenie możesz przerwać po każdym etapie i płacisz tylko za etapy wykonane, opiekę wypowiadasz z miesięcznym wyprzedzeniem na koniec miesiąca` | Pasuje do „stała cena” (D-041) i niskiego progu wejścia; bez cyfr na stronie |
| B | `… opieka obowiązuje minimum trzy miesiące, potem wypowiedzenie z miesięcznym wyprzedzeniem` | Chroni przychód powtarzalny; wyższy próg wejścia |
| C | Zostaje `null` | Pytanie zostaje bez odpowiedzi przy wycenie |

Wdrożenie: tylko `src/data/oferta.mjs` (w moim zakresie po akceptacji) + wiersz rejestru. Wymaga, żeby to samo było w
szablonie umowy, którego nie ma w repozytorium.

## K3. Pauza hurtowej produkcji wpisów do pomiaru (audyt pkt 5)

**Stan faktyczny.** 30 wpisów + 3 szablony w `src/content/wiedza/` (33 pliki), z czego 9 wydanych 12.12.2026 00:12
(db67ad3), 9 wydanych 11.12. PR #260 (IndexNow i kroki Search Console) jest otwarty, czyli danych o indeksacji jeszcze
nie ma. Twierdzenie audytu potwierdzone.

| Opcja | Co | Za / przeciw |
|---|---|---|
| **A (rekom.)** | Nowe serie stop do ok. 4 tygodni danych z GSC po zgłoszeniu (#260). Wolno: poprawki istniejących wpisów, linki wewnętrzne. Próg wznowienia: ≥ 80% wpisów zaindeksowanych i wyświetlenia w GSC, potem seria tam, gdzie są wyświetlenia | Decyzja o treści na danych, nie na liczbie wpisów |
| B | Wolne tempo: 1–2 wpisy tygodniowo bez pauzy | Ciągłość; nadal bez danych |
| C | Kontynuować serie | Ryzyko treści, której Google nie indeksuje |

Wdrożenie: tylko wiersz rejestru (np. uzupełnienie D-065) i notatka; bez kodu.

## K4. Nazwy systemów we wpisach `/wiedza/` (D-065 pkt 8)

**Stan faktyczny.** D-065 pkt 8: tematy z nazwami systemów przeredagowane na kategorie. D-070 dopuszcza 18 nazw tylko
na liście `<ul data-nazwy-systemow>` na 6 podstronach; D-018: nigdy w nagłówkach. Wpisy łapią długi ogon, a frazy
typu „integracja Pipedrive z …” mają nazwę w zapytaniu. Audyt potwierdzony.

| Opcja | Co | Za / przeciw |
|---|---|---|
| A | Bez zmian (kategorie) | Zero pracy; brak fraz z nazwami |
| **B (rekom.)** | Nazwy z białej listy D-070 dozwolone w treści wpisu, gdy wpis dotyczy połączenia z tym systemem i jest droga połączenia; bez tytułów, H1–H3, opisów meta (D-018 bez zmian) | Część zysku SEO przy małym ryzyku; potrzebna zmiana kontroli `check:dist` (białej listy per wpis) |
| C | Także w tytułach i nagłówkach wpisów | Największy zysk SEO; zmienia D-018 dla bloga |

Kolejność: decyzję można podjąć teraz, wdrożenie w pierwszej serii po pauzie z K3. Zmiana `tools/` poza moim zakresem.

## K5. Enterprise „Wdrożenie w Waszej chmurze” (audyt pkt 6)

**Stan faktyczny.** `index.astro:500` (kafel Enterprise) zawsze pokazuje „Wdrożenie w Waszej chmurze”;
`bezpieczenstwo.mjs:28` `wdrozenieUKlienta: null`, więc `/dane-i-bezpieczenstwo.html` i `/produkcja-i-logistyka.html`
milczą. To ten sam problem co issue #55 (P1, otwarte), który właściciel 04.12.2026 odłożył („Nie” na pakiet B).
Audyt potwierdzony; nowa jest tylko presja reklam.

| Opcja | Co | Za / przeciw |
|---|---|---|
| **A (rekom., jeśli to prawda)** | Wpisać pole: „W pakiecie Enterprise wdrażamy rozwiązanie w Waszej chmurze albo na Waszych serwerach.” | Strona spójna bez dotykania głównej; tylko `bezpieczenstwo.mjs` |
| B | Usunąć pozycję z kafla głównej (wyjątek od D-015) | Uczciwe, jeśli tego nie oferujemy; zmiana zamrożonej głównej i zrzutów |
| C | Bez zmian (jak 04.12) | Sprzeczność zostaje |

## K6. Pola pilota Enterprise (`oferta.mjs:56–75`)

**Stan faktyczny.** `cenaPilota`, `skutekNieosiagnieciaKryterium`, `zastepstwoWPilocie`, `kategorieSystemowPilotazu`,
`zdanieRozdzialDanych` = `null`; strona ukrywa wtedy te elementy i pisze „Cena pilota po rozmowie”. D-042: tor
Enterprise później. Audyt potwierdzony.

| Opcja | Co |
|---|---|
| A | Uzupełnić wszystkie 5 teraz (kwota i zastępstwo tylko od właściciela) |
| B | Uzupełnić 3 pola bez kwot teraz (projekty niżej), cena i zastępstwo później |
| **C (rekom.)** | Zostawić do startu toru Enterprise; wyjątek: `zdanieRozdzialDanych`, bo dotyczy też wdrożeń 50–250 |

Projekty (do B/C): `zdanieRozdzialDanych`: „Dostęp do danych z pilota i wdrożenia mają tylko osoby REVAGY wskazane
w umowie powierzenia; po zakończeniu usuwamy kopie w terminie z umowy.” `skutekNieosiagnieciaKryterium`: „płacisz
tylko za pilot, nie musisz zamawiać wdrożenia, a raport z pilota zostaje u Was”. `zastepstwoWPilocie` (jednoosobowa
działalność, D-014): tylko właściciel wie, czy jest osoba zastępująca; bez tego pole zostaje `null`.

## K7. H1 strony głównej (D-014, D-015)

**Stan faktyczny.** H1 „Procesy, które robią się same”, pod nim „…powtarzalną pracę oddajemy agentom AI”. Kwerenda
T-035 (`kono-state/notes/komunikacja-i-oferta.md`) pokazuje lęk przed automatem, po którym „i tak trzeba wszystko
sprawdzić”, i potrzebę „akceptacja zostaje u niej”. Strona główna zamrożona (D-015), zrzuty w CI (D-068). Twierdzenie
częściowo potwierdzone: napięcie jest, ale H1 nie pochodzi z D-014 (D-014 dotyczy opisu marki z LinkedIn).

| Opcja | Co |
|---|---|
| A | Bez zmian |
| **B (rekom.)** | H1 zostaje; na końcu tekstu pod H1 jedno zdanie: „Wyjątki i decyzje zatwierdza Wasz zespół.” (wyjątek od D-015, tylko tekst) |
| C | Nowe H1, np. „Procesy, które robią się same, pod Waszą kontrolą” |

Wdrożenie: `index.astro` należy do wątku „Fix site and docs inconsistencies from audit”; zrzuty głównej do odświeżenia.

## K8. Google Business Profile i twarz założyciela (D-052, D-065 pkt 3)

**Stan faktyczny.** D-052: profil Google „w późniejszym etapie”. D-065 pkt 3: podpis „Zespół REVAGY”, bez nazwisk.
Otwarty PR #226 (strona „Zespół REVAGY” jako autor bloga) czeka od 07.12. Na stronie nie ma imienia ani zdjęcia
założyciela. Audyt potwierdzony (encji „Revagy, LLC” nie sprawdzałem).

GBP: **rekomendacja: założyć teraz** (adres ukryty, obszar działania Polska, kategoria usług IT). Robi to właściciel na
swoim koncie Google; agent przygotuje opis i kategorie. Bez zmian w repozytorium poza wpisem `sameAs` po założeniu.

Twarz założyciela:

| Opcja | Co |
|---|---|
| A | Bez zmian (bezosobowo) |
| **B (rekom.)** | Imię, nazwisko, zdjęcie i 2 zdania na `/kontakt.html` („Kto odpowie na Twoje zgłoszenie”); wpisy dalej „Zespół REVAGY” |
| C | Pełny autor osobowy wpisów (zmiana D-062 i D-065 pkt 3, Person w danych strukturalnych) |

To decyzja osobista; rekomendacja dotyczy tylko efektu dla zaufania przy płatnym ruchu.

---

## Co dalej po decyzjach

1. Wiersze rejestru dla podjętych decyzji: przekazuję koordynatorowi (rejestr poza moim zakresem).
2. Plan zmian kodu do akceptacji (reguła 8): K2, K5, K6 w `src/data/` w tym wątku; K1, K7, K4 i `/kontakt.html`
   wymagają innego zakresu albo innego wątku.
