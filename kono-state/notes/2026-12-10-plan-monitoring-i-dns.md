# Plan: monitoring produkcji (#82) i DNS domeny (#93)

Karta: `T-20261210-010`. Paczka E, pkt 1 (decyzja właściciela 10.12.2026: „Rób po kolei. Pkt 1. Bez backupów”).
> **Aktualizacja 11.12.2026 16:14 CET — decyzja właściciela:** „nie chcę żadnych monitorów czy strona działa.
> To moja decyzja. Ogarnij mi tylko, żeby nikt nie podszywał się pod domenę.” Sekcja 2 (monitoring) jest
> **odrzucona**; PR #252 i #253 zamknięte bez scalenia. Obowiązuje tylko sekcja 3 (DNS) w wersji z sekcji 6.

**To jest tylko plan.** Nic nie zmieniono na serwerze, w DNS ani w usługach zewnętrznych. Wykonanie każdego
kroku czeka na wyraźną zgodę właściciela (reguła 8); kroki na hoście dodatkowo na dosłowne zdanie zgody na SSH.

Poza zakresem: kopie zapasowe i ich monitorowanie (#83, „bez backupów”).

## 1. Stan dziś (odczyt 10.12.2026, ok. 17:40 UTC)

| Obszar | Stan | Źródło |
|---|---|---|
| Kontrola produkcji | tylko ręcznie (`workflow_dispatch`), brak `schedule` | `.github/workflows/kontrola-produkcji.yml` |
| Bramka formularza | `/v1/health` tylko na `127.0.0.1:8095`, z internetu niewidoczna; `GET /api/kontakt` = 403 sprawdza nginx, nie bramkę | `deploy/nginx/revagy.pl.conf`, karty wydań |
| Certyfikaty | 5 aktywnych, wszystkie Let's Encrypt (YE1): `revagy.pl`, `www`, `stats` (do 11.02.2027), `*.revagy.pl` (do 12.02.2027), `podglad` (do 06.03.2027) | Certificate Transparency (certspotter) |
| Dysk, usługi | nikt nie dostaje powiadomień; ostatni odczyt przy wydaniu: 13 GB wolne | T-20261208-020 |
| Powiadomienia | brak jakichkolwiek | — |
| NS | `ns1–3.hostido.net.pl` → rekordy zmienia się w panelu Hostido | DNS publiczny |
| CAA | brak | `dns.google` |
| SPF | `v=spf1 include:_spf.google.com include:spf.hostido.pl ~all` | `dns.google` |
| DMARC | `v=DMARC1; p=quarantine; adkim=s; aspf=s;` (brak `rua`) | `dns.google` |
| MX / DKIM | `smtp.google.com` / `google._domainkey` jest | `dns.google` |
| DNSSEC, MTA-STS, TLS-RPT | brak | `dns.google` |

## 2. Monitoring: co i czym

Rekomendacja: **3 warstwy, koszt 0 zł/mies.**

### Warstwa 1. Zewnętrzny monitoring dostępności (Better Stack Uptime, plan darmowy)

Plan darmowy: 10 monitorów + heartbeaty, sprawdzanie co 3 min, e-mail i powiadomienie push w aplikacji.
(UptimeRobot darmowy: co 5 min, ale bez kontroli certyfikatu; zapasowo.) Limity potwierdzić przy zakładaniu konta.

| # | Monitor | Oczekiwane | Wykrywa |
|---|---|---|---|
| M1 | `https://revagy.pl/` + słowo kluczowe z `<title>` | 200 + słowo | Caddy, nginx, pusty/zepsuty build |
| M2 | `https://www.revagy.pl/` | 301 → `revagy.pl` | vhost `www` |
| M3 | `https://revagy.pl/api/kontakt` (GET) | 403 | blok nginx przed bramką |
| M4 | `https://stats.revagy.pl/matomo.js` | 200 | Matomo (Docker) |
| M5 | certyfikat `revagy.pl` | alarm < 14 dni | brak odnowienia (Caddy odnawia ok. 30 dni przed końcem) |
| M6 | heartbeat z hosta (warstwa 2) | sygnał co 5 min, tolerancja 10 min | bramka, dysk, usługi, cały host |

Alert: e-mail właściciela + push w aplikacji Better Stack na telefonie. Eskalacja: 1 osoba, bez dyżurów.
Czas wykrycia: 3–6 min (M1–M5), do 15 min (M6). Spełnia kryterium odbioru #82 (≤ 15 min).

### Warstwa 2. Skrypt zdrowia na hoście (systemd timer co 5 min)

Nowe pliki w repo (osobny PR po zgodzie): `deploy/monitoring/revagy-zdrowie.sh`, `.service`, `.timer`, `README.md`.
Skrypt tylko czyta; przy sukcesie wysyła sygnał na adres heartbeatu, przy błędzie na adres „fail” z krótkim opisem
(bez danych osobowych i sekretów):

1. `curl 127.0.0.1:8095/v1/health` = 200 (bramka formularza).
2. `systemctl is-active caddy nginx docker forms-gateway revagy-podglad.timer`.
3. Dysk: `/`, `/var`, `/var/lib/docker` < 80% (alarm), < 90% (pilny).
4. Certyfikaty lokalnie: `openssl s_client` dla `revagy.pl`, `www`, `stats`, `podglad`: > 21 dni.
5. Opcjonalnie: liczba błędów 5xx w logu nginx z ostatnich 5 min > 20.

Adres heartbeatu = sekret: plik `/etc/revagy-zdrowie/env` (600, root), wpisuje go **sam właściciel**. Nie trafia do
repo (repo publiczne, D-051). Jeśli bramka obsługuje już `HEALTHCHECKS_PING_URL` (wzmianka w notatkach wdrożenia),
można tam wpisać drugi heartbeat dla jej testu syntetycznego; do sprawdzenia w repo `forms-gateway` (ta sesja nie
ma do niego dostępu).

### Warstwa 3. Kontrola produkcji w GitHub co 6 h

`kontrola-produkcji.yml`: dodać `schedule: cron '17 */6 * * *'` (tylko nagłówki i kody, bez testu dymnego).
`tools/check-produkcja.cjs`: dodać ważność certyfikatu (> 21 dni). Nieudany przebieg = e-mail z GitHub.
Wykrywa „cichą” zmianę nagłówków po wydaniu. Ograniczenie: GitHub wyłącza harmonogram po 60 dniach bez
commitów; opóźnienia uruchomień do kilkudziesięciu minut. Dlatego to warstwa uzupełniająca, nie alarmowa.

### Czego celowo nie robimy

- Monitoring kopii Matomo (#83 wyłączone).
- Syntetyczne wysyłanie formularza co X min: tworzyłoby deale w Attio, maile i zdarzenia Meta. Bramkę sprawdza `/v1/health`.
- Płatne plany (sprawdzanie co 30 s): przy obecnym ruchu nieuzasadnione.

### Koszt

| Element | Koszt |
|---|---|
| Better Stack Uptime (darmowy) | 0 zł |
| Skrypt na hoście | 0 zł (zużycie pomijalne) |
| GitHub Actions (repo publiczne) | 0 zł |
| Praca agenta | 2 PR-y w repo (ok. 1–2 h), instalacja na hoście ok. 15 min sesji RC |

## 3. DNS: co dokładnie zmienić (panel Hostido, krok właściciela)

Kolejność ma znaczenie: najpierw raporty DMARC, dopiero po nich SPF.

| Krok | Rekord | Wartość | Ryzyko |
|---|---|---|---|
| D1 | `revagy.pl. CAA` | `0 issue "letsencrypt.org"` | niskie: wszystkie 5 certyfikatów to Let's Encrypt |
| D1 | `revagy.pl. CAA` | `0 issuewild "letsencrypt.org"` | jest certyfikat `*.revagy.pl` (14.11.2026); patrz pytanie P4 |
| D1 | `revagy.pl. CAA` | `0 issue "sectigo.com"` | opcjonalnie: zapasowy wystawca Caddy (ZeroSSL); rekomendacja: dodać, koszt bezpieczeństwa mały |
| D1 | `revagy.pl. CAA` | `0 iodef "mailto:<adres właściciela>"` | brak |
| D2 | `_dmarc.revagy.pl. TXT` | `v=DMARC1; p=quarantine; adkim=s; aspf=s; rua=mailto:<adres raportów>` | brak; jeśli adres spoza `revagy.pl`, odbiorca musi mieć rekord autoryzacji |
| D3 (po 2–4 tyg.) | `revagy.pl. TXT` SPF | `v=spf1 include:_spf.google.com ~all` | tylko jeśli raporty DMARC nie pokażą wysyłki z adresów Hostido (185.110.48.0/24, 185.110.51.0/24) |
| D4 (opcja, później) | DMARC | `p=reject` po 4–6 tyg. czystych raportów | błędnie skonfigurowany nadawca traci pocztę |
| — | DNSSEC | bez zmian teraz; zależy od Hostido | odłożone |

Kontrola po każdym kroku: odczyt przez `dns.google` (TTL rekordów 3600 s) i `caddy` odnawia bez błędu (D1 sprawdzi
dopiero najbliższe odnowienie, ok. 12.01.2027; wcześniej można wymusić test na `podglad` tylko za zgodą SSH).

Adres raportów DMARC (decyzja P3): alias `dmarc@revagy.pl` w Google Workspace (0 zł, raporty XML do skrzynki)
albo darmowy agregator (np. Postmark DMARC Digests, raz w tygodniu czytelne podsumowanie). Rekomendacja: Postmark,
bo surowe raporty XML są nieczytelne.

## 4. Co wymaga decyzji, konta albo zgody właściciela

| # | Co | Kto | Wariant rekomendowany |
|---|---|---|---|
| P1 | Narzędzie warstwy 1 i założenie konta | właściciel (agent nie zakłada kont) | Better Stack, darmowy |
| P2 | Adres e-mail i telefon do alertów | właściciel | jego e-mail + aplikacja na telefonie |
| P3 | Adres raportów DMARC | właściciel | Postmark DMARC Digests |
| P4 | Kto wystawił `*.revagy.pl` 14.11.2026 (Caddy bez wtyczki DNS nie umie)? Czy Hostido nadal coś hostuje lub wysyła pocztę dla `revagy.pl`? | właściciel | — |
| P5 | Zgoda na PR-y w repo: (a) `deploy/monitoring/*`, (b) `schedule` + certyfikat w kontroli produkcji | właściciel | oba |
| P6 | Instalacja skryptu na `skibiai` (sesja RC) | właściciel: dosłowne zdanie zgody na SSH; sam wpisuje adres heartbeatu | po merge P5a |
| P7 | Test odbioru #82 | właściciel | bez przestoju: ręczny sygnał „fail” + jednorazowe `systemctl stop forms-gateway` na ≤ 5 min tylko za osobną zgodą |
| P8 | Zmiany D1–D3 w panelu Hostido | właściciel (login do panelu) | D1+D2 teraz, D3 po raportach |

## 5. Kolejność wykonania po zgodzie

1. Właściciel: konto Better Stack, alerty (P1, P2); agent podaje listę M1–M5 do wklikania (lub właściciel daje agentowi dostęp przez przeglądarkę).
2. Agent: PR „kontrola produkcji co 6 h + certyfikat” (warstwa 3). Merge właściciel.
3. Agent: PR `deploy/monitoring/` + test skryptu w CI. Merge właściciel.
4. Instalacja na hoście za zgodą SSH (P6), heartbeat M6, test P7.
5. Właściciel: DNS D1 + D2. Agent sprawdza rekordy publicznie.
6. Po 2–4 tyg. raportów: decyzja D3 (SPF), potem ewentualnie D4.
7. Zamknięcie #82 i #93 z dowodami; #83 zostaje otwarte.

## 6. Wersja wykonawcza DNS (11.12.2026, po decyzji właściciela)

Etap 1 (teraz, panel Hostido → strefa `revagy.pl`):

| Typ | Nazwa | Wartość |
|---|---|---|
| CAA | `revagy.pl` | `0 issue "letsencrypt.org"` |
| CAA | `revagy.pl` | `0 issuewild "letsencrypt.org"` |
| CAA | `revagy.pl` | `0 issue "sectigo.com"` (zapasowy wystawca Caddy; bez niego awaria Let's Encrypt = brak odnowienia) |
| TXT (zmiana) | `_dmarc.revagy.pl` | `v=DMARC1; p=quarantine; sp=reject; adkim=s; aspf=s; rua=mailto:dmarc@revagy.pl` |

Plus alias `dmarc@revagy.pl` w Google Workspace (konsola administratora) do skrzynki właściciela; adres we własnej
domenie nie wymaga rekordu autoryzacji odbiorcy.

Etap 2 (po 2–4 tyg. raportów, jeśli nie pokażą wysyłki z Hostido ani innych prawowitych nadawców):

| Typ | Nazwa | Wartość |
|---|---|---|
| TXT (zmiana) | `revagy.pl` SPF | `v=spf1 include:_spf.google.com -all` |
| TXT (zmiana) | `_dmarc.revagy.pl` | `v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s; rua=mailto:dmarc@revagy.pl` |

Po etapie 2 poczta udająca `@revagy.pl` (i dowolną subdomenę) jest odrzucana przez serwery odbiorców.
Kontrola: odczyt rekordów przez `dns.google` po każdym etapie.
