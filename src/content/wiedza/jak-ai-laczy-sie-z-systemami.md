---
tytul: "Jak AI łączy się z systemami firmy: protokół MCP po ludzku"
tytulSeo: "Jak AI łączy się z systemami: MCP po ludzku"
opis: "Czym jest protokół MCP, jak model AI dostaje przez niego dostęp do systemu ERP, CRM i poczty oraz jakie zasady bezpieczeństwa ustalić przed wdrożeniem."
lead: "MCP (Model Context Protocol) to otwarty standard łączenia aplikacji AI z systemami firmy. Serwer MCP opisuje, co udostępnia: narzędzia, dane i gotowe polecenia. W typowym układzie dostęp do systemu ma serwer, a model widzi listę dozwolonych czynności i ich wyniki. Ich zakres ustalasz Ty, w serwerze i w uprawnieniach konta, z którego serwer korzysta."
klaster: integracje-i-agenci-ai
usluga: /integracja-systemow.html
powiazane: [ai-a-rodo, porownanie-rozwiazan, koszt-recznego-przepisywania-danych]
datePublished: "2026-12-05"
dateModified: "2026-12-05"
fraza: "MCP integracja AI z systemami"
intencja: informacyjna
teza:
  liczba: "3 rodzaje"
  opis: "narzędzia, zasoby i polecenia w serwerze MCP"
wSkrocie:
  - etykieta: Co to jest
    tresc: "Otwarty standard, przez który aplikacja z modelem AI korzysta z systemów firmy. To protokół z publiczną specyfikacją, a nie produkt jednego dostawcy."
  - etykieta: Co daje
    tresc: "System podłączasz raz, a korzystać z niego może każdy zgodny asystent albo agent AI, zamiast osobnej integracji dla każdego narzędzia."
  - etykieta: Na co uważać
    tresc: "Model może zrobić tyle, na ile pozwala konto serwera. Zacznij od odczytu, a zapisy i wysyłkę zostaw do zatwierdzenia przez człowieka."
pytania:
  - pytanie: "Czy MCP to produkt albo system konkretnej firmy?"
    odpowiedz: "Nie. To otwarty protokół z publiczną specyfikacją. Serwery i aplikacje zgodne z MCP budują różni dostawcy, a firma może też zbudować własny serwer dla swojego systemu."
  - pytanie: "Czy po podłączeniu MCP model widzi całą bazę danych?"
    odpowiedz: "Nie. Model widzi tylko to, co zwróci serwer MCP, a serwer działa w uprawnieniach konta, które mu nadasz. Jeśli konto ma dostęp tylko do odczytu wybranych pól, model nie zobaczy reszty i niczego nie zapisze."
  - pytanie: "Czy do MCP potrzebny jest agent AI?"
    odpowiedz: "Potrzebna jest aplikacja z modelem, która obsługuje MCP: asystent albo agent. Zwykła integracja oparta na regułach, która przenosi dane stałą ścieżką, nie używa modelu i MCP nie potrzebuje."
  - pytanie: "Czy MCP zadziała z systemem, który nie ma interfejsu API?"
    odpowiedz: "Serwer MCP musi skądś brać dane: z interfejsu API, z wymiany plików albo z bazy danych w trybie odczytu, za zgodą dostawcy. Jeśli system nie udostępnia danych żadną z tych dróg, MCP tego nie zmieni."
zrodla:
  - nazwa: "Model Context Protocol: czym jest protokół (dokumentacja)"
    adres: "https://modelcontextprotocol.io/docs/getting-started/intro"
    stan: "2026-12-05"
  - nazwa: "Specyfikacja Model Context Protocol: funkcje serwera"
    adres: "https://modelcontextprotocol.io/specification/2026-07-28/server"
    stan: "2026-12-05"
  - nazwa: "Specyfikacja Model Context Protocol: narzędzia i zasady bezpieczeństwa"
    adres: "https://modelcontextprotocol.io/specification/2026-07-28/server/tools"
    stan: "2026-12-05"
szkic: false
---

## MCP w jednym akapicie

Do niedawna każde narzędzie AI potrzebowało osobnej integracji z każdym systemem: asystent z systemem CRM, agent z systemem ERP, jeszcze inny program z pocztą. MCP (Model Context Protocol) porządkuje to jak wspólne gniazdo: dokumentacja protokołu porównuje go do uniwersalnego złącza, które pasuje do wielu urządzeń. System firmy dostaje jeden serwer MCP, który opisuje, co udostępnia. Każda aplikacja z modelem AI, która obsługuje ten protokół, może z niego korzystać bez pisania integracji od nowa.

MCP to nazwa protokołu, a nie programu. Nie kupujesz „systemu MCP”, tylko podłączasz swoje systemy w standardzie, który rozumieją różne narzędzia AI.

## Trzy elementy, które udostępnia serwer MCP

Specyfikacja dzieli to, co serwer pokazuje modelowi, na trzy rodzaje. Każdy ma innego „właściciela” decyzji o użyciu.

| Element | Co to jest | Kto decyduje o użyciu | Przykład w firmie |
| --- | --- | --- | --- |
| Narzędzia | Czynności, które model może wywołać | Model, a przy czynnościach wrażliwych człowiek, który je zatwierdza | Znajdź zamówienia klienta w systemie ERP, utwórz zadanie w systemie CRM |
| Zasoby | Dane dołączane jako kontekst | Aplikacja, z której korzysta pracownik: daje wybór albo dołącza je sama | Cennik, karta klienta, procedura reklamacji |
| Gotowe polecenia | Szablony przygotowane w serwerze | Użytkownik, który wybiera je w aplikacji | Przygotuj podsumowanie zamówienia dla klienta |

## Jak wygląda jedno zapytanie

1. Handlowiec pyta asystenta AI: „Które zamówienia tego klienta są opóźnione?”.
2. Aplikacja pobiera z serwera MCP listę dostępnych narzędzi i ich opisy.
3. Model wybiera narzędzie do wyszukania zamówień i przygotowuje parametry wywołania.
4. Aplikacja pokazuje, co i z jakimi danymi zostanie wywołane, a przy czynnościach wrażliwych prosi człowieka o zgodę. Specyfikacja to zaleca, ale nie wymusza, więc sprawdź to w narzędziu, które wybierasz.
5. Serwer sprawdza uprawnienia i pobiera z systemu ERP tylko uzgodnione pola.
6. Wynik wraca do modelu, który odpowiada handlowcowi zwykłym językiem.

W tym układzie model nie łączy się z systemem ERP bezpośrednio. Wywołania idą przez serwer, a serwer działa w granicach konta, które mu nadasz.

## MCP czy zwykła integracja

Nie każdy proces potrzebuje modelu AI. Jeśli dane płyną zawsze tą samą ścieżką, na przykład zamówienie z formularza trafia do systemu ERP, a faktura z poczty do obiegu, wystarczy integracja oparta na regułach. Jest przewidywalna, łatwa do sprawdzenia i nie wymaga modelu ani MCP.

MCP ma sens tam, gdzie pytania są za każdym razem inne i nie da się z góry zaprogramować każdej ścieżki: asystent dla handlowców, który sięga do systemu CRM i ERP, albo agent, który przygotowuje odpowiedź na reklamację na podstawie kilku źródeł. Jak dobrać drogę łączenia systemów, opisujemy na stronie [Integracja systemów](/integracja-systemow.html).

## Pięć zasad przed podłączeniem systemu

- **Osobne konto techniczne z minimalnymi uprawnieniami.** Serwer MCP nigdy nie działa na koncie administratora ani na koncie konkretnego pracownika.
- **Najpierw tylko odczyt.** Zapis dopuść dopiero po pilotażu i wyłącznie drogą, którą wspiera dostawca systemu.
- **Zgoda człowieka przy zapisach i wysyłce.** Specyfikacja zaleca, żeby człowiek mógł odrzucić wywołanie narzędzia, a aplikacja prosiła o potwierdzenie czynności wrażliwych i pokazywała dane wejściowe przed wywołaniem.
- **Dziennik wywołań.** Specyfikacja zaleca zapisywanie użycia narzędzi do celów kontroli. Zapisuj, które narzędzie, kiedy i z jakimi parametrami zostało użyte. Bez tego nie sprawdzisz, co model zrobił.
- **Serwery tylko z zaufanych źródeł.** Według specyfikacji opisy zachowania narzędzi z niezaufanych serwerów trzeba traktować jako niepewne. Treść pobrana z systemu, na przykład e-mail od klienta, może też zawierać tekst, który próbuje wydać modelowi polecenie. Dlatego zapis i wysyłka zostają za zgodą człowieka, a nie tylko za decyzją modelu.

Jeśli przez MCP mają przechodzić dane osobowe, obowiązuje RODO tak samo jak przy każdym innym przetwarzaniu. Opisujemy je w tekście [AI w firmie a RODO](/wiedza/ai-a-rodo.html).

## Przykład: serwer MCP na naszej stronie

Nasza strona ma własny serwer MCP, dostępny w [publicznym repozytorium](https://github.com/dskibickikono-lang/RevAGY/tree/main/tools/mcp-revagy). Działa tylko do odczytu: czyta pliki zbudowanej strony, niczego nie wysyła, nie łączy się z siecią i nie zapisuje plików. Każde narzędzie jest oznaczone jako tylko do odczytu. Narzędzie do przygotowania zapytania o konsultację składa jedynie tekst wiadomości, a wysyła ją człowiek ze swojej skrzynki.

Tę samą zasadę stosujemy we wdrożeniach: każda integracja dostaje tylko potrzebne uprawnienia, każdy zapis ma wpis w dzienniku, a przypadek powyżej ustalonego progu czeka na decyzję człowieka.

## Lista kontrolna przed pierwszym serwerem MCP

- Wybierz jeden proces i spisz pytania, na które asystent ma odpowiadać.
- Wskaż systemy i pola, których te pytania naprawdę potrzebują.
- Załóż konto techniczne z dostępem tylko do odczytu tych pól.
- Ustal, które czynności wymagają zgody człowieka i kto ją wydaje.
- Włącz dziennik wywołań i ustal, kto go przegląda.
- Sprawdź, czy przez serwer przechodzą dane osobowe, i przygotuj umowę powierzenia z dostawcą modelu.

Jeśli chcesz sprawdzić, czy w Twoim procesie wystarczy zwykła integracja, czy potrzebny jest agent z MCP, [umów bezpłatną konsultację](/kontakt.html).
