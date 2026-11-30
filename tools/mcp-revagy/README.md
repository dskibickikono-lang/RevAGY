# Serwer MCP REVAGY (tylko do odczytu)

Lokalny serwer [Model Context Protocol](https://modelcontextprotocol.io) dla narzędzi CLI i IDE. Udostępnia fakty o REVAGY, ofertę, opisy wdrożeń, kalkulator zwrotu i treść stron w Markdown.

Serwer czyta wyłącznie pliki zbudowanej strony (katalog `dist`):

- `api-static/facts.json`, `api-static/offerings.json`, `api-static/case-studies.json`,
- `.well-known/mcp.json` (lista luster Markdown),
- lustra stron `*.html.md`.

Te pliki powstają przy `npm run build` z tych samych danych co strona (`integrations/agentic-web.mjs`). Dlatego serwer mówi dokładnie to samo co strona z tej samej wersji repozytorium.

## Zasada: tylko do odczytu

- Serwer niczego nie wysyła, nie łączy się z siecią, nie uruchamia innych programów i nie zapisuje plików.
- Każde narzędzie ma adnotację `readOnlyHint: true`.
- `prepare_consultation_brief` przygotowuje tylko tekst wiadomości. Wysyła ją człowiek ze swojej służbowej skrzynki na `kontakt@revagy.pl`.
- `read_page_markdown` i `resources/read` czytają tylko strony z listy luster w `dist/.well-known/mcp.json`. Inna nazwa albo ścieżka (np. `../`) kończy się błędem.

## Uruchomienie

Wymagany Node 22 (wersja z `.nvmrc`). Serwer używa tylko wbudowanych modułów Node.

```sh
git clone https://github.com/dskibickikono-lang/RevAGY.git
cd RevAGY
npm ci
npm run build
node tools/mcp-revagy/server.mjs --dist=dist
```

`--dist=<katalog>` wskazuje katalog zbudowanej strony. Domyślnie serwer używa `dist` w katalogu repozytorium. Bez builda serwer działa, ale narzędzia zwracają błąd z prośbą o `npm run build`.

Transport to stdio: JSON-RPC 2.0, jedna wiadomość w jednym wierszu, protokół MCP `2025-06-18`. Komunikaty diagnostyczne trafiają na stderr.

## Konfiguracja klienta MCP

Większość klientów MCP przyjmuje opis serwera stdio w takiej postaci (nazwa pliku i klucza zależy od klienta):

```json
{
  "mcpServers": {
    "revagy": {
      "command": "node",
      "args": ["tools/mcp-revagy/server.mjs", "--dist=dist"],
      "cwd": "/ścieżka/do/RevAGY"
    }
  }
}
```

Jeśli klient nie obsługuje `cwd`, podaj pełne ścieżki w `args`, np. `/ścieżka/do/RevAGY/tools/mcp-revagy/server.mjs` i `--dist=/ścieżka/do/RevAGY/dist`.

## Narzędzia

| Narzędzie | Argumenty | Wynik |
|-----------|-----------|-------|
| `get_company_facts` | brak | Treść `api-static/facts.json`: dane firmy, warunki oferty, zasady, kalkulator zwrotu. |
| `list_offerings` | brak | Treść `api-static/offerings.json`: usługi z podstron, pakiety, ścieżka współpracy, tor produkcja i logistyka. |
| `get_verified_case_studies` | brak | Treść `api-static/case-studies.json`: opisy wdrożeń z metodą pomiaru i ujawnieniem powiązań. |
| `calculate_roi_estimate` | `osoby` (1–60), `godziny` (1–30), `stawka` (40–250, krok 5), `udzial` (0,4 / 0,6 / 0,8); każdy opcjonalny, domyślnie wartości ze strony | Szacunek odzyskanych godzin i ich wartości tym samym wzorem co kalkulator na stronie głównej. To szacunek; dokładne liczby ustala audyt. |
| `read_page_markdown` | `strona`, np. `integracja-systemow.html` (strona główna: `index.html`) | Lustro Markdown strony. |
| `prepare_consultation_brief` | `firma`, `proces`, opcjonalnie `systemy` (kategorie) i `wolumen` | Temat, treść i odnośnik `mailto:` wiadomości do REVAGY. Nic nie jest wysyłane. |

Zakresy argumentów kalkulatora i lista stron pochodzą z plików w `dist`, więc zawsze odpowiadają zbudowanej stronie. Argument spoza zakresu albo nieznane pole to błąd JSON-RPC `-32602`.

### Nazwy własne systemów w briefie

Na stronie podajemy kategorie systemów, a nie nazwy dostawców (D-033, lista w `tools/nazwy-systemow.json`). Jeśli w argumentach briefu pojawi się nazwa z tej listy, serwer zastępuje ją znacznikiem `[nazwa systemu pominięta]` i dodaje ostrzeżenie dla tego pola. Przed wysłaniem wpisz w tym miejscu kategorię, np. „system ERP”, „system CRM” albo „program kadrowo-płacowy”. Serwer nie zgaduje kategorii, bo lista nazw jej nie zawiera.

## Zasoby

`resources/list` i `resources/read`:

- `revagy://api/facts.json`, `revagy://api/offerings.json`, `revagy://api/case-studies.json` (`application/json`),
- `revagy://page/<strona>`, np. `revagy://page/integracja-systemow.html` (`text/markdown`).

Nieznany zasób to błąd `-32002`.

## Testy

`node --test tools/tests/mcp-revagy.test.cjs` uruchamia serwer na katalogu-fiksturze w katalogu tymczasowym. Build strony nie jest potrzebny.
