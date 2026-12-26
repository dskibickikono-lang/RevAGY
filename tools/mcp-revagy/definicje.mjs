// Definicje wspólne dla serwera MCP (tools/mcp-revagy/server.mjs) i generatora plików dla agentów
// (integrations/agentic-web.mjs): wzór kalkulatora, lista narzędzi z inputSchema, walidacja argumentów,
// brief konsultacji. Czysty Node 22, bez sieci i bez zależności zewnętrznych.

// Wersje protokołu MCP obsługiwane przez serwer, od najnowszej (#363, #426).
// Bez initialize: wersja i możliwości klienta są w _meta każdego żądania (od 2026-07-28).
export const WERSJE_BEZ_INITIALIZE = ['2026-07-28'];
// Z initialize: wersję ustala pierwsze żądanie połączenia (do 2025-11-25).
export const WERSJE_Z_INITIALIZE = ['2025-11-25', '2025-06-18', '2025-03-26'];
export const OBSLUGIWANE_WERSJE = [...WERSJE_BEZ_INITIALIZE, ...WERSJE_Z_INITIALIZE];
/** Najnowsza wersja, którą można ustalić w initialize. */
export const WERSJA_PROTOKOLU = WERSJE_Z_INITIALIZE[0];

/** Negocjacja w initialize: wersja klienta, jeśli jest na liście, inaczej najnowsza z initialize. */
export const negocjujWersje = (wersjaKlienta) => (WERSJE_Z_INITIALIZE.includes(wersjaKlienta) ? wersjaKlienta : WERSJA_PROTOKOLU);

/** Od 2025-11-25 (SEP-1303) błąd walidacji argumentów narzędzia to wynik z isError, nie błąd protokołu. */
export const walidacjaJakoBladNarzedzia = (wersja) => typeof wersja === 'string' && wersja >= '2025-11-25';

// Stałe wzoru kalkulatora ze strony głównej (public/assets/js/app.js: now = n * h * 4.33; year = saved * 12 * r; fte = saved / 160).
export const STALE_ROI = { tygodniWMiesiacu: 4.33, godzinEtatu: 160, miesiecyWRoku: 12 };

// Ten sam wzór i te same zaokrąglenia co kalkulator na stronie głównej:
// godziny do pełnej godziny, wartość roczna do pełnego tysiąca złotych, etaty do jednego miejsca po przecinku.
export function obliczRoi({ osoby, godziny, stawka, udzial }, stale = STALE_ROI) {
  const dzis = osoby * godziny * stale.tygodniWMiesiacu;
  const odzyskane = dzis * udzial;
  return {
    godzinyDzis: Math.round(dzis),
    godzinyOdzyskane: Math.round(odzyskane),
    godzinyPoWdrozeniu: Math.round(dzis - odzyskane),
    wartoscRoczna: Math.round((odzyskane * stale.miesiecyWRoku * stawka) / 1000) * 1000,
    etaty: Number((odzyskane / stale.godzinEtatu).toFixed(1)),
  };
}

// Pola briefu: limity jak w formularzu kontaktowym strony (firma: 160 znaków).
const LIMITY_BRIEFU = { firma: 160, proces: 2000, system: 80, systemy: 20, wolumen: 500 };

const TYLKO_ODCZYT = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const BEZ_ARGUMENTOW = { type: 'object', properties: {}, additionalProperties: false };

/**
 * Lista narzędzi serwera MCP z inputSchema.
 * @param {object} parametry kalkulatorRoi.parametry z facts.json (zakresy suwaków ze strony głównej)
 * @param {string[]} strony nazwy stron z listy luster Markdown (enum argumentu read_page_markdown)
 */
export function definicjeNarzedzi(parametry, strony = []) {
  const p = parametry;
  const liczba = (x, opis) => ({
    type: x.krok === 1 ? 'integer' : 'number',
    minimum: x.min,
    maximum: x.max,
    ...(x.krok > 1 ? { multipleOf: x.krok } : {}),
    default: x.domyslnie,
    description: `${opis} Zakres ${x.min}–${x.max}, krok ${x.krok}, domyślnie ${x.domyslnie}.`,
  });
  return [
    {
      name: 'get_company_facts',
      title: 'Fakty o REVAGY',
      description: 'Profil REVAGY, założyciel, kompetencje, realizacje, wyniki pomiarów, dane firmy, warunki oferty, zasady pracy i kalkulator zwrotu. Treść pliku /api-static/facts.json z tej samej wersji strony.',
      inputSchema: BEZ_ARGUMENTOW,
      annotations: TYLKO_ODCZYT,
    },
    {
      name: 'list_offerings',
      title: 'Oferta REVAGY',
      description: 'Usługi z podstron ofertowych, pakiety Start, Scale i Enterprise (wycena po audycie), ścieżka współpracy i tor produkcja i logistyka. Treść pliku /api-static/offerings.json.',
      inputSchema: BEZ_ARGUMENTOW,
      annotations: TYLKO_ODCZYT,
    },
    {
      name: 'get_verified_case_studies',
      title: 'Opisy wdrożeń',
      description: 'Opisy wdrożeń opublikowane na stronie: skala, sposób pomiaru, cytaty i ujawnienie powiązań. Treść pliku /api-static/case-studies.json.',
      inputSchema: BEZ_ARGUMENTOW,
      annotations: TYLKO_ODCZYT,
    },
    {
      name: 'calculate_roi_estimate',
      title: 'Szacunek odzyskanego czasu',
      description: 'Liczy szacunek odzyskanych godzin i ich wartości tym samym wzorem co kalkulator na stronie głównej. To szacunek; dokładne liczby ustala audyt.',
      inputSchema: {
        type: 'object',
        properties: {
          osoby: liczba(p.osoby, `${p.osoby.etykieta}.`),
          godziny: liczba(p.godziny, `${p.godziny.etykieta}.`),
          stawka: liczba(p.stawka, `${p.stawka.etykieta} w zł.`),
          udzial: {
            type: 'number',
            enum: p.udzial.dozwolone,
            default: p.udzial.domyslnie,
            description: `${p.udzial.etykieta}: jedna z wartości ${p.udzial.dozwolone.join(', ')} (domyślnie ${p.udzial.domyslnie}).`,
          },
        },
        additionalProperties: false,
      },
      annotations: TYLKO_ODCZYT,
    },
    {
      name: 'read_page_markdown',
      title: 'Strona w Markdown',
      description: 'Zwraca lustro Markdown jednej strony revagy.pl (plik <strona>.md z tej samej wersji strony). Tylko strony z listy.',
      inputSchema: {
        type: 'object',
        properties: {
          strona: { type: 'string', enum: strony, description: 'Nazwa strony, np. „integracja-systemow.html”; strona główna to „index.html”.' },
        },
        required: ['strona'],
        additionalProperties: false,
      },
      annotations: TYLKO_ODCZYT,
    },
    {
      name: 'prepare_consultation_brief',
      title: 'Brief do konsultacji',
      description: 'Przygotowuje tekst wiadomości z prośbą o bezpłatną konsultację jednego procesu. Narzędzie niczego nie wysyła: wiadomość wysyła człowiek ze swojej służbowej skrzynki. Systemy podawaj jako kategorie, np. „system ERP”, „system CRM”, „program kadrowo-płacowy”.',
      inputSchema: {
        type: 'object',
        properties: {
          firma: { type: 'string', minLength: 2, maxLength: LIMITY_BRIEFU.firma, description: 'Nazwa firmy.' },
          proces: { type: 'string', minLength: 1, maxLength: LIMITY_BRIEFU.proces, description: 'Proces do konsultacji: co jest dziś robione ręcznie i gdzie.' },
          systemy: {
            type: 'array',
            maxItems: LIMITY_BRIEFU.systemy,
            items: { type: 'string', minLength: 1, maxLength: LIMITY_BRIEFU.system },
            description: 'Kategorie systemów, np. „system ERP”, „system CRM”, „program kadrowo-płacowy”.',
          },
          wolumen: { type: 'string', minLength: 1, maxLength: LIMITY_BRIEFU.wolumen, description: 'Wolumen, np. liczba dokumentów albo zgłoszeń w miesiącu.' },
        },
        required: ['firma', 'proces'],
        additionalProperties: false,
      },
      annotations: TYLKO_ODCZYT,
    },
  ];
}

const typWartosci = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);

/**
 * Walidacja argumentów według podzbioru JSON Schema używanego w inputSchema powyżej.
 * Zwraca listę błędów (pusta = poprawne).
 */
export function sprawdzArgumenty(schemat, wartosc, sciezka = 'arguments') {
  const bledy = [];
  const typ = typWartosci(wartosc);
  if (schemat.type === 'object') {
    if (typ !== 'object') return [`${sciezka}: oczekiwano obiektu`];
    for (const r of schemat.required || []) if (!(r in wartosc)) bledy.push(`${sciezka}.${r}: pole wymagane`);
    for (const [k, v] of Object.entries(wartosc)) {
      const s = schemat.properties && schemat.properties[k];
      if (!s) { if (schemat.additionalProperties === false) bledy.push(`${sciezka}.${k}: nieznane pole`); continue; }
      bledy.push(...sprawdzArgumenty(s, v, `${sciezka}.${k}`));
    }
    return bledy;
  }
  if (schemat.type === 'array') {
    if (typ !== 'array') return [`${sciezka}: oczekiwano tablicy`];
    if (schemat.maxItems !== undefined && wartosc.length > schemat.maxItems) bledy.push(`${sciezka}: najwyżej ${schemat.maxItems} pozycji`);
    wartosc.forEach((x, i) => bledy.push(...sprawdzArgumenty(schemat.items, x, `${sciezka}[${i}]`)));
    return bledy;
  }
  if (schemat.type === 'string') {
    if (typ !== 'string') return [`${sciezka}: oczekiwano tekstu`];
    if (schemat.minLength !== undefined && [...wartosc].length < schemat.minLength) bledy.push(`${sciezka}: co najmniej ${schemat.minLength} znaków`);
    if (schemat.maxLength !== undefined && [...wartosc].length > schemat.maxLength) bledy.push(`${sciezka}: najwyżej ${schemat.maxLength} znaków`);
  }
  if (schemat.type === 'integer' || schemat.type === 'number') {
    if (typ !== 'number' || !Number.isFinite(wartosc)) return [`${sciezka}: oczekiwano liczby`];
    if (schemat.type === 'integer' && !Number.isInteger(wartosc)) return [`${sciezka}: oczekiwano liczby całkowitej`];
    if (schemat.minimum !== undefined && wartosc < schemat.minimum) bledy.push(`${sciezka}: najmniej ${schemat.minimum}`);
    if (schemat.maximum !== undefined && wartosc > schemat.maximum) bledy.push(`${sciezka}: najwyżej ${schemat.maximum}`);
    if (schemat.multipleOf !== undefined && Math.abs(wartosc / schemat.multipleOf - Math.round(wartosc / schemat.multipleOf)) > 1e-9) {
      bledy.push(`${sciezka}: wartość musi być wielokrotnością ${schemat.multipleOf} (krok suwaka)`);
    }
  }
  if (schemat.enum && !schemat.enum.includes(wartosc)) bledy.push(`${sciezka}: dozwolone wartości: ${schemat.enum.map((x) => JSON.stringify(x)).join(', ')}`);
  return bledy;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const ZNACZNIK_NAZWY = '[nazwa systemu pominięta]';

/**
 * Zastępuje nazwy własne systemów (tools/nazwy-systemow.json, D-033) znacznikiem.
 * Dopasowanie bez względu na wielkość liter, tylko całe słowa. Zwraca { tekst, zmieniono }.
 */
export function usunNazwySystemow(tekst, nazwy) {
  let wynik = tekst;
  let zmieniono = false;
  // dłuższe nazwy najpierw („Microsoft 365” przed ewentualnym krótszym fragmentem)
  for (const nazwa of [...nazwy].sort((a, b) => b.length - a.length)) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(nazwa).replace(/ /g, '\\s+')}(?![\\p{L}\\p{N}])`, 'giu');
    if (re.test(wynik)) {
      zmieniono = true;
      wynik = wynik.replace(re, ZNACZNIK_NAZWY);
    }
  }
  return { tekst: wynik, zmieniono };
}

// Znaki sterujące poza nową linią i tabulatorem są usuwane; CRLF → LF.
const oczysc = (s, { wiersze = false } = {}) => {
  // eslint-disable-next-line no-control-regex -- celowo: znaki sterujące
  const t = s.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').trim();
  return wiersze ? t : t.replace(/\s*\n\s*/g, ' ');
};

/**
 * Brief do konsultacji jednego procesu. Niczego nie wysyła — zwraca tekst dla człowieka.
 * Nazwy własne systemów zastępuje znacznikiem i dodaje ostrzeżenie dla pola, w którym były.
 * @param {{ firma: string, proces: string, systemy?: string[], wolumen?: string }} args po walidacji
 * @param {{ email: string, nazwy: string[], zdanieKontaktu?: string }} kontekst
 */
export function zbudujBrief(args, { email, nazwy, zdanieKontaktu }) {
  const ostrzezenia = [];
  const pole = (nazwaPola, wartosc, opcje) => {
    const { tekst, zmieniono } = usunNazwySystemow(oczysc(wartosc, opcje), nazwy);
    if (zmieniono) {
      ostrzezenia.push(`Pole „${nazwaPola}”: nazwę własną systemu zastąpiliśmy znacznikiem ${ZNACZNIK_NAZWY}. Przed wysłaniem wpisz w tym miejscu kategorię, np. „system ERP”, „system CRM” albo „program kadrowo-płacowy”.`);
    }
    return tekst;
  };
  const firma = pole('firma', args.firma);
  const proces = pole('proces', args.proces, { wiersze: true });
  let systemy = [];
  if (Array.isArray(args.systemy) && args.systemy.length) {
    systemy = args.systemy.map((s) => usunNazwySystemow(oczysc(s), nazwy));
    if (systemy.some((s) => s.zmieniono)) {
      ostrzezenia.push(`Pole „systemy”: nazwę własną systemu zastąpiliśmy znacznikiem ${ZNACZNIK_NAZWY}. Przed wysłaniem wpisz w tym miejscu kategorię, np. „system ERP”, „system CRM” albo „program kadrowo-płacowy”.`);
    }
    systemy = systemy.map((s) => s.tekst).filter(Boolean);
  }
  const wolumen = args.wolumen ? pole('wolumen', args.wolumen) : '';

  const temat = `Konsultacja jednego procesu — ${firma}`;
  const tresc = [
    'Dzień dobry,',
    '',
    'prosimy o termin bezpłatnej konsultacji jednego procesu.',
    '',
    `Firma: ${firma}`,
    `Proces: ${proces}`,
    `Systemy (kategorie): ${systemy.length ? systemy.join(', ') : 'nie podano'}`,
    `Wolumen: ${wolumen || 'nie podano'}`,
    '',
    'Osoba do kontaktu i telefon: [uzupełnij przed wysłaniem]',
    '',
    'Pozdrawiam',
    '',
  ].join('\n');
  return {
    do: email,
    temat,
    tresc,
    mailto: `mailto:${email}?subject=${encodeURIComponent(temat)}&body=${encodeURIComponent(tresc)}`,
    ostrzezenia,
    wyslano: false,
    uwaga: `Narzędzie niczego nie wysyła i nie łączy się z siecią. Sprawdź treść i wyślij ją sam na ${email}.${zdanieKontaktu ? ` ${zdanieKontaktu}` : ''}`,
  };
}
