---
id: T-20261206-005
title: Dowody integracji dla 18 nazw systemów (krok 9 normalnej ścieżki, D-059 Wariant 1)
channel: pm-local
requested_by: owner
status: wdrozone (17c6a7a, wydanie 856bdeb)
created: 2026-12-06
updated: 2026-12-14
branch: agent/dowody-nazwy-systemow
base: main
depends_on: D-018, D-033, D-050, D-059, T-049
---

# T-20261206-005 — dowody integracji dla nazw systemów

## Zakres

Przegląd (tylko odczyt) repozytoriów właściciela na komputerze lokalnym pod kątem 18 nazw:
Pipedrive, HubSpot, Salesforce, Comarch ERP, SAP, enova365, Subiekt, BaseLinker, Shopify,
WooCommerce, Microsoft 365, Google Workspace, Teams, Slack, Asana, Jira, Notion, PostgreSQL.
n8n i Make pominięte (osobna decyzja).

## Wynik (bez danych klientów)

| Nazwa | Dowód | Siła | Droga |
|---|---|---|---|
| Pipedrive | jest | produkcja | API |
| Google Workspace | jest | produkcja | API (Sheets), SMTP (Gmail) |
| Asana | jest | narzędzie wewnętrzne | API |
| Slack | jest | prototyp | pliki (eksport/import) |
| pozostałe 14 | brak | — / wzmianka | — |

Wszystkie dowody pochodzą od jednego podmiotu. Pełny raport z nazwami repozytoriów i datami
leży poza tym repo (pliki projektu: `dowody-nazwy-systemow/dowody.md`), bo zawiera kontekst klienta.

## Otwarte

1. Sprzeczność z D-059 („wszystkie 20 nazw potwierdzone produkcyjnie”): lokalne repozytoria potwierdzają 2.
   Brakujące źródła: repozytoria na serwerze, katalog poza workspace, dokumenty wdrożeń u innych klientów.
2. Zgody klientów na „łączyliśmy X” na podstronach potwierdza wyłącznie właściciel.
3. Zmiana `tools/nazwy-systemow.json`, podstron i rejestru decyzji: osobny krok po decyzji właściciela.

## Zmienione pliki

- `kono-state/tasks/T-20261206-005-dowody-nazwy-systemow.md` (ta karta)
