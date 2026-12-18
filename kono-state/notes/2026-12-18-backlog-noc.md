# Backlog nocny 18.12.2026: 33 nowe issues z planami

Zlecenie właściciela 17.12.2026 23:59 UTC (00:59 CET): „przez noc znajdź mi przynajmniej 30 nowych rzeczy do backlogu i zapisz je
w issues. Później zacznij przygotowywać plan na każde issues pokolei”. Uzupełnienie 18.12 00:01 UTC: co najmniej 5 tematów
o rozbudowie oferty, case studies i strukturze wdrożeń dla marketingu (inspiracja: projekt MARKETING RevOps) oraz awatary,
grafiki i filmy z dubbingiem we współpracy ze SPOTKAJ STUDIO.

Karta: `kono-state/tasks/T-20261218-020-backlog-noc.md`. Etykieta wszystkich issues: `backlog-noc-1218`.

## Jak szukano

- build `main` @ `5f7bf66` i skan `dist/` (51 adresów: tytuły, opisy, `og:image`, JSON-LD, obrazy, daty w mapie strony),
- odczyt nagłówków i kodów produkcji (`curl -I`, tylko GET/HEAD),
- przegląd `src/config`, `src/data`, `integrations/`, `tools/lighthouse.json`, workflow CI, ustawień bezpieczeństwa repo,
- kart `kono-state/tasks/` (statusy, duplikaty ID),
- prywatnego repo `MARKETING-RevOps` (tylko odczyt; do repo publicznego trafiają wyłącznie kategorie, bez liczb, nazw osób
  i klientów końcowych).

Każdy kandydat porównany z 57 istniejącymi issues (otwarte i zamknięte). Pominięte tematy odrzucone przez właściciela:
monitoring dostępności (#82), kopie zapasowe (#83), gradient, dostępność i VoiceOver (#75), waga strony i media (#127),
`topic=audyt` (#56). Pominięte jako duble: CSP `unsafe-inline` i raporty CSP (#91), cache i brotli (#121), Caddy (#84).

## Lista

| Issue | Priorytet | Tytuł |
|---|---|---|
| #312 | P2 | Oferta: dział „Marketing i RevOps” w menu „Dla działów” (nowa podstrona) |
| #313 | P2 | Case study: wdrożenie AI RevOps w marketingu i sprzedaży (Grupa KONO) |
| #314 | P2 | Struktura wdrożeń: osobna podstrona dla każdego opisu wdrożenia ze stałym szablonem |
| #315 | P2 | Moduły oferty RevOps: pomiar czasu reakcji na leady i panel kampanii do kosztu leada sprzedażowego |
| #316 | P3 | Moduł oferty: fabryka treści marketingowych z akceptacją człowieka |
| #317 | P3 | Blog: klaster „Marketing i RevOps” (ósmy klaster) i pierwsze 4 wpisy |
| #318 | P3 | Materiał do pobrania i zapis na nowe wpisy (druga fala bloga, D-065 pkt 11) |
| #319 | P2 | Filmy z lektorem i dubbingiem na podstrony we współpracy ze SPOTKAJ STUDIO |
| #320 | P3 | Awatar prezentera REVAGY do filmów i materiałów (SPOTKAJ STUDIO) |
| #321 | P3 | Spójny zestaw grafik: schematy procesów i ilustracje do podstron i wpisów (SPOTKAJ STUDIO) |
| #322 | P2 | Kwota płatnego pilota Enterprise (D-030: „Kwoty jeszcze nie ma”) |
| #323 | P2 | Strona „O REVAGY”: kim jesteśmy, jak pracujemy, dane firmy |
| #324 | P2 | Daty modyfikacji stron wpisywane ręcznie i nieaktualne: mapa strony i pliki dla agentów pokazują stare daty |
| #325 | P3 | Adres /index.html zwraca 200 zamiast przekierowania na / |
| #326 | P3 | Huby /wiedza/*, lista wpisów, kontakt i polityka udostępniają ten sam ogólny obraz og.jpg |
| #327 | P2 | Wpisy prawne (KSeF, RODO, AI Act): data stanu prawnego bez kontroli wieku |
| #328 | P3 | Odnośniki zewnętrzne we wpisach (źródła urzędowe) bez sprawdzania, czy działają |
| #329 | P2 | Profil firmy w Google: po założeniu adres profilu do sameAs (D-088 pkt 1) |
| #330 | P3 | Słownik pojęć automatyzacji i AI (krótkie definicje do cytowania) |
| #331 | P3 | Lista wpisów /wiedza.html: 30 wpisów bez filtra po dziale i bez wyszukiwania |
| #332 | P3 | Cele konwersji w Matomo: formularz, „Wybierz termin”, telefon i e-mail jako jeden lejek |
| #333 | P3 | Adres strony rezerwacji terminu wpisany w trzech miejscach |
| #334 | P2 | Lighthouse w CI mierzy 9 z 51 stron: bez dla-firm, wdrożeń, produkcji, listy wpisów i wpisów bloga |
| #335 | P3 | Lighthouse w CI pada sporadycznie na awarii Chrome bez automatycznego ponowienia |
| #336 | P2 | Ruleset gałęzi main wymaga tylko joba „Typy i lint”: build, testy i Lighthouse nie blokują scalenia |
| #337 | P3 | Skanowanie kodu w GitHub wyłączone: brak CodeQL i wzorców sekretów spoza dostawców |
| #338 | P2 | Karty zadań kono-state: status `w-przegladzie` po scaleniu i zdublowany identyfikator |
| #339 | P3 | CLAUDE.md opisuje się jako „minimalny” i odsyła do zamkniętego #117 |
| #340 | P3 | Brak notatek wydania: co weszło na produkcję między wydaniami |
| #341 | P3 | security.txt: data Expires bez przypomnienia w kontrolach |
| #342 | P3 | IndexNow zgłaszane ręcznie po wydaniu i bywa pomijane |
| #343 | P3 | Strona 404 bez propozycji: tylko powrót na główną i kontakt |
| #344 | P3 | Przejście między podstronami bez wcześniejszego pobrania (Speculation Rules) |

Plan wykonania każdego issue jest w pierwszym komentarzu pod issue (kroki, pliki, kto decyduje wg macierzy autonomii,
kontrole, szacunek, ryzyko).

## Co wymaga właściciela

- Oferta i treści sprzedażowe: #312, #313, #315, #316, #322 (ceny i oferta tylko właściciel).
- Nowe strony lub menu (plan i zgoda): #312, #314, #317, #318, #323, #330.
- Media i współpraca ze studiem (umowa, prawa, wizerunek): #319, #320, #321.
- Ustawienia GitHub: #336 (wymagane checki), #337 (CodeQL, sekrety).
- Panel Matomo: #332. Profil Google: #329.
- Wydanie nginx (dosłowna zgoda SSH): #325, #344.

## Co agent może zrobić bez pytania (macierz autonomii)

#324, #326, #327, #328, #331, #333, #334, #335, #338, #339, #340, #341, #342, #343 (narzędzia, CI, dokumentacja,
drobne techniczne poprawki; główna tylko bez zmiany wyglądu, D-089).

## Przegląd

Niezależny przegląd (subagent, tylko odczyt) 18.12: APPROVE, bez ustaleń blokujących. Poprawione w treści issues:
odwołania do D-020/D-083 (#314), D-086/D-042 (#322), D-022 (#312, #323), D-064/D-067 (#312), #81 (#336), #118 (#338),
fakty w #320 (kontakt bez zdjęcia), #331 (źródło serii wpisów), #333 (trzy kopie adresu), #338 (lista kart i duplikat),
skrócony opis źródła projektu RevOps (#312, #313, #315, #316).
