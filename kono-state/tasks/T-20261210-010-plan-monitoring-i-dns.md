---
id: T-20261210-010
title: Plan monitoringu produkcji (#82) i utwardzenia DNS domeny (#93) — paczka E pkt 1
channel: pm-local
requested_by: owner
status: plan-do-akceptacji
created: 2026-12-10
updated: 2026-12-10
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

## Wynik

- Plan gotowy, czeka na akceptację (reguła 8). PR: https://github.com/dskibickikono-lang/RevAGY/pull/242 (plan w a070533).
- Testy: zmiana tylko w plikach Markdown `kono-state/`; kodu nie ruszano.
