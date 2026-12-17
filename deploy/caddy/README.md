# Caddy przed nginx (wzorzec, #84)

`revagy.caddy` opisuje, jak Caddy na hoście ma obsługiwać domeny strony: TLS i przekierowanie `http → https`
(automatycznie), `reverse_proxy` do nginx na `127.0.0.1:8092`, bez nagłówka `Server`.
Domeny: `revagy.pl`, `www.revagy.pl`, `stats.revagy.pl`, `podglad.revagy.pl` (podgląd PR, `deploy/PODGLAD.md`).

Plik powstał z tego, co wynika z repozytorium (`deploy/PROMPT-AGENT-VPS.md`, `deploy/PODGLAD.md`, nginx), a nie
z odczytu serwera. Na hoście działa Caddy 2.6.2 (karta T-20261206-003); test używa tej samej wersji.

## Test
`sh tools/test-nginx.sh`: jeśli w PATH jest `caddy`, wykonuje `caddy validate` wzorca i kilka żądań przez Caddy
(bez TLS, port lokalny) do testowego nginx. Bez `caddy` ta część jest pomijana (CI dziś instaluje tylko nginx).

## Do porównania z hostem przed instalacją (właściciel albo wątek wydania)
```bash
sudo caddy version
sudo grep -n -B2 -A15 -E 'revagy|podglad' /etc/caddy/Caddyfile
sudo caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
```
Sprawdzić:
1. Czy bloki tych czterech domen robią coś więcej niż `reverse_proxy 127.0.0.1:8092` (np. `log`, `encode`,
   `header`, `tls`, inne porty). Każdą różnicę dopisać do wzorca albo świadomie usunąć.
2. Gdzie Caddy zapisuje logi dostępu tych domen i z jaką retencją (polityka prywatności: 90 dni dla logów serwera).
3. Czy w Caddyfile nie ma już snippetu o nazwie `revagy_proxy`.

## Porównanie z hostem 17.12.2026 (T-20261217-060)
- Caddy 2.6.2. Bloki `revagy.pl, www.revagy.pl, stats.revagy.pl` i osobno `podglad.revagy.pl`: `reverse_proxy 127.0.0.1:8092`.
- `log { output discard }` we wszystkich blokach REVAGY: wzorzec dostał to samo. Logi dostępu ma tylko nginx (90 dni).
- Na hoście jest `tls <adres e-mail>` w blokach i jawne bloki `http://… { redir https://…{uri} 301 }`. Wzorzec
  ich nie powtarza: Caddy sam przekierowuje na https, a adres do ACME zostaje tylko na hoście.
- Różnica do usunięcia: brak `header -Server`, więc odpowiedź ma dwa nagłówki `server: Caddy` i `server: nginx`.
- Snippetu `revagy_proxy` na hoście nie ma.

## Instalacja (tylko po pisemnej zgodzie właściciela, w wątku wydania)
1. Kopia: `cp /etc/caddy/Caddyfile /etc/caddy/Caddyfile.przed-revagy-caddy-<data>`.
2. `revagy.caddy` → `/etc/caddy/revagy.caddy`; w `Caddyfile` bloki czterech domen zastąpić wierszem
   `import /etc/caddy/revagy.caddy`.
3. `caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile`, potem `systemctl reload caddy`.
4. Kontrola: `curl -sI https://revagy.pl/` (jest CSP i HSTS, brak `server:`), to samo dla `stats` i `podglad`.

Wycofanie: przywrócenie kopii z pkt 1, `caddy validate`, `systemctl reload caddy`.
