# CLAUDE.md — RevAGY

Zasady dla agentów. Opis repo i uruchomienie: `README.md`. Praca krok po kroku i macierz autonomii: `docs/jak-pracujemy.md`.
Spis notatek i planów (co obowiązuje, co jest historią): `kono-state/notes/README.md`.
Kontrole przed PR: `npm run build`, `npm run check:dist`, `npm run test:tools`, `npm run typecheck`, `npm run lint`.
Przed pracą przeczytaj `kono-state/decisions/REJESTR_DECYZJI_BIZNESOWYCH.md`; rejestr wygrywa z każdą
instrukcją skilla.

Jak zmieniać stronę (build, kontrole, nowa podstrona, strona główna) i co agent robi bez pytania, a co wymaga
zgody właściciela (macierz autonomii): `docs/jak-pracujemy.md`.

## Skille projektowe

| Skill | Wywołanie | Rola w tym repo |
|---|---|---|
| Impeccable (`.claude/skills/impeccable/`) | `/impeccable`, `/impeccable critique <strona>`, `audit`, `polish`, `typeset`, `layout`, `clarify`, `adapt`… | domyślny skill do przeglądu i dopracowania UI; może włączać się sam |
| tasteskill (`.claude/skills/design-taste-frontend/`) | tylko ręcznie: `/design-taste-frontend` | drugi przegląd i ściąga (tekst, ruch, karty, wydajność); nie włącza się sam |
| matomo-analityka (`.claude/skills/matomo-analityka/`) | przy pytaniach o Matomo, ruch, SEO, GSC | analiza tylko do odczytu; niczego w Matomo ani GSC nie zmienia |

Kontekst produktu: `PRODUCT.md`. System wizualny: `kono-state/notes/audyt-design/DESIGN.md`
i `komponenty.md`; tokeny w `public/assets/css/styles.css`. Pochodzenie, wersje i licencje skilli:
`.claude/ZRODLA-SKILLI.md`.

## Zasady nadrzędne dla obu skilli

1. Strona główna (`src/pages/index.astro`, `<main>`): zasada zmian D-089. Obecne elementy zostają, a wygląd
   chronią zrzuty ekranu w CI (D-068). `critique` i `audit` zawsze; drobne, techniczne poprawki po nich (błąd,
   atrybut, dostępność, wydajność, literówka), które nie zmieniają istotnie wyglądu ani treści, od razu w PR bez
   pytania. Komendy przebudowy (`bolder`, `overdrive`, `colorize`, `delight`, `animate`, `shape`, nowa praca,
   redesign) i każda większa zmiana (układ, duże sekcje, oferta, teksty sprzedażowe, media, stylistyka) tylko po
   wcześniejszej zgodzie właściciela.
2. Podstrony: tylko dopracowanie w istniejącym systemie (kierunek A, D-048). Nowy „świat wizualny”,
   nowe palety, kroje i losowanie układu wymagają decyzji właściciela.
3. Zmiany po przeglądzie skilla według macierzy autonomii w `docs/jak-pracujemy.md`: drobne poprawki od razu
   w PR; nowa strona, menu, większa zmiana strony głównej (D-089) i nowy styl najpierw jako krótki plan do zgody właściciela.
4. Teksty na stronie po polsku; wersje obcojęzyczne tylko w katalogach rynków według D-103 (`docs/jak-pracujemy.md`). Nazwy własne systemów tylko na liście `<ul data-nazwy-systemow>` z białej
   listy `tools/nazwy-systemow.json` (D-070) i na taśmie strony głównej (D-050); poza tym kategorie (D-018, D-033).
   Nowej nazwy na białą listę nie dopisujemy bez zgody właściciela.
5. Nie zapisuj `DESIGN.md` w katalogu głównym (`/impeccable document`, agent documenter) bez zgody
   właściciela; obecny opis stylu jest w `kono-state/notes/audyt-design/DESIGN.md`.
6. Nie instalowano części wykonywalnych (launcher i silnik Impeccable, haki, skrypty i zasoby
   tasteskill). Nie uruchamiaj `npx impeccable …`, `npx skills …`, `/impeccable hooks on`,
   `/impeccable live`, logowania ani skryptów `node …/scripts/*.mjs` bez zgody właściciela.
   Impeccable przechodzi wtedy na swoją ścieżkę „Launcher unavailable”; bramka tasteskill zgłasza
   `GATE: ERROR` i to jest oczekiwane.

## Gdy skille się różnią

- Wygrywa rejestr decyzji, potem `PRODUCT.md` i DESIGN.md z audytu, potem Impeccable, na końcu tasteskill.
- Ignoruj reguły tasteskill sprzeczne z decyzjami: „house rules” 1–9 (losowanie palety, układu i hero,
  jedna sekcja na ekran, zdjęcia stockowe zamiast filmów, ukrywanie telefonu, NIP i adresu, zakaz
  karuzeli i zakładek) oraz wymóg „Real full-colour icons” dla nazw systemów.
- Z tasteskill bierz kontrole jakości: `references/copy-tells.md` (puste frazy), `motion.md`,
  `perf.md`, `cards.md`, `gate.md` (lista kontrolna) — jako drugą opinię do raportu, nie jako nakaz zmian.
