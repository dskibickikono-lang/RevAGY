# Nazwy systemów (D-033) i klaster „Agent AI do firmy”: badanie i plan treści

Karta: T-049 · Data: 2026-11-30 · Podstawa: `origin/main` w `/home/kono/work/revagy-t047` (tylko odczyt).
Status: dokument do decyzji właściciela. **D-033 nadal obowiązuje. Na stronie i w repozytorium nic nie zmieniono.**

Oznaczenia źródeł:

- **[R]** plik w repozytorium i numer wiersza (stan `origin/main` na 30.11.2026);
- **[W]** strona w sieci, adres i data sprawdzenia (wszystkie: 30.11.2026);
- **[A]** ustalenie z audytu SEO z 22.11.2026 (`kono-state/notes/audyt-seo.md`, `audyt-seo-zrodla.md`), nie sprawdzane ponownie;
- **[H]** hipoteza albo szacunek agenta, do sprawdzenia.

Ograniczenia metody (przeczytaj najpierw):

- Wyszukiwanie z 30.11.2026 zrobiono narzędziem wyszukiwania agenta. Lokalizacja narzędzia nie jest znana (audyt
  z 22.11 ustalił, że to wyszukiwarka z USA). Kolejność wyników **nie jest pozycją w google.pl**. Wyniki mówią, kto ma
  treść pasującą do frazy, a nie kto jest na pierwszej stronie Google w Polsce.
- **Wolumenów wyszukiwań nie podaję nigdzie.** Nie mam źródła z liczbami. Tam, gdzie piszę o popycie, opisuję intencję
  i sygnały jakościowe: kto zajmuje wyniki, jakiego typu są strony, co piszą klienci w zebranych wypowiedziach.
- Search Console miała na 15.11.2026 w indeksie jedną stronę revagy.pl [A, `audyt-seo.md` rozdz. 7.1]. Nowszych danych
  w repozytorium nie ma, więc żadnej korzyści SEO nie da się dziś zmierzyć. Opisuję ją jakościowo.
- Nie uruchamiałem builda, testów ani Lighthouse (zakaz `npm`/`node` w tym zadaniu). Liczby znaków policzyłem ze źródeł
  `.astro` i z istniejącego katalogu `dist/` w repozytorium.

> **Aktualizacja po T-047 i T-048 (30.11.2026, PR #63 i #64):** kontrola D-033 obejmuje już JSON-LD, stronę główną
> (poza taśmą D-050), kontakt, lustra `*.html.md`, `llms-full.txt` i pliki JSON dla agentów; taśma nie trafia do
> `llms-full.txt` (`data-llms-ignore`); słownik nazw ma 45 pozycji z odmianami. Luki 1 i 2 z rozdz. 1.1 oraz uwaga
> o taśmie w `llms-full.txt` dotyczą stanu sprzed tych zmian. Pozostałe ustalenia są aktualne (karta T-049, sekcja
> „Stan po T-047 i T-048”).

---

## 0. Najważniejsze ustalenia

1. **W repozytorium nie ma ani jednego dowodu wdrożenia z nazwą systemu dostawcy.** Wszystkie dowody są zapisane
   kategoriami („system HR”, „program kadrowo-płacowy”, „CRM”, „komunikator zespołu”). Macierz: Koszyk A (nazwa
   potwierdzona produkcyjnie) — **0 pozycji**; Koszyk B (taśma na stronie głównej) — **20 nazw**; Koszyk C (brak
   dowodu, wykluczone) — **15 pozycji** z badań rynku w repozytorium. Szczegóły w rozdziale 1.3.
2. **Frazy z nazwami systemów, które mają intencję wdrożeniową, zajmują producenci i firmy z gotowymi konektorami.**
   Na „integracja Comarch Optima z CRM” odpowiadają producent systemu, producenci CRM z gotową integracją i integratorzy
   z cennikami. REVAGY nie ma tu dziś czego pokazać poza ogólną metodą (rozdział 1.2).
3. **Rekomendacja: Wariant 0 teraz (D-033 bez zmian), Wariant 1 warunkowo** — dopiero gdy właściciel potwierdzi na
   piśmie co najmniej kilka pozycji z Koszyka B. Wariant 2 (tabele kompatybilności na stronach usług) nie teraz.
4. **Lead Engine z D-053 nie jest opisany na stronie ani w `src/data/dowody.mjs`.** Jest tylko w rejestrze decyzji
   (`REJESTR_DECYZJI_BIZNESOWYCH.md:63`) i w karcie T-032 (`T-032-etap-9-sprzedaz.md:144–145`), z zapowiedzią
   „w ramach osobnego etapu”. Nie ma też wierszy w rejestrze twierdzeń. Podstrona `/agenci-ai.html` może się na nim
   opierać dopiero po dopisaniu twierdzeń ze statusem „potwierdzone”.
5. **Na stronie `/agenci-ai.html` nie da się dziś odpowiedzieć na pytanie, czy dane klienta przetwarzają modele AI
   i gdzie.** Pole `aiNaDanychKlienta` w `src/data/bezpieczenstwo.mjs:15` jest `null`. To warunek wstępny strony
   o agentach (decyzja 5).
6. **Rynek fraz „agent AI do firmy” i „audyt automatyzacji cena” zmienił się od 22.11.2026.** Wyniki z 30.11 to w dużej
   części strony usługowe małych polskich agencji; kilka z nich podaje jawną cenę audytu (od 1 490 zł netto do kilkunastu
   tysięcy). Wniosek z audytu SEO, że jawna cena 1 990 zł wyróżnia REVAGY [A, rozdz. 3.3], jest dziś słabszy.
7. **L13 dotyczy więcej stron, niż wskazał audyt:** poza `finanse` (tytuł 74, opis 163) i `integracja-systemow`
   (opis 183) limit przekraczają też `kadry-i-place` (opis 179) i `sprzedaz` (tytuł 68). Propozycje w rozdziale 4.

---

## 1. Nazwy systemów a D-033

### 1.1 Stan dziś: decyzje, egzekwowanie, luki

| Element | Treść | Źródło |
|---|---|---|
| D-018 | Nazw własnych systemów nie ma w nagłówkach ani w opisach wdrożeń. | [R] `REJESTR_DECYZJI_BIZNESOWYCH.md:28` |
| D-033 | Na stronie tylko kategorie („system ERP”, „system HR”, „program kadrowo-płacowy”); dotyczy też FAQ i tabel technicznych. | [R] `REJESTR…:43` |
| D-050 | Taśma systemów na stronie głównej zostaje jako wyjątek; D-018 i D-033 obowiązują na podstronach, w nagłówkach i opisach wdrożeń. | [R] `REJESTR…:60` |
| Wyjątek KSeF | System państwowy, dopuszczony na podstronach (zlecenie etapu 8). | [R] `tools/nazwy-systemow.json:7–13`, `T-021-etap-8-finanse.md` (Ustalenia) |
| Lista nazw | 20 nazw, przepisanych z taśmy strony głównej. | [R] `tools/nazwy-systemow.json:3–6` |
| Kontrola | `sprawdzStrone` szuka nazw (całe słowa, bez względu na wielkość liter) w `<title>`, opisie, `og:*`, `twitter:*`, w tekście i atrybutach `<main>`. | [R] `tools/lib/tresc.cjs:181–200` |
| Zakres kontroli | Tylko strony z `tools/podstrony.json` (10 podstron); bez strony głównej, kontaktu i polityki. | [R] `tools/podstrony.json`, `tools/check-tresc.cjs:62–68` |

Trzy luki, które warto znać przed każdą zmianą D-033:

1. **JSON-LD nie jest sprawdzany.** Opis filmu albo usługi z nazwą systemu przejdzie kontrolę i trafi do `VideoObject`
   lub `Service` [R] `kono-state/notes/audyt-kodu.md:107` (pozycja T-06).
2. **`llms-full.txt` już zawiera nazwy z taśmy.** Plik powstaje z `<main>` stron, w tym strony głównej, więc lista
   z taśmy jest w nim jako zwykła lista (`dist/llms-full.txt:235` i dalej, build lokalny w repozytorium). D-050 to
   dopuszcza pośrednio, ale żadna decyzja nie mówi wprost o plikach maszynowych. W zleceniu tej karty D-033 obejmuje
   „pliki maszynowe”; w rejestrze decyzji takiego zapisu nie ma (decyzja 9).
3. **Taśma składa twierdzenie bez dowodu.** Atrybut taśmy brzmi „Przykładowe systemy, z którymi integrujemy”
   [R] `src/pages/index.astro:364`. Żadna z 20 nazw nie ma w repozytorium dowodu wdrożenia (rozdział 1.3). Ryzyko już
   dziś istnieje, niezależnie od wyboru wariantu. Taśma pokazuje nazwy jako tekst (`<li>`), nie logotypy.

Na plus: FAQ na stronie integracji mówi wprost „Czy jesteście partnerem dostawców tych systemów? Nie. Pracujemy na
dokumentacji i dostępach klienta.” [R] `src/pages/integracja-systemow.astro:37–38`. Każdy wariant musi to zdanie
zachować.

### 1.2 Frazy z nazwami systemów według intencji kupującego (firma 50–250 osób)

Kupujący, o którego chodzi (D-044, persony P1–P3 z `komunikacja-i-oferta.md` rozdz. 2): właściciel albo dyrektor
finansowy, kadrowa, główna księgowa. Nazwy systemów pojawiają się w ich własnych słowach, kiedy opisują problem
z połączeniem. Przykłady z kwerendy z 22.11.2026, każdy z adresem źródła w repozytorium
(`kono-state/notes/komunikacja-i-oferta/kwerenda/quotes.csv`):

- Q008: zewnętrzny CRM podpięty do programu ERP „do niczego się nie nadaje”, firma nie chce wydawać na prace programistyczne;
- Q118: kilkaset osób na zleceniach, godziny wpisywane ręcznie do programu kadrowo-płacowego, pytanie o import z arkusza;
- Q120: brak importu premii miesięcznych do programu kadrowo-płacowego, „wszystko klepałam ręcznie”;
- Q109: specyfikacje przerabiane ręcznie na format importu do programu handlowego;
- Q015: bank bez integracji API z programem księgowym.

To jest sygnał jakościowy, nie miara popytu: skargi nie dowodzą gotowości do zapłaty [R] `komunikacja-i-oferta.md` rozdz. 7.

| Grupa | Przykładowe frazy | Intencja | Kto zajmuje wyniki (30.11.2026) | Szansa dla REVAGY | Ryzyko |
|---|---|---|---|---|---|
| G1. Licencja i cennik producenta | „enova365 cena licencji”, „cennik [program ERP]”, „[program] abonament” | Zakup oprogramowania | Partnerzy producenta i sprzedawcy licencji: enology.pl (przedstawia się jako „Złoty Partner”), aprosystem.pl, kluczesoft.pl, erpartner.pl, ekspert.biz oraz strona producenta enova.pl [W] | **Żadna.** REVAGY nie sprzedaje licencji. | Ruch bez wartości; na stronie obok partnerów producenta REVAGY wygląda jak jeden z nich (sugestia partnerstwa). |
| G2. Logowanie, pomoc, instrukcja producenta | „[program] logowanie”, „[program] import czasu pracy z Excela” | Samodzielna obsługa programu | Na frazę o imporcie godzin: dokumentacja producenta (pomoc.comarch.pl, kilka wersji), pomoc dostawcy systemu HR (hrnest.pl), płatny dodatek do importu (yosi.pl) [W]. Frazy „logowanie” nie sprawdzałem; zakładam, że prowadzi do stron producentów [H]. | **Niska.** Instrukcja producenta odpowiada lepiej niż ktokolwiek z zewnątrz. Sygnał bólu jest prawdziwy (Q118, Q120). | Oczekiwanie wsparcia technicznego od REVAGY; treść starzeje się z każdą wersją programu. |
| G3. Integracja: nazwa ↔ kategoria albo nazwa ↔ nazwa | „integracja [program ERP] z CRM”, „[program kadrowo-płacowy] import godzin z systemu HR”, „[CRM] integracja z [program ERP]” | **Wdrożeniowa i zakupowa** | Na „integracja Comarch Optima z CRM”: strona modułu producenta (comarch.pl), producenci CRM z gotową integracją (synergiuscrm.pl, itcube.pl, aurabusiness.pl), integratorzy z widełkami cen (devesol.pl: prosta integracja 5 000–10 000 zł, dwustronna 10 000–20 000 zł), poradnik powercrm.pro, platforma integracyjna alumio.com [W] | **Średnia, ale dziś nieosiągalna.** To najlepsza intencja z całej listy, tylko że REVAGY nie ma dowodu wdrożenia dla żadnej nazwy. Konkurenci pokazują gotowe konektory, lata pracy z danym systemem i ceny. | Twierdzenie bez dowodu („integrujemy”); sugestia partnerstwa; szczegóły zależne od wersji i licencji (np. dodatek API płatny osobno [W] aprosystem.pl/cennik-enova, powercrm.pro) — błąd w opisie wersji to błąd merytoryczny na stronie. |
| G4. KSeF z ERP albo programem księgowym | „KSeF integracja z ERP”, „KSeF [program księgowy] pobieranie faktur” | Zgodność z przepisami i integracja | comarch.pl/erp/ksef, ey.com, symfonia.pl (blog), streamsoftkrakow.pl, docway.pl, amavat.pl, ksefgpt.pl, biuro rachunkowe z partnerem IT (ekoconsultant.pl) [W] | **Niska–średnia.** KSeF wolno nazwać (wyjątek T-021), ale w repozytorium nie ma wdrożenia z KSeF. Strona finansów mówi tylko, że drogę ustalamy w audycie [R] `src/pages/finanse.astro:22–23`. | Wysokie: twierdzenia o zgodności z przepisami; producenci ERP mają własne moduły KSeF. |
| G5. Te same potrzeby bez nazw (kategorie) | „integracja systemu HR z programem kadrowo-płacowym”, „ręczne przepisywanie danych między systemami” | Problem, szukanie wykonawcy albo metody | Na pierwszą frazę: producenci systemów HR o własnych integracjach i portal kadrowy [A, `audyt-seo-zrodla.md` fraza 7]. Na drugą 30.11: poradniki agencji z kalkulacjami (codebright.pl, algorcomp.pl, pavenow.io, stackpilot.pl, dchouse.pl) [W] | **Najwyższa przy dzisiejszych dowodach.** Ta sama intencja co G3, ale bez potrzeby dowodu dla konkretnej nazwy. Podstrony już istnieją. | Niskie. Na drugiej frazie luka z 22.11 zmalała: są polskie poradniki. |

Wniosek: z pięciu grup tylko G3 ma intencję, na której REVAGY by zarabiało, a do niej brakuje dowodów. G1 i G2 są dla
REVAGY bezwartościowe albo szkodliwe. G4 wymaga najpierw wdrożenia z KSeF. G5 obsługują dzisiejsze podstrony.

### 1.3 Macierz potwierdzenia kompetencji

**Koszyk A — potwierdzone produkcyjnie w repozytorium.** Nazwy: **0.** Każdy dowód w repozytorium jest zapisany
kategorią, zgodnie z D-033, albo nie podaje systemów wcale. Uczciwie wypisuję, co jest potwierdzone na poziomie
kategorii, bo to jest materiał dla Wariantu 0 i dla strony o agentach:

| # | Co połączono (kategoria) | Droga | Stan | Dowód |
|---|---|---|---|---|
| A-k1 | Aplikacja do podpisu umów na tablecie → system HR → program kadrowo-płacowy | API, API, wymiana plików | produkcja, wyniki z metodą pomiaru | [R] `src/data/dowody.mjs:27–30`; rejestr `is-agencja-12-godzin`, `is-agencja-90-procent-korekt`, `is-agencja-10-minut-3-dni` |
| A-k2 | Raport zarządu z kilku źródeł (raport dzienny, arkusz operacyjny) | nie podano | produkcja, metoda pomiaru | [R] `src/data/dowody.mjs:37–53` (`szczegolyTechniczne: null`); rejestr `wd-raport-6-godzin-do-zera` |
| A-k3 | Pilotaż w produkcji: raport produkcyjno-magazynowy | nie podano | pilotaż, wynik z metodą | [R] `src/data/dowody.mjs:55–71`; kategorie systemów puste: `src/data/oferta.mjs:48` (`kategorieSystemowPilotazu: null`) |
| A-k4 | Formularze na stronie, arkusz z podziałem regionów, CRM, powiadomienia SMS i e-mail | nie podano | produkcja | [R] `src/pages/sprzedaz.astro:202`; rejestr `sp-wd-zapytania-polaczylismy` |
| A-k5 | Kalkulator ofertowy, CRM, komunikator zespołu, generator PDF; agent ofert w komunikatorze | nie podano | produkcja (agent: decyzja właściciela z 23.11) | [R] `sprzedaz.astro:216–222`; `T-032-etap-9-sprzedaz.md:146–149` |
| A-k6 | CRM, komunikator zespołu, zapasowy SMS, pulpit czasu reakcji; agent CRM w komunikatorze | nie podano | produkcja (agent: jw.) | [R] `sprzedaz.astro:230–236`; `T-032…:149` |
| A-k7 | Zgłoszenie kandydata → system rekrutacyjny; alert o zezwoleniach | nie podano | wynik bez opisanej metody | [R] `src/config/filmy.mjs:30`; rejestr `wd-kandydaci-*`, `wd-zezwolenia-*` |
| A-k8 | Lead Engine: ogłoszenia rekrutacyjne w portalach → rejestry publiczne (NIP, REGON, KRS) → CRM i komunikator handlowca | nie podano | „codziennie na produkcji” wg decyzji; **brak na stronie i w rejestrze twierdzeń** | [R] `REJESTR…:63` (D-053); `T-032…:145` |

Dodatkowo FAQ integracji mówi, że łączyliśmy „systemy HR, programy kadrowo-płacowe, systemy sprzedażowe i programy
księgowe” [R] `integracja-systemow.astro:33–34`. Dla programów księgowych w `dowody.mjs` nie ma opisu wdrożenia.
Strona finansów sama to przyznaje: „Opis poniżej nie pochodzi z działu finansów” (rejestr `fin-mechanizm-inny-dzial`).
KSeF nie jest w Koszyku A: wolno go nazwać, ale wdrożenia z KSeF repozytorium nie opisuje.

W karcie T-032 są nazwy techniczne (biblioteki i narzędzia, z których zbudowano kalkulator ofertowy) oraz robocze
imiona botów [R] `T-032…:147, :149`. To nie są systemy klienta i nie nadają się na stronę.

**Koszyk B — na taśmie strony głównej (D-050), do potwierdzenia przez właściciela.** 20 nazw
[R] `src/pages/index.astro:366` i `:369`:

| Wiersz taśmy | Nazwy | Rodzaj (kategoria) |
|---|---|---|
| 1 | Pipedrive, HubSpot, Salesforce | CRM |
| 1 | Asana | narzędzie do zadań |
| 1 | Slack, Microsoft 365, Google Workspace | komunikator, pakiet biurowy |
| 1 | n8n, Make | platformy automatyzacji (narzędzia wykonawcy, nie systemy klienta) |
| 1 | Comarch ERP, SAP | ERP |
| 2 | BaseLinker, Shopify, WooCommerce | sprzedaż internetowa |
| 2 | enova365, Subiekt | ERP, program handlowy |
| 2 | Jira, Notion, Teams | zadania, baza wiedzy, komunikator |
| 2 | PostgreSQL | baza danych |

Na taśmie są też „KSeF” (wyjątek) i „REST i webhooki” (to nie nazwy dostawców). „Comarch ERP” to nazwa rodziny
produktów; konkretne programy (np. Optima, XL) są osobnymi nazwami i bez potwierdzenia trafiają do Koszyka C.

Co właściciel musi potwierdzić dla każdej pozycji z B, zanim nazwa trafi gdziekolwiek poza taśmę:

1. czy było wdrożenie produkcyjne (nie test, nie szkolenie), u kogo i kiedy;
2. którą drogą (API, wymiana plików, odczyt z bazy) i w którym kierunku;
3. czy klient zgadza się na wzmiankę „łączyliśmy X” (D-034 dotyczy nazw spółek; tu wystarczy zgoda na sam fakt, bez nazwy spółki);
4. czy nazwa ma zostać na taśmie, jeśli dowodu nie ma (dziś atrybut taśmy mówi „z którymi integrujemy”).

Dla n8n i Make odpowiedź ma inny charakter: to narzędzia, na których REVAGY może budować przepływy, a nie systemy
klienta. Wzmianka o nich na podstronie byłaby deklaracją o warsztacie wykonawcy i łatwo ją odczytać jako powiązanie
z producentem (audyt SEO wymienia katalogi partnerów Make i n8n jako osobną decyzję [A, `audyt-seo.md` rozdz. 5]).

**Koszyk C — brak dowodu w repozytorium, wykluczone.** 15 pozycji, które pojawiają się w badaniach rynku w repozytorium
(kwerenda, audyt SEO), a nie ma ich ani na taśmie, ani w dowodach:

| # | Nazwa | Gdzie w repozytorium | Dlaczego wykluczona |
|---|---|---|---|
| C1 | Symfonia | audyt SEO (konkurent w 9 z 15 fraz); Q071, Q137 | producent i konkurent w wynikach; brak dowodu |
| C2 | Comarch ERP Optima | Q008, Q015, Q030, Q033, Q120 | brak dowodu; nie wynika z „Comarch ERP” na taśmie |
| C3 | Comarch ERP XL | Q097, Q098 | jw. |
| C4 | InsERT Gratyfikant (nexo, GT) | Q117, Q118 | brak dowodu |
| C5 | InsERT Rewizor | Q110, Q112, Q114 | brak dowodu |
| C6 | InsERT nexo (inne moduły) | Q116 | brak dowodu |
| C7 | Wapro (w tym Fakir) | Q009, Q013 | brak dowodu |
| C8 | wFirma | Q092, Q133 | brak dowodu; poza grupą 50–250 |
| C9 | RAKS | Q121 | brak dowodu |
| C10 | Zapier | audyt SEO rozdz. 5; Q078 | narzędzie wykonawcy; katalog partnerów = osobna decyzja |
| C11 | Power Automate | Q016, Q058, Q078 | jw. |
| C12 | UiPath | audyt SEO (wyniki frazy „RPA czy integracja”) | brak dowodu; REVAGY nie deklaruje automatów ekranowych (`src/data/poradniki.mjs:14`, pole `null`) |
| C13 | Microsoft Dynamics 365 | Q046 | brak dowodu |
| C14 | Odoo, Sage | Q035, Q068 | brak dowodu |
| C15 | SALESmanago | Q008 | brak dowodu |

**Zakaz bez wyjątków, niezależnie od wariantu:** żadne zdanie, tabela, odznaka ani dane strukturalne nie mogą sugerować,
że REVAGY jest partnerem, autoryzowanym wdrożeniowcem, certyfikowanym ekspertem ani przedstawicielem producenta. Nie ma
na to dowodu w repozytorium. Strona już mówi „Nie” na pytanie o partnerstwo [R] `integracja-systemow.astro:37–38`.

### 1.4 Nota o znakach towarowych

Stan prawny, w skrócie i bez porady prawnej (agent nie jest prawnikiem; przed Wariantem 1 albo 2 warto, żeby tekst noty
przejrzał prawnik):

- Art. 156 ust. 1 pkt 3 ustawy Prawo własności przemysłowej pozwala używać cudzego zarejestrowanego oznaczenia, „jeżeli
  jest to konieczne dla wskazania przeznaczenia towaru, zwłaszcza gdy chodzi o oferowane części zamienne, akcesoria lub
  usługi” [W] https://www.parp.gov.pl/component/content/article/54109:legalne-uzywanie-cudzych-znakow-towarowych-stan-prawny-i-przykladowe-orzecznictwo.
- Warunek: zgodność z uczciwymi praktykami w przemyśle i handlu [W] https://lexlege.pl/prawo-wlasnosci-przemyslowej/art-156/.
- Użycie informacyjne nie może sugerować powiązania z właścicielem znaku [W] https://rpms.pl/dozwolony-uzytek-znaku-towarowego/.
- Znak słowny w celu informacyjnym jest co do zasady akceptowany; logo (znak graficzny) część sądów uznaje za
  naruszenie [W] PARP, jw.

Wynika z tego dla REVAGY: tylko nazwy słowne, bez logotypów; nazwa tylko tam, gdzie jest potrzebna do opisu, z czym
łączymy; zawsze z notą. Proponowane brzmienie noty (do przeglądu prawnego):

> Nazwy systemów i programów są znakami towarowymi ich właścicieli. Podajemy je tylko po to, żeby wskazać, z jakimi
> systemami łączyliśmy dane. REVAGY nie jest partnerem, autoryzowanym wdrożeniowcem ani przedstawicielem tych firm.

### 1.5 Trzy warianty decyzyjne

| | Wariant 0: D-033 bez zmian | Wariant 1: neutralne wzmianki w poradnikach | Wariant 2: tabele kompatybilności na wybranych podstronach |
|---|---|---|---|
| Co się zmienia | nic | w poradnikach i artykułach porównawczych wolno wymienić nazwę słowną w zdaniu typu „przykład: program kadrowo-płacowy, np. X”, z notą o znakach; bez nagłówków, bez opisów wdrożeń, bez JSON-LD | na stronach usług (np. `integracja-systemow`, `kadry-i-place`) tabela „System — droga łączenia — stan”, tylko dla nazw z białej listy |
| Korzyść SEO (jakościowo) | brak nowych fraz; G5 i frazy problemowe obsługują dzisiejsze podstrony | strona może odpowiadać na pytania, w których klient podaje nazwę (G3 w formie poradnikowej); słaba, bo w G3 dominują producenci i konektory | najsilniejsza z trzech: strona usługi zawiera nazwę obok słowa „integracja”; wciąż przeciw producentom z gotowymi konektorami |
| Ryzyko prawne i wizerunkowe | najniższe; zostaje ryzyko taśmy (rozdz. 1.1, luka 3) | niskie przy nocie i bez logo; średnie, jeśli artykuł zacznie wyglądać na ofertę dla użytkowników danego programu | średnie–wysokie: tabela na stronie usługi czyta się jak lista „obsługiwanych systemów”, czyli deklaracja kompetencji i łatwa sugestia partnerstwa |
| Koszt utrzymania | zerowy | średni: każda wzmianka ma datę przeglądu; nazwy produktów się zmieniają (np. enova → enova365 [W] enology.pl) | wysoki: wersje, licencje API, dodatki płatne osobno [W] aprosystem.pl/cennik-enova, powercrm.pro; tabela musi być prawdziwa w dniu czytania |
| Wymagane dowody | brak | dla każdej nazwy: potwierdzenie właściciela z rozdz. 1.3 (punkty 1–3); dla nazw wymienionych tylko jako przykład kategorii — decyzja, czy wolno bez wdrożenia | jak w W1 oraz droga i kierunek połączenia dla każdego wiersza; wpis w białej liście z numerem decyzji |
| Zmiany w narzędziach | brak (zalecane domknięcie luki T-06 i tak) | biała lista per strona + nota obowiązkowa (format niżej); bez tego artykuł w `tools/podstrony.json` nie przejdzie kontroli, a artykuł poza listą nie będzie kontrolowany wcale | jak W1, plus zakaz nazw poza oznaczoną tabelą, kontrola JSON-LD i decyzja o `llms-full.txt` |
| Rekomendacja | **tak, teraz** | **tak, warunkowo**: po potwierdzeniu co najmniej kilku pozycji z Koszyka B | **nie teraz**; wrócić, gdy będą co najmniej dwa wdrożenia z nazwą potwierdzoną na piśmie i dane z Search Console pokażą zapytania z nazwami |

Uzasadnienie rekomendacji:

- **Dowody decydują, nie frazy.** Koszyk A z nazwą jest pusty. Bez niego każda wzmianka to deklaracja bez pokrycia,
  a zasada „dowód przed tezą” jest dziś najmocniejszą stroną głosu REVAGY [R] `komunikacja-i-oferta.md` rozdz. 3, zasada 9.
- **W G3 REVAGY przegrywa z tymi, którzy mają gotowe konektory.** Producenci CRM z integracją, integratorzy z cennikiem
  i wieloletnią praktyką na danym programie [W] rozdz. 1.2. Mała strona z jedną tabelą nie zmieni tego układu [H].
- **Wariant 1 i 2 wymagają tego samego mechanizmu w narzędziach.** Artykuł dopisany do `tools/podstrony.json` przechodzi
  przez `sprawdzStrone`, która dziś odrzuca każdą nazwę z listy [R] `tools/lib/tresc.cjs:194–199`. Dlatego biała lista
  jest potrzebna już w Wariancie 1; Wariant 2 dokłada tylko miejsca i ostrzejsze reguły.
- **Dane rozstrzygną resztę.** Po 8–12 tygodniach Search Console pokaże, czy ludzie trafiają na revagy.pl z zapytaniami
  zawierającymi nazwy [A, `audyt-seo.md` plan, pkt 20]. Dziś tych danych nie ma.

**Proponowany format białej listy** (rozszerzenie `tools/nazwy-systemow.json`, nowa tablica obok `nazwy` i `wyjatki`):

```json
{
  "dopuszczone": [
    {
      "nazwa": "Przykładowa Nazwa",
      "strony": ["artykul-koszt-przepisywania.html"],
      "miejsca": ["data-nazwy-systemow"],
      "dowod": "opis wdrożenia w src/data/dowody.mjs (klucz) albo pisemne potwierdzenie właściciela z datą",
      "droga": "Interfejs API",
      "decyzja": "D-0xx",
      "przeglad": "2027-03-01"
    }
  ]
}
```

Zasady formatu:

- `nazwa` musi być na liście `nazwy` (biała lista zwalnia nazwę z zakazu na wskazanych stronach, nie dodaje nowej nazwy);
- `strony` to konkretne pliki z `tools/podstrony.json`; `"*"` niedozwolone;
- `miejsca` to atrybut elementu, w którym nazwa może stać; poza takim elementem nazwa dalej jest błędem;
- `dowod`, `droga`, `decyzja` (wzór `D-\d{3}`) i `przeglad` (RRRR-MM-DD) obowiązkowe;
- ta sama para `nazwa` + strona tylko raz.

**Zmiany w `tools/lib/tresc.cjs`, które to wymusi** (opis, bez kodu):

1. Nowa funkcja `sprawdzDopuszczone(dopuszczone, nazwy, wyjatki, plikiPodstron)` obok `sprawdzWyjatki`
   (`tresc.cjs:57–71`): format wpisu, nazwa z listy `nazwy`, brak kolizji z `wyjatki`, strony istniejące, brak `"*"`,
   numer decyzji we wzorze, ostrzeżenie po dacie przeglądu.
2. `sprawdzStrone` (`tresc.cjs:175`) dostaje parametr `dopuszczone`. Dla nazw zwolnionych na danej stronie:
   - nadal błąd w `<title>`, opisie, `og:*`, `twitter:*` (D-018: nagłówki);
   - nadal błąd w `<h1>`–`<h6>` w `<main>` (D-018);
   - nadal błąd wewnątrz komponentu opisu wdrożenia (D-018: opisy wdrożeń) — komponent `OpisWdrozenia` trzeba oznaczyć
     atrybutem, np. `data-opis-wdrozenia`, żeby kontrola mogła go znaleźć;
   - dozwolone tylko wewnątrz elementu z atrybutem z pola `miejsca` (np. `data-nazwy-systemow`);
   - strona z co najmniej jedną dozwoloną nazwą musi mieć element noty (np. `data-nota-znaki`) z niepustym tekstem.
3. Nowa kontrola wartości tekstowych JSON-LD (`<script type="application/ld+json">`) na nazwy z listy, bez wyjątków
   z białej listy. Zamyka lukę T-06 z audytu kodu niezależnie od wariantu.
4. `tools/check-tresc.cjs:45–50`: przekazanie `listaNazw.dopuszczone` i listy plików podstron; opcjonalnie sprawdzenie,
   czy numer z pola `decyzja` występuje w `REJESTR_DECYZJI_BIZNESOWYCH.md`.
5. Testy w `tools/tests/check-tresc.test.cjs`: nazwa w tabeli z atrybutem przechodzi; ta sama nazwa w `h2`, w opisie
   wdrożenia, w tytule, w JSON-LD albo na innej stronie — błąd; brak noty — błąd; wpis z `"*"` — błąd.
6. Decyzja o `integrations/llms-txt.mjs`: albo pomija elementy z atrybutem `data-nazwy-systemow`, albo nazwy trafiają do
   `llms-full.txt` (rozdz. 1.1, luka 2).

---

## 2. Projekt podstrony `/agenci-ai.html`

### 2.1 Frazy i intencja (wyszukiwanie z 30.11.2026)

| Fraza | Kto zajmuje wyniki [W] | Intencja |
|---|---|---|
| agent AI do firmy | strony usługowe i przewodniki polskich agencji i autorów: dokodu.it (strona usługi i artykuł), feuai.pl, algorcomp.pl, fundacjaai.com, agenciai.pl; przewodniki: arturjablonski.com, supremo.pl; ranking platform: wojciechmatula.com; producent: sap.com/poland | mieszana: „co to jest” + „kto wdroży” |
| agenci AI dla firm (wdrożenie) | agenciai.pl, dokodu.it, waspit.pl, avangardo.pl, mojafirma.ai, aigents.pl, 4bsystems.pl, activeai.pl, insideweb.pl | **komercyjna**: strony usług z konsultacją |
| automatyzacja AI w firmie | dokodu.it (przewodnik i strona usługi), jsystems.pl, antonilacki.com, automatyzacjez.ai, microsoft.com, cryps.pl, sagiton.pl, agenciai.pl | mieszana, z przewagą poradników |

Co z tego wynika:

- **Obraz jest inny niż 22.11.2026.** Audyt widział na frazę „agenci AI dla firm” producentów i jedną zagraniczną
  agencję [A, rozdz. 3.1]; 30.11 dominują strony usługowe małych polskich firm. Różnica może wynikać z innego narzędzia
  albo z upływu czasu; tego nie rozstrzygam. Szansa dla nowej strony: **niska–średnia** [H].
- **Kontrola człowieka nie wyróżnia.** Konkurenci piszą o akceptacji człowieka, logach i minimalnych uprawnieniach
  (np. 4bsystems.pl, mojafirma.ai, insideweb.pl, feuai.pl) [W]. Część obiecuje „24/7, bez urlopów, bez błędów”
  (mojafirma.ai), wysokie liczby wdrożeń (dokodu.it) albo „bezpłatny audyt procesów” (avangardo.pl) [W].
- **Co może wyróżnić REVAGY** [H]: (1) opisy działających agentów z dokładnym zakresem: co agent robi, czego nie robi;
  (2) wyniki z opisaną metodą pomiaru (wdrożenie w agencji pracy), czego w wynikach nie widać; (3) uczciwe „kiedy nie
  agent” z odesłaniem do integracji. Warunek: dowody z rozdz. 2.2 domknięte.

### 2.2 Warunki wstępne i sprzeczności do rozstrzygnięcia

1. **Lead Engine (D-053) nie ma na stronie ani w rejestrze twierdzeń.** Zdanie z decyzji właściciela: „System pracuje
   codziennie na produkcji i automatyzuje drogę od ogłoszenia rekrutacyjnego do przekazania zakwalifikowanej firmy
   handlowcowi.” [R] `T-032…:145`. Nie wiadomo z repozytorium: u kogo działa (czy to wewnętrzne narzędzie REVAGY, czy
   wdrożenie u klienta, np. w Grupie KONO — wtedy D-055 i zdanie ujawnienia), czy zawiera elementy AI (decyzja mówi
   o kwalifikacji i routingu, nie o modelu). Bez tego Lead Engine nie powinien być opisywany jako „agent AI”.
2. **`aiNaDanychKlienta` = `null`** [R] `src/data/bezpieczenstwo.mjs:15`. Strona o agentach musi odpowiedzieć, czy dane
   klienta trafiają do modeli AI, do jakiego dostawcy kategorii i na jakiej podstawie. Pytanie FAQ nr 5 niżej omija to
   miejsce i mówi tylko to, co już jest potwierdzone.
3. **Zasada tonu nr 4:** „AI nazywaj po zadaniu, nie po kategorii. Bez »agentów AI« jako obietnicy samej w sobie”
   [R] `komunikacja-i-oferta.md` rozdz. 3. Strona pod frazę „agent AI do firmy” musi tę zasadę obejść uczciwie: fraza
   w tytule i H1, a cała treść opisuje zadania. Projekt niżej tak robi; zmiana zasady to decyzja właściciela.
4. **Agent w agencji pracy** (korespondencja e-mail i komunikator, negocjacje z przedstawicielami) to odpowiedź
   właściciela z 22.11 [R] `komunikacja-i-oferta.md:39`, bez opisu w `dowody.mjs`, bez zgody spółki (D-034). Na stronę
   tylko po zgodzie.
5. **Sprzeczność na stronie sprzedaży:** wstęp sekcji mówi, że „to, co działa w pilotażu, jest tak oznaczone”
   [R] `sprzedaz.astro:191`, a właściciel 23.11 zdjął oznaczenie „w pilotażu” z obu agentów [R] `T-032…:149`. Wiersze
   rejestru dla agentów nadal mają w identyfikatorze słowo „pilotaz” (`sp-wd-oferty-agent-pilotaz`,
   `sp-wd-crm-agent-pilotaz`). Treść jest spójna z decyzją, zdanie wstępu nie. Do poprawy przy okazji.

### 2.3 Tytuł i opis

| Pole | Propozycja | Znaki |
|---|---|---|
| `<title>` | Agent AI do firmy: wdrożenie z kontrolą człowieka \| REVAGY | 58 |
| `<title>` (wariant) | Agent AI do firmy, który oddaje decyzje ludziom \| REVAGY | 56 |
| `meta description` | Agent AI do firmy działa w Waszym CRM i komunikatorze według ustalonych reguł, a decyzje i wyjątki zostają u ludzi. Umów bezpłatną konsultację. | 143 |
| `okruszek` | Agenci AI | — |

Adres: `/agenci-ai.html` (zgodnie z konwencją `.html`, D-038 pozwala agentowi ustalać adresy, ale ta karta niczego nie
tworzy). Forma zwrotu: „Wy”, jak na stronach dla działów i `kadry-i-place` (firmy 50–250 osób).

### 2.4 Drzewo nagłówków i sekcje

```
H1  Agent AI do firmy: pracuje w Waszych systemach, decyzje zostają u ludzi           (#wstep, scena A3)
    lead: Agent AI to program, który dostaje zadanie opisane słowami, na przykład wiadomość handlowca,
          i wykonuje ustalone kroki w Waszym CRM i komunikatorze. Robi tylko to, na co pozwalają reguły
          i uprawnienia. Rozmowa z klientem, cena i akceptacja zostają u Was.
H2  Czym agent różni się od integracji                                                   (#roznica)
    H3  Integracja: stałe reguły, bez modeli AI
    H3  Agent: najpierw rozumie treść, potem wykonuje ustalone kroki
    H3  Kiedy wystarczy integracja
H2  Film: agent zakłada wpis w CRM z wiadomości handlowca                               (#film, miejsce na F9)
H2  Działające agenty: dwa opisy z zespołu handlowego                                    (#wdrozenie)
    H3  Oferta z komunikatora zespołu
    H3  Nowy lead i obsługa CRM z komunikatora
H2  Granice agenta: progi, akceptacja i dziennik                                         (#granice)
    H3  Progi, powyżej których agent pyta człowieka
    H3  Czego agent nie robi
    H3  Dziennik każdego działania
H2  Dane i dostęp                                                                        (#dane)
H2  Jak zaczynamy                                                                        (#kroki)
H2  Pytania o agentów AI                                                                 (#pytania)
H2  Zacznijmy od jednego procesu                                                         (#wezwanie)
```

Treść sekcji i dowody (wyłącznie to, co jest w repozytorium):

| Sekcja | Co mówi | Dowód |
|---|---|---|
| #roznica, H3 „Integracja” | Przenoszenie pól między systemami działa bez modeli AI: reguły i kontrole przed zapisem. | [R] `integracja-systemow.astro:41–42` |
| #roznica, H3 „Kiedy wystarczy integracja” | Gdy pola da się wskazać po nazwie, a reguły zapisać; odesłanie do porównania dróg. | [R] `porownanie-rozwiazan.astro` (#polaczenie, #nie-dla-nas) |
| #wdrozenie, „Oferta z komunikatora” | Handlowiec wpisuje NIP, agent pobiera dane firmy z CRM, pyta o brakujące dane, zapisuje notatkę z parametrami oferty; stawki i warunki podaje handlowiec; agent nic nie wysyła klientowi, PDF wraca do wątku zespołu. | [R] `sprzedaz.astro:221–222`; rejestr `sp-wd-oferty-agent-pilotaz`, `sp-wd-oferty-agent-nie-wysyla` |
| #wdrozenie, „Nowy lead i CRM” | Handlowiec pisze albo nagrywa wiadomość, agent zakłada firmę, osobę, leada albo zadanie z terminem i odpowiada numerem wpisu; uzupełnia tylko puste pola; przed założeniem firmy sprawdza ją po NIP. | [R] `sprzedaz.astro:235–236`; rejestr `sp-wd-crm-agent-pilotaz`, `sp-wd-crm-puste-pola-nip` |
| #wdrozenie, rodzaj firmy | „zespół handlowy firmy usługowej B2B”; opisy anonimowe (D-034). Jeśli opisy dotyczą spółki Grupy KONO — zdanie ujawnienia (D-055). | rejestr `sp-wd-trzy-opisy`; [R] `dowody.mjs:142` |
| #wdrozenie, Lead Engine | **Tylko po decyzjach 4 i 5 z rozdz. 5**; do tego czasu sekcja bez Lead Engine. | [R] `REJESTR…:63`, `T-032…:145` |
| #granice, „Progi” | Ustalacie progi, powyżej których agent prosi o decyzję: kwota, rabat, nowy kontrahent, nietypowa treść. | [R] `index.astro:449` (strona główna, twierdzenie ogólne); dla opisanych agentów brak potwierdzenia konkretnych progów → wpis rejestru „do-potwierdzenia” |
| #granice, „Czego agent nie robi” | Nie wysyła oferty klientowi; nie ustala stawek ani warunków; rozmowa z klientem, cena, rabat, akceptacja zostają u handlowców. | rejestr `sp-wd-oferty-agent-nie-wysyla`, `sp-faq-czlowiek` |
| #granice, „Dziennik” | Każde działanie automatu ma wpis: co zrobił, na jakich danych i kiedy. | [R] `index.astro:453–454`; rejestr `dib-trzy-zasady` |
| #dane | Umowa powierzenia przed startem, minimalny zakres dostępu, dziennik, ubezpieczenie OC 1 mln zł; odesłanie do „Dane i bezpieczeństwo”. **Bez zdania o modelach AI do czasu decyzji 5.** | [R] `sprzedaz.astro` (#dane); rejestr `ubezpieczenie-oc` |
| #kroki | Konsultacja 25 minut, karta procesu; audyt 3–5 dni roboczych, 1 990 zł, 14 dni na rezygnację; pierwsza automatyzacja 14 dni roboczych od dostępu; opieka. | rejestr `konsultacja-czas`, `df-karta-jednostronicowa`, `audyt-czas`, `audyt-cena`, `audyt-zwrot`, `fin-pierwsza-automatyzacja` |

Liczby „ok. 12 h”, „ok. 90%” itd. z agencji pracy dotyczą integracji, nie agenta. **Nie wolno ich pokazać jako wyniku
agenta.** Na tej stronie mogą wystąpić tylko w zdaniu „dla porównania: integracja w agencji pracy”, z odnośnikiem — albo
wcale (prościej i bezpieczniej: wcale).

### 2.5 Pytania FAQ pod odpowiedzi AI (pytanie + bezpośrednia odpowiedź)

Odpowiedzi w widocznym HTML, bez chowania treści (wskazówka Bing [A, `audyt-seo.md` rozdz. 4]). Liczba słów policzona.
Liczby wyłącznie z rejestru twierdzeń (identyfikator w nawiasie).

1. **Czym agent AI różni się od zwykłej automatyzacji?** (50 słów)
   Zwykła automatyzacja przenosi dane według stałych reguł, na przykład pola z systemu HR do programu kadrowo-płacowego.
   Agent AI dostaje zadanie opisane zwykłymi słowami, na przykład wiadomość od handlowca, sam ustala, czego dotyczy,
   i wykonuje ustalone kroki w Waszych systemach. Robi tylko to, na co pozwalają mu reguły i nadane uprawnienia.
   *Liczby: brak.*

2. **Jakie zadania agenci AI już wykonują u klientów?** (50 słów)
   W zespole handlowym firmy usługowej B2B agent w komunikatorze zespołu zakłada w CRM firmę, osobę, leada albo zadanie
   z terminem na podstawie wiadomości pisanej albo głosowej i odpowiada numerem wpisu. Drugi agent po numerze NIP pobiera
   dane firmy z CRM, pyta o brakujące dane i zapisuje notatkę z parametrami oferty.
   *Liczby: brak. Dowód: `sp-wd-crm-agent-pilotaz`, `sp-wd-oferty-agent-pilotaz`, `sp-wd-trzy-opisy`.*

3. **Czy agent AI wyśle coś do klienta bez naszej zgody?** (46 słów)
   Nie, jeśli tak ustalimy. W opisanym wdrożeniu agent ofert nie wysyła niczego klientowi: gotowy PDF wraca do wątku
   zespołu w komunikatorze, a ofertę wysyła handlowiec. Wiadomości, które mają wychodzić same, spisujemy z Wami
   w audycie, razem z treścią i terminami. Pozostałe powstają jako szkic dla handlowca.
   *Liczby: brak. Dowód: `sp-wd-oferty-agent-nie-wysyla`, `sp-faq-audyt-wiadomosci`, `sp-faq-pozostale-szkic`.*

4. **Co się dzieje, gdy agent AI się pomyli?** (46 słów)
   Agent działa w ustalonych granicach. Sprawy niepewne albo powyżej progu, który ustalicie, na przykład kwoty, rabatu
   albo nowego kontrahenta, trafiają do wskazanej osoby. Każde działanie agenta ma wpis w dzienniku: co zrobił, na jakich
   danych i kiedy. Dzięki temu błąd da się odnaleźć, ocenić i cofnąć.
   *Liczby: brak. Dowód: `index.astro:449`, `:453–454`, `:480`; nowy wpis `ag-progi-czlowieka` (do potwierdzenia).*

5. **Gdzie są przetwarzane nasze dane?** (51 słów)
   Umowę powierzenia podpisujemy przed startem prac i wskazujemy w niej, gdzie dane są przetwarzane. Agent dostaje
   minimalny zakres dostępu: tylko te systemy i pola, których wymaga zadanie, a każdy zapis trafia do dziennika. Mamy
   ubezpieczenie odpowiedzialności zawodowej na 1 mln zł. Szczegóły dla działu IT są na stronie Dane i bezpieczeństwo.
   *Liczby: „1 mln zł” (`ubezpieczenie-oc`). Po decyzji 5 odpowiedź dostaje zdanie o modelach AI.*

6. **Ile kosztuje wdrożenie agenta AI?** (47 słów)
   Konsultacja jednego procesu trwa 25 minut i jest bezpłatna. Audyt procesu trwa 3–5 dni roboczych, kosztuje 1 990 zł
   i jest w całości wliczany we wdrożenie; macie 14 dni na rezygnację z pełnym zwrotem. Cenę wdrożenia podajemy po
   audycie. Jest stała i nie rośnie w trakcie prac.
   *Liczby: „25 minut” (`konsultacja-czas`), „3–5 dni roboczych” (`audyt-czas`), „1 990 zł” (`audyt-cena`),
   „14 dni na rezygnację” (`audyt-zwrot`). Stała cena: D-041.*

7. **Kiedy agent AI nie jest dobrym wyborem?** (52 słowa)
   Gdy proces da się zapisać stałymi regułami, wystarczy zwykła integracja systemów: działa przewidywalnie i łatwiej ją
   sprawdzić. Agent ma sens tam, gdzie najpierw trzeba zrozumieć treść, na przykład wiadomość handlowca albo zapytanie
   klienta. Gdy reguł procesu nikt nie potrafi opisać, nie pomoże ani agent, ani integracja. Najpierw trzeba je ustalić
   w zespole.
   *Liczby: brak. Dowód: `porownanie-rozwiazan.astro` (#nie-dla-nas, punkt 4).*

8. **Od czego zacząć wdrożenie agenta AI?** (45 słów)
   Od jednego procesu, który jest częsty, powtarzalny i dobrze opisany, na przykład zakładania leadów w CRM na podstawie
   wiadomości handlowców. Na bezpłatnej konsultacji sprawdzamy, czy wystarczy integracja, czy potrzebny jest agent.
   Pierwsza automatyzacja: 14 dni roboczych od dnia, w którym mamy dostęp do systemów.
   *Liczby: „14 dni roboczych” (`fin-pierwsza-automatyzacja` albo `wdrozenie-czas`; fraza musi brzmieć dokładnie tak,
   odmiana „14 dniach roboczych” nie przejdzie kontroli).*

### 2.6 Film F9: szkielet sceny

Wpis w stylu `src/config/filmy.mjs` (stan „kadr” na start, D-022; render w CI, D-032). Firma w kadrze: POLPAK bez
formy prawnej (D-027; test scen odrzuca formy prawne, [R] `T-032…` „Firma w kadrze”). Bez nazw systemów (D-033).
Wszystko poglądowe.

```js
'agenci-ai': {
  alt: 'Poglądowy ekran: wiadomość handlowca w komunikatorze zespołu, obok wpis w CRM utworzony przez agenta: firma znaleziona po NIP, uzupełnione puste pola, zadanie z terminem i numer wpisu odesłany do handlowca. Dane poglądowe.',
  etykieta: 'Animacja: agent AI zakłada wpis w CRM z wiadomości handlowca',
  tytul: 'Wiadomość handlowca zamieniona we wpis w CRM',
  opis: 'Handlowiec pisze w komunikatorze zespołu, że firma prosi o ofertę. Agent sprawdza firmę po numerze NIP, uzupełnia w CRM tylko puste pola, zakłada zadanie z terminem i odpowiada numerem wpisu. Każde działanie trafia do dziennika. Dane na ekranach są poglądowe.',
},
```

Kadry (scena 1600×900, `POSTER_AT` i `DURATION` jak w F8):

| Czas | Lewy panel: komunikator | Prawy panel: CRM | Pasek osi |
|---|---|---|---|
| 0–2 s | wiadomość handlowca: „POLPAK prosi o ofertę, oddzwonić w czwartek” | pusty formularz | Wiadomość |
| 2–5 s | wskaźnik „agent odczytuje” | wyszukiwanie po NIP → „firma jest w CRM” | Odczyt |
| 5–8 s | — | pola: puste uzupełnione (wyróżnione), wypełnione nietknięte | Uzupełnienie |
| 8–11 s | — | zadanie „oddzwonić” z terminem | Zadanie |
| 11–13 s | odpowiedź agenta z numerem wpisu | wpis w dzienniku: co, na jakich danych, kiedy | Dziennik |
| 13–14 s | kadr startowy (plakat) | — | — |

Każdy element sceny pochodzi z rejestru `sp-wd-crm-agent-pilotaz` i `sp-wd-crm-puste-pola-nip` oraz z `index.astro:454`
(dziennik). Progu „nowy kontrahent → decyzja człowieka” celowo w scenie nie ma, bo dla tego agenta nie jest
potwierdzony (rozdz. 2.4).

### 2.7 Linkowanie wewnętrzne

| Skąd | Dokąd | Tekst odnośnika | Uwaga |
|---|---|---|---|
| `/agenci-ai.html` #roznica | `/porownanie-rozwiazan.html` | Porównanie rozwiązań | — |
| `/agenci-ai.html` #roznica | `/integracja-systemow.html` | Systemy bez przepisywania danych | — |
| `/agenci-ai.html` #wdrozenie | `/sprzedaz.html#wdrozenie` | Wdrożenia w sprzedaży | — |
| `/agenci-ai.html` #dane | `/dane-i-bezpieczenstwo.html` | Dane i bezpieczeństwo | — |
| `/agenci-ai.html` FAQ 8 | `/jak-wybrac-pierwszy-proces.html` | Jak wybrać pierwszy proces do automatyzacji | — |
| `/agenci-ai.html` #kroki | `/dla-firm.html` | Pakiety dla firm | Scale: „Do 5 procesów i agent AI” |
| `/sprzedaz.html` #wdrozenie | `/agenci-ai.html` | Jak działają agenci AI | zmiana podstrony (osobna karta) |
| `/dla-firm.html` kafel Scale | `/agenci-ai.html` | agent AI | jw. |
| `/porownanie-rozwiazan.html` #odpowiedz | `/agenci-ai.html` | Agent AI czy integracja | jw. |
| artykuł (c) | `/agenci-ai.html` | — | rozdz. 3 |
| strona główna: karta „Agenci AI na pierwszej linii” albo FAQ „Co się dzieje, gdy agent AI się pomyli?” | `/agenci-ai.html` | — | **zmiana strony głównej: wymaga wyjątku od D-015 i D-021** (decyzja 7) |
| menu „Dla działów” / stopka | — | — | nie proponuję: agent to nie dział |

### 2.8 Dane strukturalne

Generuje je `PodstronaLayout` z właściwości strony [R] `src/layouts/PodstronaLayout.astro:57–109`: `WebPage`,
`BreadcrumbList`, `Service` (z `usluga`), `FAQPage` (z `pytania`), `VideoObject` tylko w stanie „film”. Bez
`AggregateRating` i `Review` (brak opinii, rejestr decyzji: „Otwarte kwestie”). Proponowane właściwości:

```js
usluga={{
  nazwa: 'Wdrożenie agentów AI w procesach firmy',
  opis: 'Agenci AI, którzy wykonują ustalone kroki w CRM i komunikatorze zespołu na podstawie wiadomości pracowników. Działają według reguł i uprawnień klienta, każde działanie trafia do dziennika, a decyzje i wyjątki zostają u ludzi.',
  rodzaj: 'Agenci AI',
}}
```

Wynikowy graf (skrót):

```json
{"@context":"https://schema.org","@graph":[
 {"@type":"WebPage","@id":"https://revagy.pl/agenci-ai.html#strona","name":"Agenci AI","headline":"Agent AI do firmy: wdrożenie z kontrolą człowieka | REVAGY","inLanguage":"pl-PL","about":{"@id":"https://revagy.pl/agenci-ai.html#usluga"}},
 {"@type":"BreadcrumbList","@id":"https://revagy.pl/agenci-ai.html#okruszki","itemListElement":[{"@type":"ListItem","position":1,"name":"Strona główna","item":"https://revagy.pl/"},{"@type":"ListItem","position":2,"name":"Agenci AI","item":"https://revagy.pl/agenci-ai.html"}]},
 {"@type":"Service","@id":"https://revagy.pl/agenci-ai.html#usluga","name":"Wdrożenie agentów AI w procesach firmy","serviceType":"Agenci AI","provider":{"@id":"https://revagy.pl/#organizacja"},"areaServed":{"@type":"Country","name":"Polska"}},
 {"@type":"FAQPage","@id":"https://revagy.pl/agenci-ai.html#pytania","mainEntity":["… 8 pytań z rozdz. 2.5 …"]}
]}
```

`FAQPage` nie daje już wyniku rozszerzonego w Google [A, rozdz. 1.3]; zostaje, bo nie szkodzi i porządkuje pary
pytanie–odpowiedź. Nie obiecuję, że dane strukturalne pomogą w odpowiedziach AI: badanie przyczynowe nie pokazało
efektu [A, rozdz. 4].

### 2.9 Rejestr twierdzeń: potrzebne wpisy

Rozszerzenia istniejących wierszy (bez nowych twierdzeń; dopisanie `agenci-ai.html` do pola `strony`):
`sp-wd-oferty-agent-pilotaz`, `sp-wd-oferty-agent-nie-wysyla`, `sp-wd-crm-agent-pilotaz`, `sp-wd-crm-puste-pola-nip`,
`sp-wd-trzy-opisy`, `sp-faq-czlowiek`, `sp-faq-audyt-wiadomosci`, `sp-faq-pozostale-szkic`, `df-karta-jednostronicowa`,
`fin-pierwsza-automatyzacja`, `dib-trzy-zasady`, `por-trzy-drogi-nie-dla-nas` (jeśli fraza zostanie użyta),
`kp-segment-firmy` (jeśli strona powie „50–250 osób”). Wiersze z `"*"` (`konsultacja-czas`, `audyt-cena`, `audyt-czas`,
`audyt-zwrot`, `wdrozenie-czas`, `ubezpieczenie-oc`) działają bez zmian.

Nowe wiersze (wszystkie `"status": "do-potwierdzenia"`):

```json
{ "id": "ag-progi-czlowieka", "fraza": "Ustalacie progi, powyżej których agent prosi o decyzję", "strony": ["agenci-ai.html"], "rodzaj": "warunek-oferty", "zrodlo": "strona główna (index.astro:449, karta „Człowiek zatwierdza wyjątki”); dla agentów z /sprzedaz.html konkretne progi niepotwierdzone", "jakMierzone": null, "status": "do-potwierdzenia" },
{ "id": "ag-dziennik-dzialan", "fraza": "Każde działanie agenta ma wpis w dzienniku", "strony": ["agenci-ai.html"], "rodzaj": "fakt", "zrodlo": "strona główna (index.astro:453–454); potwierdzić dla opisanych agentów", "jakMierzone": null, "status": "do-potwierdzenia" },
{ "id": "ag-lead-engine-produkcja", "fraza": "System pracuje codziennie na produkcji i automatyzuje drogę od ogłoszenia rekrutacyjnego do przekazania zakwalifikowanej firmy handlowcowi", "strony": ["agenci-ai.html", "sprzedaz.html"], "rodzaj": "fakt", "zrodlo": "D-053; T-032 (decyzja 3); u kogo działa i czy zawiera AI — do potwierdzenia; ewentualnie D-055", "jakMierzone": null, "status": "do-potwierdzenia" },
{ "id": "ag-agencja-korespondencja", "fraza": "agent prowadzi korespondencję e-mailową i w komunikatorze", "strony": ["agenci-ai.html", "wdrozenia.html"], "rodzaj": "wynik-wdrozenia", "zrodlo": "odpowiedź właściciela z 22.11.2026 (komunikacja-i-oferta.md:39); wymaga opisu w dowody.mjs i zgody spółki (D-034)", "jakMierzone": null, "status": "do-potwierdzenia" }
```

Uwaga techniczna: kontrola maszynowa dotyczy tylko liczb [R] `tresc.cjs:147–169`. Zdania bez liczb rejestr chroni
wyłącznie zwyczajem pracy, nie CI. Dlatego wpisy bez liczb też dopisuję: to jest ślad decyzji.

### 2.10 Co jeszcze zmieni utworzenie strony (do osobnej karty)

`src/pages/agenci-ai.astro`; wpis w `tools/podstrony.json` (film `agenci-ai`); `src/config/filmy.mjs`;
`tools/scenes/agenci-ai.html`; kadr z CI; `public/sitemap.xml`; `tools/lighthouse.json` (progi jak podstrony: 90/95/100);
`tools/rejestr-twierdzen.json`; `tools/dom-contract.json` z builda CI; `README.md`. Strona główna bez zmian, chyba że
właściciel zgodzi się na odnośnik (decyzja 7).

---

## 3. Konspekty trzech artykułów

Wspólne dla wszystkich trzech:

- **Typ `Article` w JSON-LD.** `PodstronaLayout` dziś go nie generuje (tylko `WebPage`, `Service`, `FAQPage`), a dwa
  poradniki są oznaczone jako `Service` [A, L11]. Potrzebna nowa właściwość, np. `artykul={{ opublikowano, zmieniono }}`,
  która zamiast `Service` dodaje węzeł:
  `{"@type":"Article","headline":…,"datePublished":…,"dateModified":…,"author":{"@id":"https://revagy.pl/#organizacja"},"publisher":{"@id":"https://revagy.pl/#organizacja"},"inLanguage":"pl-PL","mainEntityOfPage":{"@id":"…#strona"}}`.
  Autor jako organizacja, bo linii autora na podstronach dziś nie ma; osoba jako autor to decyzja właściciela (decyzja 10).
- Bez filmu (`"film": null`, jak dwa obecne poradniki), z sekcją FAQ i wezwaniem do konsultacji.
- Bez nazw systemów (Wariant 0). Gdyby właściciel wybrał Wariant 1, artykuł (b) i (c) są pierwszymi kandydatami.
- Strona zbiorcza poradników to osobny punkt planu SEO [A, plan pkt 16]; tu tylko artykuły.

### (a) Ile kosztuje audyt automatyzacji i co w nim jest

| Pole | Treść |
|---|---|
| Fraza główna | audyt automatyzacji procesów cena |
| Poboczne | ile kosztuje audyt procesów; audyt AI w firmie cena; co zawiera audyt automatyzacji; płatny czy bezpłatny audyt |
| Intencja | porównanie ofert przed decyzją; czytelnik dostał już „bezpłatny audyt” od innych i nie wie, co jest w płatnym |
| Kto zajmuje wyniki (30.11) [W] | strony z jawną ceną: simplefast.ai (1 490 zł netto, 5 dni roboczych), lukaszpodgorski.pl (2 900 zł), iteon.pl (6–12 tys. zł netto), mkmlabs.pl (5–15 tys. zł); zestawienia z widełkami 3–15 tys. zł (nocodework.io, mgoralski.pl); majchrzycki.com (od 29 000 zł netto dla firm od 50 osób) |
| Wniosek | luka z 22.11 („prawie nikt nie podaje ceny”) jest mniejsza. Artykuł nie wygra samą ceną; wygrać może konkretem: co dokładnie powstaje w 3–5 dni i czego audyt nie obejmuje [H] |
| `<title>` | Ile kosztuje audyt automatyzacji i co w nim jest \| REVAGY (57 zn.) |
| Opis | Audyt procesu: 3–5 dni roboczych, 1 990 zł w całości wliczane we wdrożenie, 14 dni na rezygnację. Sprawdź, co dostajesz i czego audyt nie obejmuje. (147 zn.) |
| Adres (propozycja) | `/ile-kosztuje-audyt-automatyzacji.html` |

Nagłówki:

```
H1  Ile kosztuje audyt automatyzacji i co w nim dostajesz
H2  Krótka odpowiedź: 1 990 zł, 3–5 dni roboczych, w całości wliczane we wdrożenie
H2  Konsultacja, audyt, wdrożenie: co jest bezpłatne, a co płatne
    H3  Konsultacja: 25 minut i karta procesu, która zostaje u Ciebie
    H3  Audyt: zakres i stała cena wdrożenia
    H3  Wdrożenie: cena podana po audycie nie rośnie
H2  Co powstaje w audycie
    H3  Opis procesu i metryka bazowa
    H3  Droga łączenia i to, czego się nie da
    H3  Kryterium sukcesu wdrożenia
H2  Czego audyt nie obejmuje
H2  Bezpłatny audyt u innych: o co zapytać, zanim porównasz
H2  Co jeśli zrezygnujesz
H2  Pytania
```

Dowody z repozytorium: cena i warunki — rejestr `audyt-cena`, `audyt-czas`, `audyt-zwrot`, `konsultacja-czas`,
`df-karta-jednostronicowa`, `df-audyt-zwrot-14-dni-faq`; „Audyt kończy się zakresem i ceną wdrożenia” [R]
`dla-firm.astro:135`; zakres audytu w pakietach („Audyt jednego obszaru”, „Audyt działu z mapą procesów”) [R]
`dla-firm.astro:164`, `:175`; kryterium sukcesu i progi ustalane w audycie [R] `pakiet-kadry-i-place.md` „Kryterium
sukcesu”; wiadomości do klientów spisywane w audycie (`sp-faq-audyt-wiadomosci`); droga dla faktur ustalana w audycie
(`fin-ksef-audyt`); stała cena (D-041). **Do potwierdzenia przez właściciela:** pełna lista elementów raportu z audytu
(w repozytorium nie ma jednego opisu), czy wizyta u klienta (D-052) jest częścią audytu, oraz **czy 1 990 zł to kwota
netto czy brutto** — strona tego nie mówi, a konkurenci podają netto (decyzja 8).

Sekcję „Bezpłatny audyt u innych” proponuję bez nazw i kwot konkurencji (każda liczba wymagałaby wiersza w rejestrze,
a nazwy innych firm to ryzyko sporu). Zamiast tego lista pytań: kto przeprowadza, ile dni pracy, co dostaję na piśmie,
czy dokument zostaje u mnie bez zakupu wdrożenia.

FAQ (do brzmienia w artykule): „Czy audyt jest potrzebny, jeśli wiem, co chcę zautomatyzować?”, „Co dostanę, jeśli
po audycie nie zdecyduję się na wdrożenie?”, „Czy cena audytu zależy od wielkości firmy?” (odpowiedź tylko po decyzji
właściciela), „Czy kwota audytu przepada?”.

Linki: do `/dla-firm.html`, `/jak-wybrac-pierwszy-proces.html`, artykułu (b), `/kontakt.html`; z `/dla-firm.html`
(pytanie „Ile to kosztuje?”), z FAQ strony głównej „Ile kosztuje audyt?” (wymaga wyjątku od D-015).

### (b) Ile kosztuje ręczne przepisywanie danych: kalkulacja

| Pole | Treść |
|---|---|
| Fraza główna | koszt ręcznego przepisywania danych |
| Poboczne | ręczne przepisywanie danych między systemami; ile kosztuje ręczne wprowadzanie danych; jak policzyć czas pracy na wprowadzanie danych |
| Intencja | uzasadnienie wydatku przed zarządem; „policz mi to” |
| Kto zajmuje wyniki (30.11) [W] | polskie poradniki agencji z wzorami i przykładami: codebright.pl, algorcomp.pl, pavenow.io, stackpilot.pl, dchouse.pl (kalkulator i artykuł o firmie 50 osób) |
| Wniosek | luka z 22.11 zmalała. Przewaga do zbudowania: wzór, który jest na stronie od początku (kalkulator), uczciwy podział na czas, poprawki i ryzyko, oraz przykład z pomiarem „przed i po” z prawdziwego wdrożenia [H] |
| `<title>` | Ile kosztuje ręczne przepisywanie danych? \| REVAGY (50 zn.) |
| Opis | Policz, ile kosztuje ręczne przepisywanie danych: osoby × godziny × 4,33 tygodnia × udział pracy do automatyzacji. Wzór, przykład i jak zmierzyć dane. (150 zn.) |
| Adres (propozycja) | `/koszt-recznego-przepisywania-danych.html` |

Wzór (ze strony głównej, [R] `src/pages/index.astro:194` i `public/assets/js/app.js:200–202`):

- godziny miesięcznie dziś = osoby × godziny tygodniowo na osobę × 4,33;
- godziny odzyskane = godziny dziś × udział automatyzacji (w kalkulatorze 40%, 60% albo 80%);
- wartość roczna = godziny odzyskane × 12 × koszt godziny (domyślnie 65 zł, D-024);
- etaty = godziny odzyskane ÷ 160.

Przykład liczony na wartościach domyślnych kalkulatora (sprawdzone ręcznie): 8 osób × 6 h × 4,33 = 207,8 h (na stronie
„208 h”); × 60% = 124,7 h (na stronie „125 h”); × 12 × 65 zł = 97 266 zł (na stronie zaokrąglone do „97 000 zł”);
÷ 160 = 0,78 (na stronie „0,8 etatu”). Przykład jest poglądowy, tak jak w poradniku o pierwszym procesie.

Nagłówki:

```
H1  Ile kosztuje ręczne przepisywanie danych i jak to policzyć
H2  Wzór w jednym zdaniu
H2  Krok 1: zmierz tydzień pracy (ile razy, ile minut, ile poprawek)
H2  Krok 2: przelicz na miesiąc i na koszt
    H3  Dlaczego 4,33 tygodnia
    H3  Jaki koszt godziny przyjąć
    H3  Dlaczego etat liczymy jako 160 h
H2  Krok 3: dolicz poprawki
H2  Krok 4: jaka część pracy naprawdę zniknie
H2  Przykład liczbowy (poglądowy)
H2  Przykład z wdrożenia: korekty przed i po
H2  Kiedy wynik mówi „nie automatyzuj”
H2  Pytania
```

Dowody: wzór i domyślne wartości [R] `index.astro:156–195`; metoda pomiaru i przykład 20 minut × 30 razy = 10 godzin
oraz poprawki [R] `jak-wybrac-pierwszy-proces.astro:109–113`, rejestr `jwp-przyklad-*` (dopisać stronę artykułu);
korekty z wdrożenia: 256 z 1 280 umów (20%) przed i 28 z 1 360 (ok. 2%) po, rejestr `is-a2-20-do-2-procent`
i `ag-jak-mierzone` (dopisać stronę); „kiedy nie automatyzować” [R] `porownanie-rozwiazan.astro` (#nie-dla-nas).

Nowe wiersze rejestru (status „do-potwierdzenia”; rodzaj „fakt”, przykład poglądowy jak `jwp-przyklad-*`):
`kpd-wzor-4-33` („4,33 tygodnia”), `kpd-etat-160` („160 h”), `kpd-stawka-65` („65 zł”, źródło D-024),
`kpd-udzial-40-60-80` („40%, 60% albo 80%”), `kpd-przyklad-8-osob` („8 osób”), `kpd-przyklad-6-h` („6 h tygodniowo”),
`kpd-przyklad-208-h`, `kpd-przyklad-125-h`, `kpd-przyklad-97-000`, `kpd-przyklad-0-8-etatu`. Frazy dokładnie tak, jak
staną w tekście.

FAQ: „Czy liczyć koszt brutto pracodawcy, czy wynagrodzenie?”, „Co, jeśli pracownik i tak jest na etacie?”, „Czy
automatyzacja usuwa całą pracę?” (nie: wyjątki zostają u ludzi), „Ile trwa pomiar?”.

Linki: do `/jak-wybrac-pierwszy-proces.html` (pomiar), `/integracja-systemow.html`, `/porownanie-rozwiazan.html`,
artykułu (a), `/kontakt.html`; z `/jak-wybrac-pierwszy-proces.html` (#rachunek), `/kadry-i-place.html`.

### (c) Agent AI, integracja API czy automat klikający po ekranie: jak wybrać

| Pole | Treść |
|---|---|
| Fraza główna | agent AI czy RPA |
| Poboczne | agent AI czy integracja; agent AI czy automatyzacja; kiedy agent AI a kiedy zwykła automatyzacja |
| Intencja | ocena oferty „agenta AI” od dostawcy: czy to w ogóle potrzebne |
| Kto zajmuje wyniki (30.11) [W] | na „agent AI czy RPA czy integracja API”: wyłącznie strony anglojęzyczne (aitomation.com, techyorker.com, tooljunction.io, designveloper.com, nominal.so, supergood.ai); na „RPA czy integracja API” jedna strona po polsku (hdsoft.fi), reszta po angielsku; polskie przewodniki o agentach poruszają różnicę agent–automatyzacja w środku tekstu (arturjablonski.com, fundacjaai.com, 4bsystems.pl) |
| Wniosek | luka po polsku nadal jest; szansa relatywnie wysoka, popyt nieznany [H] |
| `<title>` | Agent AI, integracja API czy RPA: co wybrać \| REVAGY (52 zn.) |
| Opis | Kiedy wystarczy integracja przez API, kiedy automat klikający po ekranie, a kiedy potrzebny jest agent AI. Kryteria wyboru i granice każdej drogi. (146 zn.) |
| Adres (propozycja) | `/agent-ai-czy-integracja.html` |

**Jak nie kanibalizować `porownanie-rozwiazan.html`.** Poradnik odpowiada na pytanie z problemu: „jak skończyć
z przepisywaniem danych” — cztery drogi, w tym nowy system i zostawienie pracy ludziom, bez AI [R]
`porownanie-rozwiazan.astro:52–54`. Artykuł (c) odpowiada na pytanie z oferty: „ktoś proponuje mi agenta AI — czy
potrzebuję agenta, czy wystarczy integracja albo automat”. Podział fraz: „RPA czy integracja API” zostaje przy poradniku
(plan SEO, punkt 15: rozbudowa poradnika o wprost nazwane pytanie [A]); artykuł (c) bierze frazy z „agent AI”. Artykuł
streszcza drogi 1 i 2 w dwóch zdaniach i odsyła do poradnika, a nie powtarza tabeli.

Nagłówki:

```
H1  Agent AI, integracja czy automat klikający po ekranie: jak wybrać
H2  Krótka odpowiedź
H2  Trzy pytania, które rozstrzygają wybór
    H3  Czy systemy mają wejście do danych (interfejs API, eksport, zgoda dostawcy na odczyt)?
    H3  Czy dane wejściowe da się opisać regułami, czy trzeba je najpierw zrozumieć?
    H3  Co się stanie, gdy krok się pomyli?
H2  Integracja: kiedy wystarczy
H2  Automat klikający po ekranie: kiedy jest jedynym wyjściem
H2  Agent AI: kiedy ma sens i czego wymaga
    H3  Granice i progi akceptacji
    H3  Dziennik działań
H2  Połączenie dróg: agent rozumie, integracja zapisuje
H2  Pytania
```

Dowody: integracja bez modeli AI [R] `integracja-systemow.astro:41–42`; trzy drogi i ich warunki [R]
`integracja-systemow.astro` (#drogi), rejestr `is-trzy-drogi-*`; automat ekranowy i jego granice [R]
`porownanie-rozwiazan.astro` (#automat); działające agenty [R] `sprzedaz.astro:221–222`, `:235–236`; progi i dziennik
[R] `index.astro:449`, `:453–454`. **Stanowisko REVAGY w sprawie budowy automatów ekranowych nie jest ustalone**
(`src/data/poradniki.mjs:14`, `odpowiedzAutomatEkranowy: null`): artykuł nie może mówić, że REVAGY je buduje
(decyzja 11).

FAQ: „Czy agent AI zastąpi integrację?”, „Czy automat klikający po ekranie przetrwa aktualizację systemu?”, „Czy agent
może działać bez nadzoru?”, „Od czego zacząć, jeśli nie wiem, którą drogę wybrać?”.

Linki: do `/porownanie-rozwiazan.html`, `/agenci-ai.html`, `/integracja-systemow.html`, `/dane-i-bezpieczenstwo.html`;
z `/agenci-ai.html` (#roznica) i `/porownanie-rozwiazan.html` (#odpowiedz).

---

## 4. Korekty L6 i L13

### 4.1 L13: tytuły i opisy (limit roboczy: tytuł ≤ 60, opis ≤ 155 znaków)

Limity to przybliżenie; Google ucina według szerokości w pikselach, nie liczby znaków. Liczby policzone ze źródeł
i sprawdzone na `dist/` w repozytorium.

| Strona | Tytuł (zn.) | Opis (zn.) | Przekroczenie |
|---|---|---|---|
| `index` | 40 | 152 | — |
| `integracja-systemow` | 59 | **183** | opis |
| `wdrozenia` | 48 | 116 | — |
| `dla-firm` | 51 | 145 (bez ceny „od”); **157** gdy będzie cena (`dla-firm.astro:17–19`) | opis w wariancie z ceną |
| `dane-i-bezpieczenstwo` | 45 | 140 | — |
| `produkcja-i-logistyka` | 53 | 132 | — |
| `porownanie-rozwiazan` | 56 | 148 | — |
| `jak-wybrac-pierwszy-proces` | 52 | 136 | — |
| `finanse` | **74** | **163** | oba |
| `kadry-i-place` | 46 | **179** | opis |
| `sprzedaz` | **68** | 153 | tytuł |
| `kontakt` | 16 | 98 | — (za krótki tytuł: L12) |
| `polityka-prywatnosci` | 29 | 103 | — |
| `404` | 29 | brak (`noindex`) | — |

Propozycje (te same twierdzenia, bez nowych liczb):

| Strona i pole | Dziś | Propozycja | Zn. |
|---|---|---|---|
| `finanse`, tytuł | Automatyzacja w dziale finansów: faktury, windykacja, uzgodnienia \| REVAGY | Faktury, windykacja, uzgodnienia: automatyzacja \| REVAGY | 56 |
| `finanse`, opis | Faktury kosztowe, przypomnienia o należnościach i uzgodnienia z bankiem bez ręcznego przepisywania. Akceptacja i wyjątki zostają u Was. Umów bezpłatną konsultację. | Faktury kosztowe, przypomnienia o należnościach i uzgodnienia z bankiem bez przepisywania. Akceptacja i wyjątki zostają u Was. Umów bezpłatną konsultację. | 154 |
| `integracja-systemow`, opis | Łączymy systemy, na których już pracujesz. Dane wpisane raz trafiają do pozostałych automatycznie, z kontrolą i dziennikiem zapisów. Zacznij od bezpłatnej konsultacji jednego procesu. | Łączymy systemy, na których już pracujesz. Dane wpisane raz trafiają do pozostałych z kontrolą i dziennikiem zapisów. Zacznij od bezpłatnej konsultacji. | 152 |
| `kadry-i-place`, opis | Godziny, premie i dane z umów trafiają do programu kadrowo-płacowego bez ręcznego wpisywania. Program zostaje, wyjątki zatwierdza osoba z Waszych kadr. Umów bezpłatną konsultację. | Godziny, premie i dane z umów trafiają do programu kadrowo-płacowego bez ręcznego wpisywania. Program zostaje, wyjątki zatwierdzają Wasze kadry. | 144 |
| `sprzedaz`, tytuł | Automatyzacja w dziale sprzedaży: leady, oferty, follow-upy \| REVAGY | Automatyzacja sprzedaży: leady, oferty, follow-upy \| REVAGY | 59 |
| `dla-firm`, opis (wariant z ceną) | Pakiety Start i Scale z ceną „od”, audyt wliczony we wdrożenie, pierwsza automatyzacja w 14 dni roboczych od dostępu do systemów. Umów bezpłatną konsultację. | Pakiety Start i Scale z ceną „od”, audyt wliczony we wdrożenie, pierwsza automatyzacja w 14 dni roboczych od dostępu do systemów. Bezpłatna konsultacja. | 152 |

Uwagi: w `finanse` tytuł traci słowa „w dziale”, opis — słowo „ręcznego”; w `integracja-systemow` znika „automatycznie”
i „jednego procesu” (oba nie niosą twierdzenia, które nie byłoby w treści); w `kadry-i-place` znika wezwanie do
konsultacji (CTA, nie twierdzenie). Zmiana tytułu zmienia też `og:title`, `twitter:title` i `WebPage.headline`
(`PodstronaLayout.astro:62`), a w kontrakcie DOM — bajty stron; to osobna karta. Tytuły i opisy nie są dziś objęte
rejestrem twierdzeń (kontrola liczb obejmuje tylko `<main>`, [R] `tresc.cjs:219–223`).

### 4.2 L6: przesunięcia układu (CLS > 0,1)

Czego dotyczy: `dane-i-bezpieczenstwo` (0,121) i `polityka-prywatnosci` (0,133) w pomiarze laboratoryjnym z 22.11.2026
na buildzie `43efbf5` [A, `audyt-seo.md` rozdz. 1.1, L6]. Nowszego pomiaru tych dwóch stron w repozytorium nie ma:
żadna z nich nie jest w `tools/lighthouse.json` (6 stron: strona główna, kontakt, integracja, finanse, kadry, sprzedaż).

Co zmieniło się po pomiarze (fakty z kart):

- T-033: poświata sceny `.hero-shade` miała górę liczoną od wysokości sceny i przesuwała się z nią; poprawka
  `inset: 0 -25% -25%` [R] `public/assets/css/podstrony.css:46`, `T-033…:61–76`. `dane-i-bezpieczenstwo` ma dziś scenę
  A3 (`ScenaPodstrony`), więc poprawka jej dotyczy.
- T-039 (wydanie 27.11): kroje Onest i Instrument Sans wczytywane z wyprzedzeniem na podstronach i na kontakcie/polityce
  [R] `PodstronaLayout.astro:137–140`, `BaseLayout.astro:70`; baner zgody pokazuje się po wczytaniu krojów (D-056).
  W teście najgorszego przypadku (krój zastępczy DejaVu Sans, krój docelowy opóźniony o 900 ms) CLS kontaktu nadal
  wynosił 0,117 [R] `T-039…:39–41`.
- T-045: `.js-motion .reveal` z `opacity: 0` [R] `styles.css:275`. Animacje wejścia używają `transform`, który nie
  przesuwa układu.

Prawdopodobne źródła przesunięć — **hipotezy do weryfikacji pomiarem**:

1. **[H] Podmiana kroju pisma (`font-display: swap`) bez dopasowania metryk kroju zastępczego.** `@font-face` nie ma
   `size-adjust` ani `ascent-override` [R] `styles.css:5–20`. Gdy krój dochodzi po pierwszym malowaniu, tekst zmienia
   szerokość i wysokość, a wszystko pod nim się przesuwa. Najmocniej działa to na długich stronach tekstowych:
   `polityka-prywatnosci` to jeden `doc-page` z akapitami i dwiema tabelami [R] `polityka-prywatnosci.astro:10–86`.
   Wczytywanie z wyprzedzeniem (T-039) zmniejsza ryzyko, ale go nie usuwa (wynik 0,117 w teście najgorszego przypadku).
2. **[H] Baner zgody zmieniający wysokość po doczytaniu kroju.** W T-038 dawało to 0,11–0,14 [R] `T-039…:44–45`.
   D-056 pokazuje baner dopiero po wczytaniu krojów, więc w pomiarze z 22.11 mogło to być główne źródło, a dziś już nie.
3. **[H] Poświata sceny na `dane-i-bezpieczenstwo`.** Prawdopodobnie usunięta poprawką T-033; potwierdzić pomiarem.
4. **[H, słabsza] Przycisk w tekście polityki** (`data-consent-open`) albo tabele bez stałej szerokości kolumn — tylko
   jeśli pomiar wskaże te elementy w raporcie „layout-shift-elements”.

Proponowana kolejność (osobna karta, bez zmian w tej):

1. Pomiar obu stron: Lighthouse 13.6.0, 3 przebiegi, telefon, jak w `tools/lighthouse.json`, oraz test najgorszego
   przypadku z T-033 (DejaVu Sans, krój opóźniony o 900 ms). Zapisać elementy z audytu „layout-shift-elements”.
2. Jeśli oba wyniki ≤ 0,1: dopisać obie strony do `tools/lighthouse.json` (zamyka też część L14) i zamknąć L6.
3. Jeśli powyżej: kroje zastępcze z dopasowanymi metrykami (`@font-face` dla lokalnego kroju zastępczego z `size-adjust`,
   `ascent-override`, `descent-override`). To zmienia `styles.css`, więc także bajty strony głównej: wymaga wyjątku od
   D-015 w zakresie skrótu treści arkusza, jak w D-056 i D-057 (decyzja 12).

---

## 5. Decyzje do podjęcia przez właściciela

> **Aktualizacja 01.12.2026:** Wszystkie 13 decyzji poniżej zostało rozstrzygniętych przez właściciela i zapisanych w karcie [`T-049`](../tasks/T-049-badanie-d033-i-klaster-agenci-ai.md) oraz w rejestrze decyzji (`D-059`–`D-062`). Lista poniżej zachowuje oryginalne pytania i rekomendacje z badania z 30.11.2026.

1. **Wariant D-033.** Rekomendacja: Wariant 0 teraz; Wariant 1 po potwierdzeniu pozycji z Koszyka B; Wariant 2 nie
   teraz (rozdz. 1.5).
2. **Koszyk B: potwierdzenie 20 nazw z taśmy.** Dla każdej: było wdrożenie czy nie, droga, zgoda klienta na wzmiankę.
   Rekomendacja: zacząć od nazw, które realnie wystąpiły we wdrożeniach z `dowody.mjs` (systemy HR, programy
   kadrowo-płacowe, CRM, komunikator).
3. **Atrybut taśmy „Przykładowe systemy, z którymi integrujemy”.** Rekomendacja: po kroku 2 zostawić na taśmie tylko
   nazwy potwierdzone albo zmienić atrybut na „Przykładowe systemy, z którymi można łączyć dane” (zmiana strony głównej:
   wyjątek od D-015).
4. **Lead Engine (D-053): u kogo działa, czy zawiera AI, czy potrzebne zdanie ujawnienia (D-055).** Rekomendacja:
   najpierw opisać go na `/sprzedaz.html` zgodnie z D-053, z wierszami rejestru „potwierdzone”, a dopiero potem
   odwoływać się do niego na `/agenci-ai.html`.
5. **Odpowiedź o modelach AI na danych klienta (`aiNaDanychKlienta`).** Rekomendacja: wypełnić przed publikacją
   `/agenci-ai.html`; bez tego strona o agentach nie odpowiada na pierwsze pytanie działu IT.
6. **Utworzenie `/agenci-ai.html` według rozdz. 2 i odstępstwo od zasady tonu nr 4** (fraza „agent AI” w tytule
   i H1). Rekomendacja: tak, po decyzjach 4 i 5; treść opisuje zadania, nie kategorię.
7. **Odnośnik do `/agenci-ai.html` ze strony głównej** (karta „Agenci AI na pierwszej linii” albo FAQ o pomyłce agenta).
   Rekomendacja: tak, jeden odnośnik, jako wyjątek od D-015 w tym jednym punkcie (jak D-049).
8. **Audyt 1 990 zł: netto czy brutto, pełna lista elementów raportu, czy wizyta u klienta (D-052) jest częścią audytu.**
   Rekomendacja: dopisać do rejestru twierdzeń przed artykułem (a).
9. **Pliki maszynowe.** D-033 w rejestrze nie wspomina `llms.txt` i `llms-full.txt`, a `llms-full.txt` już zawiera
   taśmę. Rekomendacja: zapisać w nowej decyzji, że pliki maszynowe dziedziczą zasady strony, z której powstają (taśma
   zostaje, bo D-050 ją dopuszcza).
10. **Autor artykułów w `Article`: organizacja czy osoba.** Rekomendacja: organizacja (REVAGY), bo linii autora na
    podstronach nie ma.
11. **Czy REVAGY buduje automaty klikające po ekranie** (`odpowiedzAutomatEkranowy`). Rekomendacja: odpowiedzieć przed
    artykułem (c); bez odpowiedzi artykuł opisuje drogę 2 tylko jako możliwość rynkową.
12. **L6 i L13.** Rekomendacja: L13 — przyjąć skrócone brzmienia z rozdz. 4.1 w jednej karcie; L6 — najpierw pomiar,
    zmiana `styles.css` tylko jeśli pomiar pokaże przekroczenie (wtedy wyjątek od D-015 w zakresie skrótu treści).
13. **Kolejność publikacji.** Rekomendacja: artykuł (b) i (a) przed `/agenci-ai.html` — nie zależą od decyzji 4–5, mają
    dowody w repozytorium i odpowiadają na frazy z planu SEO (pkt 13–14).

---

## Załącznik: źródła z sieci (wszystkie sprawdzone 30.11.2026)

Frazy z nazwami systemów:

- enova365 cena licencji: https://enology.pl/enova365/cena/ · https://www.aprosystem.pl/cennik-enova/ · https://kluczesoft.pl/enova365-cena-2026.htm · https://enova.pl/oferta-i-cennik/ · https://erpartner.pl/cennik/
- import godzin do programu kadrowo-płacowego: https://pomoc.comarch.pl/optima/pl/2026/dokumentacja/z-pliku-ms-excel/ · https://hrnest.pl/pomoc/czas-pracy/jak-wyeksportowac-dane-dotyczace-czasu-pracy-do-programu-comarch-erp-optima/ · https://yosi.pl/nasze-aplikacje/import-dodatkow/
- integracja programu ERP z CRM: https://www.comarch.pl/erp/comarch-optima/crm-i-serwis/ · https://synergiuscrm.pl/crm-zintegrowany-integracja-crm-z-comarch-optima-erp · https://itcube.pl/crm-zintegrowany-z-erp-optima · https://devesol.pl/integracja-comarch-optima-i-erp-xl-z-innymi-systemami/ · https://www.powercrm.pro/edukacja/integracja-crm-z-comarch-optima · https://aurabusiness.pl/integracja-crm-z-comarch-optima-erp · https://www.alumio.com/connect/comarch-optima-to-zoho-crm
- KSeF z ERP: https://www.comarch.pl/erp/ksef/ · https://www.ey.com/pl_pl/insights/tax/integracja-systemow-erp-ksef-api · https://streamsoftkrakow.pl/blog/ksef-a-system-erp-co-musisz-przygotowac/ · https://docway.pl/integracja-ksef-z-erp-5-scenariuszy-wdrozeniowych-i-ich-rzeczywiste-koszty/ · https://symfonia.pl/blog/prawo/ksef/integracja-ksef-z-twoim-systemem-ksiegowym/ · https://ksefgpt.pl/pl/wiedza/technologia/integracja-erp-z-ksef

Znaki towarowe:

- https://www.parp.gov.pl/component/content/article/54109:legalne-uzywanie-cudzych-znakow-towarowych-stan-prawny-i-przykladowe-orzecznictwo · https://rpms.pl/dozwolony-uzytek-znaku-towarowego/ · https://lexlege.pl/prawo-wlasnosci-przemyslowej/art-156/

Agent AI i automatyzacja AI:

- https://dokodu.it/agenci-ai · https://dokodu.it/blog/agenci-ai/agent-ai-w-firmie · https://feuai.pl/agent-ai-dla-firm-jak-automatyzowac-procesy-biznesowe-z-wykorzystaniem-sztucznej-inteligencji/ · https://arturjablonski.com/blog/agent-ai-co-to-poznaj-korzysci-biznesowe/ · https://www.supremo.pl/blog-posty/agenci-ai-czym-sa-jak-dzialaja-i-do-czego-sluza-w-firmach-kompleksowy-przewodnik · https://www.algorcomp.pl/uslugi/agent-ai · https://wojciechmatula.com/agenci-ai/ · https://fundacjaai.com/blog/agent-ai-dla-firm/ · https://agenciai.pl/ · https://www.sap.com/poland/resources/ai-agents-use-cases
- https://waspit.pl/blog/agenci-ai-dla-firm-jak-autonomiczne-systemy-ai-automatyzuja-zlozone-procesy-biznesowe · https://avangardo.pl/automatyzacje-i-agenci-ai/ · https://mojafirma.ai/uslugi/agenci-ai · https://www.aigents.pl/ · https://4bsystems.pl/programowanie-projektowanie/agenci-ai-dla-firm/ · https://activeai.pl/agenci-ai/ · https://insideweb.pl/agenci-ai/
- https://dokodu.it/blog/wdrozenie-ai-w-firmie · https://jsystems.pl/blog/show_post/10_automatyzacji_ai_ktore_wdrozysz_w_swojej_firmie_od_zaraz/ · https://dokodu.it/automatyzacja-ai · https://antonilacki.com/blog/automatyzacja-ai-w-firmie/ · https://automatyzacjez.ai/ · https://cryps.pl/artykul/automatyzacja-pracy-w-firmie-dzieki-ai/ · https://www.sagiton.pl/en/services/ai-automation

Artykuły:

- audyt: https://www.simplefast.ai/uslugi/audyt-ai · https://lukaszpodgorski.pl/cennik/ · https://iteon.pl/audyt-automatyzacji/ · https://www.nocodework.io/post/audyt-procesow-jak-wyglada · https://www.nocodework.io/post/audyt-procesow-firmy-w-polsce-2026 · https://mkmlabs.pl/blog/audyt-ai-dla-firmy-produkcyjnej/ · https://mgoralski.pl/blog/co-to-jest-audyt-procesow/ · https://majchrzycki.com/blog/ile-kosztuje-audyt-ai-i-wdrozenie-agentow-ai-w-firmie
- koszt przepisywania: https://codebright.pl/blog/koszt-recznego-klikania · https://www.algorcomp.pl/baza-wiedzy/ile-czasu-firma-traci-na-reczne-procesy · https://www.pavenow.io/pl/blog/ocr-vs-reczne-wpisywanie-faktur · https://stackpilot.pl/blog/reczne-procesy-w-firmie-ile-kosztuja-i-jak-to-policzyc · https://dchouse.pl/kalkulatory/chaos-it-erp · https://dchouse.pl/blog/ile-kosztuje-brak-automatyzacji-msb-50-osob
- agent / RPA / API: https://aitomation.com/guides/ai-agents-vs-rpa/ · https://techyorker.com/erp-automation-choosing-apis-rpa-or-a-hybrid/ · https://www.tooljunction.io/blog/ai-agent-vs-rpa · https://www.designveloper.com/blog/ai-agents-vs-rpa/ · https://nominal.so/blog/ai-agents-rpa-api/ · https://supergood.ai/blog/rpa-vs-api-integration · https://hdsoft.fi/2024/11/11/rozne-rpa-i-integracja-co-przyniosa-twojej-firmie/
