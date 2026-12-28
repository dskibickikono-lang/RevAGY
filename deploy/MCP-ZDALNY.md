# Zdalny serwer MCP REVAGY (revagy.pl/mcp)

Issue #363, decyzja D-096. Serwer tylko do odczytu: `tools/mcp-revagy/http.mjs` (Streamable HTTP bez sesji), ten sam rdzeń co lokalny serwer stdio.

**Każdy krok na serwerze wymaga dosłownej pisemnej zgody właściciela na SSH w wątku wydania. Publikacja w rejestrze MCP wymaga osobnej zgody.**

## Jak to działa

```
klient MCP → Caddy (TLS, revagy.pl) → nginx 127.0.0.1:8092, location = /mcp → revagy-mcp.service 127.0.0.1:8096
                                                                                └─ czyta /var/www/revagy.pl/current
```

- Dane: pliki wydanej strony (`api-static/*.json`, `.well-known/mcp.json`, lustra `*.html.md`, `kontakt.html`). Nowe wydanie strony zmienia odpowiedzi od razu, bez restartu (dowiązanie `current`).
- Kod: kopia `tools/mcp-revagy/` i `tools/nazwy-systemow.json` w `/usr/local/lib/revagy-mcp/tools/`. Podmiana tylko wtedy, gdy zmienia się kod serwera.
- Usługa: `DynamicUser`, system plików tylko do odczytu, sieć tylko lokalna (`IPAddressDeny=any`), limit pamięci 192 MB.
- nginx: limit 30 żądań na minutę z jednego adresu (zapas 10), treść do 64 KB, `Cache-Control: no-store`, nagłówki bezpieczeństwa, log `/var/log/nginx/revagy/mcp.access.log` bez parametrów adresu.
- Caddy bez zmian: przekazuje już całe `revagy.pl` do nginx.

## Instalacja (etap 2, za zgodą)

Robiona razem z wydaniem strony z tego samego commitu `<sha>` (manifest `mcp.json` w wydaniu wskazuje już `https://revagy.pl/mcp`).

0. Odczyt: `node --version` (wymagany Node 18 lub nowszy; zalecany 22 jak w `.nvmrc`), `ss -ltnp | grep 8096` (port wolny), `stat -c '%U:%G %a' /var/www/revagy.pl/current/api-static/facts.json` (plik czytelny dla innych).
1. Kopie: `/etc/nginx/sites-available/revagy.pl.conf` → `/root/mcp-backup-<czas>/`.
2. Kod: `install -d /usr/local/lib/revagy-mcp/tools/mcp-revagy`, skopiować `tools/mcp-revagy/*.mjs` i `tools/nazwy-systemow.json` z commitu `<sha>` (właściciel root, prawa 0644).
3. Usługa: `deploy/systemd/revagy-mcp.service` → `/etc/systemd/system/`, `systemctl daemon-reload`, `systemctl enable --now revagy-mcp`.
4. Kontrola lokalna: `curl -s -X POST -H 'Content-Type: application/json' -d '{"jsonrpc":"2.0","id":1,"method":"ping"}' http://127.0.0.1:8096/mcp` → `{"jsonrpc":"2.0","id":1,"result":{}}`.
5. nginx: `deploy/nginx/revagy.pl.conf` z commitu `<sha>` → `/etc/nginx/sites-available/revagy.pl.conf`, `install -d /var/log/nginx/revagy` (już jest), `nginx -t`, `systemctl reload nginx`.
6. Kontrola z zewnątrz (z dowolnego komputera):
   - `POST https://revagy.pl/mcp` z `initialize` (`protocolVersion` `2025-11-25`) → 200 i `"protocolVersion":"2025-11-25"`,
   - `tools/list` z nagłówkiem `MCP-Protocol-Version: 2025-11-25` → 6 narzędzi,
   - `GET https://revagy.pl/mcp` → 405, `Origin: https://obca.example` → 403,
   - strona główna i `/.well-known/mcp.json` → 200 (bez zmian w reszcie strony).

## Podmiana kodu na wersję 1.2.0 (#426, za zgodą)

Wersja 1.2.0 dodaje obsługę MCP `2026-07-28`; klienci z `initialize` działają jak dotąd. Wydanie strony nie wymaga tej podmiany.

1. Kopia `/usr/local/lib/revagy-mcp` → `/root/mcp-backup-<czas>/`, potem krok 2 instalacji z nowego commitu i `systemctl restart revagy-mcp`.
2. Kontrola: krok 6 instalacji oraz
   `curl -s https://revagy.pl/mcp -H 'Content-Type: application/json' -H 'MCP-Protocol-Version: 2026-07-28' -H 'Mcp-Method: server/discover' -d '{"jsonrpc":"2.0","id":1,"method":"server/discover","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}'` → `supportedVersions` z `2026-07-28`.
3. Dopiero potem: `supportedProtocolVersions` serwera zdalnego w `integrations/agentic-web.mjs` na `OBSLUGIWANE_WERSJE` i wpis 1.2.0 w rejestrze (osobna zgoda).
4. Wycofanie: przywrócić katalog z kopii, `systemctl restart revagy-mcp`.

## Podmiana kodu na wersję 1.2.1 (#508, za zgodą)

Poprawka obsługi błędów; narzędzia, zasoby i dane bez zmian. Wydanie strony jej nie zawiera.

1. Kroki 1 i 2 z podmiany na 1.2.0, z commitu po scaleniu.
2. Kontrola: krok 6 instalacji, a `initialize` zwraca `serverInfo.version` `1.2.1`.
3. Wycofanie: krok 4 z podmiany na 1.2.0.

## Wycofanie

1. `systemctl disable --now revagy-mcp` (adres `/mcp` daje wtedy 502, reszta strony działa).
2. Pełne: przywrócić `revagy.pl.conf` z kopii, `nginx -t`, `systemctl reload nginx`, usunąć `/etc/systemd/system/revagy-mcp.service` i `/usr/local/lib/revagy-mcp`, `systemctl daemon-reload`.
3. Strona: `deploy/wydanie.sh --rollback <poprzedni-sha> …` przywraca też poprzedni `mcp.json` (bez adresu zdalnego).

## Rejestr serwerów MCP (etap 3, osobna zgoda)

Opis: `tools/mcp-revagy/server.json` (nazwa `pl.revagy/mcp`, tylko `remotes`, bez paczki npm). Rejestr jest w wersji preview i może zmieniać format.

1. Właściciel na swoim komputerze instaluje `mcp-publisher` i generuje klucz: `openssl genpkey -algorithm Ed25519 -out key.pem` (OpenSSL 3; instrukcja: modelcontextprotocol.io/registry/authentication, sekcja DNS). Klucz prywatny zostaje u właściciela; nie trafia do repozytorium ani do rozmowy.
2. Rekord TXT na samej domenie `revagy.pl` (wierzchołek strefy, nie `_mcp-auth.revagy.pl`) w panelu Hostido: `v=MCPv1; k=ed25519; p=<klucz publiczny>` (klucz: `openssl pkey -in key.pem -pubout -outform DER | tail -c 32 | base64`). Pozostałe rekordy TXT (SPF itd.) zostają bez zmian.
3. `mcp-publisher login dns --domain revagy.pl --private-key <klucz prywatny w hex>` i w katalogu `tools/mcp-revagy`: `mcp-publisher publish`.
4. Sprawdzenie: `https://registry.modelcontextprotocol.io/v0/servers?search=pl.revagy` zwraca wpis.

Nowa wersja serwera = podnieść `WERSJA_SERWERA` w `rdzen.mjs` i `version` w `server.json` (test pilnuje zgodności) i opublikować ponownie.
