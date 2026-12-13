# Plan poprawek po recenzji zewnętrznego agenta (6 punktów)

Karta: `T-20261212-040`. Stan sprawdzony na `main` 2a6cf18 (12.12.2026). Produkcja jeszcze bez zmian z 12.12
(wydanie trwa w osobnym wątku). Dokument to TYLKO plan: kod rusza po akceptacji właściciela (reguła 8).

## 1. Weryfikacja recenzji

| # | Zarzut agenta | Werdykt | Dowód na main |
|---|---|---|---|
| 1 | Agent może czytać, nie może zgłosić | **prawda** | `integrations/agentic-web.mjs:540` karta agenta: „statyczny katalog tylko do odczytu, bez punktu końcowego”. Formularz (`public/assets/js/kontakt.js`) wymaga Turnstile, czyli człowieka. |
| 2 | Główna „wycena po audycie”, dane „cena od” | **naprawione na main** (D-076) | kafle `#pakiety` mają kwoty „od” z `src/data/oferta.mjs`. Na revagy.pl zniknie po wydaniu. |
| 3 | „Cztery wdrożenia” vs 6 w case-studies.json | **prawda, ale przyczyna inna niż myśli agent** | `src/data/dowody.mjs` ma **9** opisów na 4 podstronach (/wdrozenia 4, /sprzedaz 4, /integracja-systemow 2, /produkcja-i-logistyka 1, z powtórzeniami). `zbudujWdrozenia()` (`agentic-web.mjs:511`) wycina 3 anonimowe opisy (same `null`), więc JSON ma 6. „Cztery” na głównej (`index.astro:381`) i /wdrozenia (`wdrozenia.astro:64–179`) dotyczy jednej podstrony (D-020) i jest prawdą. JSON nie podaje ani strony, ani tytułu, ani wyniku opisu. |
| 3b | Dowody skupione w jednej grupie | **prawda** | 5 z 6 opisów w JSON = Grupa KONO (jawnie, D-055). Jedyny niezależny: HR KADRA. Nowe dowody wpisuje tylko właściciel (D-034). |
| 4 | Zwrot za audyt schowany w JSON | **częściowo** | Brzmienie nowe (D-077) jest w facts.json i na /dla-firm (FAQ `:49`, kroki `:131`). FAQ głównej „Ile kosztuje audyt?” (`index.astro:63`) nie mówi o zwrocie. Kafle pakietów też nie. |
| 5 | Tarcie CTA, brak kalendarza | **prawda** | `kontakt.astro:23` i `index.astro:567`: „Napisz do nas ze służbowej skrzynki. Wrócimy z terminem”. Brak wyboru terminu. |
| 6 | Brak segmentu 50–250 w hero | **prawda** | hero `index.astro:103–104`: „Automatyzacja i AI dla firm B2B”. 50–250 tylko w sekcji bloga (`:550`), formularzu i JSON-LD. |

## 2. Decyzje właściciela (przed kodem)

Każda decyzja z rekomendacją. Punkty 4 i 6 zmieniają tekst strony głównej, więc potrzebują wyjątku od D-015
(nowy wiersz rejestru, jak D-074/D-076) i deklaracji w `tools/etapy/strona-glowna.json` (D-068).

**R1. Maszynowe zgłoszenie (pkt 1)**
- **A — przekazanie do człowieka (rekomendacja):** karta agenta, OpenAPI i `llms.txt` opisują akcję „przygotuj
  zgłoszenie”: agent składa link `https://revagy.pl/kontakt.html?temat=audyt&wielkosc=50-250&proces=<opis>`,
  formularz otwiera się wypełniony, użytkownik sam klika „Wyślij” (Turnstile, informacja RODO bez zmian).
  Zero nowej powierzchni ataku, bez zmian w bramce. Agent „umawia” za wiedzą człowieka.
- B — punkt `POST` w forms-gateway (`lead.agent.v1`) bez Turnstile, z potwierdzeniem e-mailem (lead aktywny
  dopiero po kliknięciu), limitem na IP i domenę, nową wersją informacji RODO. Zmiana w drugim repo, w Attio
  i na serwerze; ryzyko spamu. Sensowne jako etap 2 po pomiarze A.
- C — serwer MCP z narzędziem zgłoszenia. Za wcześnie; to samo ryzyko co B.

**R2. Wybór terminu (pkt 5)**
- **A — strona rezerwacji Google Calendar (rekomendacja):** Google Workspace już jest odbiorcą danych w
  informacji RODO. Link „Wybierz termin” na /kontakt i w podziękowaniu po wysłaniu formularza (najpierw lead do
  Attio, potem slot). Link na zewnątrz, bez iframe, więc bez zmian CSP. Jedna strona rezerwacji jest w Business
  Starter; weryfikacja e-mail gościa i przypomnienia wymagają Business Standard ([Google](https://support.google.com/calendar/answer/11608416)).
  Brak webhooka do Attio: termin widać w kalendarzu, nie w CRM.
- B — Cal.com z webhookiem `BOOKING_CREATED` → bramka → Attio. Pełna automatyzacja, ale nowy podmiot
  przetwarzający, zmiana polityki prywatności i bramki. Status hostingu w UE (cal.eu) jest od 1.11.2026 niejasny
  ([Cal.com Europe](https://cal.com/europe/)), trzeba potwierdzić przed wyborem.
- C — zostaje formularz, tylko krótszy tekst („Odpowiemy w ciągu 1 dnia roboczego z 2–3 terminami”). Wymaga
  zobowiązania czasowego od właściciela.
- Adres strony rezerwacji (właściciel, 13.12.2026 00:02 CET): https://calendar.app.google/E5uMoi8Bxre3qy8Y6. Długość slotu i godziny ustawia właściciel w Kalendarzu Google (25 min jak D-073).

**R3. Liczba wdrożeń (pkt 3)**
- **A — rekomendacja:** strony bez zmian (D-020 „cztery” na /wdrozenia jest prawdą). Naprawiamy warstwę
  maszynową: case-studies.json pokazuje wszystkie 9 opisów, każdy z polami `strona`, `sekcja`, `tytul`, `wynik`;
  anonimowe z `nazwaSpolki: null`. Na górze `liczbaOpisow: 9` i podział na strony. Teksty tytułów i wyników z
  tego, co już jest na stronach, bez nowych liczb.
- B — link na głównej zmienić na „Zobacz opisy wdrożeń” (bez liczby). Drobna zmiana tekstu głównej, do wyboru
  razem z A.
- C — zebrać wszystkie 9 na /wdrozenia. Zmienia D-020; nie polecam teraz.

**R3b. Koncentracja dowodów** — tylko właściciel: 1–2 nowe opisy spoza Grupy KONO ze zgodą na nazwę i liczby
(D-034, D-054). Bez tego kod nic nie zmieni. Ujawnienie D-055 zostaje.

**R4. Zwrot za audyt na głównej (pkt 4)**
- **A — rekomendacja:** w FAQ „Ile kosztuje audyt?” dopisać zdanie z D-077 („Z audytu zrezygnujesz z pełnym
  zwrotem do dnia wizyty roboczej, najpóźniej w ciągu 14 dni od zapłaty.”). FAQPage w JSON-LD bierze to samo.
- B — dodatkowo w zdaniu nad kaflami `#pakiety` (z D-076): „Audyt 1 990 zł netto z pełnym zwrotem do dnia wizyty.”
  Więcej widoczności, kolejna zmiana pikseli głównej.

**R5. Segment w hero (pkt 6)**
- **A — rekomendacja:** chip nad H1: „Automatyzacja i AI dla firm 50–250 osób” zamiast „…dla firm B2B”.
  H1 „Procesy, które robią się same” zostaje. Najmniejsza zmiana pikseli (jedna linia, ta sama długość ±).
- B — dopisać segment w zdaniu pod H1 („…w firmach 50–250 osób…”). Dłuższy akapit, wyższy hero na telefonie.
- C — bez zmian w hero, segment tylko w FAQ i formularzu. Nie rozwiązuje zarzutu.

**R6. Strażnik spójności warstw (wniosek z całej recenzji)** — rekomendacja „tak”: nowy test w `tools/tests/`
porównuje po buildzie te same fakty w HTML, lustrach `.md`, `llms*.txt` i `api-static/*.json` (ceny „od”, kwota
i zwrot audytu, segment, liczby opisów wdrożeń, czas konsultacji). Agent kolegi znalazł to, czego dziś nikt nie
sprawdza automatycznie. Bez nowych zależności.

## 3. Tory pracy (sesje L1, rozłączne zakresy)

| Tor | Gałąź | Wyłączny zakres zapisu | Pkt | Zależy od |
|---|---|---|---|---|
| T0 Rejestr | `agent/recenzja-rejestr` | `kono-state/decisions/REJESTR_DECYZJI_BIZNESOWYCH.md`, `tools/rejestr-twierdzen.json` | wiersze D-080… dla R1–R5; frazy hero/FAQ/kontakt | decyzje R1–R5 |
| T1 Dane maszynowe | `agent/recenzja-dane-maszynowe` | `integrations/agentic-web.mjs`, `src/data/dowody.mjs` (nowe pola `strona/sekcja/tytul/wynik`), `tools/tests/agentic-web*.test.*` | 3 (R3A), 1 (R1A: opis akcji w karcie, OpenAPI, llms) | T0 |
| T2 Strona główna | `agent/recenzja-glowna` | `src/pages/index.astro`, `tools/etapy/strona-glowna.json`, baza zrzutów głównej | 4, 6, zdanie w `#kontakt` (5), opcjonalnie R3B | T0; zdanie kontaktu z T3 |
| T3 Kontakt i termin | `agent/recenzja-kontakt` | `src/pages/kontakt.astro`, `src/components/FormularzKontaktowy.astro`, `public/assets/js/kontakt.js`, `src/config/kontakt.*`, `src/pages/polityka-prywatnosci.astro`, `tools/test-formularz.cjs` | 5 (R2), 1 (R1A: odczyt parametrów `?temat=&wielkosc=&proces=`) | T0; adres rezerwacji od właściciela |
| T4 Spójność | `agent/recenzja-test-spojnosci` | nowy `tools/tests/spojnosc-warstw.test.cjs` | R6 | po T1–T3 (inaczej czerwony) |
| T5 Bramka (tylko R1B lub R2B) | repo `forms-gateway`, osobny wątek | `lead.agent.v1` / webhook Cal.com, Attio | 1, 5 | decyzja + zgoda na wdrożenie |

Kontrakt między T1 i T3 ustalony tu, żeby tory szły równolegle: parametry URL `temat` ∈ wartości
`TEMATY_KONTAKTU`, `wielkosc` ∈ opcje `company_size` (lead.v2), `proces` tekst ≤ 500 znaków, wstawiany do pola
wiadomości jako tekst (bez HTML). Formularz nigdy nie wysyła się sam.

Kolejność: decyzje → T0 (merge właściciel, pierwszy) → T1, T2, T3 równolegle (3 sesje, w limicie) → T4 →
wydanie w osobnym wątku (dosłowna zgoda SSH) → ponowne sprawdzenie revagy.pl metodą agenta kolegi.

## 4. Kryteria odbioru

- Każdy z 6 punktów zamknięty albo z decyzją „nie robimy”, zapisaną w rejestrze lub karcie.
- case-studies.json: 9 opisów, każdy z adresem strony; liczba na /wdrozenia dalej 4 (D-020).
- FAQ głównej i FAQPage w JSON-LD mają zwrot D-077; hero z segmentem; zrzuty głównej różnią się tylko w
  zadeklarowanych sekcjach (`hero`, `#pytania`, `#kontakt`).
- /kontakt: działający link rezerwacji (R2A) i formularz wypełniany z URL; `npm run test:form` zielony.
- Test T4 zielony na buildzie; pełny pytest/CI zielony przed merge (reguła 5).
- Nic na serwerze bez osobnej zgody.

## 5. Ryzyka

- Zmiana tekstu informacji RODO wymaga najpierw nowej wersji w forms-gateway (inaczej 409). R1A i R2A jej nie zmieniają.
- Parametry URL w formularzu: wstawiać przez `value`/`textContent`, nigdy `innerHTML`; limit długości.
- Hero na 320 px: chip dłuższy o kilka znaków, sprawdzić łamanie linii na zrzucie.
- Pkt 2 wygląda na zepsuty na produkcji do czasu wydania: nie odpisywać koledze, że naprawione, zanim wejdzie wydanie.
