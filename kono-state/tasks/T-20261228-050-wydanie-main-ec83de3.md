---
id: T-20261228-050
title: Wydanie main ec83de3 na revagy.pl (umowy w HR KADRA i treści bez progu wielkości)
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-12-28
updated: 2026-12-28
branch: skibiai/project-thread-67fr0g
base: main (ec83de3)
depends_on: T-20261227-040 (wydanie 1abfa79), T-20261228-020, T-20261228-030, PR #647, PR #649
sha: ec83de3
---

# T-20261228-050 — wydanie `main` ec83de3

**Wdrożone 28.12.2026, 14:32 CET.** Zgoda właściciela: 28.12.2026, 14:28 CET („Tak, opublikuj ec83de3 na revagy.pl: teksty HR KADRA
i zdjęcie progu 50–250 osób”), tylko na to wydanie. Bez zmian nginx, IndexNow i zgłoszeń do Google.

| Pole | Wartość |
|---|---|
| `NEW_SHA` | `ec83de36d951b5f3ca4b0303e9f57992fb08ea80` (merge PR #647) |
| `OLD_SHA` | `1abfa7977f67e157736ed5bebce79351233bfa44` |
| CI | [run 52264685584](https://github.com/dskibickikono-lang/RevAGY/actions/runs/52264685584) `success`, atestacja zweryfikowana |
| Manifest | 352 pliki, `9d54e6480c09637f1ce8f499ed8ca91f9b3d03038890fb2409c67e56244a3dd1` |
| Paczka `.tar.gz` | `092c6a9e4275a008689d3faeba8e896e82dd17caf252ed5bf3a030113de704cb` |
| Konfiguracja nginx | bez zmian |
| Diff | 58 zmienionych, 0 dodanych, 0 usuniętych; sitemap 87 adresów |

## Wykonanie

Stan przed: `current` = `1abfa79`, `nginx -t` OK, usługi aktywne.
Kopia: `~/revagy-backup/release-1abfa7977f67e157736ed5bebce79351233bfa44-20261228T133148Z.tar.gz`
(`97af02ea8f407fb62719d37e2d6c6d65f89dc96940433f12fbd85cf41d706e37`).
Pierwsze uruchomienie skrypt odrzucił przed jakąkolwiek zmianą, bo przesłane pliki miały prawo zapisu dla grupy. Po ustawieniu 644
i ponownej kontroli sum ten sam skrypt przeszedł. Dysk po wydaniu: 19 GB wolne.

## Kontrole po wydaniu

- Wszystkie 352 pliki pobrane z produkcji są identyczne z paczką (`index.html` pod adresem `/`).
- „Kontrola produkcji” bez IndexNow ([run 52305903193](https://github.com/dskibickikono-lang/RevAGY/actions/runs/52305903193)), z kodu ec83de3:
  nagłówki zgodne z repo, test dymny (atrapa Matomo) 680 z 682, 0 błędów, 2 pominięte.
- Nie sprawdzano wysyłki formularza ani widoku na prawdziwym telefonie.
- Poza wydaniem: PR #650 (liczenie wizyt), scalony po ec83de3.

## Wycofanie

```sh
sudo sh ~/revagy-release/ec83de36d951b5f3ca4b0303e9f57992fb08ea80/wydanie-ec83de36d951b5f3ca4b0303e9f57992fb08ea80.sh \
  --rollback 1abfa7977f67e157736ed5bebce79351233bfa44 ec83de36d951b5f3ca4b0303e9f57992fb08ea80
```
