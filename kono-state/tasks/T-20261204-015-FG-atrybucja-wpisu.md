---
id: T-20261204-015-FG
title: forms-gateway — opcjonalna atrybucja ostatniego wpisu do zapytania
component: forms-gateway
channel: pm-local
owner: RevOps-Lead
status: projekt do przekazania do backlogu forms-gateway
created: 2026-12-08
depends_on: T-20261204-015
---

# Osobna karta forms-gateway — atrybucja wpisu

Adresat: PM RevOps-Lead. To lokalny projekt karty do założenia w backlogu forms-gateway; nie potwierdza
utworzenia zadania w zewnętrznym systemie ani zmian w repo bramki.

## Problem i zakres

Obecna karta 015 mierzy skuteczność bloga wyłącznie w Matomo po zgodzie. Istniejący `KONTAKT_NOTICE`
`revagy-2026-11-v1` opisuje odpowiedź na zapytanie. Plan podstaw bloga (sekcja 11) kieruje atrybucję do CRM
do osobnej karty obejmującej bramkę i informację o przetwarzaniu. Dlatego nie dopisujemy sluga do `referrer`,
UTM, wiadomości, ukrytego pola ani payloadu `lead.v2` w implementacji 015.

Jeśli atrybucja do CRM ma być wdrożona, ta karta musi dostarczyć kompletny uzgodniony kontrakt i nowe teksty
przed włączeniem pola we froncie. Nie wykorzystywać danych zapisanych przed zgodą ani odtwarzać poprzednich wizyt.

## Projekt informacji formularza — osobna nowa wersja

Proponowany identyfikator: `revagy-2026-12-blog-v2` (kandydat, do sprawdzenia dostępności w rejestrze bramki).
Poniższy tekst nie jest aktywnym `KONTAKT_NOTICE`. Zachowuje dotychczasowy opis obsługi zapytania i dodaje
osobny cel analityczny. Jego podstawę, sposób wykazania zgody, retencję i cofanie zgody musi uzgodnić właściciel
przetwarzania z RevOps-Lead przed przyjęciem wersji; sam ukryty parametr nie potwierdza zgody.

> Dane z formularza przetwarzamy, żeby odpowiedzieć na Twoje zapytanie (art. 6 ust. 1 lit. b lub f RODO). Administratorem jest Dawid Skibicki, prowadzący działalność pod marką REVAGY. Odbiorcy: Hetzner (serwer), Attio (CRM), Cloudflare Turnstile (ochrona przed spamem), Google (poczta i powiadomienia). Część z nich może przetwarzać dane poza EOG na podstawie standardowych klauzul umownych. Zapytanie przechowujemy przez czas obsługi i do 3 lat po jej zakończeniu. Jeżeli zgodzisz się na statystyki odwiedzin, do zapytania możemy dołączyć identyfikator ostatnio odwiedzonego artykułu, aby ocenić skuteczność naszych materiałów (art. 6 ust. 1 lit. a RODO). Możesz wysłać zapytanie bez tej zgody i cofnąć ją w dowolnym momencie. To nie jest zgoda na marketing. Szczegóły: https://revagy.pl/polityka-prywatnosci.html

Przed użyciem tego tekstu nowa polityka musi opisać odbiorców i cel połączenia sluga z konkretnym kontaktem,
odrębny czas przechowywania atrybucji w CRM oraz sposób cofnięcia zgody po wysłaniu zapytania.
Wersja polityki z 08.12.2026 przygotowana w 015 opisuje wyłącznie pomiar Matomo i nie włącza takiego połączenia.
Nie zmieniać opublikowanego tekstu starej wersji informacji; zachować jego obsługę dla starych frontów.

## Kontrakt do opracowania przez forms-gateway

1. Zaproponować osobne opcjonalne pole `last_blog_id`, bez URL, query, nazwisk i treści formularza. Weryfikować
   format sluga i przynależność do opublikowanych wpisów. Brak pola zachowuje działanie istniejących klientów.
2. Określić wersję schematu oraz powiązanie pola z nowym `notice_version` i informacją o zgodzie. Bramka nie może
   przyjmować pola na podstawie starej wersji informacji. Sposób postępowania z brakiem/cofnięciem zgody i pustą
   wartością ma być jawny; zgoda analityczna nie może stać się warunkiem przyjęcia zwykłego zapytania.
3. Uwzględnić nowe pole w kanonizacji i idempotencji payloadu, obsłudze błędów oraz zapisach do CRM.
   Nie umieszczać atrybucji ani danych formularza w analityce, logach błędów lub adresach URL.
4. Uzgodnić mapowanie i retencję w Attio oraz usuwanie atrybucji po cofnięciu zgody. Zachować rozdzielenie
   usunięcia danych analitycznych od obsługi samego zapytania. Nie deklarować gotowego pola CRM przed odbiorem.
5. Testy bramki: stary klient bez pola, nowy klient z dozwolonym slugiem, niedozwolony slug/URL/PII, stara informacja,
   brak zgody, duplikat i konflikt idempotencji. Test frontu: brak pola bez zgody, po cofnięciu i bez pamięci;
   zwykła wysyłka nadal działa. Konwersja Matomo nadal po potwierdzonym przyjęciu, nigdy z danymi pól.
6. Dopiero po odbiorze bramki przygotować osobną zmianę frontu z nowym `KONTAKT_NOTICE` i schematem, bez
   modyfikowania zachowania banera zgody. Merge i wydanie pozostają w gestii Dawida.

## Kryterium zakończenia

Nowa wersja kontraktu i informacji jest uzgodniona, zgodna po obu stronach i sprawdzona z poprzednim klientem;
slug pojawia się w CRM wyłącznie w uzgodnionym zakresie. Do tego czasu działa wyłącznie atrybucja Matomo z 015.
