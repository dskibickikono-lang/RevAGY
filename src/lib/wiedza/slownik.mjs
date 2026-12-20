// Słownik pojęć bloga /wiedza/slownik.html (#330, karta T-20261220-080; lista 30 haseł zatwierdzona przez właściciela
// 20.12.2026). Każde hasło: kotwica `#id`, dwa–trzy zdania i odnośnik do wpisu albo strony usługi. Bez nazw systemów
// (kategorie, D-033) i bez cyfr. Plik .mjs bez zależności Astro: sprawdza go `node --test` (tools/tests/slownik.test.cjs).
//
// `zapas`: adres zastępczy, gdy wpis z `href` nie jest (jeszcze) opublikowany; odnośnik nie może wskazywać szkicu.

export const SLOWNIK = 'slownik';
export const ADRES_SLOWNIKA = `/wiedza/${SLOWNIK}.html`;
// Data ostatniej zmiany treści słownika (jak AKTUALIZACJA_REDAKCJI).
export const AKTUALIZACJA_SLOWNIKA = '2026-12-20';

const h = (id, nazwa, opis, href, zapas) => Object.freeze({ id, nazwa, opis, href, ...(zapas ? { zapas } : {}) });

export const GRUPY_SLOWNIKA = Object.freeze([
  Object.freeze({ id: 'systemy', nazwa: 'Systemy i połączenia', hasla: Object.freeze([
    h('integracja-systemow', 'Integracja systemów', 'Połączenie dwóch programów tak, żeby dane przechodziły między nimi bez przepisywania. Integracja ustala, które dane, w którą stronę i kiedy płyną oraz co się dzieje, gdy coś się nie zgadza.', '/integracja-systemow.html'),
    h('api', 'Interfejs API', 'Udostępniony przez system sposób, w jaki inny program może odczytać albo zapisać w nim dane. Dostawca opisuje, co przez interfejs wolno zrobić, a dostęp daje konto z określonymi uprawnieniami.', '/wiedza/api-plik-czy-baza-danych.html'),
    h('webhook', 'Webhook (powiadomienie o zdarzeniu)', 'Wiadomość, którą system wysyła sam, gdy coś się w nim zmieni, na przykład gdy wpłynie formularz. Dzięki temu drugi program nie musi co chwilę pytać, czy pojawiło się coś nowego.', '/wiedza/porownanie-rozwiazan.html'),
    h('wymiana-plikow', 'Wymiana plików', 'Połączenie, w którym jeden system zapisuje plik w ustalonym miejscu, a drugi go odczytuje. Sprawdza się tam, gdzie system nie ma interfejsu API albo dane wystarczy przenosić raz na jakiś czas.', '/wiedza/api-plik-czy-baza-danych.html'),
    h('dostep-do-bazy-danych', 'Dostęp do bazy danych', 'Odczyt danych prosto z bazy systemu, tylko za zgodą dostawcy i zwykle tylko do odczytu. Zapis do cudzej bazy z pominięciem programu łatwo psuje dane, dlatego go unikamy.', '/wiedza/api-plik-czy-baza-danych.html'),
    h('crm', 'CRM', 'System do prowadzenia klientów, leadów i szans sprzedaży. Trzyma historię kontaktów, etapy rozmów i zadania handlowców w jednym miejscu.', '/sprzedaz.html'),
    h('erp', 'ERP', 'System do zarządzania zamówieniami, magazynem, produkcją i finansami firmy. Zwykle jest głównym źródłem danych o towarach, dokumentach i rozrachunkach.', '/produkcja-i-logistyka.html'),
    h('program-kadrowo-placowy', 'Program kadrowo-płacowy', 'Program do umów, czasu pracy i wypłat. Automatyzacja zwykle zasila go danymi z innych miejsc, na przykład z ewidencji czasu pracy, zamiast przepisywać je ręcznie.', '/kadry-i-place.html'),
  ]) }),
  Object.freeze({ id: 'automatyzacja', nazwa: 'Automatyzacja i AI', hasla: Object.freeze([
    h('automatyzacja-procesu', 'Automatyzacja procesu', 'Przekazanie powtarzalnych kroków programowi według spisanych reguł, z człowiekiem przy decyzjach. Najpierw opisujemy proces, potem automatyzujemy tylko te kroki, które mają jasne reguły.', '/dla-firm.html'),
    h('agent-ai', 'Agent AI', 'Program, który na polecenie człowieka wykonuje uzgodnione zadanie w systemach firmy, korzystając z modelu językowego. Działa w zakresie nadanych uprawnień, a każdą operację zapisuje w dzienniku.', '/agenci-ai.html'),
    h('model-jezykowy', 'Model językowy', 'Program, który rozumie i tworzy tekst. W agencie odpowiada za odczytanie polecenia i przygotowanie odpowiedzi, a samą pracę w systemach wykonują narzędzia, do których ma dostęp.', '/wiedza/jak-ai-laczy-sie-z-systemami.html'),
    h('serwer-mcp', 'Serwer MCP', 'Otwarty sposób, w jaki asystent AI dostaje dostęp do narzędzi i danych firmy z jasno określonymi uprawnieniami. Serwer opisuje, jakie czynności są dozwolone, a model widzi tylko ich listę i wyniki.', '/wiedza/jak-ai-laczy-sie-z-systemami.html'),
    h('rpa', 'RPA (automat ekranowy)', 'Program, który klika w interfejsie innych programów jak człowiek. Łatwo przestaje działać po zmianie wyglądu ekranu, dlatego nie budujemy takich automatów i łączymy systemy przez ich interfejsy.', '/wiedza/porownanie-rozwiazan.html'),
    h('platforma-no-code', 'Platforma no-code', 'Narzędzie do budowania automatyzacji z gotowych bloków, bez pisania kodu. Dobrze sprawdza się przy prostych przepływach; przy większej liczbie wyjątków trudniej je utrzymać.', '/integracja-systemow.html'),
    h('dziennik-zmian', 'Dziennik zmian', 'Zapis każdej operacji automatu: co zrobił, kiedy, na jakich danych i z jakim wynikiem. Pozwala sprawdzić, skąd wzięła się zmiana, i w razie potrzeby ją cofnąć.', '/dane-i-bezpieczenstwo.html'),
    h('wycofanie-zmiany', 'Wycofanie zmiany', 'Przywrócenie stanu sprzed operacji automatu na podstawie dziennika. Planujemy je przed wdrożeniem, żeby błąd jednej operacji nie wymagał ręcznego sprzątania.', '/dane-i-bezpieczenstwo.html'),
    h('akceptacja-czlowieka', 'Akceptacja człowieka', 'Krok, w którym osoba zatwierdza wynik automatu, zanim trafi dalej. Stosujemy go tam, gdzie pomyłka kosztuje więcej niż chwila na sprawdzenie.', '/wiedza/tresci-marketingowe-z-ai.html', '/agenci-ai.html'),
  ]) }),
  Object.freeze({ id: 'dane', nazwa: 'Dane i przepisy', hasla: Object.freeze([
    h('rodo', 'RODO', 'Unijne przepisy o ochronie danych osobowych. Określają, na jakiej podstawie, w jakim celu i jak długo firma może przetwarzać dane klientów i pracowników.', '/wiedza/ai-a-rodo.html'),
    h('umowa-powierzenia', 'Umowa powierzenia', 'Umowa, w której administrator danych powierza wykonawcy przetwarzanie danych osobowych w określonym zakresie. Zawiera się ją, zanim automat zacznie pracować na danych osobowych.', '/wiedza/umowa-powierzenia-z-wykonawca-automatyzacji.html'),
    h('administrator-i-podmiot-przetwarzajacy', 'Administrator danych i podmiot przetwarzający', 'Administrator decyduje o celu i sposobie przetwarzania danych, a podmiot przetwarzający przetwarza je w jego imieniu i według jego poleceń. Przy wdrożeniu automatyzacji wykonawca jest zwykle podmiotem przetwarzającym.', '/wiedza/ai-a-rodo.html'),
    h('ai-act', 'AI Act', 'Unijne rozporządzenie o sztucznej inteligencji, z obowiązkami zależnymi od ryzyka zastosowania. Zakres obowiązków zależy od tego, do czego firma używa AI, dlatego warto go sprawdzić przed wdrożeniem.', '/wiedza/ai-act-w-firmie.html'),
    h('polityka-ai', 'Polityka AI w firmie', 'Wewnętrzne zasady: jakie narzędzia AI są dozwolone, jakie dane wolno do nich przekazać i kto zatwierdza wyniki. Porządkuje to, co pracownicy i tak już robią z narzędziami AI.', '/wiedza/polityka-ai-w-firmie.html'),
    h('ksef', 'KSeF', 'Krajowy System e-Faktur, przez który wystawia się i odbiera faktury ustrukturyzowane. Faktury z niego można pobierać automatycznie i przekazywać dalej do obiegu dokumentów.', '/wiedza/ksef-faktury-kosztowe.html'),
  ]) }),
  Object.freeze({ id: 'sprzedaz', nazwa: 'Sprzedaż i marketing', hasla: Object.freeze([
    h('lead', 'Lead', 'Zapytanie od potencjalnego klienta: formularz, mail, telefon albo zgłoszenie z reklamy. Automatyzacja dba o to, żeby każde trafiło do systemu sprzedaży z kompletem danych.', '/wiedza/lead-z-formularza-w-crm.html'),
    h('lead-sprzedazowy', 'Lead sprzedażowy', 'Lead, który handlowiec po rozmowie uznał za realną szansę według wspólnej definicji. Dopiero na takich leadach warto liczyć koszt i skuteczność kampanii.', '/wiedza/koszt-leada-sprzedazowego.html', '/marketing-revops.html'),
    h('czas-reakcji-na-lead', 'Czas reakcji na lead', 'Czas od wpływu zapytania do pierwszego kontaktu handlowca. Skraca go automatyczne przydzielenie leada i powiadomienie właściwej osoby.', '/wiedza/czas-reakcji-na-leady.html', '/marketing-revops.html'),
    h('revops', 'RevOps', 'Wspólne prowadzenie danych, procesów i pomiaru marketingu i sprzedaży. Chodzi o to, żeby oba zespoły patrzyły na te same leady i te same wyniki.', '/marketing-revops.html'),
  ]) }),
  Object.freeze({ id: 'wspolpraca', nazwa: 'Jak pracujemy', hasla: Object.freeze([
    h('konsultacja-jednego-procesu', 'Konsultacja jednego procesu', 'Bezpłatna rozmowa o jednym procesie w Twojej firmie. Po niej zostaje u Ciebie karta procesu, niezależnie od tego, czy będziemy dalej współpracować.', '/kontakt.html'),
    h('audyt-procesu', 'Audyt procesu', 'Płatne sprawdzenie procesu z wizytą u klienta. Po audycie znacie zakres i stałą cenę wdrożenia.', '/wiedza/ile-kosztuje-audyt-automatyzacji.html'),
    h('karta-procesu', 'Karta procesu', 'Opis procesu po konsultacji: kroki, systemy, osoby i wąskie gardła. Na jej podstawie widać, co warto zautomatyzować najpierw.', '/wiedza/jak-wybrac-pierwszy-proces.html'),
  ]) }),
]);

export const HASLA = Object.freeze(GRUPY_SLOWNIKA.flatMap((g) => g.hasla));

const WPIS = /^\/wiedza\/([a-z0-9-]+)\.html$/;

/** Adres odnośnika hasła: wpis tylko, gdy jest opublikowany (slugi z `opublikowane`), inaczej `zapas`. */
export function odnosnikHasla(haslo, opublikowane) {
  const m = WPIS.exec(haslo.href);
  if (!m || opublikowane.has(m[1])) return haslo.href;
  if (haslo.zapas) return haslo.zapas;
  throw new Error(`słownik: hasło „${haslo.id}” wskazuje nieopublikowany wpis ${haslo.href} i nie ma adresu zapasowego.`);
}
