---
id: T-20261210-010
title: Plan monitoringu produkcji (#82) i utwardzenia DNS domeny (#93) — paczka E pkt 1
channel: pm-local
requested_by: owner
status: dns-etap-1-wdrozony
created: 2026-12-10
updated: 2026-12-11
branch: agent/paczka-e-monitoring-dns
base: main
issues: "#82, #93 (bez #83)"
---

# T-20261210-010 — plan monitoringu i DNS

**Zlecenie właściciela (10.12.2026 18:31 CET):** „Rób po kolei. Pkt 1. Bez backupów” — paczka E, pkt 1
z `kono-state/notes/2026-12-06-nastepny-pakiet-backlogu.md`. Kopie zapasowe (#83) poza zakresem.

**Zakres tej karty: tylko plan.** Zero zmian na serwerze, w DNS i w usługach zewnętrznych. Odczyt wyłącznie
publiczny (DNS przez `dns.google`, Certificate Transparency, GET na stronę).

Plan: `kono-state/notes/2026-12-10-plan-monitoring-i-dns.md`.

## Skrót

- Monitoring 0 zł/mies., 3 warstwy: Better Stack (5 monitorów + heartbeat, co 3 min, e-mail + push),
  skrypt zdrowia na hoście co 5 min (bramka `/v1/health`, usługi, dysk < 80%, certyfikaty > 21 dni),
  kontrola produkcji w GitHub co 6 h + ważność certyfikatu. Wykrycie awarii ≤ 15 min.
- DNS (panel Hostido): CAA `letsencrypt.org` (+ `issuewild`, opcjonalnie `sectigo.com`, `iodef`), DMARC `rua=`,
  po 2–4 tyg. raportów usunięcie `include:spf.hostido.pl`.

## Decyzje właściciela (P1–P8 w planie, sekcja 4)

Konto i alerty, adres DMARC, kto wystawił `*.revagy.pl`, zgoda na 2 PR-y, dosłowna zgoda SSH na instalację,
test odbioru, zmiany w panelu Hostido.

## Decyzja właściciela

11.12.2026 16:03 CET: „ok zgoda, gdzie zakładać konto” = akceptacja planu (Better Stack, wariant 0 zł). Wcześniej
odrzucony wariant Cloudflare (domena w Hostido, Worker = własny kod alertów). Konto Better Stack zakłada właściciel.

11.12.2026 16:14 CET: „nie chcę żadnych monitorów czy strona działa. To moja decyzja. Ogarnij mi tylko, żeby
nikt nie podszywał się pod domenę.” Monitoring (#82) odrzucony; PR #252 i #253 zamknięte bez scalenia.
Zakres: tylko DNS (#93), wersja wykonawcza w sekcji 6 planu.

## Wynik

- Plan: https://github.com/dskibickikono-lang/RevAGY/pull/242 (a070533).
- Warstwa 3: PR #252 (`agent/monitoring-kontrola-6h`, 4068931) — kontrola produkcji co 6 h + certyfikaty.
- Warstwa 2: PR #253 (`agent/monitoring-skrypt-hosta`, c91ef75) — `deploy/monitoring/` + 7 testów.
- Testy lokalne (Linux, kontener): `test:tools` 0 błędów (338 testów), eslint OK. Pełny CI na PR-ach.
- PR #252 i #253 zamknięte (decyzja właściciela).
- 11.12.2026 16:20–16:21 CET DNS etap 1 WPISANY przez agenta (Claude in Chrome, panel zone-manager Hostido, po zalogowaniu
  właściciela i jego zgodzie „wpisuj”): CAA `0 issue "letsencrypt.org"`, `0 issuewild "letsencrypt.org"`,
  `0 issue "sectigo.com"`; `_dmarc` = `v=DMARC1; p=quarantine; sp=reject; adkim=s; aspf=s; rua=mailto:dmarc@revagy.pl`.
  Weryfikacja publiczna (dns.google, cloudflare-dns): wszystkie 4 wartości widoczne; A/MX bez zmian.
- Ustalenia ze strefy: wildcard `*.revagy.pl` (14.11) wystawił DirectAdmin Hostido (konto zone-manager aktywne od
  14.11) — pokryty przez `issuewild letsencrypt.org`. W strefie są też `mail` A 185.110.48.32 (Hostido), `x._domainkey`
  (drugi klucz DKIM, nadawca nieznany) oraz subdomeny `kanta`/`konta` z MX i SPF Google — sprawdzić w raportach DMARC.
- Do zrobienia przez właściciela: alias `dmarc@revagy.pl` w Google Workspace (bez niego raporty się odbijają, nic nie psuje).
- Etap 2 (SPF `-all` bez Hostido, DMARC `p=reject`) po 2–4 tyg. raportów; przypomnienie 04.01.2027.
- Testy: zmiana tylko w plikach Markdown `kono-state/`; kodu nie ruszano.
