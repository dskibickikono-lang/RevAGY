# Baza utwardzenia hosta (#89)

Opis stanu serwera produkcyjnego strony i lista kontrolna. Bez adresów, nazw kont i domen innych usług na
współdzielonym hoście. Odczyt przez SSH zawsze za zgodą właściciela w wątku; zmiany osobno.

## Stan z odczytu 17.12.2026 (karta T-20261217-060)

| Obszar | Oczekiwane | Stan |
|---|---|---|
| System | wspierane LTS | Ubuntu 24.04.5 LTS |
| SSH | bez root, bez haseł, tylko klucze, lista kont | `permitrootlogin no`, `passwordauthentication no`, `kbdinteractiveauthentication no`, `maxauthtries 3`, `AllowUsers` ustawione, `x11forwarding no` |
| Zapora | domyślnie `deny` na wejściu | ufw aktywny, `deny (incoming)`, otwarte tylko 22/tcp, 80/tcp, 443/tcp (443/udp HTTP/3 przez Caddy) |
| Porty usług | tylko `127.0.0.1` | nginx 8092–8094, Matomo 8090 (docker-proxy), pozostałe usługi lokalnie; publicznie tylko sshd i Caddy |
| fail2ban | aktywny | jail `sshd` (ok. 300 blokad od startu); jail na Basic Auth (`deploy/fail2ban/`) obejmuje `/logi/` i `podglad`, nie logowanie do Matomo |
| Łatki | automatyczne łatki bezpieczeństwa | `unattended-upgrades` włączony i aktywny (`noble-security`); 34 pakiety bezpieczeństwa czekały, restart wymagany (jądro, libc, dbus) |
| Matomo | przypięta wersja, limit logów | 5.14.2 i MariaDB 11.4.13; logi kontenerów już limitowane (override), obrazy w repo przypięte od #88 |
| Caddy | konfiguracja w repo | 2.6.2; bloki REVAGY zgodne z `deploy/caddy/` poza nagłówkiem `Server` (#84) |
| Logi Caddy | zgodne z polityką prywatności | `output discard` dla domen REVAGY: dostęp loguje tylko nginx (rotacja 90 dni) |

Docker omija ufw dla opublikowanych portów: każdy `ports:` w compose musi mieć `127.0.0.1:` z przodu.

## Kontrola (tylko odczyt)

```bash
sudo sshd -T | grep -Ei '^(permitrootlogin|passwordauthentication|kbdinteractiveauthentication|pubkeyauthentication|maxauthtries|allowusers) '
sudo ufw status verbose
sudo ss -ltnup                                   # publicznie tylko 22, 80, 443 (+443/udp)
systemctl is-active unattended-upgrades fail2ban; cat /etc/apt/apt.conf.d/20auto-upgrades
apt list --upgradable 2>/dev/null | grep -c security; ls /var/run/reboot-required 2>/dev/null
sudo fail2ban-client status
sudo docker ps --format '{{.Names}} {{.Image}} {{.Ports}}'
```

## Restart po łatkach

`unattended-upgrades` nie restartuje serwera sam (`Automatic-Reboot` wyłączone). Host jest współdzielony,
więc restart dotyka też innych usług: termin uzgadnia właściciel. Po restarcie: `docker ps` (Matomo `healthy`),
`curl -sI https://revagy.pl/` = 200, `https://stats.revagy.pl/matomo.js` = 200.
