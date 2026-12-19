---
tytul: "Przydzielanie leadów handlowcom według jasnych reguł"
tytulSeo: "Automatyczne przydzielanie leadów handlowcom"
opis: "Jak automat przydziela leady handlowcom według regionu, obciążenia i dostępności, przekazuje dalej zapytania bez reakcji i zapisuje, dlaczego wybrał daną osobę."
lead: "Automatyczne przydzielanie leadów działa, gdy reguły są spisane w jednym miejscu: kto obsługuje który region i temat, kto jest dziś dostępny, ile spraw ma otwartych i co się dzieje, gdy handlowiec nie zareaguje. Automat stosuje te reguły do każdego zapytania i zapisuje powód wyboru. Zmiana reguł i rozmowa z klientem zostają u ludzi."
klaster: sprzedaz
usluga: /sprzedaz.html
powiazane: [lead-z-formularza-w-crm, raport-sprzedazy-z-crm, oferta-z-danych-crm]
datePublished: "2026-12-19"
dateModified: "2026-12-19"
fraza: "automatyczne przydzielanie leadów handlowcom"
intencja: informacyjna
teza:
  liczba: "25 minut"
  opis: "bezpłatnej konsultacji jednego procesu"
wSkrocie:
  - etykieta: Dla kogo
    tresc: "Dyrektor sprzedaży i szef zespołu handlowego, u których leady rozdziela ręcznie jedna osoba, a handlowcy spierają się, czyj jest klient."
  - etykieta: Co zmienia
    tresc: "Każdy lead dostaje handlowca według spisanych reguł, z uwzględnieniem urlopów i obciążenia. Lead bez reakcji przechodzi dalej, a powód wyboru jest zapisany."
  - etykieta: Ile trwa
    tresc: "Pierwsza automatyzacja: {{oferta.terminPierwszejAutomatyzacji}}."
  - etykieta: Ile kosztuje
    tresc: "Konsultacja jest bezpłatna. Audyt procesu: {{oferta.cenaAudytu}}, wliczany we wdrożenie. Cenę wdrożenia podajemy po audycie."
pytania:
  - pytanie: "Co się dzieje z leadem, gdy handlowiec jest na urlopie?"
    odpowiedz: "Automat sprawdza dostępność przed przypisaniem, na przykład w kalendarzu albo w systemie HR. Lead trafia wtedy do zastępcy wskazanego w regułach. Gdy handlowiec wraca, zapytania od jego obecnych klientów mogą wrócić do niego, jeśli tak ustalisz."
  - pytanie: "Czy handlowiec może oddać lead albo przekazać go koledze?"
    odpowiedz: "Tak. Przekazanie odbywa się w CRM, a automat zapisuje je w dzienniku razem z powodem. Dzięki temu widać, które leady wracają do puli i dlaczego, a reguły można poprawić na podstawie faktów, a nie wrażeń."
  - pytanie: "Czy przydział leadów korzysta z modeli AI?"
    odpowiedz: "Nie musi. Region, temat, wielkość firmy, obciążenie i dostępność to stałe reguły, więc każdą decyzję da się odtworzyć. Model językowy może pomóc odczytać temat z treści zapytania, gdy formularz go nie zawiera, a zapytanie, którego temat jest niepewny, trafia do wskazanej osoby."
  - pytanie: "Czy musimy zmienić CRM?"
    odpowiedz: "Nie. Reguły działają na CRM, na którym pracujesz: łączymy się z nim przez interfejs API, wymianę plików albo, za zgodą dostawcy, przez dostęp do bazy danych. Jeśli CRM nie ma żadnej z tych dróg, mówimy to na konsultacji, przed audytem."
szkic: false
---

## Dlaczego ręczny przydział leadów zawodzi

W wielu zespołach leady rozdziela jedna osoba: szef sprzedaży albo asystentka zespołu. Dopóki zapytań jest mało, a handlowców kilku, to działa. Kłopoty pojawiają się, gdy zespół rośnie albo osoba rozdzielająca ma inne obowiązki:

- lead czeka, aż ktoś go zobaczy i zdecyduje, do kogo trafi,
- ten sam handlowiec dostaje więcej zapytań, bo jest pod ręką albo szybciej odpowiada na wiadomości,
- lead trafia do handlowca, który jest na urlopie, i nikt tego nie zauważa,
- dwóch handlowców uważa tego samego klienta za swojego,
- nikt nie potrafi powiedzieć, dlaczego lead trafił do tej, a nie innej osoby.

Skutek widać w wynikach: część zapytań dostaje odpowiedź późno albo wcale, a handlowcy tracą zaufanie do podziału. Jak zapytanie w ogóle trafia z formularza do CRM, opisujemy w tekście o [leadzie z formularza w CRM bez przepisywania](/wiedza/lead-z-formularza-w-crm.html). Tu zajmujemy się tym, co dzieje się potem: wyborem handlowca.

## Reguły przydziału, z których można wybierać

Nie ma jednej najlepszej reguły. Zwykle łączy się kilka w ustalonej kolejności:

| Reguła | Kiedy się sprawdza | Na co uważać |
| --- | --- | --- |
| Obecny opiekun | Zapytanie od firmy, która już kupuje albo ma otwartą sprawę | Firma musi być rozpoznana w CRM, na przykład po numerze NIP |
| Region | Handlowcy jeżdżą do klientów albo znają rynek lokalny | Podział regionów trzymany w jednym miejscu, nie w kilku kopiach |
| Temat albo produkt | Różne usługi sprzedają różne osoby | Formularz musi pytać o temat albo trzeba go odczytać z treści |
| Wielkość firmy | Mniejsze firmy obsługuje inny zespół niż duże | Pole w formularzu albo dane z rejestrów publicznych |
| Kolejka po kolei | Handlowcy mają podobne kompetencje i obszar | Sama kolejka nie widzi urlopów ani obciążenia |
| Obciążenie | Handlowcy mają różną liczbę otwartych spraw | Trzeba ustalić, co liczy się jako otwarta sprawa |
| Dostępność | Zespół pracuje w zmianach albo ma częste wyjazdy | Źródłem dostępności musi być kalendarz albo system HR, nie pamięć |

Typowa kolejność: najpierw obecny opiekun, potem region albo temat, a wewnątrz grupy kolejka z uwzględnieniem dostępności i obciążenia. Ostatnia reguła mówi, kto dostaje lead, którego żadna reguła nie przypisała.

## Co, gdy handlowiec nie zareaguje

Przypisanie to dopiero początek. Lead, który trafił do handlowca, ale nikt go nie podjął, jest tak samo stracony jak lead, który nie trafił nigdzie. Dlatego spisujemy także reguły eskalacji:

- **czas na pierwszy kontakt:** ile czasu handlowiec ma na podjęcie leadu, na przykład na odnotowanie telefonu albo maila w CRM,
- **przekazanie dalej:** do kogo trafia lead po upływie tego czasu, na przykład do kolejnej osoby w grupie albo do szefa zespołu,
- **godziny pracy:** czy czas liczy się tylko w godzinach pracy zespołu, czy także wieczorem i w weekend,
- **powiadomienie:** kto dostaje informację, że lead zmienił właściciela, żeby nie było dwóch telefonów do tego samego klienta.

Automat pilnuje tych terminów i przekazuje lead dalej sam. Szef sprzedaży nie musi codziennie przeglądać listy zaległych zapytań.

## Dziennik decyzji zamiast sporów

Każde przypisanie trafia do dziennika: kiedy przyszło zapytanie, która reguła zadziałała, do kogo trafił lead, czy był przekazany dalej i dlaczego. To ma dwa skutki.

Po pierwsze, spór o klienta rozstrzyga zapis, a nie pamięć. Po drugie, szef sprzedaży widzi, jak reguły działają w praktyce: czy któraś grupa dostaje za dużo leadów, czy przekazania dalej zdarzają się częściej u jednej osoby, czy pula leadów bez przypisania rośnie. Takie zestawienie może trafiać do cotygodniowego [raportu sprzedaży z CRM](/wiedza/raport-sprzedazy-z-crm.html).

## Jak zmierzyć, czy to działa

Zanim zmienimy sposób przydziału, zmierz punkt wyjścia z kilku ostatnich tygodni:

- ile czasu mija od wpływu zapytania do przypisania handlowca i do pierwszego kontaktu,
- ile leadów nie ma przypisanego handlowca albo ma przypisaną osobę nieobecną,
- jak leady rozkładają się między handlowców w tej samej grupie,
- ile leadów handlowcy oddają albo przekazują dalej i z jakiego powodu.

Po wdrożeniu mierzymy to samo, tak samo.

## Co zostaje ludziom

Automat stosuje reguły, pilnuje terminów i zapisuje decyzje. Reguły ustala szef sprzedaży i on je zmienia, gdy zmienia się zespół albo rynek. Rozmowa z klientem, ocena, czy zapytanie jest warte oferty, i cena zostają u handlowca.

Opisy wdrożeń w sprzedaży są na stronie [automatyzacja sprzedaży](/sprzedaz.html). Na [bezpłatnej konsultacji jednego procesu](/kontakt.html) sprawdzimy, które reguły przydziału już masz, a których brakuje, i od czego zacząć.
