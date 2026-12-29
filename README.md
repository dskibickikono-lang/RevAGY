# RevAGY

Strona firmy REVAGY pod `https://revagy.pl`: automatyzacja procesów i wdrożenia AI dla polskich firm B2B
(bez progu wielkości firmy, D-110). Odbiorcy to właściciele, zarządy i kierownicy działów: finansów, kadr i płac, sprzedaży,
produkcji i logistyki. Droga klienta: bezpłatna konsultacja jednego procesu, płatny audyt, wdrożenie. Pełny kontekst
produktu: `PRODUCT.md`; decyzje: rejestr w `kono-state/decisions/`.

Projekt generuje czystą statyczną stronę w Astro (`output: 'static'`, `build.format: 'file'`, `trailingSlash: 'never'`, `compressHTML: false`) z zachowaniem oryginalnego DOM, stylów CSS, skryptów w `public/assets/js/`, lokalnych fontów i własnych filmów, bez bundlowania klienta i bez katalogu `/_astro/`.
Analityka (własne Matomo na `stats.revagy.pl` oraz Microsoft Clarity) włącza się dopiero po zgodzie odwiedzającego w tym samym banerze.

## Wymagania

- Node.js 26 LTS (wersja w `.nvmrc`; `engines` w `package.json` wymaga `>=26.15.0`, D-010)
- Astro `^7.5.2` (dokładna wersja w `package-lock.json`)
- Playwright `1.66.0` (devDependency dla testu dymnego, testu formularza oraz skryptów renderujących media)

## Zanim zaczniesz

- `CLAUDE.md` — zasady dla agentów i skille projektowe; `docs/jak-pracujemy.md` — jak zmieniać stronę i co wymaga
  zgody właściciela; `kono-state/decisions/REJESTR_DECYZJI_BIZNESOWYCH.md` — decyzje, które wygrywają z każdą instrukcją.
- Każda praca ma kartę w `kono-state/tasks/`. Strona główna: obecne elementy zostają, drobne poprawki techniczne bez pytania, większe zmiany za zgodą właściciela (D-089); wygląd chronią zrzuty w CI (D-068).

## Uruchomienie i build

```bash
npm ci
npm run dev       # lokalny podgląd deweloperski Astro
npm run build     # generuje statyczny artefakt do dist/
npm run preview   # podgląd wygenerowanego katalogu dist/
```

## Struktura

| Ścieżka | Zawartość |
|---|---|
| `astro.config.mjs` | konfiguracja Astro (`static`, `format: 'file'`, `trailingSlash: 'never'`, `compressHTML: false`) |
| `src/layouts/BaseLayout.astro` | wspólny szkielet HTML bez dodatkowych wrapperów DOM |
| `src/config/marka.mjs` | jedno źródło danych marki (nazwa, opis, dane rejestrowe, profil LinkedIn) dla JSON-LD i `llms.txt` |
| `integrations/sitemap.mjs` | integracja Astro: po buildzie generuje `dist/sitemap.xml` ze zbudowanych stron (adres kanoniczny, `dateModified`) oraz `zbudujRss()` dla kanału RSS bloga (plik `/wiedza/rss.xml` wystawia trasa `src/pages/wiedza/[rss].xml.ts`) |
| `integrations/llms-txt.mjs` | integracja Astro: po buildzie generuje `dist/llms.txt`, `dist/llms-full.txt` i lustra Markdown stron (`<plik>.md`, np. `index.html.md`) ze stron z `sitemap.xml` |
| `integrations/agentic-web.mjs`, `tools/mcp-revagy/` | pliki dla agentów (`/.well-known/…`, `api-static/*.json`, OpenAPI, manifest MCP) z danych strony oraz serwer MCP z definicjami narzędzi |
| `src/config/kontakt.ts` | konfiguracja klucza witryny Turnstile (`PUBLIC_TURNSTILE_SITEKEY`) i klauzuli RODO formularza |
| `src/pages/index.astro` | strona główna; jej wygląd chronią zrzuty porównywane z buildem gałęzi bazowej (`tools/zrzuty-glownej.cjs`, D-068) |
| `src/pages/kontakt.astro`, `src/pages/polityka-prywatnosci.astro` | strona kontaktu z formularzem i polityka prywatności (`kontakt.html`, `polityka-prywatnosci.html`) |
| `src/pages/integracja-systemow.astro`, `src/pages/wdrozenia.astro`, `src/pages/dla-firm.astro`, `src/pages/dane-i-bezpieczenstwo.astro`, `src/pages/produkcja-i-logistyka.astro`, `src/pages/kadry-i-place.astro` | podstrony sprzedażowe, każda z miejscem na film (kadr albo film); lista w `tools/podstrony.json` |
| `src/pages/wiedza/`, `src/pages/[wiedza].astro`, `src/layouts/WiedzaLayout.astro`, `src/components/wiedza/`, `src/lib/wiedza/` | blog /wiedza/: listing, huby tematyczne, wpisy, strona o redakcji i kanał RSS |
| `src/content/wiedza/*.md` | wpisy bloga /wiedza/ (kolekcja `wiedza`, schemat w `src/content.config.ts`); od karty T-20261204-012 także 4 dawne poradniki (`/wiedza/porownanie-rozwiazan.html`, `/wiedza/jak-wybrac-pierwszy-proces.html`, `/wiedza/koszt-recznego-przepisywania-danych.html`, `/wiedza/ile-kosztuje-audyt-automatyzacji.html`; stare adresy: 301 w `deploy/nginx/revagy.pl.conf`) |
| `src/pages/agenci-ai.astro` | podstrona ofertowa „REVAGY Agent AI” (`agenci-ai.html`: moduły Agent CRM i Agent Ofert, zabezpieczenia, co trafia do modelu AI, dowody z Grupy KONO) z miejscem na film F9; jedyny odnośnik ze strony głównej w FAQ (D-060, T-052) |
| `src/pages/finanse.astro` | podstrona działowa „Finanse” (`finanse.html`: faktury kosztowe, windykacja, uzgodnienia) z miejscem na film; prowadzą do niej pozycje „Finanse” w menu i stopce podstron |
| `src/pages/sprzedaz.astro` | podstrona działowa „Sprzedaż” (`sprzedaz.html`: kwalifikacja leadów, oferty, follow-upy) z miejscem na film i czterema opisami wdrożeń (w tym Agent Ofert, Agent CRM i Lead Engine z Grupy KONO, T-051); prowadzą do niej pozycje „Sprzedaż” w menu i stopce strony głównej i podstron |
| `src/layouts/PodstronaLayout.astro`, `src/components/` | układ podstron (adres kanoniczny, dane strukturalne) i komponenty: `Naglowek`, `Stopka`, `Okruszki` (wspólne dla wszystkich stron, D-064), `MetaUdostepnien`, `ScenaPodstrony`, `MiejsceNaFilm`, `Pytania`, `OpisWdrozenia`, `Ujawnienie`, `BlokKonwersji`, `FormularzKontaktowy`, `Clarity` |
| `src/config/nawigacja.mjs` | jedno źródło menu, stopki i okruszków |
| `src/config/filmy.mjs`, `src/config/podstrony.mjs`, `src/config/graf-strony.mjs`, `src/config/zasoby.mjs`, `src/config/daty.mjs` | filmy i miejsca na film, wspólne ustawienia podstron, węzły JSON-LD strony, skrót `?v=` zasobów, kontrola dat |
| `src/data/dowody.mjs`, `src/data/oferta.mjs`, `src/data/bezpieczenstwo.mjs`, `src/data/uslugi.mjs` | wartości, które wpisuje wyłącznie właściciel (nazwy firm, „jak mierzone”, cytaty, ceny, zgody) i opisy usług; puste pole to `null` i wtedy zależny od niego element nie pokazuje się na stronie |
| `public/assets/css/podstrony.css`, `public/assets/js/wejscie.js` | style podstron (tylko wartości ze `styles.css`) i zapis pierwszego wejścia na podstronie dla formularza kontaktowego |
| `src/pages/404.astro` | strona błędu (`404.html`) |
| `public/assets/css/styles.css` | style, tokeny kolorów i typografii |
| `public/assets/js/nav.js` | nawigacja wspólna dla wszystkich stron (T-053, D-064): panele grup na komputerze, nakładka modalna na telefonie, focus trap, Escape; bez JS działa wariant awaryjny (popover, `:hover`/`:focus-within`) |
| `public/assets/js/app.js` | animacje i interakcje (liczniki, kalkulator, sticky scroll, karuzela, marquee, taby, filtry, FAQ, Journey Rail) |
| `public/assets/js/panel-zgody.js` | teksty i budowa panelu zgód; na telefonie wstawia go nad paskiem przed pierwszym malowaniem (jedyny skrypt bez `defer`, D-114) |
| `public/assets/js/analytics.js` | działanie panelu zgód i zdarzenia dla Matomo (`stats.revagy.pl`, `siteId = 1`, w tym `lead:accepted`) |
| `public/assets/js/clarity.js`, `src/components/Clarity.astro` | Microsoft Clarity (projekt `zhlvuu1fed`) ładowany wyłącznie po zgodzie analitycznej z banera; znacznik wspólny dla `BaseLayout` i `PodstronaLayout` |
| `public/assets/js/kontakt.js` | obsługa formularza kontaktowego, Cloudflare Turnstile i wysyłki do `POST /api/kontakt` (`forms-gateway`) |
| `public/assets/video/` | 3 filmy strony głównej (`.webm` + `.mp4`) z plakatami `.jpg` oraz media miejsc na film podstron: kadr `<nazwa>-kadr.jpg` albo film `<nazwa>.webm`, `.mp4` i kadr startowy `.jpg` |
| `public/assets/fonts/` | Onest, Instrument Sans, JetBrains Mono (SIL OFL 1.1, licencje obok) |
| `public/favicon.ico`, `public/robots.txt`, `public/site.webmanifest` | pliki główne kopiowane bezpośrednio do `dist/` (`sitemap.xml` powstaje przy buildzie) |
| `public/BingSiteAuth.xml`, `public/<klucz>.txt` | weryfikacja Bing Webmaster Tools i publiczny klucz IndexNow |
| `tools/indexnow-ping.cjs` | zgłoszenie adresów do IndexNow po wydaniu: automatycznie w workflow „Kontrola produkcji” (mapa z produkcji, `--ostatnie-dni=7`, #342) albo ręcznie z `dist/sitemap.xml` |
| `tools/dom-contract.json`, `tools/validate-dist.cjs` | reguły plików generowanych, danych strukturalnych i formularza oraz walidator kompletności (oczekiwane pliki liczone z `public/` i `src/pages/`), podstaw SEO każdej strony, braku inline JS/`/_astro/`, JSON-LD i plików `llms*.txt` |
| `tools/smoke-test.cjs`, `tools/lib/` | rozszerzony test dymny w Chromium (Playwright) z wbudowanym serwerem TLS (domyślnie `--serve=dist`) i atrapą Matomo; wspólne moduły narzędzi |
| `tools/tests/` | testy narzędzi i skryptów strony (`npm run test:tools`, `node --test`), w tym testy `public/assets/js` w Chromium (`js-*.test.cjs`) |
| `tools/test-formularz.cjs` | test formularza kontaktowego (osobny build z kluczem testowym Turnstile, atrapa `forms-gateway` i Matomo) |
| `tools/check-linki-zewnetrzne.cjs` | czy odnośniki do cudzych stron (źródła wpisów) działają; raport informacyjny, w CI na PR zmieniających wpisy i ręcznie |
| `tools/notatki-wydania.cjs` | lista zmian między dwoma wydaniami (strona, serwer, narzędzia) do karty wydania i GitHub Release: `node tools/notatki-wydania.cjs <poprzedni-sha> <nowy-sha>` |
| `tools/test-wydanie.cjs` | izolowane testy skryptu publikacji i rollbacku `deploy/wydanie.sh` |
| `tools/podstrony.json`, `tools/rejestr-twierdzen.json` | lista podstron ofertowych (jeden wiersz na stronę: plik i film; strona z układem `PodstronaLayout` bez wiersza zatrzymuje `check:dist` z podpowiedzią) oraz rejestr liczb i twierdzeń: każda liczba na podstronie musi mieć tu wiersz ze źródłem |
| `tools/zbuduj-baze.cjs`, `tools/zrzuty-glownej.cjs`, `tools/compare-home.cjs`, `tools/etapy/strona-glowna.json` | build gałęzi bazowej do porównań, porównanie zrzutów strony głównej (blokuje), tabela zmian HTML strony głównej w podsumowaniu PR (informacyjna) i deklaracja zamierzonej zmiany wyglądu (D-068) |
| `tools/check-all.cjs`, `tools/check-tresc.cjs`, `tools/check-podstrony-css.cjs`, `tools/update-contract.cjs` | komplet kontroli katalogu wynikowego, kontrola treści podstron, kontrola stylów podstron i suma formularza z builda |
| `tools/scenes/`, `tools/render-videos.cjs`, `tools/render-kadr.cjs`, `tools/render-images.cjs` | źródła i generatory filmów, kadrów podstron, `og.jpg` i ikon do `public/`; kadry i filmy renderuje w GitHub Actions `.github/workflows/render-media.yml` |
| `deploy/` | runbook operacyjny (`PROMPT-AGENT-VPS.md`), szablony nginx (wariant A + `/api/kontakt`), Matomo, GoAccess, logrotate i atomowy skrypt wydania `wydanie.sh` |
| `kono-state/` | rejestr decyzji i karty zadań |

## Weryfikacja i testy

Krótka instrukcja pracy (zwykła zmiana, nowa podstrona w 5 krokach, strona główna, co zatrzymuje PR): [`docs/jak-pracujemy.md`](docs/jak-pracujemy.md).

```bash
npm ci
npm run build
npm run check:dist                           # waliduje dist/ (komplet plików, podstawy SEO każdej strony, JSON-LD, llms*.txt, treść) i raport zmian strony głównej
npm run test:smoke -- --serve=dist           # pełny test dymny na lokalnym TLS z atrapą Matomo (strona główna + podstrony z tools/podstrony.json)
npm run test:form                            # test formularza kontaktowego (Turnstile + forms-gateway + CSP + Matomo)
npm run test:deploy                          # izolowane testy deploy/wydanie.sh (POSIX sh/dash, flock, staging, rollback)
npm run test:tools                           # testy narzędzi i skryptów strony (tools/tests/*.test.cjs)
npm run test:nginx                           # wzorce nginx: składnia i żądania kontrolne
npm run test:kopia                           # skrypt kopii Matomo na atrapie Dockera
npm run check:prod                           # nagłówki i kody odpowiedzi produkcji zgodne z repozytorium
npm run typecheck && npm run lint            # astro check i ESLint (w CI blokują PR, #102)
```

Pułapki w kontenerze i lokalnie:
- Build do `check:dist` i porównań wymaga `PUBLIC_TURNSTILE_SITEKEY` takiego jak na produkcji (`data-sitekey` z `kontakt.html`);
  bez klucza baza powstaje bez formularza i zrzuty strony głównej pokazują fałszywe różnice.
- Po zmianie gałęzi przebuduj `dist/` (test dymny czyta `dist/`). Przy kilku drzewach roboczych z jednym `node_modules`
  buduj po kolei i usuwaj wcześniej `node_modules/.astro` (wspólny zapis kolekcji bloga).
- Test dymny: `--sekcje=1,9` uruchamia wybrane sekcje, `--powtorz-bledy` powtarza sekcję z błędem i raportuje niestabilne.

`check:dist` woła `tools/check-all.cjs`, który uruchamia po kolei walidator, `compare-home.cjs`, `check-podstrony-css.cjs` i `check-tresc.cjs`. Walidator nie porównuje bajtów stron ani plików: oczekiwane pliki liczy z `public/` i `src/pages/`, więc nowa podstrona, zmiana stylu czy obrazu nie wymaga aktualizacji kontraktu. Build możesz robić z dowolnym kluczem Turnstile (albo bez niego).

Zmiana strony głównej (D-068):
1. Zbuduj bazę: `node tools/zbuduj-baze.cjs origin/main --wyjscie=/tmp/baza-dist` (CI robi to sam dla gałęzi docelowej PR).
2. `REVAGY_BAZA_DIST=/tmp/baza-dist node tools/compare-home.cjs --dist=dist` pokazuje różnice HTML względem bazy. W CI ta sama
   tabela trafia do podsumowania PR. Tabela jest informacyjna i nie blokuje.
3. `node tools/zrzuty-glownej.cjs --baza=/tmp/baza-dist --dist=dist --wyniki=/tmp/zrzuty` porównuje zrzuty strony głównej
   (320, 390, 844 i 1280 px). Różnica wyglądu blokuje CI, chyba że PR opisze ją w `tools/etapy/strona-glowna.json`
   (pole `wyglad`: jedno zdanie, co i dlaczego). Zrzuty i mapa różnic są w artefakcie `podglad-<sha>`.
4. Gdy zmiana świadomie zmienia wysokość sekcji (np. dłuższa stopka), wpisz ją w tym samym pliku w `sekcje`
   (`[{ selektor, opis }]`; klucz pomiaru `footer`, `header` albo `#id`). Test dymny porównuje wysokości z bazą
   (`REVAGY_BAZA_DIST`).

`npm run test:lighthouse` (`tools/lighthouse.cjs`) mierzy Lighthouse'em podstrony z `tools/lighthouse.json` (wydajność, dostępność, SEO; telefon, symulowane łącze, mediana z kilku przebiegów) i kończy się błędem, gdy mediana którejś kategorii spadnie poniżej progu z tego pliku. Mierzy zbudowany `dist/` podawany lokalnie pod nazwą hosta produkcji (pole `host`; TLS z certyfikatem samopodpisanym z `openssl`, gzip), żeby adres kanoniczny zgadzał się z badanym adresem. To nie jest pomiar produkcji. Wymaga Chrome (`CHROME_PATH`) i pobiera Lighthouse przez `npx`, dlatego uruchamia się go w CI, a nie na VPS. Raporty HTML i JSON przebiegów oraz `wynik.md` zapisuje w katalogu `--wyniki=<katalog>`.

Dodatkowe tryby `tools/smoke-test.cjs`:
- `node tools/smoke-test.cjs http://localhost:8000` — test na zwykłym hoście nieprodukcyjnym (potwierdza blokadę trackera),
- `node tools/smoke-test.cjs https://revagy.pl` — test przeciwko produkcji (żądania do `stats.revagy.pl` są przechwytywane atrapą).

## CI i artefakt wydania

`.github/workflows/ci.yml` przy każdym PR i pushu na `main` uruchamia build, `test:tools`, `check:dist`, test dymny (z `--powtorz-bledy`), zrzuty strony głównej względem bazy, `test:form`, testy `wydanie.sh`, `test:nginx` i `test:kopia`, a potem publikuje artefakt `revagy-dist-<sha>` (`.tar.gz` z `dist/`, manifest SHA-256, `SHA256SUMS`; po pushu na `main` z atestacją pochodzenia). To jedyne źródło plików do wdrożenia: VPS nie buduje strony i nie potrzebuje Node. PR zmieniający tylko `kono-state/` albo `README.md` pomija pełne kroki (job „Zakres zmian”).

W tym samym workflow job `Lighthouse podstron` (w PR i przy uruchomieniu ręcznym, nie po pushu) mierzy podstrony z paczki wydania (`npm run test:lighthouse`, progi w `tools/lighthouse.json`, ok. 20–30 min). Próg niespełniony zatrzymuje zmianę, ale nie blokuje artefaktu. Raporty trafiają do artefaktu `lighthouse-<sha>` (14 dni).

Job `CI gotowe` zbiera wynik jobów z `needs` (zakres zmian, sekrety, build i testy, Lighthouse; bez atestacji): jest czerwony, gdy którykolwiek skończył się błędem albo anulowaniem, a zielony, gdy wszystkie przeszły albo zostały pominięte. To on jest wymaganym checkiem w rulesecie „main” (obok `Typy i lint`, #336).

Job `Sekrety (Gitleaks)` skanuje commity PR-a i pusha na `main` w poszukiwaniu sekretów (reguły domyślne Gitleaks, wyjątki w `.gitleaks.toml`); znalezisko czerwieni `CI gotowe`. Ręczne uruchomienie workflow skanuje całą historię. Lokalnie przed commitem (opcjonalnie, narzędzie poza `package.json`): `gitleaks git --staged --config .gitleaks.toml` albo `gitleaks git --config .gitleaks.toml` dla całej historii.

Maszynę dla testów wybiera zmienna repo `REVAGY_CI_RUNNER`: brak albo inna wartość niż `self` to maszyna GitHuba, `self` to własny runner z etykietą `revagy-ci`. Własnego runnera **nie wolno podłączać, dopóki repo jest publiczne**: PR z forka mógłby uruchomić na nim swój kod. Na własnym runnerze Lighthouse biegnie co noc, ręcznie i w PR z etykietą `lighthouse` nadaną przed wypchnięciem zmian, a artefakty żyją najwyżej 5 dni. Commity bazy porównań pobiera `tools/ci/pobierz-commit.sh` z tokenem joba, więc CI działa też w prywatnym repo. `Kontrola produkcji` zawsze biegnie na maszynie GitHuba. Pliki runnera i instrukcja: `deploy/ci-runner/README.md` (jeszcze niezainstalowany).

Pozostałe workflow:
- `.github/workflows/jakosc-kodu.yml` — `astro check` i ESLint w PR; błąd typów albo lintu zatrzymuje PR (job `Typy i lint`, #102). PR tylko z `kono-state/` albo `README.md` ma ten job pominięty.
- `.github/workflows/kontrola-produkcji.yml` — uruchamiany ręcznie po wydaniu: nagłówki produkcji, opcjonalnie test dymny przeciwko `https://revagy.pl` i zgłoszenie do IndexNow adresów zmienionych w ostatnich 7 dniach (#342).
- `.github/workflows/render-media.yml` — render kadrów i filmów ze scen `tools/scenes/` (w PR zmieniających sceny i na żądanie).

## Wdrożenie i rollback

Publikacja odbywa się wyłącznie z artefaktu CI (rozpakowany katalog `dist`) za pomocą skryptu `deploy/wydanie.sh` (POSIX `sh`, `flock`, staging na tym samym systemie plików, porównanie pełnego manifestu, atomowe `mv -Tf` symlinka `current`):

```bash
# 1. Jednorazowa inicjalizacja manifestu zastanego wydania bazowego:
sh deploy/wydanie.sh --init-manifest <stary-sha> <manifest-bazowy> <sha256-manifestu-bazowego>

# 2. Publikacja nowego wydania:
sh deploy/wydanie.sh <sciezka-do-dist> <nowy-sha> <oczekiwany-biezacy-sha> <manifest-dist> <sha256-manifestu-dist>

# 3. Natychmiastowy powrót (rollback) do zweryfikowanego wydania:
sh deploy/wydanie.sh --rollback <docelowy-sha> <oczekiwany-biezacy-sha> [<manifest-referencyjny> <sha256-manifestu>]
```

### Po wydaniu: IndexNow i Search Console

Po wdrożeniu uruchom workflow „Kontrola produkcji” (jak dotąd). Jego ostatni krok zgłasza do IndexNow (Bing i inne
wyszukiwarki) adresy z mapy produkcji, których `<lastmod>` jest z ostatnich 7 dni (#342). Ręcznie:

```bash
node tools/indexnow-ping.cjs --z-produkcji --ostatnie-dni=7 --dry-run   # podgląd, bez wysyłki
node tools/indexnow-ping.cjs --dry-run   # cała mapa z dist/, bez sieci
node tools/indexnow-ping.cjs             # sprawdza https://revagy.pl/<klucz>.txt i wysyła całą mapę z dist/
```

Skrypt nie ma zależności (wbudowany `fetch`), czyta klucz z jedynego pliku `public/<32 znaki hex>.txt`, a adresy
z `dist/sitemap.xml` (inny plik: `--sitemap=<plik>`, produkcja: `--z-produkcji`). 200 albo 202 = przyjęte; brak
zmienionych adresów = nic do wysłania. Klucz jest publiczny z definicji. Google nie korzysta z IndexNow: prośbę
o zindeksowanie nowych wpisów i nowych podstron ofertowych składa Grokbot w Search Console w rutynie po wydaniu
(decyzja właściciela 20.12.2026).

Szczegółowa procedura operacyjna dla obecnej architektury serwera (Caddy `:80/:443` → lokalny nginx `127.0.0.1:8092`) znajduje się w `deploy/PROMPT-AGENT-VPS.md`.
Parametr `?v=` w adresach stylów, skryptów i filmów to skrót treści pliku liczony przy buildzie (`src/config/zasoby.mjs`); nie zmienia się go ręcznie. Walidator sprawdza zgodność skrótu z plikiem.

## Analityka

| Warstwa | Co zapisuje | Kiedy |
|---|---|---|
| Matomo (`stats.revagy.pl`) | odsłony, źródło wejścia, kliknięcia z nazwą sekcji, widoki i czas sekcji, przewinięcie, aktywny czas, ustawienia kalkulatora, identyfikator przyjętego formularza, IP, przeglądarka | po zgodzie w banerze |
| Microsoft Clarity (projekt `zhlvuu1fed`, `www.clarity.ms`) | nagrania sesji z maskowaniem, mapy kliknięć, IP, przeglądarka; ciasteczka `_clck`, `_clsk` | po zgodzie w banerze, tylko na `revagy.pl`; wycofanie zgody: `clarity('consent', false)` i brak ładowania przy kolejnych wejściach |
| Logi nginx + GoAccess (`stats.revagy.pl/logi/`) | IP, user agent, adres, strona odsyłająca, kod odpowiedzi każdego żądania, także botów; boty AI jako osobne pozycje i dzienne zestawienie `stats.revagy.pl/logi/boty-ai.txt` | zawsze, 90 dni |

## Filmy

Filmy powstają z animowanych scen w `tools/scenes/`. Po zmianie sceny:

```bash
node tools/render-videos.cjs            # wszystkie sceny → public/assets/video/
node tools/render-videos.cjs hero-flow  # jedna scena
```

Wymaga Playwrighta z Chromium oraz `ffmpeg`.

## Wzorzec i granica kopiowania

Układ, rytm sekcji i rodzaj animacji są wzorowane na stronie Revolut Business „konta wielowalutowe”
(decyzje D-002 i D-003 w `kono-state/decisions/REJESTR_DECYZJI_BIZNESOWYCH.md`). W repo nie ma żadnych
zasobów, tekstów, fontów ani filmów Revoluta.

## Treści poglądowe i dane wdrożeń

Widoki ekranów w makietach i filmach są poglądowe i tak opisane w stopce. Liczby, cytaty oraz statusy wdrożeń (`Produkcja`, `Pilotaż`, `W trakcie`) pochodzą ze zweryfikowanego portfolio 14 klientów (16 podmiotów) z jawnym ujawnieniem powiązania właścicielskiego w Grupie KONO.

## Formularz kontaktowy i forms-gateway

`POST /api/kontakt` jest wysyłany pod ten sam adres strony (same-origin); nginx przekazuje go do osobnej bramki na `127.0.0.1:8095/v1/submit`. Formularz produkcyjny pojawia się dopiero po ustawieniu `PUBLIC_TURNSTILE_SITEKEY` podczas builda; stała i wydanie informacji o danych są w `src/config/kontakt.ts`. Pusty klucz zachowuje bezpośredni kontakt e-mailem oraz interaktywną wersję podglądową na `/kontakt.html`. Nie dodajemy zależności ani ciasteczek formularza.

Turnstile ładuje się po wejściu formularza w widok lub ustawieniu w nim fokusu. Wybrano `appearance: 'interaction-only'`: widżet pokazuje się tylko wtedy, gdy potrzebuje działania użytkownika. Ustawienia widżetu: tryb Managed, domena `revagy.pl`, działanie `kontakt-revagy`. Kontakt e-mailem pozostaje dostępny także bez JavaScript. Matomo dostaje wyłącznie zdarzenie przyjęcia z identyfikatorem zapytania, po uruchomieniu analityki za zgodą; wartości pól nie są przekazywane.

`npm run test:form` buduje osobny katalog tymczasowy z publicznym kluczem testowym Cloudflare i uruchamia Chromium z atrapami Turnstile, bramki i Matomo. Test nie korzysta z prawdziwych usług. Test dymny i test formularza czytają CSP bezpośrednio z `deploy/nginx/revagy-naglowki.conf`.

Zmiana vhosta i CSP na produkcji wymaga osobnej zgody właściciela; ustawienie klucza i uruchomienie bramki to osobne kroki przed włączeniem formularza. Log formularza obejmuje istniejąca rotacja `/var/log/nginx/revagy/*.log`. Szczegóły: [wzorce nginx](deploy/nginx/README.md).

Rollback: właściciel przywraca poprzednie pliki nginx, wykonuje `nginx -t`, następnie `systemctl reload nginx`. Stronę cofa `deploy/wydanie.sh --rollback <docelowy-sha> <oczekiwany-biezacy-sha>`. Te czynności nie są wykonywane przez testy formularza.

## Rozpoznawalność marki: dane strukturalne i `llms.txt`

- Strona główna ma jeden blok JSON-LD (`Organization` + `WebSite`) budowany z `src/config/marka.mjs`. To jedyny dopuszczony `<script>` bez `src`: nie jest wykonywany, więc CSP (`script-src 'self'`) go nie blokuje. Walidator sprawdza składnię oraz NIP, adres strony i profil LinkedIn.
- `llms.txt` (spis stron z opisami) i `llms-full.txt` (pełna treść `<main>` wszystkich stron) powstają przy każdym buildzie z `dist/sitemap.xml`. Nowa podstrona albo wpis na blogu trafia do nich po dopisaniu do sitemapy. Stron z `noindex` w nich nie ma, polityka prywatności jest w sekcji `Optional`.
- Zmiana danych firmy lub dodanie profilu (np. profilu firmy w Google): edytuj `src/config/marka.mjs`, a potem `structuredData` w `tools/dom-contract.json`.
- Uzasadnienie i plan pomiaru: `kono-state/notes/2026-11-20-rozpoznawalnosc-marki.md`.

## Licencja

Wszelkie prawa zastrzeżone (D-094). Repozytorium jest publiczne do przeglądania (D-051), ale kodu, tekstów, filmów, grafik ani znaku REVAGY nie wolno kopiować ani wykorzystywać bez pisemnej zgody właściciela. Czcionki w `public/assets/fonts/` i skille w `.claude/skills/` pozostają na swoich licencjach. Pełna treść: [`LICENSE`](LICENSE).
