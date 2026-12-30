---
id: T-20261231-010
title: Strona lokalna „Automatyzacja i AI dla firm w Iławie” — plan do zgody
channel: pm-local
requested_by: owner
status: czeka-na-wlasciciela (plan do zgody; kodu strony jeszcze nie ma)
created: 2026-12-31
updated: 2026-12-31
branch: agent/20261231-strona-lokalna-ilawa
base: main (b18919f)
sha: — (gałąź zawiera tylko tę kartę)
---

# T-20261231-010 — Strona lokalna Iławy

Zlecenie: właściciel 31.12.2026 w wątku projektu, „Tak” na pytanie „Czy mam przygotować plan zmian i kartę zadania
dla strony lokalnej Iławy?”. Ta karta to plan. Budowa strony zaczyna się dopiero po osobnej zgodzie właściciela
(nowa podstrona: macierz autonomii w `docs/jak-pracujemy.md`). Scala właściciel, wydanie za osobną zgodą.

## Po co

- Odczyt właściciela z 31.12.2026 (telefon, Google, zapytanie „ai ilawa”): 1. i 3. miejsce lokalny serwis wiadomości,
  2. miejsce strona miejska firmy spoza Iławy; REVAGY nie ma w pierwszych trzech wynikach.
- REVAGY ma siedzibę w Iławie (`src/config/marka.mjs`, D-007, D-014), a wizyta robocza u klienta jest częścią każdego
  audytu (D-052, D-061). Strona lokalna opisuje fakt, nie udaje oddziału.
- Odczyt pokazuje ranking, nie popyt. Liczby wyszukiwań, kliknięć i zapytań ofertowych nie znamy; strona ma to zmierzyć.

## Plan zmian (jeden PR)

| # | Plik | Zmiana |
|---|---|---|
| 1 | `src/pages/automatyzacja-ai-ilawa.astro` (nowy) | Podstrona w `PodstronaLayout`, kierunek A (D-048), scena tytułowa bez filmu, jak `/wycieki-pieniedzy.html` (D-104) |
| 2 | `src/data/uslugi.mjs` | Wpis usługi dla nowej strony (nazwa, opis, rodzaj); bez dopisywania do `KATALOG_OFERT` |
| 3 | `tools/podstrony.json` | Wiersz `{ "plik": "automatyzacja-ai-ilawa.html", "film": null }`; od tego zależy mapa witryny |
| 4 | `tools/rejestr-twierdzen.json` | Tylko jeśli kontrola wskaże liczbę bez źródła; ceny i terminy idą z `src/data/oferta.mjs` |
| 5 | `src/pages/o-revagy.astro`, `src/pages/kontakt.astro` | Po jednym odnośniku do nowej strony (bez linku wewnętrznego strona nie ma jak się zaindeksować) |
| 6 | `tools/lighthouse.json` | Nowa strona do pomiaru w CI |
| 7 | `kono-state/decisions/REJESTR_DECYZJI_BIZNESOWYCH.md` | Propozycja wpisu D-115 (niżej); merge właściciela = zgoda (D-069) |
| 8 | ta karta | Status, PR, SHA, wyniki kontroli |

Bez zmian: strona główna i jej katalog ofert (D-089), menu i stopka (D-064, D-098), `src/config/marka.mjs`,
ceny i oferta, biała lista nazw systemów, serwer i nginx.

## Treść strony (szkic układu; pełny tekst do zatwierdzenia przed budową)

1. Scena: H1 „Automatyzacja i AI dla firm w Iławie”, akapit: REVAGY działa od 2021 r. i ma siedzibę w Iławie, pierwsza rozmowa
   i wizyta robocza na miejscu.
2. Co robimy: 4–6 krótkich pozycji z odnośnikami do istniejących stron usług (bez powtarzania ich treści).
3. Jak zaczynamy: konsultacja jednego procesu → audyt z wizytą → wdrożenie po stałej cenie (D-019, D-041, D-061);
   kwoty wyłącznie z `src/data/oferta.mjs`.
4. Wdrożenia: 2–3 istniejące opisy z `src/data/dowody.mjs` z komponentem ujawnienia (D-034, D-055); bez nowych liczb.
5. Lokalnie: dla kogo w Iławie i powiecie (branże bez liczb i bez nazw firm), dojazd na audyt.
6. Pytania: czy pracujemy tylko w Iławie (nie, cała Polska), czy przyjedziemy do firmy, ile kosztuje start,
   co z danymi (odnośnik do `/dane-i-bezpieczenstwo.html`).
7. Blok konwersji jak na pozostałych podstronach.

Zasady treści: bez nazw własnych systemów (D-018, D-033), bez progu wielkości firmy (D-110), bez nazw klientów
i liczb spoza `dowody.mjs` (D-034), bez statystyk o Iławie bez źródła (PRODUCT.md, zasada 2), bez opinii.
Test zamiany miasta: po podmianie „Iława” na inne miasto tekst ma przestać być prawdziwy.

## Propozycja wpisu D-115 (do decyzji właściciela)

Strona lokalna Iławy: (1) nowa strona `/automatyzacja-ai-ilawa.html` w układzie podstrony (kierunek A, bez filmu);
(2) słowo „AI” w tytule i H1 jako kategoria, tak jak w etykiecie hero z D-110 (odstępstwo od zasady tonu nr 4
tylko dla tej strony); (3) treść opisuje realną siedzibę i wizytę roboczą, bez fikcyjnych oddziałów, opinii
i statystyk bez źródła; (4) odnośniki tylko z `/o-revagy.html` i `/kontakt.html`; menu, stopka, strona główna
i jej katalog ofert bez zmian; (5) kolejne strony miejscowości wymagają osobnej decyzji; generator stron miejskich
pozostaje wstrzymany.

## Pytania do właściciela (domyślne odpowiedzi w nawiasach)

1. Adres i tytuł: `/automatyzacja-ai-ilawa.html`, „Automatyzacja i AI dla firm w Iławie | REVAGY” (tak).
2. „AI” w tytule i H1 mimo zasady tonu nr 4 (tak, tylko ta strona).
3. Adres siedziby w treści strony, poza stopką (nie; zostaje w stopce i danych strukturalnych).
4. Odnośniki z `/o-revagy.html` i `/kontakt.html` (tak).
5. Które opisy wdrożeń pokazać (domyślnie `umowy-bez-przepisywania`, `raport-zarzadu-z-kilku-zrodel`, `raport-zmianowy-w-zakladzie`).

## Kontrole przed PR

`npm run build`, `npm run check:dist`, `npm run test:tools`, `npm run typecheck`, `npm run lint` na Linuksie
w izolowanym środowisku sesji. Wynik wpiszę tutaj dopiero po przebiegu; pełne CI (test przeglądarkowy, formularz,
Lighthouse) biegnie na PR.

## Pomiar po wydaniu (wydanie robi właściciel)

- 4 tygodnie: strona zaindeksowana (inspekcja adresu w GSC).
- 8 tygodni: wyświetlenia i pozycja dla zapytań z „Iława” w GSC; brak wyświetleń = stop dla kierunku lokalnego.
- 12 tygodni: zapytania ofertowe z pierwszym wejściem na tę stronę (pola pierwszego wejścia w CRM).
- Kolejne miejscowości dopiero po wyświetleniach i kliknięciach z tej strony; lista należy do właściciela.

## Poza zakresem

Lubawa i inne miejscowości, generator stron miejskich, profil firmy w Google (D-088), pilotaż pSEO „koszt i scenariusz
procesu”, zmiany na serwerze.

## Nakład

5–8 godzin: tekst, strona, kontrole, PR.

## Wycofanie

Revert PR. Bez zmian danych i serwera; przekierowanie niepotrzebne, dopóki strona nie zbierze ruchu.
