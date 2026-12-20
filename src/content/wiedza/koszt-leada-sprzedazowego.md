---
tytul: "Koszt leada sprzedażowego zamiast kosztu kontaktu"
tytulSeo: "Koszt leada sprzedażowego: jak go policzyć"
opis: "Dlaczego koszt formularza z panelu reklam myli, jak policzyć koszt leada sprzedażowego i szansy z CRM i jakich danych potrzeba, żeby wynik był uczciwy."
lead: "Koszt leada sprzedażowego to wydatek na kampanię podzielony przez liczbę leadów, które handlowiec uznał za realną szansę, a nie przez liczbę formularzy. Żeby go policzyć, każdy lead musi mieć w CRM kampanię, z której przyszedł, i status nadany przez sprzedaż według wspólnej definicji. Wtedy kampanie porównuje się po sprzedaży, a nie po kliknięciach."
klaster: marketing-i-revops
usluga: /marketing-revops.html
powiazane: [lead-z-reklamy-w-crm, czas-reakcji-na-leady, raport-sprzedazy-z-crm]
datePublished: "2026-12-20"
dateModified: "2026-12-20"
fraza: "koszt leada sprzedażowego"
intencja: informacyjna
teza:
  liczba: "25 minut"
  opis: "bezpłatnej konsultacji jednego procesu"
wSkrocie:
  - etykieta: Dla kogo
    tresc: "Szef marketingu i zarząd, którzy oceniają kampanie po koszcie formularza z panelu reklam i nie wiedzą, które z nich dają sprzedaż."
  - etykieta: Co zmienia
    tresc: "Koszt kampanii liczony na lead sprzedażowy, szansę i umowę, z danych w CRM. Marketing i sprzedaż używają jednej definicji leada."
  - etykieta: Ile trwa
    tresc: "Pierwsza automatyzacja: {{oferta.terminPierwszejAutomatyzacji}}."
  - etykieta: Ile kosztuje
    tresc: "Konsultacja jest bezpłatna. Audyt procesu: {{oferta.cenaAudytu}}, wliczany we wdrożenie. Cenę wdrożenia podajemy po audycie."
pytania:
  - pytanie: "Kto decyduje, że lead jest leadem sprzedażowym?"
    odpowiedz: "Handlowiec po pierwszej rozmowie, według definicji ustalonej wspólnie z marketingiem: na przykład firma z Waszego segmentu, konkretna potrzeba i osoba, która może decydować albo wskazać decydenta. Status zapisuje się w CRM jednym polem, a powód odrzucenia wybiera z krótkiej listy."
  - pytanie: "Co z wydatkami, których nie da się przypisać do jednej kampanii?"
    odpowiedz: "Wydatki wspólne, na przykład stałą opiekę nad kampaniami albo materiały używane w kilku z nich, pokazujemy osobno albo dzielimy według ustalonej reguły. Ważne, żeby reguła była zapisana i stosowana co miesiąc tak samo, inaczej porównanie miesięcy traci sens."
  - pytanie: "Czy dane o wydatkach trzeba przepisywać z panelu reklam?"
    odpowiedz: "Nie. Wydatki pobieramy z systemu reklamowego przez interfejs API albo z eksportu pliku, a leady i ich statusy z CRM. Zestawienie powstaje z obu źródeł bez ręcznego składania arkusza."
szkic: false
---

## Dlaczego koszt formularza myli

Panel reklam liczy, ile kosztował formularz albo kliknięcie. To wygodna liczba, bo jest od razu, ale opisuje tylko pierwszy krok. Kampania, która daje tanie formularze, może przynosić głównie zapytania spoza Waszego segmentu, studentów piszących pracę albo dostawców z ofertą. Kampania z droższym formularzem może za to dawać rozmowy, które kończą się umową.

Jeśli kampanie ocenia się po koszcie formularza, budżet płynie do tych, które dają dużo zgłoszeń, a nie do tych, które dają sprzedaż. Handlowcy widzą to od razu, bo dzwonią do coraz gorszych leadów, ale ich ocena nie wraca do marketingu.

## Cztery koszty zamiast jednego

Zamiast jednej liczby z panelu reklam liczymy koszt na kolejnych etapach drogi leada:

| Koszt | Jak liczymy | Co mówi |
| --- | --- | --- |
| Koszt kontaktu | Wydatek na kampanię przez liczbę formularzy i zapytań | Czy kampania w ogóle przyciąga zgłoszenia |
| Koszt leada sprzedażowego | Wydatek przez liczbę leadów uznanych przez handlowca za realne | Czy zgłoszenia pasują do Waszego klienta |
| Koszt szansy sprzedaży | Wydatek przez liczbę leadów, które dostały ofertę | Czy rozmowy przechodzą w konkretną potrzebę |
| Koszt pozyskania klienta | Wydatek przez liczbę podpisanych umów | Czy kampania się opłaca |

Pierwsza liczba jest w panelu reklam. Pozostałe trzy wymagają danych z CRM, czyli kampanii przy każdym leadzie i statusów nadanych przez sprzedaż. Jak doprowadzić lead z reklamy do CRM razem z kampanią, opisujemy w tekście o [leadzie z reklamy w CRM](/wiedza/lead-z-reklamy-w-crm.html).

## Wspólna definicja leada sprzedażowego

Najtrudniejsza część nie jest techniczna. Marketing i sprzedaż muszą ustalić, kiedy lead jest leadem sprzedażowym, i zapisać to tak, żeby każdy handlowiec oceniał tak samo. Dobra definicja:

- mieści się w kilku zdaniach i opisuje klienta, potrzebę i osobę po drugiej stronie,
- ma krótką listę powodów odrzucenia: poza segmentem, brak potrzeby, brak kontaktu, dostawca, duplikat,
- wymaga oceny w ustalonym czasie po pierwszej rozmowie, żeby lead nie wisiał bez statusu,
- zmienia się tylko wspólną decyzją i od konkretnej daty, żeby było wiadomo, od kiedy liczby są porównywalne.

Lead bez oceny psuje wynik tak samo jak lead bez kampanii. Dlatego automat przypomina handlowcowi o leadach, które po rozmowie nie dostały statusu, tak jak przypomina o leadach bez pierwszego kontaktu. Jak mierzyć ten pierwszy krok, opisujemy w tekście o [czasie reakcji na leady](/wiedza/czas-reakcji-na-leady.html).

## Skąd biorą się dane

Zestawienie łączy dwa źródła:

- **wydatki** z systemu reklamowego, pobierane według kampanii i dnia, przez interfejs API albo z eksportu,
- **leady i ich statusy** z CRM: kampania, data wpływu, ocena handlowca, oferta, umowa.

Łączy je ta sama nazwa kampanii, dlatego słownik kampanii ustala się raz i pilnuje przy każdej nowej. Okres liczymy od daty wpływu leada, a nie od daty umowy, bo sprzedaż B2B trwa tygodnie, a wydatek dotyczy miesiąca, w którym przyszedł klient. Takie zestawienie może trafiać do cotygodniowego [raportu sprzedaży z CRM](/wiedza/raport-sprzedazy-z-crm.html).

## Co zostaje ludziom

Automat pobiera wydatki, łączy je z leadami w CRM, przypomina o brakujących ocenach i składa zestawienie. Definicję leada sprzedażowego, reguły podziału wydatków wspólnych i decyzje o budżecie podejmują ludzie. Ocena leada po rozmowie zostaje u handlowca.

Co automatyzujemy w marketingu i RevOps, pokazujemy na stronie [marketing i RevOps](/marketing-revops.html). Na [bezpłatnej konsultacji jednego procesu](/kontakt.html) sprawdzimy, czy Wasze leady mają w CRM kampanię i status i od czego zacząć liczenie.
