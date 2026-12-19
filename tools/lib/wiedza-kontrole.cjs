'use strict';
/* Strażnicy bloga /wiedza/ (karta T-20261204-009, plan 004 sekcja 6). Dwa poziomy:
   1. Źródła Markdown (src/content/wiedza/*.md) — przed buildem:
      - bez nagłówka „# ” w treści (h1 daje szablon), bez <script>, <iframe>, <style>, <form> w treści,
      - odnośniki od /, # albo https:// (bez http:// i ścieżek względnych, #110), bez ?temat= w adresie kontaktu
        (formularz nie czyta parametru; atrybucja przez zdarzenie Matomo),
      - obrazy z niepustym tekstem alternatywnym,
      - ramka „W skrócie” bez wartości oferty wpisanych ręcznie: tylko miejsca {{oferta.<pole>}} (#107),
      - wpis opublikowany (szkic: false) bez znaczników szkicu: [Szkic…], [Tekst…], [liczba], TODO.
   2. Strony bloga w dist/ (wiedza.html, wiedza/*.html) — po buildzie:
      - reguły treści ze tools/lib/tresc.cjs w trybie „kontakt” (D-033, zakazane frazy, {{…}}, liczby z rejestru twierdzeń,
        nagłówki, JSON-LD); generowane liczniki („N min czytania”, „N artykułów”) i daty w <time> nie są twierdzeniami,
      - żadna strona szkicu w dist/ (build z REVAGY_SZKICE=1 nie nadaje się do wydania),
      - każda tabela w przewijanym regionie z tabindex="0", role="region" i nazwą (#123),
      - obrazy w <main> z alt, width, height i loading="lazy"; brak ?temat= w odnośnikach do kontaktu,
      - styl bloga wiedza.css podpięty na każdej stronie bloga, brak znaczników szkicu.
   3. Nazwy systemów we wpisach (D-084, zmienia D-065 pkt 8): na stronie wpisu (wiedza/<slug>.html ze źródłem w
      src/content/wiedza) nazwa z białej listy tools/nazwy-systemow.json („dopuszczone” z wypełnioną drogą połączenia,
      razem z odmianami) wolno w treści: akapity, listy, tabele, ramki i odpowiedzi FAQ (także Answer.text w JSON-LD).
      Nigdy w tytule, opisie, OG/Twitter, nagłówkach h1–h6 ani w pozostałych polach JSON-LD (headline, name, description,
      pytania FAQ). Listing, huby i strona redakcji: bez nazw jak dotąd (D-033). Nazwy spoza „dopuszczone” (np. Zapier, Airtable)
      zostają zakazane wszędzie. */

const fs = require('node:fs');
const path = require('node:path');
const { sprawdzStrone, frazaRe, spacje } = require('./tresc.cjs');

const DOMYSLNA_LISTA_NAZW = path.join(__dirname, '..', 'nazwy-systemow.json');

const ZNACZNIKI_SZKICU = /\[(?:Szkic|Tekst)[^\]]*\]|\[liczba\]|(?<![\p{L}\p{N}_])TODO(?![\p{L}\p{N}_])/u;

/** Plik Markdown → { frontmatter, body, szkic }. Brak bloku --- … --- to błąd. */
function rozbierzMarkdown(tekst) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(tekst);
  if (!m) return null;
  const frontmatter = m[1];
  return { frontmatter, body: m[2], szkic: /^szkic:\s*true\s*$/m.test(frontmatter) };
}

/** Blok listy „wSkrocie:” z frontmattera (do następnego klucza najwyższego poziomu). */
function blokWSkrocie(frontmatter) {
  const linie = frontmatter.split(/\r?\n/);
  const start = linie.findIndex((l) => /^wSkrocie:/.test(l));
  if (start === -1) return '';
  const koniec = linie.findIndex((l, i) => i > start && /^[A-Za-z]/.test(l));
  return linie.slice(start, koniec === -1 ? undefined : koniec).join('\n');
}

/** Frazy oferty, których wpis nie może przepisywać ręcznie: pełne wartości OFERTA i ich początek z liczbą („1 990 zł”, „14 dni”). */
function frazyOferty(oferta) {
  const out = [];
  for (const [pole, v] of Object.entries(oferta || {})) {
    if (typeof v !== 'string' || !v.trim()) continue;
    out.push({ pole, fraza: v.trim() });
    const m = /^\d[\d\s\u00a0\u202f]*(?:[.,]\d+)?[\s\u00a0\u202f]+\p{L}+/u.exec(v.trim());
    if (m) out.push({ pole, fraza: m[0] });
  }
  return out;
}

const normSpacje = (s) => String(s).replace(/[\u00a0\u2007\u202f\u2009]/g, ' ');

/** Treść bez bloków kodu (```…``` i `…`), żeby przykłady kodu nie dawały fałszywych alarmów. */
const bezKodu = (s) => s.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`\n]*`/g, ' ');

/**
 * Kontrola źródła wpisu.
 * @param {{ plik: string, tekst: string, oferta?: object }} a
 * @returns {string[]} błędy
 */
function sprawdzZrodloWpisu({ plik, tekst, oferta = {} }) {
  const r = rozbierzMarkdown(tekst);
  if (!r) return [`${plik}: brak bloku metadanych --- … --- na początku pliku`];
  const bledy = [];
  const tresc = bezKodu(r.body);
  for (const [nr, linia] of tresc.split(/\r?\n/).entries()) {
    if (/^#\s/.test(linia)) bledy.push(`${plik}: nagłówek „# ” w treści (linia ${nr + 1} treści) — h1 daje szablon, sekcje zaczynaj od „## ”`);
  }
  for (const m of tresc.matchAll(/<(script|iframe|style|form|object|embed)\b/gi)) bledy.push(`${plik}: znacznik <${m[1].toLowerCase()}> w treści wpisu`);
  for (const m of tresc.matchAll(/!\[([^\]]*)\]\(([^)\s]*)[^)]*\)/g)) {
    if (!m[1].trim()) bledy.push(`${plik}: obraz ${m[2]} bez tekstu alternatywnego`);
  }
  for (const m of tresc.matchAll(/(?<!!)\[[^\]]*\]\(\s*<?([^)\s>]+)/g)) {
    const adres = m[1];
    if (/^http:\/\//i.test(adres)) bledy.push(`${plik}: odnośnik http:// (${adres}) — tylko https://`);
    else if (!/^(\/|#|https:\/\/|mailto:)/i.test(adres)) bledy.push(`${plik}: odnośnik względny „${adres}” — adresy wewnętrzne od / (#110)`);
    if (/^\/kontakt\.html\?/.test(adres)) bledy.push(`${plik}: odnośnik ${adres} — formularz kontaktu nie czyta parametrów, użyj /kontakt.html`);
  }
  for (const m of tresc.matchAll(/href="([^"]*)"/g)) {
    if (!/^(\/|#|https:\/\/|mailto:)/i.test(m[1])) bledy.push(`${plik}: odnośnik HTML „${m[1]}” — adresy od / albo https://`);
  }
  const ws = normSpacje(blokWSkrocie(r.frontmatter));
  for (const { pole, fraza } of frazyOferty(oferta)) {
    if (ws.includes(normSpacje(fraza))) bledy.push(`${plik}: ramka „W skrócie” przepisuje wartość oferty „${fraza}” — użyj {{oferta.${pole}}} (#107)`);
  }
  if (!r.szkic) {
    const calosc = `${r.frontmatter}\n${r.body}`;
    const m = ZNACZNIKI_SZKICU.exec(calosc);
    if (m) bledy.push(`${plik}: wpis opublikowany (szkic: false) ma znacznik szkicu „${m[0]}”`);
  }
  return bledy;
}

/** Źródła z katalogu: [{ plik, slug, tekst, szkic }]. Brak katalogu: pusta lista. */
function wczytajZrodla(katalog) {
  if (!katalog || !fs.existsSync(katalog)) return [];
  return fs.readdirSync(katalog).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const tekst = fs.readFileSync(path.join(katalog, f), 'utf8');
    const r = rozbierzMarkdown(tekst);
    return { plik: (path.relative(process.cwd(), path.join(katalog, f)) || f).split(path.sep).join('/'), slug: f.replace(/\.md$/, ''), tekst, szkic: r ? r.szkic : false };
  });
}

/** Strony bloga w dist/: ['wiedza.html', 'wiedza/<…>.html', …]. */
function stronyWiedzy(dist) {
  const out = [];
  if (fs.existsSync(path.join(dist, 'wiedza.html'))) out.push('wiedza.html');
  const kat = path.join(dist, 'wiedza');
  if (fs.existsSync(kat)) for (const f of fs.readdirSync(kat).sort()) if (f.endsWith('.html')) out.push(`wiedza/${f}`);
  return out;
}

/** Liczniki generowane przez szablon nie są twierdzeniami: „8 min czytania”, „· 3 artykuły”. */
function bezLicznikow(html) {
  return html
    .replace(/(<span>)\d+( min czytania<\/span>)/g, '$1N$2')
    .replace(/(·\s*)\d+(\s+artyku(?:ł|ły|łów)<\/span>)/g, '$1N$2');
}

function sprawdzTabele(html) {
  const bledy = [];
  const tabele = (html.match(/<table\b/g) || []).length;
  const wRegionie = [...html.matchAll(/<div\b([^>]*)>\s*<table\b/g)].filter(([, a]) => /\bclass="[^"]*\bdoc-table\b/.test(a)
    && /\btabindex="0"/.test(a) && /\brole="region"/.test(a) && /\baria-(?:labelledby|label)="[^"]+"/.test(a)).length;
  if (tabele > wRegionie) bledy.push(`${tabele - wRegionie} z ${tabele} tabel bez przewijanego regionu z tabindex="0", role="region" i nazwą (#123)`);
  return bledy;
}

function sprawdzObrazy(html) {
  const bledy = [];
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  for (const m of main.matchAll(/<img\b([^>]*)>/g)) {
    const a = m[1];
    const src = (/\bsrc="([^"]*)"/.exec(a) || [])[1] || '?';
    if (!/\balt="[^"]+"/.test(a)) bledy.push(`obraz ${src} bez niepustego alt`);
    if (!/\bwidth="\d+"/.test(a) || !/\bheight="\d+"/.test(a)) bledy.push(`obraz ${src} bez width i height`);
    if (!/\bloading="lazy"/.test(a)) bledy.push(`obraz ${src} bez loading="lazy" (pierwszy ekran wpisu to scena bez obrazu)`);
  }
  return bledy;
}

/**
 * Formy nazw dozwolone w treści wpisu (D-084): nazwy z „dopuszczone” z wypełnioną drogą połączenia i ich odmiany
 * z „odmiany”, od najdłuższej (żeby „Comarch ERP” wygrało z „Comarch”).
 * @param {{ dopuszczone?: object[], odmiany?: object }} lista zawartość tools/nazwy-systemow.json
 * @returns {string[]}
 */
function nazwyDozwoloneWeWpisie(lista) {
  const odm = (lista && lista.odmiany && typeof lista.odmiany === 'object') ? lista.odmiany : {};
  const nazwy = new Set();
  for (const d of (lista && Array.isArray(lista.dopuszczone) ? lista.dopuszczone : [])) {
    if (!d || typeof d.nazwa !== 'string' || typeof d.droga !== 'string' || !d.droga.trim()) continue;
    nazwy.add(d.nazwa);
    for (const f of Array.isArray(odm[d.nazwa]) ? odm[d.nazwa] : []) nazwy.add(f);
  }
  return [...nazwy].sort((a, b) => b.length - a.length);
}

const ZAMIENNIK_NAZWY = 'system';
const maskuj = (tekst, formy) => formy.reduce((t, f) => t.replace(frazaRe(f, { slowo: true }), ZAMIENNIK_NAZWY), spacje(tekst));
const NAGLOWEK = /(<h[1-6]\b[\s\S]*?<\/h[1-6]>)/i;

/**
 * Strona wpisu z dozwolonymi nazwami zastąpionymi słowem „system” tam, gdzie D-084 je dopuszcza: treść <main> poza
 * nagłówkami h1–h6 i pola Answer.text w JSON-LD. Reszta (tytuł, meta, nagłówki, inne pola JSON-LD) zostaje bez zmian,
 * więc ogólna kontrola D-033 dalej łapie w nich każdą nazwę.
 */
function maskujDozwoloneWeWpisie(html, formy) {
  if (!formy.length) return html;
  let out = html.replace(/(<main\b[^>]*>)([\s\S]*?)(<\/main>)/i, (_, a, srodek, z) => a
    + srodek.split(new RegExp(NAGLOWEK.source, 'gi')).map((cz, i) => (i % 2 ? cz : maskuj(cz, formy))).join('') + z);
  out = out.replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/gi, (cale, a, json, z) => {
    let dane;
    try { dane = JSON.parse(json); } catch { return cale; }
    const odwiedz = (w) => {
      if (Array.isArray(w)) { w.forEach(odwiedz); return; }
      if (!w || typeof w !== 'object') return;
      if ([].concat(w['@type'] || []).includes('Answer') && typeof w.text === 'string') w.text = maskuj(w.text, formy);
      Object.values(w).forEach(odwiedz);
    };
    odwiedz(dane);
    return a + JSON.stringify(dane).replace(/</g, '\\u003c') + z;
  });
  return out;
}

/** Nazwy z białej listy w nagłówkach wpisu: osobny, czytelny błąd D-084 (nagłówki nie są treścią). */
function nazwyWNaglowkach(html, formy) {
  const bledy = [];
  const main = (/<main\b[\s\S]*?<\/main>/i.exec(html) || [''])[0];
  for (const m of main.matchAll(new RegExp(NAGLOWEK.source, 'gi'))) {
    const tekst = m[1].replace(/<[^>]*>/g, ' ');
    const poziom = m[1].slice(1, 3).toLowerCase();
    for (const f of formy) {
      const t = spacje(tekst).match(frazaRe(f, { slowo: true }));
      if (t) { bledy.push(`nazwa systemu „${t[0]}” w nagłówku <${poziom}> wpisu (D-084: nazwy z białej listy tylko w treści wpisu, nie w nagłówkach)`); break; }
    }
  }
  return bledy;
}

/**
 * Kontrola jednej strony bloga z dist/. wpis: strona wpisu (ma źródło Markdown); dozwolone: formy nazw z
 * nazwyDozwoloneWeWpisie() — tylko dla wpisu, w treści (D-084).
 * @returns {string[]} błędy (bez prefiksu pliku)
 */
function sprawdzStroneWiedzy({ plik, html, nazwy = [], frazy = [], rejestr = { twierdzenia: [] }, wpis = false, dozwolone = [] }) {
  const formy = wpis ? dozwolone : [];
  const bledy = sprawdzStrone({ plik, html: maskujDozwoloneWeWpisie(bezLicznikow(html), formy), nazwy, frazy, rejestr, tryb: 'kontakt' });
  bledy.push(...nazwyWNaglowkach(html, formy));
  bledy.push(...sprawdzTabele(html));
  bledy.push(...sprawdzObrazy(html));
  if (/href="\/kontakt\.html\?/.test(html)) bledy.push('odnośnik do /kontakt.html z parametrem — formularz nie czyta parametrów');
  if (!/<link rel="stylesheet" href="\/assets\/css\/wiedza\.css(?:\?v=[0-9a-f]{8})?">/.test(html)) bledy.push('brak stylu bloga /assets/css/wiedza.css w <head>');
  const tekst = html.replace(/<script\b[\s\S]*?<\/script\b[^>]*>/gi, ' ');
  const m = ZNACZNIKI_SZKICU.exec(tekst);
  if (m) bledy.push(`znacznik szkicu „${m[0]}” na stronie`);
  return bledy;
}

/**
 * Cały blog: źródła i strony w dist/.
 * @param {{ dist: string, zrodla: string, oferta?: object, nazwy?: string[], frazy?: string[], rejestr?: object, listaNazw?: object }} a
 *   listaNazw: zawartość tools/nazwy-systemow.json (biała lista D-084); bez niej czytany jest plik domyślny
 * @returns {{ bledy: string[], ok: string[] }}
 */
function sprawdzWiedze({ dist, zrodla, oferta = {}, nazwy = [], frazy = [], rejestr = { twierdzenia: [] }, listaNazw }) {
  const bledy = [];
  // Biała lista D-084: z argumentu albo z domyślnego tools/nazwy-systemow.json (check-tresc.cjs jej nie przekazuje).
  const lista = listaNazw || (fs.existsSync(DOMYSLNA_LISTA_NAZW) ? JSON.parse(fs.readFileSync(DOMYSLNA_LISTA_NAZW, 'utf8')) : {});
  const dozwolone = nazwyDozwoloneWeWpisie(lista);
  const ok = [];
  const wpisy = wczytajZrodla(zrodla);
  for (const w of wpisy) {
    const b = sprawdzZrodloWpisu({ plik: w.plik, tekst: w.tekst, oferta });
    if (!b.length) ok.push(`${w.plik} (źródło${w.szkic ? ', szkic' : ''})`);
    bledy.push(...b);
  }
  const szkice = new Set(wpisy.filter((w) => w.szkic).map((w) => `wiedza/${w.slug}.html`));
  const stronyWpisow = new Set(wpisy.map((w) => `wiedza/${w.slug}.html`));
  for (const s of stronyWiedzy(dist)) {
    if (szkice.has(s)) { bledy.push(`${s}: strona szkicu w dist/ (build z REVAGY_SZKICE=1 nie nadaje się do wydania)`); continue; }
    const b = sprawdzStroneWiedzy({ plik: s, html: fs.readFileSync(path.join(dist, s), 'utf8'), nazwy, frazy, rejestr, wpis: stronyWpisow.has(s), dozwolone });
    if (!b.length) ok.push(`${s} (wiedza)`);
    bledy.push(...b.map((x) => `${s}: ${x}`));
  }
  return { bledy, ok };
}

module.exports = {
  rozbierzMarkdown, blokWSkrocie, frazyOferty, sprawdzZrodloWpisu, wczytajZrodla, stronyWiedzy, bezLicznikow,
  sprawdzTabele, sprawdzObrazy, sprawdzStroneWiedzy, sprawdzWiedze, ZNACZNIKI_SZKICU,
  nazwyDozwoloneWeWpisie, maskujDozwoloneWeWpisie, nazwyWNaglowkach,
};
