# Blog REVAGY — plan podstaw i struktury (karta T-20261204-002)

Stan: 04.12.2026, `main` = `f27e012`. Plan bez kodu. Budowa (karty 005–015) rusza dopiero po słowie „buduj” od Dawida.
Źródła: rejestr decyzji (`kono-state/decisions/REJESTR_DECYZJI_BIZNESOWYCH.md`), prompt planów z 04.12.2026
(wartości domyślne Etapu 0 E0-1…E0-11, fala 1), stan repo sprawdzony na `main`, issues #81–#130 z przeglądu T-056.
Plany powiązane: `2026-12-blog-plan-designu.md` (T-20261204-003), `2026-12-blog-plan-budowy.md` (T-20261204-004).

Kolejność ważności: rejestr decyzji > E0 > ten plan. Tam, gdzie plan potrzebuje czegoś spoza rejestru i E0, stawia pytanie
(numery P-… zbiera plan 004, sekcja 9).

## 1. Efekt

- Jeden katalog treści edukacyjnej `/wiedza/`, z którego Google, czytelnik i asystenci AI odczytują: temat (klaster),
  usługę, autora-organizację, daty i powiązane teksty.
- Każdy wpis jest w mapie, w RSS, w `llms.txt`/`llms-full.txt`, ma lustro `.md` i własny obraz udostępnienia.
- Żadnej strony-sieroty: każdy wpis ma link przychodzący z listingu, z huba klastra, ze strony usługi i z co najmniej
  jednego wpisu. Sprawdza to test w buildzie.
- 17 obecnych stron bez regresji, `dist/index.html` bajtowo bez zmian poza wyjątkiem z karty 011 (osobne „tak”).

## 2. Fakty z repo, które plan bierze pod uwagę (sprawdzone na `main` 04.12.2026)

| Fakt z promptu (stan `e7000f1`) | Stan na `f27e012` | Skutek dla planu |
|---|---|---|
| `trailingSlash: 'never'`, `build.format: 'file'`, adresy `/nazwa.html` | bez zmian | adresy bloga też z `.html` |
| brak content collections i RSS | bez zmian (`src/content/` nie istnieje, 0 trafień „rss”) | kolekcja i RSS powstają w 005/007 |
| sitemap: `lastmod` z `dateModified`, brak canonical/daty zatrzymuje build | bez zmian; mapa ma 16 adresów | wpis bez `dateModified` nie przejdzie builda (dobrze) |
| 4 poradniki płasko, `Article` bez `datePublished`, wspólny `og.jpg`, linki względne | potwierdzone w `dist/`: `Article` z `author` = `#organizacja`, `og:type=website`, `image` = `og.jpg`, linki `href="kontakt.html"` | migracja w 012 |
| `PodstronaLayout` z adresami względnymi, `adresStrony()` tylko płaska nazwa, okruszki 2-poziomowe | potwierdzone (`PodstronaLayout.astro:162–191`, `podstrony.mjs:7`, `nawigacja.mjs` `okruszkiStrony`) — to issue **#110** | blokada nr 1, naprawa w 005 przed pierwszą stroną w `/wiedza/` |
| Matomo + Clarity po zgodzie, bez GA4 | bez zmian | E0-7 |
| przekierowania 301 ręcznie w nginx | 8 wpisów T-016 + 2 ogólne (http/www, `/logi`); **wpis `/porownanie.html → /porownanie-rozwiazan.html` już istnieje** | przy migracji trzeba go przepiąć na nowy adres (bez łańcucha 301) |
| „Analityka GSC: 3 z 4 w indeksie” | dane z pakietu faktów (odczyt 04.12); repo tego nie weryfikuje | migracja nie zabiera ruchu (0 wyświetleń) |
| — (nowe od `e7000f1`) | `main` ma `CLAUDE.md`, `PRODUCT.md`, skille Impeccable i tasteskill w `.claude/` (T-058, PR #132) | plan 003 i bramka jakości z nich korzystają; #117 częściowo zamknięte |
| — | daty pierwszego dodania poradników w git: `jak-wybrac…` i `porownanie…` 22.11.2026 (wydanie T-016), `ile-kosztuje-audyt…` i `koszt-recznego…` 01.12.2026 (commit `8a622c3`) | źródło `datePublished` w migracji |
| — | formularz kontaktu nie czyta parametru `?temat=` z adresu (`public/assets/js/kontakt.js`) | CTA wpisów prowadzą na czyste `/kontakt.html`; atrybucja wpis → lead przez zdarzenie Matomo, nie przez parametr (patrz 9) |

## 3. Adresy (E0-1, E0-2)

| Strona | Adres | Plik źródłowy (propozycja dla 005) | Indeksowana |
|---|---|---|---|
| Listing | `/wiedza.html` | `src/pages/wiedza.astro` | tak |
| Hub klastra | `/wiedza/<klaster>.html` | `src/pages/wiedza/[klaster].astro` | od 3 opublikowanych wpisów; wcześniej `noindex` i poza mapą (E0-4) |
| Wpis | `/wiedza/<slug>.html` | `src/pages/wiedza/[...slug].astro` z kolekcji | tak (poza szkicem) |
| Strona o redakcji | `/wiedza/jak-powstaja-materialy.html` | strona statyczna (AboutPage) | tak (E0-3) |
| RSS | `/wiedza/rss.xml` | endpoint w 007 | — |
| Lustro Markdown | `/wiedza/<slug>.html.md` | integracja `llms-txt.mjs` | — |

Reguły:
- Slug: małe litery a–z, cyfry, łącznik, bez polskich znaków, bez daty i bez klastra w adresie. Zmiana klastra nie zmienia adresu.
- Slugi wpisów, hubów i strony o redakcji są w jednym katalogu, więc test w buildzie wymaga ich unikalności
  (np. wpis o slugu `finanse` jest zabroniony).
- `/wiedza` i `/wiedza/` (bez pliku) dziś skończyłyby się na nginx 403/404, bo powstanie katalog `wiedza/` bez
  `index.html` (`try_files $uri $uri/ =404`). W 012 dochodzą do `deploy/nginx/revagy.pl.conf` dwa 301 na `/wiedza.html`.
  Ogólne przekierowanie adresów bez `.html` to **#122** (osobna zgoda na zmianę hosta).
- Paginacja dopiero powyżej 20 wpisów: `/wiedza/strona-2.html`, canonical na siebie. Na start brak.
- Tagów nie ma (E0-4).

## 4. Klastry (E0-4)

| Klaster | Hub | Strona usługi (filar komercyjny) |
|---|---|---|
| Finanse | `/wiedza/finanse.html` | `/finanse.html` |
| Sprzedaż | `/wiedza/sprzedaz.html` | `/sprzedaz.html` |
| Kadry i płace | `/wiedza/kadry-i-place.html` | `/kadry-i-place.html` |
| Produkcja i logistyka | `/wiedza/produkcja-i-logistyka.html` | `/produkcja-i-logistyka.html` |
| Integracje i agenci AI | `/wiedza/integracje-i-agenci-ai.html` | `/integracja-systemow.html`, `/agenci-ai.html` |
| Dane i bezpieczeństwo | `/wiedza/dane-i-bezpieczenstwo.html` | `/dane-i-bezpieczenstwo.html` |

Klastry nie trafiają do menu (tylko listing, okruszki i chipy). Hub ma własny wstęp (nie jest pustą listą), tekst filarowy
na górze i link do strony usługi.

Przypisanie 4 obecnych poradników:
- `porownanie-rozwiazan`, `koszt-recznego-przepisywania-danych` → Integracje i agenci AI (usługa `/integracja-systemow.html`, D-017).
- `jak-wybrac-pierwszy-proces`, `ile-kosztuje-audyt-automatyzacji` są przekrojowe i nie pasują do żadnego z 6 klastrów.
  Jedyną stroną usługi bez klastra jest `/dla-firm.html` („Automatyzacja procesów”). **Pytanie P-1:** (A) siódmy klaster
  „Automatyzacja procesów” → `/dla-firm.html` (hub `noindex` do 3 wpisów) — rekomendacja, bo zachowuje zasadę 1:1 z usługami;
  (B) oba do „Integracje i agenci AI”. **Odpowiedź 05.12.2026: A** — hub `/wiedza/automatyzacja-procesow.html`.

## 5. Model wpisu (kolekcja `wiedza`, E0-9)

Markdown z frontmatterem, walidowany schematem kolekcji. Błędny wpis zatrzymuje build.

| Pole | Typ | Reguła |
|---|---|---|
| `tytul` | tekst | H1 i `headline`; ≤ 70 znaków |
| `tytulSeo` | tekst, opcjonalnie | `<title>` z „ \| REVAGY”; ≤ 60 znaków z dopiskiem (D-062 L13) |
| `opis` | tekst | meta description i karta; 110–160 znaków |
| `lead` | tekst | odpowiedź w 2–3 zdaniach pod H1 |
| `klaster` | jeden z listy z sekcji 4 | wymagane |
| `usluga` | jeden adres strony usługi | wymagane, dokładnie 1 |
| `powiazane` | 2–3 slugi | wymagane; każdy musi istnieć i być opublikowany |
| `datePublished`, `dateModified` | RRRR-MM-DD (`sprawdzDate`) | `dateModified ≥ datePublished`; zmiana tylko przy realnej zmianie treści |
| `fraza`, `intencja` | tekst; `informacyjna`/`porownawcza`/`transakcyjna` | do raportu i przeglądu, nie renderowane |
| `teza` | `{ liczba, opis }` | do obrazu OG i karty wyróżnionej; liczba musi być w rejestrze twierdzeń |
| `wSkrocie` | lista par `{ etykieta, tresc }`, opcjonalnie | ramka „W skrócie” |
| `pytania` | lista `{ pytanie, odpowiedz }`, opcjonalnie | tylko realne FAQ; renderuje `Pytania` i FAQPage |
| `zrodla` | lista `{ nazwa, adres, stan }`, wymagane przy temacie prawnym | KSeF, RODO, AI Act: źródło urzędowe i data stanu prawnego |
| `filar` | bool | tekst filarowy klastra (najwyżej 1 na klaster) |
| `szkic` | bool | `true` = nie trafia do produkcyjnego `dist/`, mapy, RSS, `llms*` |

Czas czytania liczy build (słowa / 200, w górę). Treść: forma „Ty”, bez nazw własnych systemów (D-033, KSeF dozwolony),
każda liczba z rejestru twierdzeń, klienci tylko według D-034/D-054/D-055, AI zgodnie z D-063.
MDX dopiero po zgodzie (E0-9) — żaden wpis fali 1 go nie potrzebuje.

## 6. Dane strukturalne (karta 006)

Wpis, jeden `@graph`:
- `WebPage` (jak dziś) + `BreadcrumbList` 3–4-poziomowy, 1:1 z widocznymi okruszkami: Strona główna › Wiedza › Klaster › Wpis.
- `BlogPosting`: `headline`, `description`, `datePublished`, `dateModified`, `author` = `{"@id": "https://revagy.pl/#organizacja"}`
  z `url` strony o redakcji w węźle organizacji lub `WebPage` (D-062: autor zostaje organizacją), `publisher` = ta sama
  organizacja, `image` = własny obraz 1200×630, `articleSection` = klaster, `about` → usługa (`Service` ze strony usługi),
  `mainEntityOfPage`, `inLanguage: pl-PL`, `wordCount`.
- `FAQPage` tylko przy polu `pytania` (rich result FAQ Google wycofał w 2026; znacznik zostaje dla innych systemów).
- Listing i huby: `CollectionPage` + `ItemList` (pozycje = wpisy). `sitemap.mjs` już zna `CollectionPage`.
- Strona o redakcji: `AboutPage`.
- Migracja 4 poradników: `Article` → `BlogPosting` (to samo `@id`), dochodzi `datePublished`.

Węzły `WebPage`/`BreadcrumbList` dziś składa osobno każdy layout (**#109**). Szkielet bloga nie dokłada trzeciej kopii:
nowe węzły powstają w jednym module, którego używa layout bloga (zakres 005/006).

## 7. Metadane i udostępnianie (karta 008)

- `og:type=article`, `article:published_time`, `article:modified_time`, `article:section`.
- Własny obraz 1200×630 na wpis, wzór w planie 003 (makieta `2026-12-blog-makiety/makieta-og.html`), render tym samym
  mechanizmem co `og.jpg` (`tools/scenes/og-image.html` + `tools/render-images.cjs`). Ten sam plik w `og:image`,
  `twitter:image` i `image` BlogPosting. To domyka część **#128** (jeden `og:image` na 16 stronach) dla bloga.
- Listing i huby: obraz wspólny `og.jpg` (bez zmian).

## 8. Mapa, RSS i pliki maszynowe (karta 007)

- `sitemap.xml`: listing, huby indeksowane, wpisy; `lastmod` = `dateModified`. Szkic i `noindex` poza mapą.
- `/wiedza/rss.xml` (RSS 2.0): 20 najnowszych wpisów, `pubDate` z `datePublished`, `<link rel="alternate" type="application/rss+xml">`
  w `<head>` listingu, hubów i wpisów, link „Kanał RSS” w stopce (karta 011, bo stopka zmienia główną).
- `llms.txt`: sekcja „Wiedza” z listingiem i wpisami; `llms-full.txt` i lustra `.md` z treści `<main>`.
- `integrations/agentic-web.mjs`: blog **nie** dostaje kolejnej ręcznej kopii treści (**#108**). Do plików dla agentów idzie
  wyłącznie lista wpisów generowana z kolekcji (tytuł, adres, klaster, daty). Kontrola cytatów oparta na `<main>`.
- Wszystkie pliki maszynowe dziedziczą reguły treści (D-059).

## 9. Linkowanie wewnętrzne

| Skąd | Dokąd | Gdzie | Karta |
|---|---|---|---|
| wpis | hub klastra, listing | okruszki + etykieta klastra | 005 |
| wpis | 1 strona usługi | „Dotyczy usługi” pod sceną + CTA w treści | 005/010 |
| wpis | 2–3 wpisy | „Czytaj dalej” z pola `powiazane` | 010 |
| hub | wszystkie wpisy klastra, strona usługi | siatka kart, blok „Usługa” | 005/010 |
| listing | huby, wszystkie wpisy | chipy (SSR, bez JS), siatka, kafle „Tematy” | 005/010 |
| strona usługi | 3 wpisy klastra | blok „Poradniki do tego tematu” przed wezwaniem | 011 |
| FAQ głównej | wpisy | linki w odpowiedziach (zakres D-058, bez zmiany wyglądu) | 011 |
| menu i stopka | listing | „Wszystkie artykuły” (E0-5) | 011, osobne „tak” |

Wszystkie odnośniki bloga od `/` (nie względne). Test „brak sierot”: każdy opublikowany wpis ma ≥ 3 linki przychodzące
(listing, hub, ≥ 1 wpis) i dokładnie 1 link do usługi; huby i listing mają ≥ 1 link przychodzący z menu lub okruszków.

## 10. Migracja 4 poradników (karta 012, E0-2)

1. Treść 1:1 do kolekcji: te same zdania, liczby, tabele i FAQ; `dateModified` bez zmian.
2. `datePublished`: data pierwszego commita strony w historii git (22.11.2026 dla dwóch, 01.12.2026 dla dwóch).
3. Odnośniki w serwisie na nowe adresy: nawigacja (`nawigacja.mjs`), stopka, FAQ, odnośniki w treści stron usług
   i poradników (dziś względne, np. `href="porownanie-rozwiazan.html"`), `tools/podstrony.json`, `tools/lighthouse.json`,
   `tools/dom-contract.json`, wyrocznia `NAWIGACJA_D064` w `tools/lib/smoke.cjs`. W `dist/` nie zostaje żaden link do starego adresu.
4. Nginx w repo: 4 × `location = /<stary>.html { return 301 /wiedza/<slug>.html; }`, przepięcie istniejącego
   `/porownanie.html` bezpośrednio na `/wiedza/porownanie-rozwiazan.html`, 2 × `/wiedza`, `/wiedza/` → `/wiedza.html`;
   przypadki w `tools/test-nginx.sh`. Przekierowania zostają na stałe.
5. Wdrożenie nginx na produkcji tylko po osobnym „tak” Dawida, razem z wydaniem nowych adresów (inaczej stare adresy dają 404).
6. Ponieważ menu zawiera adresy poradników, migracja zmienia `dist/index.html` → wpisy w `tools/etapy/zmiana-strony-glownej.json`.
   Dlatego 012 idzie po 011 albo razem z nim, w ramach tego samego wyjątku (pytanie P-4 w planie 004).

## 11. Pomiar (karta 015, E0-7)

Matomo, tylko po zgodzie analitycznej, bez GA4, GTM i nowych domen w CSP. Zdarzenia `_paq.push(['trackEvent', 'wiedza', <akcja>, <slug>])`:
`wyswietlenie`, `przewiniecie-75`, `cta` (nazwa z pozycją: `cta-srodek`/`cta-koniec`), `kalkulator`, `formularz-po-wpisie`
(wysłanie formularza, gdy poprzednia strona w sesji była wpisem — bez danych osobowych). Atrybucja do CRM przez ukryte pole
formularza wymaga zmiany forms-gateway i informacji o przetwarzaniu → osobna karta poza tym programem.
Raport: GSC z filtrem `/wiedza/`, segment Matomo „adres zawiera /wiedza/”. Pierwszy raport 30 dni po publikacji fali 1.
Zmiana `analytics.js` = podbicie skrótu zasobu i wpis w liście zmian głównej (analytics.js jest ładowany na głównej) —
więc 015 też dotyka `dist/index.html` w zakresie skrótu adresu zasobu (jak D-056).

## 12. Fala 1 (8 wpisów, karta 013)

| # | Wpis (tytuł roboczy) | Slug (propozycja) | Klaster | Usługa | Uwagi treści |
|---|---|---|---|---|---|
| 1 | KSeF i faktury kosztowe: co zautomatyzować po wejściu KSeF | `ksef-faktury-kosztowe` | Finanse (filar) | `/finanse.html` | źródło MF i data stanu prawnego |
| 2 | Obieg faktur kosztowych w firmie 50–250 osób (P-6: tak) | `obieg-faktur-kosztowych` | Finanse | `/finanse.html` | fraza „50–250 osób” z rejestru (D-044) |
| 3 | Automatyczna windykacja bez psucia relacji | `windykacja-bez-psucia-relacji` | Finanse | `/finanse.html` | — |
| 4 | Zamówienia z maila do systemu ERP bez przepisywania | `zamowienia-z-maila-do-erp` | Produkcja i logistyka | `/produkcja-i-logistyka.html` | „ERP” jako kategoria |
| 5 | Lead z formularza w CRM w 5 minut | `lead-z-formularza-w-crm` | Sprzedaż | `/sprzedaz.html` | rejestr ma „ok. 5 minut” tylko dla kandydata w systemie (`wdrozenia.html`); dla leada z formularza potrzebny nowy wiersz z dowodem, inaczej tytuł bez liczby |
| 6 | Onboarding pracownika w jednym przepływie | `onboarding-pracownika` | Kadry i płace | `/kadry-i-place.html` | — |
| 7 | AI w firmie a RODO: jakie dane wolno przekazać modelowi | `ai-a-rodo` | Dane i bezpieczeństwo | `/dane-i-bezpieczenstwo.html` | zgodność z D-063, źródło UODO/EUR-Lex |
| 8 | Jak AI łączy się z systemami firmy — protokół MCP po ludzku | `jak-ai-laczy-sie-z-systemami` | Integracje i agenci AI | `/integracja-systemow.html` | „MCP” to nazwa protokołu, nie systemu; sprawdzić z `nazwy-systemow.json` |

Po fali 1 klastry mają: Finanse 3, Integracje i agenci AI 3 (z migracją), pozostałe 1 → indeksowane huby: Finanse
i Integracje. Pozostałe huby `noindex` do trzeciego wpisu. Druga fala (spoza zakresu): raport zarządczy, raport sprzedaży,
AI Act, polityka AI w firmie, agent AI w back office, arkusz jako system, CRM z programem księgowym.

## 13. Co ten plan rozstrzyga, a co zostawia

Rozstrzyga (na E0 i rejestrze): adresy, klastry, model wpisu, dane strukturalne, RSS i pliki maszynowe, reguły linkowania,
przebieg migracji, zdarzenia pomiaru, przypisanie fali 1.
Zostawia jako pytania: P-1 (klaster dwóch poradników), P-6 (fraza „do 50 osób” wobec D-044); pozostałe w planie 004.
