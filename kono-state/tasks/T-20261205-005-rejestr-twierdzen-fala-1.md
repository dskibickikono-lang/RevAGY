---
id: T-20261205-005
title: Blog /wiedza/ — wiersze rejestru twierdzeń dla wpisów 1–3 i 7–8 oraz szkic filaru (integrator)
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-12-05
updated: 2026-12-05
branch: claude/blog-rejestr-fala1-1796488058
base: main (079b4ef)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/151
sha: 03a0501
---

# T-20261205-005 — rejestr twierdzeń fali 1 (część 1)

Plan 004, sekcja 5: wątki treści podają wiersze rejestru w opisie PR, integrator dodaje je jednym PR-em przed
merge wpisów. Część 1: wpisy 1–3 (Finanse, PR #149) i 7–8 (RODO i MCP). Wiersze wpisów 4–6: osobny PR.

## Zakres

- `tools/rejestr-twierdzen.json`: 13 wierszy na końcu listy (8 z opisu PR #149, 5 z
  `/mnt/project-files/blog-013-rodo-mcp/wiersze-rejestru.json`), bez zmian treści.
- `src/content/wiedza/szkic-szablonu-filar.md`: `filar: false`. Prawdziwy filar Finansów z PR #149 i szkicowy filar
  dawały w buildzie ze szkicami błąd „drugi tekst filarowy klastra finanse”. Reguła i jej test zostają bez zmian.

## Weryfikacja źródeł (05.12.2026)

- MF, ksef.podatki.gov.pl/od-kiedy-trzeba-wystawiac-faktury-w-ksef/ (zmod. 30.04.2026): 1 lutego 2026 dla firm
  z ponad 200 mln zł sprzedaży (z VAT) w 2024 r., 1 kwietnia 2026 dla pozostałych, do 31 grudnia 2026 faktury poza
  KSeF do 10 000 zł miesięcznie — zgodne z wierszami.
- MF, ksef.podatki.gov.pl/etapy-wdrozenia-ksef/ (zmod. 29.05.2026): 1 lutego 2026 KSeF 2.0 jedynym systemem,
  1 stycznia 2027 obowiązek dla wcześniej zwolnionych — zgodne.
- RODO art. 9, 22, 28, 35 — tytuły artykułów zgodne z treścią rozporządzenia 2016/679.
- Specyfikacja MCP 2026-07-28, „Server Features / Overview”: trzy prymitywy (prompts, resources, tools) — zgodne.
- D-044: kierunek 50–250 osób — zgodne (osobny wiersz obok kp-segment-firmy, inne strony).
- Rejestr nie sprawdza, czy strona z pola "strony" istnieje w dist/, więc PR jest niezależny od #148 i karty 012.

## Testy (Linux, kontener chmurowy, 05.12.2026)

- `npm run build` + `REVAGY_BAZA_REF=origin/main npm run check:dist`: 6/6 OK, testy 310 pass / 0 fail.
- Próba z plikami wpisów z PR #149 (bez commita): build + check:dist 6/6 OK, 310 pass / 0 fail.

- 05.12.2026: PR scalony na main jako 03a0501 (status zmergowane, poprawka zbiorcza integratora).
