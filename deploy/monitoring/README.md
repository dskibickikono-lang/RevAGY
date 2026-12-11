# Monitoring hosta `skibiai` (#82)

Plan: `kono-state/notes/2026-12-10-plan-monitoring-i-dns.md` (karta `T-20261210-010`). Ten katalog to warstwa 2:
skrypt zdrowia na hoście co 5 min, który wysyła sygnał „żyję” (heartbeat) do zewnętrznego monitoringu
(Better Stack, warstwa 1). Warstwa 3 to harmonogram `Kontrola produkcji` w GitHub.

| Plik | Na hoście |
|---|---|
| `revagy-zdrowie.sh` | `/usr/local/lib/revagy/revagy-zdrowie.sh` (root:root 755) |
| `revagy-zdrowie.service`, `revagy-zdrowie.timer` | `/etc/systemd/system/` |
| — | `/etc/revagy-zdrowie.env` (root:root 600): `ZDROWIE_URL=<adres heartbeatu>` |

Co sprawdza: bramka `127.0.0.1:8095/v1/health` = 200; `caddy`, `nginx`, `docker`, `forms-gateway`,
`revagy-podglad.timer` aktywne; zajętość `/`, `/var`, `/var/lib/docker` < 80%; certyfikaty `revagy.pl`, `www`,
`stats`, `podglad` (pobrane z Caddy na `127.0.0.1:443`) ważne > 21 dni. Progi i listy zmienia się zmiennymi
w pliku env (opis na początku skryptu). Sukces = żądanie na adres heartbeatu, błąd = żądanie na `<adres>/fail`
z krótkim opisem (bez danych osobowych i sekretów). Brak sygnału przez okres heartbeatu = alarm „padł host”.

Ustawienia heartbeatu w Better Stack: okres 5 min, tolerancja 5 min. Adresu nie wpisujemy do repozytorium
(repo publiczne, D-051) ani do czatu; wpisuje go właściciel w `/etc/revagy-zdrowie.env`.

## Instalacja (tylko za dosłowną zgodą właściciela na SSH)

```bash
install -d -m 755 /usr/local/lib/revagy
install -m 755 deploy/monitoring/revagy-zdrowie.sh /usr/local/lib/revagy/revagy-zdrowie.sh
install -m 644 deploy/monitoring/revagy-zdrowie.service deploy/monitoring/revagy-zdrowie.timer /etc/systemd/system/
# właściciel: utworzyć /etc/revagy-zdrowie.env (600) z ZDROWIE_URL=...
systemctl daemon-reload
systemctl start revagy-zdrowie.service; journalctl -u revagy-zdrowie -n 5 --no-pager   # oczekiwane „zdrowie: OK”
systemctl enable --now revagy-zdrowie.timer
```

Odbiór (#82, kryterium ≤ 15 min): w Better Stack heartbeat zmienia się na „up”. Test alarmu bez przestoju:
uruchomić raz z nieistniejącą usługą, np.
`systemd-run --wait -p EnvironmentFile=/etc/revagy-zdrowie.env -E ZDROWIE_USLUGI=nie-ma-takiej /bin/sh /usr/local/lib/revagy/revagy-zdrowie.sh`;
powiadomienie powinno przyjść w ciągu kilku minut, a kolejny przebieg z timera je zamyka.

## Wycofanie

```bash
systemctl disable --now revagy-zdrowie.timer
rm /etc/systemd/system/revagy-zdrowie.{service,timer} /usr/local/lib/revagy/revagy-zdrowie.sh /etc/revagy-zdrowie.env
systemctl daemon-reload
```
Potem wstrzymać heartbeat w Better Stack (inaczej zgłosi alarm).

Test w CI: `tools/tests/revagy-zdrowie.test.cjs` (część `npm run test:tools`), atrapy `curl`, `systemctl`, `df`, `openssl`.
