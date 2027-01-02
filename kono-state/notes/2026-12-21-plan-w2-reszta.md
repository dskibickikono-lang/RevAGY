# Plan W2 reszta (T-20261221-010), 21.12.2026

Stan na 02.01.2027: issues #313, #323 i #315 są zamknięte; otwarte zostaje tylko #329.

Baza: main d8e0e20. Kolejność: decyzje po jednej, potem kod w jednym PR na zadanie (zakres src/ stron oferty i danych).

## #313 Case study AI RevOps (spółka z Grupy KONO)
- Źródło: prywatne repo projektu (okno 15.08–30.10.2026). Szkic i lista liczb poza repo publicznym.
- Ustalenie z danych: czyste pomiary przed/po są dla leadów z reklam (jeden wlot, kompletność, czas do systemu
  rekrutacyjnego). Czas reakcji B2B, panel kampanii i Content Factory nie mają porównywalnego pomiaru przed/po;
  rekomendacja: bez tych liczb. Wydatki, koszty leada, stawki, budżety, klienci końcowi i osoby: nigdy.
- Kod po zgodzie: wpis w `src/data/dowody.mjs` (dział marketing, slug do ustalenia), strona `/wdrozenia/<slug>.html`
  z szablonu D-099, wiersze w rejestrze twierdzeń dla każdej liczby, `case-studies.json` generuje się sam.
  `/marketing-revops.html` zostaje bez liczb (D-097).
- Poza zakresem L1 (zgoda koordynatora): `tools/rejestr-twierdzen.json` (lub odpowiednik).

## #323 O REVAGY
- `/o-revagy.html` z faktów D-007, D-014, D-019, D-041, D-043, D-052, D-071, D-097; AboutPage; dane firmy z `marka.mjs`.
- Stopka (kolumna „Firma”, `src/config/nawigacja.mjs`) = zmiana D-064/D-015, wymaga zgody i nowego wiersza rejestru.
- Poza zakresem L1: `src/config/nawigacja.mjs`, `tools/podstrony.json`, mapa strony (do potwierdzenia).

## #315 Moduły RevOps
- Procesy już opisane na `/marketing-revops.html` (D-097). Otwarte: pozycja w ofercie (rekomendacja: część Scale,
  cena po audycie, jedno zdanie z odnośnikiem; listy pakietów i główna bez zmian).

## #329 Profil Google
- Jeśli profil założony: adres do `MARKA.profile` (`src/config/marka.mjs`), kontrola NAP. Inaczej czeka.

## Kontrole przed PR
`npm run build`, `check:dist`, `test:tools` na Linuksie (kontener), zrzuty głównej bez różnic.
