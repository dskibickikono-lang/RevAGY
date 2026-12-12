---
id: T-20261212-010
title: Zgłoszenie adresów revagy.pl do IndexNow i Google Search Console (nowe wpisy Wiedzy)
channel: pm-local
requested_by: owner
status: czeka-na-wlasciciela
created: 2026-12-12
updated: 2026-12-12
branch: agent/indeksacja-wpisow
base: main (bc8dc0c)
depends_on: T-20261211-050 (wydanie db67ad3)
decisions: [D-039]
---

# T-20261212-010 — szybsza indeksacja nowych wpisów /wiedza/

Zlecenie właściciela 12.12.2026 12:08 CET: „Tak” na propozycję zgłoszenia adresów do Google Search Console i IndexNow.
Produkcja: `db67ad3`, mapa witryny 51 adresów.

## Ustalenia

- IndexNow jest już wdrożone (D-039, T-022): klucz `public/0c8dd46a3a9f367c383554c85d42412e.txt`, serwowany na
  produkcji (200, poprawna treść), skrypt `tools/indexnow-ping.cjs`. **Zmiana kodu niepotrzebna.**
- Skrypt domyślnie czyta `dist/sitemap.xml`; użyto mapy pobranej z produkcji (`--sitemap=`), więc zgłoszono
  dokładnie to, co jest na revagy.pl.

## Wykonane

- 12.12.2026 12:09 CET: `node tools/indexnow-ping.cjs --sitemap=<mapa z produkcji>` → `api.indexnow.org` **200
  (przyjęte)**, 51 adresów. IndexNow przekazuje zgłoszenie do Bing, Yandex, Seznam, Naver. Google nie korzysta z IndexNow.

## Do zrobienia przez właściciela (Google Search Console, właściwość revagy.pl)

1. Indeksowanie → Mapy witryn → dodać `sitemap.xml` (albo „Prześlij ponownie”, jeśli jest).
2. Sprawdzanie adresu URL → „Poproś o zindeksowanie” (limit ok. 10 dziennie) dla:
   `/wiedza.html`, `/wiedza/agent-ai-w-back-office.html`, `/wiedza/api-plik-czy-baza-danych.html`,
   `/wiedza/oferta-z-danych-crm.html`, `/wiedza/offboarding-pracownika.html`,
   `/wiedza/przygotowanie-do-wdrozenia-automatyzacji.html`, `/wiedza/raport-zmianowy-bez-przepisywania.html`,
   `/wiedza/umowa-powierzenia-z-wykonawca-automatyzacji.html`, `/wiedza/utrzymanie-automatyzacji-po-wdrozeniu.html`,
   `/wiedza/uzgodnienia-bankowe-bez-recznego-parowania.html`.
3. Pozostałe wpisy Google znajdzie z mapy witryny; ewentualnie kolejne 10 następnego dnia.

## Na przyszłość

Po każdym wydaniu z nowymi adresami: `curl -s https://revagy.pl/sitemap.xml -o /tmp/sitemap.xml &&
node tools/indexnow-ping.cjs --sitemap=/tmp/sitemap.xml` (bez SSH, bez builda).
