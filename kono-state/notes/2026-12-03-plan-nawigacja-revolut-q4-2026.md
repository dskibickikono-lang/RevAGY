# Plan wdrożenia nawigacji `revagy.pl` — Hybryda Revolut × Q4 2026 (`T-053` / `D-064`, v2 po review)

Podstawa repozytorium: `dskibickikono-lang/RevAGY`, `origin/main` (`4996f027`, 16 stron w `sitemap.xml` + `404.html`).
Status: **Zatwierdzony przez właściciela 03.12.2026 (`D-064`)** — do ostatecznego review technicznego i wdrożenia w PR `T-053`.

---

## 1. Cel i zakres decyzji `D-064`

Zastępujemy przestarzałą nawigację one-pagera jednolitą nawigacją serwisu B2B wspólną dla **wszystkich 17 stron** (`index.html`, 13 podstron ofertowo-poradnikowych, `kontakt.html`, `polityka-prywatnosci.html` oraz `404.html`), bez dodawania nowych podstron i bez zmiany treści merytorycznej oferty.

**Co jawnie zatwierdza decyzja `D-064` (przed modyfikacją testów i kontraktu):**
1. **Wyjątek od `D-015` dla nawigacji i stopki:** jednolity nagłówek (3 panele rozwijane + 1 link bezpośredni + para CTA na desktopie; logo + kompaktowa „Konsultacja” + „Menu” na telefonie) oraz 5-kolumnowa stopka na wszystkich 17 stronach.
2. **Jawne rozszerzenie `D-060` dla `/agenci-ai.html`:** dopuszczamy link do `/agenci-ai.html` we wspólnym nagłówku (`<nav>`) oraz w stopce (`<footer>`) na wszystkich stronach (w tym na stronie głównej), utrzymując jednocześnie regułę `D-060` dla treści `<main>` strony głównej (dokładnie jeden link w `#faq`). Dopiero na tej podstawie zawężamy test w `tools/tests/agenci-ai.test.cjs` do `<main>`.
3. **Stała wysokość paska zgodna z testem geometrii (`72 px` desktop / `64 px` mobile):** utrzymujemy dokładnie `72 px` na desktopie (`1280 px`) oraz `64 px` na telefonie (`390 px`, czyli tyle samo co dotychczasowe `--header-h: 64px` w `styles.css`), dzięki czemu geometria `header` i wszystkich `main > section` strony głównej pozostaje równa bazie sprzed `T-053` (wyjątek geometrii obejmuje wyłącznie `footer`, jeśli stopka zmieni wysokość).
4. **Motyw i wygląd reszty strony (`D-015`, `D-021`):** jasny pełnoszerokościowy panel pod paskiem (bez 4. kolumny promo, bez przyciemniającej nakładki na desktopie), istniejące kolory, fonty i sekcje strony głównej bez zmian.

---

## 2. Architektura informacji — 3 symetryczne grupy (4 / 4 / 4), spójne etykiety i adresy kanoniczne

### 2.1. Pasek górny i jedno drzewo linków w pojedynczym `<nav aria-label="Główna nawigacja">`

Każda podstrona ma **jedną, spójną etykietę** w nagłówku i stopce oraz występuje w `<nav>` **dokładnie raz** (`13` unikalnych adresów `.html`, `0` duplikatów):

| Pozycja w pasku | Typ | Pozycje w surowym SSR HTML (unikalne adresy) |
|---|---|---|
| **Rozwiązania** | przycisk disclosure (`aria-expanded`, `aria-controls="panel-rozwiazania"`) | **Automatyzacja procesów** (`/dla-firm.html`) · **Agenci AI** (`/agenci-ai.html`) · **Integracja systemów** (`/integracja-systemow.html`) · **Dane i bezpieczeństwo** (`/dane-i-bezpieczenstwo.html`) |
| **Dla działów** | przycisk disclosure (`aria-expanded`, `aria-controls="panel-dzialy"`) | **Sprzedaż** (`/sprzedaz.html`) · **Finanse** (`/finanse.html`) · **Kadry i płace** (`/kadry-i-place.html`) · **Produkcja i logistyka** (`/produkcja-i-logistyka.html`) |
| **Wiedza** | przycisk disclosure (`aria-expanded`, `aria-controls="panel-wiedza"`) | **Jak wybrać pierwszy proces** (`/jak-wybrac-pierwszy-proces.html`) · **Porównanie rozwiązań** (`/porownanie-rozwiazan.html`) · **Ile kosztuje audyt automatyzacji** (`/ile-kosztuje-audyt-automatyzacji.html`) · **Ile kosztuje ręczne przepisywanie danych** (`/koszt-recznego-przepisywania-danych.html`) |
| **Przykłady wdrożeń** | link bezpośredni | `/wdrozenia.html` |

**Elementy paska poza `<nav>` (w tym samym `<header>`):**
- **Logo REVAGY:** prowadzi kanonicznie do **`/`** (nigdy `/index.html`, bo `/index.html` ma canonical `/`; działa także na zagnieżdżonym `404`).
- **Para CTA (jedna kopia w HTML, bez duplikacji):**
  - **Policz oszczędność czasu** (`/#kalkulator` — nazwa uczciwie odzwierciedla funkcję kalkulatora bez sugerowania kosztu wdrożenia; na desktopie w pasku po prawej, na mobile wewnątrz otwartego menu przypięte na dole);
  - **Umów konsultację** (`/kontakt.html` — na desktopie wyróżniony ciemny przycisk po prawej; **na zamkniętym pasku telefonu skrócony do kompaktowego „Konsultacja”** `≥ 44×44 px` obok przycisku **„Menu”** `≥ 44×44 px`, a w otwartym menu przypięty u dołu razem z kalkulatorem — patrz §4.2).
- **Stan aktywny (`aria-current="page"` + wskaźnik wizualny o kontraście ≥ 3:1 nieoparty wyłącznie na kolorze):**
  - aktywny link w grupie dostaje `aria-current="page"`, a przycisk jego grupy dostaje stan aktywny działu;
  - na `/wdrozenia.html` aktywny jest link `Przykłady wdrożeń`; na `/kontakt.html` przycisk konsultacji ma `aria-current="page"`;
  - na `/`, `/polityka-prywatnosci.html` i `/404.html` żadna z 4 pozycji głównych nie jest oznaczona jako aktywna.

> **Dlaczego adresy od katalogu głównego (`/` i `/#sekcja`) zamiast `./#sekcja`:**
> Zapewniają jeden kanoniczny zapis na wszystkich 17 stronach oraz **nie psują się na zagnieżdżonych, nieistniejących adresach 404** (np. `/nie-ma/takiej/strony`). W ramach `T-053` aktualizujemy w tym celu `sprawdzMenuHref` w `tools/lib/smoke.cjs` (i `tools/tests/smoke-lib.test.cjs`) oraz weryfikujemy obsługę ścieżek od `/` w `tools/validate-dist.cjs`.

### 2.2. Stopka — jednolita 5-kolumnowa na wszystkich 17 stronach
Zachowuje poziomy nagłówków (`<h4 aria-level="2">`, zgodnie z `T-021`), identyczne etykiety jak w menu oraz zasadę braku kotwic tam, gdzie istnieje podstrona (na szerokim ekranie 5 kolumn, na telefonie 1 lub 2 kolumny):
1. **Rozwiązania:** Automatyzacja procesów (`/dla-firm.html`), Agenci AI (`/agenci-ai.html`), Integracja systemów (`/integracja-systemow.html`), Dane i bezpieczeństwo (`/dane-i-bezpieczenstwo.html`).
2. **Dla działów:** Sprzedaż (`/sprzedaz.html`), Finanse (`/finanse.html`), Kadry i płace (`/kadry-i-place.html`), Produkcja i logistyka (`/produkcja-i-logistyka.html`).
3. **Wiedza:** Jak wybrać pierwszy proces (`/jak-wybrac-pierwszy-proces.html`), Porównanie rozwiązań (`/porownanie-rozwiazan.html`), Ile kosztuje audyt automatyzacji (`/ile-kosztuje-audyt-automatyzacji.html`), Ile kosztuje ręczne przepisywanie danych (`/koszt-recznego-przepisywania-danych.html`).
4. **Firma:** Przykłady wdrożeń (`/wdrozenia.html`), Jak wdrażamy (`/#proces`), Pakiety (`/#pakiety`), FAQ (`/#faq`), Policz oszczędność czasu (`/#kalkulator`).
5. **Kontakt:** Umów konsultację (`/kontakt.html`), `kontakt@revagy.pl`, `+48 504 037 538`, LinkedIn (`rel="me"`).
- Linia prawna bez zmian (dane rejestrowe + `/polityka-prywatnosci.html` + przycisk `data-consent-open` „Ustawienia prywatności”).

### 2.3. Widoczne okruszki na 15 podstronach (1:1 z `BreadcrumbList`)
- Na wszystkich 15 podstronach (w tym `/kontakt.html` i `/polityka-prywatnosci.html`; bez `/` i `/404.html`): wspólny komponent `<Okruszki />` generujący widoczną ścieżkę 2-poziomową `<nav class="okruszki" aria-label="Ścieżka nawigacji">` ze **wspólnego źródła nazw i adresów** z JSON-LD `BreadcrumbList`: `Strona główna (/) → <okruszek>` (`aria-current="page"`).
- Ponieważ `integrations/llms-txt.mjs` pomija znacznik `<nav>`, okruszki nie wpływają na `llms-full.txt` ani lustra `*.html.md`.

---

## 3. AEO, SEO i działanie bez JavaScriptu

1. **Wszystkie docelowe linki jako `<a href>` w statycznym SSR HTML (jedno drzewo w `<nav>`):**
   - Cały nagłówek, wszystkie 3 grupy z **konkretnym zestawem 13 unikalnych adresów `.html`** oraz stopka są renderowane statycznie w Astro (zero wstrzykiwania przez JS, zero zduplikowanego `#mobile-menu`).
   - Zamknięty panel wyklucza swoje linki z kolejności fokusu `Tab` po inicjalizacji JS, natomiast w pierwotnym SSR HTML wszystkie `<a href>` są obecne i indeksowalne.
2. **Działający wariant awaryjny bez JS i przy zablokowanym `nav.js`:**
   - W surowym HTML bez uruchomionego `nav.js` (wyłączony JS w przeglądarce lub zablokowane żądanie `nav.js`) nawigacja **nie pozostaje uwięziona w stanie nieotwieralnym**: bez klasy inicjalizującej JS drzewo linków w `<nav>` jest widoczną, klikalną listą (lub rozwijaną natywnie), dającą pełny dostęp do wszystkich 13 podstron na desktopie i telefonie.
   - Dopiero po załadowaniu `nav.js` włączane jest sterowanie zwijaniem/rozwijaniem paneli i modalną nakładką mobilną — bez FOUC/CLS na ścieżce standardowej.
3. **Skip link na wszystkich 17 stronach:**
   - `<a class="skip" href="#start">Przejdź do treści</a>` jest **pierwszym elementem dzieckiem `<body>`** na każdej z 17 stron (w tym na `404.html`, gdzie dodajemy `id="start"` na `<main>`).
4. **Celowe linkowanie w treści (z konkretnym kryterium odbioru, bez mylących skojarzeń):**
   - Sprawdzamy i uzupełniamy wyłącznie relacje, w których link pomaga zweryfikować odpowiedź lub wykonać kolejny krok (bez nowych liczb bez pokrycia w `rejestr-twierdzen.json`):
     - koszt ręcznego przepisywania → audyt (`ile-kosztuje-audyt-automatyzacji.html`) — zweryfikować;
     - agenci AI → bezpieczeństwo (`dane-i-bezpieczenstwo.html`) — zweryfikować;
     - `wdrozenia.html` → opis wdrożenia umów → `kadry-i-place.html`, opis raportu zarządu → `finanse.html`;
     - **celowo NIE dodajemy** ogólnego linku z opisów integracji na `wdrozenia.html` do `agenci-ai.html`, który mógłby błędnie sugerować użycie agenta AI w wdrożeniach czysto integracyjnych.
5. **Dystrybucja treści AI a pomiar widoczności:**
   - Zachowujemy pełną kompatybilność `llms.txt`, `llms-full.txt` (`0` pustych nagłówków), luster `*.html.md` i `api-static/*.json` jako kanałów dla narzędzi i agentów (nie zakładając wpływu `llms.txt` na wyszukiwanie Google ani wycofanych FAQ rich results).
   - Po wydaniu sukces mierzymy w realnych panelach: Search Console, Bing AI Performance oraz wejścia `utm_source=chatgpt.com` w Matomo po zgodzie.
6. **Prefetch Astro odłożony poza `T-053`:**
   - Nie włączamy wbudowanego prefetchu Astro w `T-053` (wymagałby osobnej weryfikacji kontraktu dystrybucji i polityki braku `/_astro/` w `validate-dist.cjs`).

---

## 4. Specyfikacja interakcji: Desktop i Mobile

### 4.1. Desktop (`≥ 1021 px`) — jasny pełnoszerokościowy panel + maszyna stanów W3C
- **Pasek:** stale przyklejony (`position: sticky; top: env(safe-area-inset-top, 0px)`), wysokość **`72 px`**, jasne tło z rozmyciem po przewinięciu, brak łamania etykiet do 2 linii na `1024 px`, `1280 px` i `1440 px`.
- **Wygląd panelu:** pełna szerokość okna (`position: fixed; inset-inline: 0; top: var(--header-h)`), jasne tło `--paper`, dolna linia `--line`, bez nakładki przyciemniającej stronę, wewnętrzna treść wyrównana do `--wrap: 1240px`, zwarta wysokość (4 linki w grupie), bez opisów i bez 4. kolumny promo; animacja `opacity` + `transform` (`≤ 220 ms`, wyłączona przy `prefers-reduced-motion: reduce`).
- **Jednoznaczna maszyna stanów (klik + klawiatura + hover preview):**
  1. **Klawiatura i klik wystarczają do pełnej obsługi:** `Tab` przechodzi po `Rozwiązania → Dla działów → Wiedza → Przykłady wdrożeń → Policz oszczędność czasu → Umów konsultację` **bez otwierania paneli**; `Enter` / `Spacja` lub klik przełącza panel (`aria-expanded="true"` ↔ `"false"`).
  2. **Hover preview (wyłącznie `pointerType === 'mouse'`):** najechanie otwiera podgląd po krótkim opóźnieniu (wartość startowa ~`100 ms`); przejazd myszą na sąsiedni przycisk grupy natychmiast przełącza zawartość bez pustej klatki; mostek `::before` pokrywa szczelinę nad panelem; opuszczenie zamyka po ~`120 ms` **TYLKO wtedy**, gdy panel jest w trybie podglądu (nieprzypięty) **i wewnątrz panelu nie ma aktywnego fokusu klawiatury**.
  3. **Przypinanie kliknięciem:**
     - klik na przycisk otwarty podglądem hover **przypina** panel (wyjście myszą go nie zamyka);
     - ponowny klik na przypiętym przycisku **zamyka** panel;
     - hover nie nadpisuje przypiętego ani sfokusowanego klawiaturą panelu;
     - **`Escape`** zamyka każdy otwarty panel (również gdy kursor myszy nadal stoi nad przyciskiem — ignoruje ponowne otwarcie z hover aż do `pointerleave` i ponownego `pointerenter`) i **zwraca fokus** na przycisk otwierający.
  4. Klik poza obszarem nagłówka lub wybór linku zamyka panel. Tylko jeden panel otwarty naraz.

### 4.2. Mobile i Tablet (`≤ 1020 px`) — konsultacja na pasku, pionowe grupy, modalność i baner zgody
- **Zamknięty pasek (stale przyklejony, `64 px` wysokości — zgodne z obecną geometrią `390 px`):**
  - Po lewej: **Logo REVAGY** (`/`).
  - Po prawej: **kompaktowy przycisk „Konsultacja”** (`/kontakt.html`, `≥ 44×44 px`) **obok przycisku „Menu”** (ikona + dostępna nazwa „Otwórz menu”, `≥ 44×44 px`).
  - **Kryterium `320 px`:** cały wiersz (`Logo` + `Konsultacja` + `Menu`) mieści się w `320 px` bez ucinania, przepełnienia poziomego i nakładania przy zachowaniu celów dotykowych `≥ 44×44 px` oraz przy powiększeniu tekstu do `200%` (WCAG 1.4.4).
- **Model otwartego menu — pełnoekranowa, nazwana nakładka modalna:**
  - Semantyka W3C Modal Dialog: kontener nakładki ma **`role="dialog"`, `aria-modal="true"`, `aria-label="Menu główne"`**, wysokość `100dvh` z `env(safe-area-inset-*)`, warstwa nad stroną i banerem zgody.
  - U góry nakładki: Logo + przycisk **Zamknij (`X`) `≥ 44×44 px`** dokładnie w miejscu przycisku Menu.
  - **Pionowe rozwijane sekcje w tym samym pojedynczym `<nav>`:**
    - Widoczne od razu wszystkie 3 grupy (**Rozwiązania**, **Dla działów**, **Wiedza**) jako pionowe przyciski disclosure (`<button aria-expanded aria-controls>`, wysokość `≥ 46 px`, szewron), bez `<details>/<summary>` i bez duplikacji HTML.
    - Domyślnie rozwinięta grupa zawierająca bieżącą stronę (na stronie głównej — *Rozwiązania*); można rozwinąć więcej niż jedną grupę naraz; wszystkie linki mają wysokość `≥ 46 px` i `aria-current="page"` na aktywnej stronie.
    - Poniżej grup: bezpośredni link **Przykłady wdrożeń** (`/wdrozenia.html`, `≥ 46 px`).
  - **Dół nakładki (`sticky; bottom: 0` + `safe-area-inset-bottom`):** **Policz oszczędność czasu** (`/#kalkulator`) oraz **Umów konsultację** (`/kontakt.html`, oba `≥ 44×44 px`), zawsze klikalne bez przewijania w portrecie (`320×568`, `360×640`, `390×844`, `768×1024`) i dostępne w krajobrazie (`640×360`, `844×390` — przewijana część środkowa z 2-kolumnowym układem grup w krajobrazie).
- **Fokus, `inert` i współpraca z `analytics.js` / banerem zgody:**
  - Po otwarciu nakładki:
    1. Fokus przenosi się do nakładki (przycisk Zamknij).
    2. **Wszystkie elementy tła** dostają atrybut **`inert`** — **w tym `<main>`, `<footer>`, baner zgody `.consent` ORAZ skip link `<a class="skip">`** (szczelny obieg `Tab` / `Shift+Tab` wyłącznie wewnątrz nakładki).
    3. **Poprawka w `public/assets/js/analytics.js`:** w listenerze `focusin` pomijamy korektę przewijania, gdy otwarta jest modalna nakładka menu (`header.classList.contains('menu-open')` lub `banner.inert`), zachowując nietknięte wszystkie niezmienniki `analytics.js` z `validate-dist.cjs`.
    4. Blokada przewijania tła bez skoku układu, z zapisaniem i przywróceniem pozycji `scrollY` po zamknięciu.
  - Zamykanie nakładki:
    - Przycisk `X` lub **`Escape`**: zamyka, zdejmuje `inert`, odblokowuje scroll i **zwraca fokus na przycisk „Menu”**.
    - Klik w kotwicę (np. `/#kalkulator` na stronie głównej): zamyka nakładkę, **najpierw zdejmuje `inert` i odblokowuje przewijanie**, a następnie przewija do sekcji `#kalkulator` z odsłonięciem pod `sticky header` (`scroll-padding-top`).
    - Zmiana szerokości powyżej `1020 px` (`resize` / obrót): zamyka nakładkę, zdejmuje `inert`, odblokowuje scroll i przenosi fokus na **widoczny** element paska.
    - Przycisk **Wstecz** przeglądarki (`popstate` / `hashchange`): zamyka otwartą nakładkę i sprząta `inert`/scroll.

---

## 5. Mapa zmian w repozytorium i podpięcie bramek CI

| Obszar / Plik | Zakres zmian |
|---|---|
| **1. Decyzja i karta** `kono-state/decisions/REJESTR_DECYZJI_BIZNESOWYCH.md`, `kono-state/tasks/T-053-*.md` | Zapisana decyzja **`D-064`** + karta `T-053` z sekcją korekt po ostatecznym review technicznym. |
| **2. Jedno źródło prawdy i komponenty** `src/config/nawigacja.mjs`, `src/components/Naglowek.astro`, `src/components/Stopka.astro`, `src/components/Okruszki.astro`, `src/layouts/BaseLayout.astro`, `src/layouts/PodstronaLayout.astro`, `src/pages/404.astro` | Wspólna konfiguracja 3 grup (4/4/4), linku `Przykłady wdrożeń`, pary CTA, 5-kolumnowej stopki i okruszków 1:1 z `BreadcrumbList`. Podpięcie w obu layoutach dla wszystkich 17 stron; usunięcie okrojonego nagłówka/stopki `variant="subpage"` i `variant="404"`; `id="start"` i skip link w `404.astro`. |
| **3. Jeden wersjonowany skrypt `nav.js` + CSS + fix `analytics.js`** `public/assets/js/nav.js`, `public/assets/js/app.js`, `public/assets/js/analytics.js`, `public/assets/css/styles.css`, `tools/validate-dist.cjs`, `tools/podstrony.json` | Wydzielenie logiki nawigacji z `app.js` do lekkiego `public/assets/js/nav.js` ładowanego na wszystkich 17 stronach (aktualizacja `expectedScripts` w `tools/validate-dist.cjs` i `tools/podstrony.json`, bez `/_astro/` i bez prefetchu). Poprawka `focusin` w `analytics.js`. CSS dla pełnoszerokościowych paneli, nakładki modalnej, pionowych sekcji i wariantu no-JS. |
| **4. Podpięcie `test:tools` do CI + nowe testy w `smoke.cjs`** `.github/workflows/ci.yml`, `tools/lib/smoke.cjs`, `tools/smoke-test.cjs`, `tools/tests/nawigacja.test.cjs`, `tools/tests/agenci-ai.test.cjs`, `tools/tests/smoke-lib.test.cjs` | Dodanie `npm run test:tools` w `.github/workflows/ci.yml` po `Build`; testy SSR surowego HTML wszystkich 17 stron (skip link jako 1. element `<body>`, 1 `<nav>`, dokładny zestaw 13 unikalnych adresów w grupach 4/4/4 + `Przykłady wdrożeń`, 0 duplikatów, 0 linków 404); testy no-JS i zablokowanego `nav.js`; pełna macierz Playwright `320`–`1280` + krajobrazy + baner + `analytics.js` + `/#kalkulator` + Wstecz + zagnieżdżony `404` + ścieżka `Konsultacja → formularz → fg_first_touch`; zawężenie `agenci-ai.test.cjs` do `<main>`. |
| **5. Kontrakt strony głównej** `tools/baseline/index.baza.html`, `tools/baseline/index.html`, `tools/dom-contract.json`, `tools/etapy/zmiana-strony-glownej.json` | 5-krokowa synchronizacja z `PUBLIC_TURNSTILE_SITEKEY` (`node tools/update-contract.cjs dist --snapshot`), porównanie z bazą sprzed `T-053` bez `--bez-blokad-bajtowych`. |

---

## 6. Kryteria odbioru (Definition of Done)

### Automatyczne bramki CI (wszystkie zielone, fail-closed)
- [ ] `.github/workflows/ci.yml` uruchamia i przechodzi: `npm run build` (z `PUBLIC_TURNSTILE_SITEKEY`), `npm run test:tools`, `npm run check:dist`, `npm run test:smoke`, `npm run test:form`, `npm run test:deploy`, `npm run test:nginx`, `npm run test:kopia` + `Lighthouse`.
- [ ] Test SSR w `smoke.cjs` i `nawigacja.test.cjs`: na wszystkich 17 stronach skip link jest 1. dzieckiem `<body>`, w `<header>` jest 1 `<nav>`, w nim dokładnie 13 unikalnych docelowych adresów przypisanych do właściwych grup (4/4/4 + `Przykłady wdrożeń`), `0` duplikatów i `0` linków 404 (w tym dla zagnieżdżonego URL 404).
- [ ] Testy bez JS i z zablokowanym `nav.js`: pełna, klikalna ścieżka do wszystkich 13 podstron na desktopie i telefonie.
- [ ] Testy zachowania (Playwright): pełna macierz `320`–`1280` + `360×640` + krajobrazy `640×360` i `844×390`, `Logo`+`Konsultacja`+`Menu` mieszczące się w `320 px` (`≥ 44×44 px`), powiększenie tekstu, zmiana orientacji i breakpointu, modalny focus trap + `inert` (w tym skip link i baner), brak przewijania tła przez `analytics.js` przy fokusie w menu, trafienie w CTA przy otwartym banerze, klik `/#kalkulator` (odblokowanie scrolla + odsłonięcie celu), powrót Wstecz, ciąg `Konsultacja → formularz → zachowanie fg_first_touch`.
- [ ] Okruszki na 15 podstronach zgodne 1:1 z `BreadcrumbList`; `llms.txt`, `llms-full.txt` (`0` pustych nagłówków), `*.html.md`, `sitemap.xml` i `api-static/*.json` bez regresji.

### Odbiór wizualny i ręczny (przed deklaracją zgodności WCAG 2.2 AA i wdrożeniem)
- [ ] Zrzuty ekranu z PR (baseline vs po zmianie, zapisane poza `dist/`): **desktop 1024 / 1280 / 1440** (zamknięty + każdy z 3 paneli), **mobile 320 × 568 z otwartym banerem zgody**, **390 × 844** (zamknięty z przyciskiem „Konsultacja” + otwarty), **640 × 360 i 844 × 390 krajobraz** oraz **tuż po obu stronach breakpointu (1020 i 1021 px)**.
- [ ] Ręczne przejście głównych ścieżek na prawdziwym **iOS Safari z VoiceOver** oraz na desktopie z czytnikiem ekranu przed deklaracją pełnej zgodności WCAG 2.2 AA (jawnie oznaczone w PR jako test ręczny poza Chromium).
- [ ] Po wdrożeniu na produkcję (`deploy/wydanie.sh`, wyłącznie po akceptacji właściciela): powtórzenie sprawdzenia żywych stanów na `https://revagy.pl` (w tym zagnieżdżone 404) + pomiar efektów w Search Console, Bing AI Performance i Matomo (`utm_source=chatgpt.com`).

---

## Korekty po ostatecznym review technicznym (T-053)

Review z 03.12.2026 na `origin/main` `b2fadeb` (po scaleniu PR #72 z `D-064`). Wszystkie korekty mieszczą się w `D-064`
(żadna nie zmienia decyzji `D-015`, `D-021`, `D-060` ani `D-064`); dotyczą sposobu wykonania i bramek.

### K1. Adresy od katalogu głównego a narzędzia
- `tools/validate-dist.cjs` (`resolveLocalRef`) obsługuje `/`, `/#sekcja` i `/plik.html` na wszystkich 17 stronach
  (`/` i `/#…` → `index.html`), a dla `404.html` wręcz wymaga, by każdy lokalny adres zaczynał się od `/`.
  Walidator **nie sprawdza istnienia kotwicy** — sprawdza to nowy test SSR (cel `/#sekcja` musi mieć `id` w `index.html`).
- Do zmiany w testach: `sprawdzMenuHref` w `tools/lib/smoke.cjs` (wymagał `./#sekcja`) i `tools/tests/smoke-lib.test.cjs`;
  w `tools/smoke-test.cjs` selektory starej nawigacji (`#mobile-menu`, `.main-nav a`), klik `a.btn-dark[href="#kontakt"]`
  (sekcja 1) i `#mobile-menu a[href="#proces"]` (sekcja 5). `validate-dist.test.cjs`, `podstrona.test.cjs`,
  `check-tresc.test.cjs` i `llms-txt.test.cjs` używają własnych fragmentów HTML — bez zmian. `check-produkcja.cjs` sprawdza
  tylko nagłówki HTTP. `integrations/llms-txt.mjs` czyta wyłącznie `<main>` i pomija `<nav>`.
- `tools/tests/agenci-ai.test.cjs` liczył `href="agenci-ai.html"` w całym HTML — nowe adresy `/agenci-ai.html` nie pasują
  do tego wyrażenia, więc test przeszedłby przypadkiem. Zawężamy go do `<main>` (obie postaci adresu, dokładnie 1) i dodajemy
  asercje `D-064`: dokładnie jeden `/agenci-ai.html` w `<nav>` nagłówka i jeden w stopce.
- Przycisk „Umów konsultację” na stronie głównej prowadził do `#kontakt` (sekcja z formularzem). Zgodnie z §2.1 prowadzi
  do `/kontakt.html`; sekcja `#kontakt` na stronie głównej zostaje bez zmian.

### K2. Okruszki
- Miejsce: **poza `<main>`**, między `</header>` a `<main id="start">`, w `.wrap`, na jasnym tle `--paper` (ciemna scena
  podstrony to zaokrąglony kontener z marginesem, więc okruszki stoją nad nią na bieli). Kolory `--ink-2`/`--ink` na `--paper`
  (6,4:1 i 18:1). Skip link `#start` je pomija, `llms-full.txt`, lustra `*.html.md` i `check-tresc.cjs` (treść `<main>`)
  ich nie widzą. Wysokość stała od pierwszego malowania → bez CLS.
- Style w **`styles.css`**, nie w `podstrony.css`: `kontakt.html` i `polityka-prywatnosci.html` (`BaseLayout`) nie ładują
  `podstrony.css`, a `tools/check-podstrony-css.cjs` dopuszcza tam tylko wartości z `styles.css`.
- Linki okruszków mają cel ≥ 24 px (WCAG 2.5.8). Ostatnia pozycja to link do bieżącej strony z `aria-current="page"` (wzorzec
  APG), dzięki czemu test porównuje 1:1 nazwy **i** adresy z `BreadcrumbList`.
- Jedno źródło: `okruszkiStrony()` w `src/config/nawigacja.mjs` zasila `BreadcrumbList` w `BaseLayout.astro`
  i `PodstronaLayout.astro` oraz komponent `Okruszki.astro`.

### K3. `nav.js`, `app.js`, `analytics.js`
- Z `app.js` przenosimy w całości blok „nagłówek” (klasa `is-scrolled`, panele, menu mobilne, `Escape`, `matchMedia`).
  `app.js` zostaje na `index.html` i 13 podstronach (filmy, FAQ, kalkulator), `nav.js` jest na 17 stronach → jeden zestaw
  nasłuchów. Kolejność: (`kontakt.js`, gdy formularz) → `nav.js` → `app.js` → `wejscie.js` → `analytics.js` → `clarity.js`.
- Do aktualizacji: `expectedScripts` w `validate-dist.cjs` (`index.html`, `404.html` z `/`, `kontakt.html`, polityka),
  `tools/podstrony.json` (13 list), lista plików kontroli składni ES2018 w `tools/test-formularz.cjs` (nowy `nav.js`) oraz
  `publicFiles` w kontrakcie.
- `analytics.js`: jedyna zmiana to warunek w `focusin` (pomijamy korektę przewijania, gdy `.site-header.menu-open` albo
  `banner.inert`). Niezmienniki `CFG` z `validate-dist.cjs` bez zmian; `D-056` przy zamkniętym menu bez zmian.
- Baner zgody powstaje dynamicznie (po przewinięciu albo po wczytaniu krojów) — także gdy menu jest już otwarte. `nav.js`
  obserwuje dzieci `<body>` (`MutationObserver`) i nadaje `inert` każdemu nowemu elementowi tła.

### K4. Bez JS i przy zablokowanym `nav.js` bez FOUC/CLS
- Klasy „js” nie da się nadać przed pierwszym malowaniem: `validate-dist.cjs` zabrania skryptów inline, a CSP ma
  `script-src 'self'`. Dlatego **stan bazowy CSS = wygląd z JS** (zamknięty pasek, zamknięte panele), a dostęp bez skryptu
  dają mechanizmy natywne:
  - desktop: panel grupy widoczny przy `:hover` i `:focus-within` wyłącznie, gdy nagłówek nie ma klasy `nav-js`;
  - telefon: kontener menu ma atrybut `popover`, a przyciski „Menu” i „Zamknij” `popovertarget` (natywne otwieranie,
    zamykanie i `Escape`, warstwa nad banerem zgody); bez `nav-js` wszystkie trzy grupy są rozwinięte.
- `nav.js` przy starcie dodaje `nav-js`, ustawia `popover="manual"`, zdejmuje `popovertarget` i przejmuje sterowanie
  (`showPopover()`; bez Popover API — klasa). Zamknięty wygląd jest identyczny w obu trybach → zmiana bez przesunięć.
- Przeglądarki bez Popover API **i** bez JS: pełna lista 13 podstron zostaje w stopce.
- Historia: bez `pushState` (nie dublujemy wpisów przy kotwicach); `popstate`, `hashchange` i `pageshow` (bfcache)
  zamykają nakładkę i sprzątają `inert` i blokadę przewijania.

### K5. Szerokości: `320 px` i `1024 px`
- Pomiar Onest w Chromium: logo 122 px, „Konsultacja” 83 px (15 px) / 77 px (14 px). Przy obecnych odstępach wiersz
  `Logo + Konsultacja + Menu` ma ok. 331 px (dzisiejszy pasek z „Umów konsultację” też przekracza 320 px). Poniżej 360 px:
  przycisk 14 px z odstępem 10 px, odstępy 6 px → ok. 307 px. Przycisk kompaktowy ma 44 px wysokości (dotąd 40 px).
- Powiększenie tekstu: pasek ma `min-height` i `flex-wrap` zamiast stałej wysokości — może urosnąć, nic nie jest ucinane.
- Desktop: przy 15 px pasek potrzebuje ok. 1085 px. W zakresie 1021–1279 px: pismo 14 px, mniejsze odstępy i margines
  wewnętrzny paska 16 px (ok. 980 px). Od 1280 px pełne rozmiary.
- Nagłówek ma `backdrop-filter`, który dla `position: fixed` potomków tworzy blok zawierający. Panel desktopu ma więc
  `position: absolute; top: 100%` względem przyklejonego nagłówka (pełna szerokość okna), a nakładka mobilna leży w warstwie
  top-layer (`popover`), z rezerwą: nagłówek bez `backdrop-filter` i z `z-index` nad banerem, gdy menu jest otwarte.
- Kompaktowe „Konsultacja” to osobny link w pasku (widoczny tylko do 1020 px przy zamkniętym menu), bo nakładka zakrywa
  pasek; para CTA ma jedną kopię (pasek desktopu = dół nakładki). Nakładka ma własne logo i „Zamknij” w miejscu „Menu”.
  Te elementy są poza `<nav>`, więc w `<nav>` zostaje dokładnie 13 unikalnych adresów.

### K6. CI i kontrakt strony głównej
- `npm run test:tools`: 24 pliki w `tools/tests/` (23 testowe + `pomoc.cjs`), 245 testów, ok. 25 s, kod 0. Testy wymagające
  `openssl`, `git` albo zbudowanego `dist/` mają `skip` bez zależności; na `ubuntu-latest` `openssl` i `git` są.
  `npm run check:dist` (`check-all`, krok 6) już uruchamia `node --test tools/tests/`, więc nowy krok to jawne powtórzenie;
  stawiamy go **po `Build`**, żeby testy na `dist/` nie były pomijane.
- `compare-home.cjs` porównuje tokeny (teksty, atrybuty, dodane/usunięte elementy) z dokładnym dopasowaniem i licznikiem
  `razy` — lista `T-053` w `tools/etapy/zmiana-strony-glownej.json` wylicza każdą różnicę nagłówka i stopki. Geometria:
  `footer` w `geometria.sekcje`; `header` i wszystkie `main > section` równe bazie (1280 i 390 px).

### K7. Linkowanie w treści (§3.4)
- Istnieją już: koszt przepisywania → `ile-kosztuje-audyt-automatyzacji.html`, agenci AI → `dane-i-bezpieczenstwo.html`.
- `wdrozenia.html`: opis umów → `kadry-i-place.html` (ta strona opisuje ten sam przepływ umów), opis raportu zarządu →
  `finanse.html` (finanse pokazują ten sam opis jako przykład mechanizmu i zaznaczają, że to nie dział finansów). Jedno zdanie
  na opis, bez nowych liczb. Bez linku z opisów integracji do `agenci-ai.html`.
