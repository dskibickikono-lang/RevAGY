# Jak pracujemy nad stroną revagy.pl

Krótka instrukcja dla ludzi i agentów. Opisuje zwykłą ścieżkę: zmiana w `src/`, build, kontrole, PR.
Decyzje biznesowe są w `kono-state/decisions/REJESTR_DECYZJI_BIZNESOWYCH.md` i mają pierwszeństwo.

## Zwykła zmiana w 4 krokach

```bash
npm ci
npm run build          # Astro buduje stronę do dist/
npm run check:dist     # kontrole zbudowanej strony (kilka sekund)
npm run test:tools     # testy narzędzi (ok. 30 s)
npm run typecheck && npm run lint   # astro check i ESLint (w CI blokują PR, #102)
```

Potem PR do `main`. CI powtarza to samo na Linuksie i dodaje test przeglądarkowy, test formularza i Lighthouse.
Scala właściciel albo wskazany przez niego recenzent.

## Gdzie co leży

| Chcę zmienić | Plik |
|---|---|
| treść albo układ podstrony | `src/pages/<nazwa>.astro` |
| menu i stopkę | `src/config/nawigacja.mjs` (jedno źródło; testy czytają ten sam plik) |
| nazwę, opis usługi w danych strukturalnych | `src/data/uslugi.mjs` |
| ceny i pakiety | `src/data/oferta.mjs` |
| wpis na blogu | `src/content/wiedza/<slug>.md` + obraz `public/assets/img/wiedza/<slug>.jpg` |
| style | `public/assets/css/` |
| skrypty przeglądarki | `public/assets/js/` |

Parametr `?v=` przy stylach i skryptach liczy build. Nie wpisuj go ręcznie.

## Nowa podstrona ofertowa w 5 krokach

1. Skopiuj najbliższą istniejącą stronę do `src/pages/<nazwa>.astro` i zmień `plik`, tytuł, opis i treść.
2. Dopisz usługę w `src/data/uslugi.mjs` (bez tego build się zatrzyma i powie, czego brakuje).
3. Dopisz jeden wiersz w `tools/podstrony.json`: `{ "plik": "<nazwa>.html", "film": "<nazwa filmu>" }`.
   Strona świadomie bez filmu: `"film": null`. Nowy film wymaga wpisu w `src/config/filmy.mjs` i kadru.
4. Jeśli na stronie są liczby (kwoty, procenty, terminy), każda potrzebuje wiersza ze źródłem
   w `tools/rejestr-twierdzen.json`. Kontrola pokaże dokładnie, której liczby brakuje.
5. Jeśli strona ma trafić do menu albo stopki: `src/config/nawigacja.mjs` (to zmiana wyglądu strony głównej, patrz niżej).

Nie trzeba: aktualizować kontraktu, sum plików, migawek ani listy plików. Tych mechanizmów już nie ma.
Opcjonalnie: dopisz stronę do `tools/lighthouse.json`, jeśli ma być mierzona w CI.

## Strona główna (D-068, D-089)

Strona główna jest chroniona zrzutami ekranu, nie zamrożeniem bajtów. Obecne elementy zostają.

- CI buduje gałąź bazową i robi zrzuty obu wersji w 4 szerokościach (320, 390, 844, 1280).
- Zrzuty równe: przechodzi. Zrzuty różne bez deklaracji: PR się zatrzymuje, a obrazy „baza”, „teraz” i „różnica” są w artefakcie podglądu.
- Zamierzona zmiana wyglądu: wpisz jedno zdanie w `tools/etapy/strona-glowna.json` w polu `wyglad`
  (oraz sekcje, których wysokość się zmienia, w `sekcje`). Recenzent ogląda zrzuty i akceptuje PR.
- Tabela zmian HTML strony głównej w podsumowaniu PR jest informacją, nie blokadą.
- Drobne, techniczne poprawki w `<main>` (błąd, atrybut, dostępność, wydajność, literówka), które nie zmieniają
  istotnie wyglądu ani treści: od razu w PR, bez pytania (D-089).
- Większe zmiany (przebudowa układu, dodanie albo usunięcie dużej sekcji, oferta, teksty sprzedażowe, media,
  stylistyka): najpierw krótka informacja i zgoda właściciela (D-089).

Lokalnie:

```bash
node tools/zbuduj-baze.cjs origin/main --wyjscie=/tmp/baza-dist
REVAGY_BAZA_DIST=/tmp/baza-dist npm run check:dist
node tools/zrzuty-glownej.cjs --baza=/tmp/baza-dist --dist=dist --wyniki=/tmp/zrzuty
```

## Podgląd PR przed scaleniem

Po uruchomieniu na serwerze (osobna zgoda właściciela): nadaj PR-owi etykietę `podglad`, a po zielonym CI obejrzysz go pod `https://podglad.revagy.pl/` (hasło, bez indeksowania, jeden PR naraz). Opis: `deploy/PODGLAD.md`. Do tego czasu zrzuty stron są w artefakcie `podglad-<sha>` każdego przebiegu CI.

## Co zatrzymuje PR, a co tylko informuje

| Kontrola | Skutek | Po co |
|---|---|---|
| build Astro | zatrzymuje | strona musi się zbudować |
| podstawy SEO każdej strony (tytuł, opis, jeden H1, adres kanoniczny, `lang`) | zatrzymuje | widoczność w wyszukiwarce |
| martwe odnośniki, brakujące pliki, JSON-LD | zatrzymuje | strona bez błędów |
| treść: liczba bez źródła, nazwa własna systemu spoza białej listy (D-033, D-070), zakazane frazy | zatrzymuje | wiarygodność oferty |
| strona bez trybu kontroli treści albo podstrona bez wiersza na liście | zatrzymuje | żadna strona nie omija kontroli |
| zrzuty strony głównej różne bez deklaracji | zatrzymuje | ochrona strony głównej |
| błąd typów (`astro check`) albo ESLint, job `Typy i lint` | zatrzymuje | jakość kodu (#102) |
| sekret w zmianach (Gitleaks, job `Sekrety (Gitleaks)`) | zatrzymuje | bezpieczeństwo (#337) |
| test przeglądarkowy (menu, formularz, klawiatura, telefon) | zatrzymuje | strona działa u użytkownika |
| Lighthouse poniżej progów | zatrzymuje | szybkość, dostępność, SEO |
| tabela zmian HTML strony głównej | informuje | szybki przegląd dla recenzenta |

Scalenie do `main` blokuje ruleset „main” z dwoma wymaganymi checkami: `Typy i lint` oraz `CI gotowe` (#336). `CI gotowe` jest zielony tylko wtedy, gdy zakres zmian, skan sekretów (Gitleaks), build, testy i Lighthouse nie skończyły się błędem; pominięcie (np. PR tylko z `kono-state/`) go nie blokuje. Nowy job blokujący dopisuje się w `needs` tego joba w `ci.yml`, bez zmian w rulesecie.

Każdy komunikat błędu mówi, który plik poprawić. Jeśli nie mówi, to błąd narzędzia: zgłoś go.

## Wersje językowe (D-103)

Polski jest źródłem i zostaje pod obecnymi adresami. Obce wersje leżą w katalogach rynków na revagy.pl:
`/en/`, `/de-de/`, `/de-at/`, `/cs-cz/`, `/nl-nl/` (`src/config/rynki.mjs`; zmiana `host` przenosi rynek na inną domenę).

- Strona obcojęzyczna to plik `src/pages/<prefiks>/<nazwa>.astro` z `plik="<prefiks>/<nazwa>.html"` i wpis w
  `src/i18n/strony.mjs` (bez wpisu build się zatrzyma). `lang`, adres kanoniczny, `og:locale` i `inLanguage` wynikają z katalogu.
- Wersja `w-budowie` albo rynek z `publiczny: false`: `noindex`, bez lustra Markdown, poza mapą witryny i bez hreflang.
  Dopiero `zatwierdzone` na publicznym rynku daje wzajemne `hreflang` (strona, wersje, `x-default` = angielska
  albo polska) w `<head>` i w `sitemap.xml`. Publiczny rynek i zatwierdzenie treści to decyzje właściciela.
- `de-at` publikujemy tylko z realną różnicą względem `de-de`; identyczny `<main>` zatrzymuje kontrolę.
- Zmiana polskiego pliku źródłowego tłumaczenia daje ostrzeżenie „do ponownego sprawdzenia” (`tools/check-tlumaczenia.cjs`).
  Po sprawdzeniu: `node tools/check-tlumaczenia.cjs --zapisz <rynek> <plik pl>`.
- Bez przekierowań po adresie IP i języku przeglądarki. Brak regresji PL:
  `node tools/porownaj-dist-pl.cjs --baza=/tmp/baza-dist --dist=dist` (baza z `tools/zbuduj-baze.cjs`).

## Zasady

- Praca na własnej gałęzi, PR do `main`, bez `--force`.
- Gałąź scalonego PR usuwa GitHub sam (`delete_branch_on_merge`). Gałąź PR zamkniętego bez scalenia usuwa autor przy zamknięciu (kod zostaje w zamkniętym PR). Gałęzi pomocniczych ze zrzutami do opisu PR nie usuwamy, bo obrazki w opisie wskazują na ich commity.
- Małe poprawki (literówka, zdanie, odnośnik) nie wymagają osobnego planu. Nowa strona, zmiana menu albo większa zmiana strony głównej (D-089): najpierw krótki plan i zgoda właściciela (szczegóły w macierzy niżej).
- Rejestr decyzji zawiera decyzje biznesowe (D-069). Szczegóły techniczne opisujemy tutaj i w README.
- Wdrożenie na serwer robi się osobno, wyłącznie za zgodą właściciela (`deploy/`).
- Bez sekretów w kodzie, logach i opisach PR.

## Macierz autonomii: kto decyduje

Jedno miejsce dla ludzi i agentów (CLAUDE.md i PRODUCT.md tu odsyłają). Rejestr decyzji wygrywa z tą tabelą.

| Rodzaj pracy | Agent robi w PR bez pytania | Krótki plan, potem zgoda właściciela | Tylko właściciel |
|---|---|---|---|
| Literówka, zdanie, odnośnik, poprawka błędu, refaktor bez zmiany wyglądu | ✓ | | |
| Testy, narzędzia `tools/`, CI, dokumentacja w `docs/` (D-069) | ✓ | | |
| Przegląd, audyt, raport, karta w `kono-state/tasks/` | ✓ | | |
| Nowa podstrona, zmiana menu albo stopki | | ✓ | |
| Drobna, techniczna poprawka na stronie głównej bez istotnej zmiany wyglądu i treści (D-089) | ✓ | | |
| Większa zmiana strony głównej: układ, duże sekcje, oferta, teksty sprzedażowe, media, stylistyka (D-089) | | ✓ | |
| Nowy styl, paleta, krój, układ podstron poza kierunkiem A (D-048) | | ✓ | |
| Nowy wpis na blogu (publikacja = merge, D-065) | ✓ (PR) | | merge |
| Treść oferty, ceny, kwoty, segment, warunki umowy (`src/data/oferta.mjs`, D-029, D-030, D-044) | | | ✓ |
| Nazwy spółek, zgody, cytaty, liczby z wdrożeń (`src/data/dowody.mjs`, D-034) | | | ✓ |
| Nowa nazwa systemu na białej liście (`tools/nazwy-systemow.json`, D-070) | | | ✓ |
| Nowy wpis albo zmiana statusu w rejestrze decyzji (D-069) | propozycja w PR | | ✓ (merge = zgoda) |
| Serwer, SSH, wydanie, nginx na hoście (`deploy/`) | przygotowanie w repo | | ✓ pisemna zgoda w wątku wydania |
| PR-y bota i karty z `channel: boss` | | | ✓ |
| Sekrety, tokeny, hasła | nigdy w repo ani w opisach | | ✓ wpisuje sam na serwerze |

**Kto scala PR:**

- Domyślnie właściciel.
- Recenzent (osobny wątek przeglądu) scala tylko PR-y z pakietów, dla których właściciel dał pisemną zgodę
  na scalanie przez recenzenta, i tylko po niezależnym przeglądzie i zielonym CI na tym samym SHA. Zakres
  takiej zgody zapisuje karta pakietu w `kono-state/tasks/`. Zgoda nie obejmuje rejestru decyzji, oferty
  i cen, serwera ani PR-ów bota.
- Zmianę rejestru decyzji zawsze scala właściciel.
