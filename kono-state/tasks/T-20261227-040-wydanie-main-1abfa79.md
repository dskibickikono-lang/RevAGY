---
id: T-20261227-040
title: Wydanie main 1abfa79 na revagy.pl (oferty handlowców i umowa z klientem)
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-12-27
updated: 2026-12-27
branch: skibiai/project-thread-67fr0g
base: main (1abfa79)
depends_on: T-20261227-020 (wydanie 145ef79), T-20261227-030, PR #504
sha: 1abfa79
---

# T-20261227-040 — wydanie `main` 1abfa79

**Wdrożone 27.12.2026, 17:27 CET.** Zgoda właściciela: 27.12.2026, 16:04 UTC („Tak, oba zostają”, w odpowiedzi na zapowiedź scalenia
PR #504 i wydania po zielonych testach), tylko na to wydanie. Bez zmian nginx, IndexNow i zgłoszeń do Google.

| Pole | Wartość |
|---|---|
| `NEW_SHA` | `1abfa7977f67e157736ed5bebce79351233bfa44` (merge PR #504) |
| `OLD_SHA` | `145ef79faee34036ed1249bb790b607371bf42eb` |
| CI | [run 52135615416](https://github.com/dskibickikono-lang/RevAGY/actions/runs/52135615416) `success`, atestacja zweryfikowana |
| Manifest | 352 pliki, `188e8250673a40f10bed12c6a4f605876c4642449d214ab7f6ac958beed85343` |
| Paczka `.tar.gz` | `5502bba0414a295b7900efbaf4550c09bb7ff1c45c29f6b01020422b011bb0b6` |
| Konfiguracja nginx | bez zmian |
| Diff | 27 zmienionych, 6 dodanych, 0 usuniętych; sitemap 87 adresów |

## Wykonanie

Stan przed: `current` = `145ef79`, `nginx -t` OK, usługi aktywne.
Kopia: `~/revagy-backup/release-145ef79faee34036ed1249bb790b607371bf42eb-20261227T162725Z.tar.gz`.
Sumy paczki sprawdzone na PC i na hoście, potem `wydanie-<SHA>.sh`; usługi aktywne. Dysk po wydaniu: 21 GB wolne (72%).

## Kontrole po wydaniu

- Wszystkie 352 pliki pobrane z produkcji są identyczne z paczką (`index.html` pod adresem `/`).
- Obie nowe strony odpowiadają `200` i nie mają `noindex`; nieistniejący adres `404`.
- Nie sprawdzano wysyłki formularza ani widoku na prawdziwym telefonie.
- „Kontrola produkcji” bez IndexNow ([run 52137707675](https://github.com/dskibickikono-lang/RevAGY/actions/runs/52137707675)): nagłówki
  zgodne z repo, test dymny przeciwko produkcji (atrapa Matomo) 680 z 682, 0 błędów, 2 pominięte.

## Wycofanie

```sh
sudo sh ~/revagy-release/1abfa7977f67e157736ed5bebce79351233bfa44/wydanie-1abfa7977f67e157736ed5bebce79351233bfa44.sh \
  --rollback 145ef79faee34036ed1249bb790b607371bf42eb 1abfa7977f67e157736ed5bebce79351233bfa44
```
