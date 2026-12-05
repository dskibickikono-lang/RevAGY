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
      - styl bloga wiedza.css podpięty na każdej stronie bloga, brak znaczników szkicu. */

const fs = require('node:fs');
const path = require('node:path');
const { sprawdzStrone } = require('./tresc.cjs');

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
    const m = /^\d[\d\s  ]*(?:[.,]\d+)?[\s  ]+\p{L}+/u.exec(v.trim());
    if (m) out.push({ pole, fraza: m[0] });
  }
  return out;
}

const normSpacje = (s) => String(s).replace(/[    ]/g, ' ');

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
 * Kontrola jednej strony bloga z dist/.
 * @returns {string[]} błędy (bez prefiksu pliku)
 */
function sprawdzStroneWiedzy({ plik, html, nazwy = [], frazy = [], rejestr = { twierdzenia: [] } }) {
  const bledy = sprawdzStrone({ plik, html: bezLicznikow(html), nazwy, frazy, rejestr, tryb: 'kontakt' });
  bledy.push(...sprawdzTabele(html));
  bledy.push(...sprawdzObrazy(html));
  if (/href="\/kontakt\.html\?/.test(html)) bledy.push('odnośnik do /kontakt.html z parametrem — formularz nie czyta parametrów');
  if (!/<link rel="stylesheet" href="\/assets\/css\/wiedza\.css(?:\?v=[0-9a-f]{8})?">/.test(html)) bledy.push('brak stylu bloga /assets/css/wiedza.css w <head>');
  const tekst = html.replace(/<script\b[\s\S]*?<\/script>/g, ' ');
  const m = ZNACZNIKI_SZKICU.exec(tekst);
  if (m) bledy.push(`znacznik szkicu „${m[0]}” na stronie`);
  return bledy;
}

/**
 * Cały blog: źródła i strony w dist/.
 * @param {{ dist: string, zrodla: string, oferta?: object, nazwy?: string[], frazy?: string[], rejestr?: object }} a
 * @returns {{ bledy: string[], ok: string[] }}
 */
function sprawdzWiedze({ dist, zrodla, oferta = {}, nazwy = [], frazy = [], rejestr = { twierdzenia: [] } }) {
  const bledy = [];
  const ok = [];
  const wpisy = wczytajZrodla(zrodla);
  for (const w of wpisy) {
    const b = sprawdzZrodloWpisu({ plik: w.plik, tekst: w.tekst, oferta });
    if (!b.length) ok.push(`${w.plik} (źródło${w.szkic ? ', szkic' : ''})`);
    bledy.push(...b);
  }
  const szkice = new Set(wpisy.filter((w) => w.szkic).map((w) => `wiedza/${w.slug}.html`));
  for (const s of stronyWiedzy(dist)) {
    if (szkice.has(s)) { bledy.push(`${s}: strona szkicu w dist/ (build z REVAGY_SZKICE=1 nie nadaje się do wydania)`); continue; }
    const b = sprawdzStroneWiedzy({ plik: s, html: fs.readFileSync(path.join(dist, s), 'utf8'), nazwy, frazy, rejestr });
    if (!b.length) ok.push(`${s} (wiedza)`);
    bledy.push(...b.map((x) => `${s}: ${x}`));
  }
  return { bledy, ok };
}

module.exports = {
  rozbierzMarkdown, blokWSkrocie, frazyOferty, sprawdzZrodloWpisu, wczytajZrodla, stronyWiedzy, bezLicznikow,
  sprawdzTabele, sprawdzObrazy, sprawdzStroneWiedzy, sprawdzWiedze, ZNACZNIKI_SZKICU,
};
