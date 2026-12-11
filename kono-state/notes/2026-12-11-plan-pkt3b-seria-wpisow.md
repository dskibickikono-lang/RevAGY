# Punkt 3b: kolejna seria wpisów /wiedza/ — plan do akceptacji (karta T-20261211-040)

Stan: 11.12.2026, `main` = `e0c5b99` (strona = `7c3fb87`, na produkcji). Plan bez kodu (reguła 8): ten PR zmienia tylko
`kono-state/`. Wpisy powstają dopiero po zgodzie właściciela, każdy przez PR, publikacja = merge właściciela
(D-065 pkt 10). Pakiet faktów i dane Search Console nie trafiają do repo.

## 1. Stan wejściowy

| Hub | Wpisy | Usługa (filar komercyjny) | Temat z opisu huba bez wpisu |
|---|---|---|---|
| Finanse | 3 | `/finanse.html` | **uzgodnienia z bankiem** (wstęp i meta huba) |
| Sprzedaż | 3 | `/sprzedaz.html` | **szybsze oferty** (meta huba) |
| Kadry i płace | 3 | `/kadry-i-place.html` | — |
| Produkcja i logistyka | 3 | `/produkcja-i-logistyka.html` | **raporty zmianowe** (meta huba) |
| Integracje i agenci AI | 3 | `/integracja-systemow.html`, `/agenci-ai.html` | **agent AI** (żaden wpis nie ma `usluga: /agenci-ai.html`) |
| Dane i bezpieczeństwo | 3 | `/dane-i-bezpieczenstwo.html` | — |
| Automatyzacja procesów | 3 | `/dla-firm.html` | — |

- 21 opublikowanych wpisów, 7 z 7 hubów indeksowanych (próg 3 wpisy, D-065 pkt 4). Brakujących hubów nie ma;
  luki są tematyczne: 4 hasła obiecane w opisach hubów nie mają wpisu (kolumna 4).
- `/agenci-ai.html` pokazuje w bloku „Poradniki do tego tematu” tylko wpisy klastra o integracjach; żaden nie jest o
  agentach.
- Search Console: blog jest w indeksie od 05.12 (pierwsze wpisy), dane za krótkie na dobór fraz (audyt SEO, poz. 20:
  przegląd po 8–12 tygodniach). Frazy poniżej wynikają z mapy fraz audytu (`audyt-seo.md` 3.1) i luk hubów, bez wolumenów.
- Sekcja „Z bloga” na głównej ma stałą listę (D-074): nowe wpisy jej nie zmieniają. Zmiana listy = osobna decyzja.

## 2. Proponowane wpisy (9)

Wspólne zasady: segment 50–250 osób (D-044, D-071), tylko kategorie systemów (D-033, D-018; nazwy wyłącznie z białej
listy D-070, a we wpisach nie są dopuszczone wcale), autor REVAGY (D-062), bez RPA w ofercie (D-062), bez liczb
bez wiersza rejestru twierdzeń, tematy prawne ze źródłem urzędowym i datą stanu (`temaPrawny`, `zrodla`).

| # | Tytuł roboczy | Hub (wpisy po) | Fraza główna | Intencja | `usluga` | `powiazane` (opublikowane) | Uwagi |
|---|---|---|---|---|---|---|---|
| 1 | Uzgodnienia bankowe bez ręcznego parowania wyciągu z rozrachunkami | Finanse (4) | automatyzacja uzgodnień bankowych | informacyjna | `/finanse.html` | obieg-faktur-kosztowych, windykacja-bez-psucia-relacji, crm-i-program-ksiegowy | fraza o średniej szansie w audycie; domyka obietnicę huba |
| 2 | Oferta z danych CRM bez kopiowania: cennik, rabaty i akceptacja | Sprzedaż (4) | automatyzacja przygotowania ofert | informacyjna | `/sprzedaz.html` | lead-z-formularza-w-crm, crm-i-program-ksiegowy, raport-sprzedazy-z-crm | Agent Ofert (D-063) tylko jakościowo, bez liczb |
| 3 | Offboarding pracownika: dostępy, sprzęt i rozliczenie bez zgubionych kroków | Kadry i płace (4) | offboarding pracownika | informacyjna | `/kadry-i-place.html` | onboarding-pracownika, umowy-i-aneksy-do-kadr, polityka-ai-w-firmie | lustro wpisu o onboardingu; lista kontrolna |
| 4 | Agent AI w back office: co robi sam, a co czeka na akceptację | Integracje i agenci AI (4) | agent AI w firmie | porównawcza | `/agenci-ai.html` | jak-ai-laczy-sie-z-systemami, porownanie-rozwiazan, ai-a-rodo | **pierwszy wpis usługi `/agenci-ai.html`**; zgodnie z D-063 (model a dane, progi, dziennik) |
| 5 | API, plik czy baza danych: jak wybrać drogę połączenia systemów | Integracje i agenci AI (5) | integracja systemów przez API | informacyjna | `/integracja-systemow.html` | porownanie-rozwiazan, jak-ai-laczy-sie-z-systemami, zamowienia-z-maila-do-erp | drogi połączenia jak w D-070, bez nazw systemów |
| 6 | Umowa powierzenia z wykonawcą automatyzacji: co sprawdzić przed podpisem | Dane i bezpieczeństwo (4) | umowa powierzenia przetwarzania danych | informacyjna | `/dane-i-bezpieczenstwo.html` | ai-a-rodo, polityka-ai-w-firmie, ai-act-w-firmie | `temaPrawny: true`, źródła: RODO art. 28 (EUR-Lex), UODO; inny kąt niż wpis o AI i RODO |
| 7 | Co przygotować przed wdrożeniem automatyzacji: dostępy, osoba po Twojej stronie, dane testowe | Automatyzacja procesów (4) | przygotowanie do wdrożenia automatyzacji | transakcyjna | `/dla-firm.html` | jak-wybrac-pierwszy-proces, ile-kosztuje-audyt-automatyzacji, raport-zarzadczy-bez-recznego-skladania | „14 dni roboczych od dostępu” (D-025) tylko z wierszem rejestru dla tej strony |
| 8 | Utrzymanie automatyzacji: co się dzieje, gdy zmieni się system albo proces | Automatyzacja procesów (5) | utrzymanie automatyzacji procesów | informacyjna | `/dla-firm.html` | porownanie-rozwiazan, ile-kosztuje-audyt-automatyzacji, jak-wybrac-pierwszy-proces | bez kwot opieki (D-072 tylko na `/dla-firm.html`); odsyłacz do pakietów |
| 9* | Raport zmianowy z produkcji bez przepisywania z kartek | Produkcja i logistyka (4) | raport zmianowy produkcja | informacyjna | `/produkcja-i-logistyka.html` | arkusz-jako-system-w-produkcji, dokumenty-wysylkowe-bez-przepisywania, raport-zarzadczy-bez-recznego-skladania | opcjonalny: tor produkcji jest „później” (D-042); domyka obietnicę huba |

Po serii (z 9): Finanse 4, Sprzedaż 4, Kadry 4, Produkcja 4, Integracje 5, Dane 4, Automatyzacja 5 = 30 wpisów,
mapa strony 42 → 51 adresów. Bez wpisu 9: 29 wpisów, 50 adresów.

Odrzucone, żeby nie konkurować z własnymi stronami: „RPA czy integracja API” (frazę obsługuje `porownanie-rozwiazan`,
a D-062 wyklucza RPA z oferty), „zwrot z automatyzacji” (obsługuje `koszt-recznego-przepisywania-danych`), osobny wpis
o KSeF dla faktur sprzedażowych (wymaga aktualnego stanu prawnego; do następnej serii).

## 3. Linkowanie wewnętrzne

- Nowy wpis → 3 opublikowane wpisy (`powiazane`) + przycisk huba do usługi + w treści 1–2 linki kontekstowe do
  podstrony usługi. Nie dajemy w `powiazane` wpisu `koszt-recznego-przepisywania-danych` (cyfra „4,33” w opisie
  wymagałaby wiersza rejestru dla nowej strony).
- Linki zwrotne: w tym samym PR co nowy wpis zmieniam `powiazane` jednego starszego wpisu z tego samego huba
  (1 → 6, 2 → 4 w lead-z-formularza, 3 → onboarding, 4 → jak-ai-laczy-sie, 6 → ai-a-rodo, 7 → jak-wybrac,
  9 → arkusz). Zmiana tylko pola `powiazane` (2–3 pozycje), bez treści.
- Wpis 4 linkuje w treści do `/agenci-ai.html` (to strona usługi, nie główna). Strona główna bez zmian: jedyny link do
  `/agenci-ai.html` w `<main>` zostaje (D-060), sekcja „Z bloga” bez zmian (D-074).
- Opisy hubów (`src/lib/wiedza/klastry.mjs`) nie wymagają zmian: wpisy 1, 2 i 9 domykają to, co już obiecują.

## 4. Wykonanie po zgodzie

- 4 PR-y, każdy od `main`, gałęzie `agent/pkt3b-wpisy-*`: A (1 + 2), B (3 + 6), C (4 + 5), D (7 + 8 [+ 9]).
  Każdy z obrazem OG (`public/assets/img/wiedza/<slug>.jpg`) i ewentualnymi wierszami rejestru twierdzeń w opisie PR.
- Wiersze rejestru twierdzeń (`tools/rejestr-twierdzen.json`) są poza zakresem tego wątku: jeśli wpis ich wymaga (wpis 7), zgłaszam to
  koordynatorowi albo piszę zdanie bez liczby.
- Testy przed każdym PR na Linuksie: build, `check:dist`, `test:tools`, smoke; merge i wydanie robi właściciel.

## 5. Pytania do właściciela

1. Lista 1–8 tak / poprawki?
2. Wpis 9 (produkcja) teraz czy później?
3. Linki zwrotne (zmiana `powiazane` w 7 starszych wpisach) tak / nie?
