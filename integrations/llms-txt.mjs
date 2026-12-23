// Integracja Astro: po buildzie generuje dist/llms.txt i dist/llms-full.txt
// (format z https://llmstxt.org) z gotowych stron HTML (D-013).
//
// - Lista i kolejność stron pochodzi z dist/sitemap.xml, więc nowa podstrona albo wpis
//   na blogu trafia do llms.txt, gdy tylko pojawi się w sitemapie. Adres spoza MARKA.url
//   albo brak poprawnej daty <lastmod> zatrzymuje build (I-09).
// - Tytuł, opis i treść są czytane z wygenerowanego HTML (<title>, meta description, <main>),
//   więc pliki nie rozjeżdżają się ze stroną.
// - Z treści pomijane są elementy niewidoczne dla czytelnika, elementy interfejsu i poglądowe makiety:
//   aria-hidden="true", hidden, data-llms-ignore, <aside>, <script>, <style>, <svg>, <form>, <video>, <nav>,
//   przyciski (<button> i <a class="btn">) itd. Wyjątki treściowe przycisków: przycisk wewnątrz nagłówka
//   (pytanie FAQ w <h3><button>, I-01) i śródtekstowy przycisk ustawień prywatności (data-consent-open).
// - Tabele trafiają do pliku jako tabele GFM, listy z zakładkami trybów (role="tablist", data-mode)
//   dostają etykiety trybów, odnośniki śródtekstowe mają pełne adresy (I-07).
// - Pusty nagłówek po ekstrakcji to błąd builda, a nie wiersz usuwany po fakcie.
// - Strony z meta robots "noindex" są pomijane.
// - Lustra Markdown (T-048): dla każdej strony z mapy plik dist/<plik>.md (np. index.html.md, kontakt.html.md)
//   z nagłówkiem (tytuł, opis, adres, adres lustra, identyfikator encji, data) i tą samą treścią co w llms-full.txt.
//   Strony wskazują je przez <link rel="alternate" type="text/markdown">. llms.txt ma ich listę oraz listę plików
//   dla agentów (opcja zasobyAgentow z astro.config.mjs).
// Bez zależności zewnętrznych: HTML strony jest nasz i przewidywalny, wystarcza własny tokenizer
// z pełnym rozbiorem atrybutów i obsługą „>” w cudzysłowach (I-03, I-05).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MARKA } from '../src/config/marka.mjs';
import { jestDataKalendarzowa } from '../src/config/daty.mjs';

import { RYNEK_ZRODLOWY, RYNKI_OBCE, rynekPliku, wpisyRejestru } from '../src/config/rynki.mjs';
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const POMIJANE = new Set(['script', 'style', 'svg', 'template', 'noscript', 'form', 'video', 'audio', 'canvas', 'button', 'select', 'textarea', 'iframe', 'nav', 'aside']);
const BLOKOWE = new Set(['p', 'div', 'section', 'article', 'header', 'footer', 'main', 'address', 'figure', 'figcaption', 'details', 'dl', 'dt', 'dd', 'fieldset', 'legend', 'hr']);
// Strony pomocnicze: w llms.txt trafiają do sekcji „Opcjonalne”
const OPCJONALNE = new Set(['polityka-prywatnosci.html', 'en/privacy-policy.html']);
// Blog /wiedza/ (T-20261204-007): listing, huby, strona o redakcji i wpisy trafiają do osobnej sekcji „Wiedza”
// (kolejność z sitemap.xml), a nie do „Strony”. Szkic i hub poniżej progu mają noindex, więc ich tu nie ma.
export const jestWiedza = (plik) => plik === 'wiedza.html' || plik.startsWith('wiedza/');

// Znaczniki pomocnicze w buforze wyniku (usuwane przed zapisem; z tekstu strony są wycinane wcześniej):
// MIEKKA — granica elementu liniowego: znika przy interpunkcji i na brzegu wiersza, inaczej zamienia się w spację
// (<span>24</span>/7 → 24/7, <span>DOC</span><span>APT</span> → DOC APT);
// DWUKROPEK — miejsce przed <output> (etykieta suwaka kalkulatora: „… zadania: 8”).
const MIEKKA = '\u0000';
const DWUKROPEK = '\uE000';
// eslint-disable-next-line no-control-regex -- celowo: znaki sterujące do usunięcia z tekstu
const STERUJACE = /[\u0000-\u0008\u000b-\u001f\u007f\uE000]/g;
const OTWIERAJACE = /[([„«"'‘“/–-]/;
const ZAMYKAJACE = /[.,;:!?)\]%»”"'’/…–-]/;

const ENCJE = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", shy: '', ndash: '–', mdash: '—', hellip: '…', bdquo: '„', rdquo: '”', ldquo: '“', rarr: '→', larr: '←', middot: '·', times: '×',
  copy: '©', reg: '®', trade: '™', sect: '§', para: '¶', euro: '€', deg: '°', plusmn: '±', le: '≤', ge: '≥', ne: '≠', asymp: '≈',
  minus: '−', divide: '÷', sup1: '¹', sup2: '²', sup3: '³', frac12: '½', frac14: '¼', frac34: '¾', laquo: '«', raquo: '»',
  lsquo: '‘', rsquo: '’', sbquo: '‚', bull: '•', uarr: '↑', darr: '↓', harr: '↔', check: '✓', thinsp: ' ', ensp: ' ', emsp: ' ' };

export function dekoduj(s) {
  return s.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const kod = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(kod) && kod <= 0x10ffff ? String.fromCodePoint(kod) : m;
    }
    return Object.prototype.hasOwnProperty.call(ENCJE, e.toLowerCase()) ? ENCJE[e.toLowerCase()] : m;
  });
}

// Pełny rozbiór atrybutów na pary nazwa–wartość (I-03): „hidden” w wartości aria-label nie jest atrybutem hidden.
export function atrybuty(surowe) {
  const out = new Map();
  const re = /([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (const m of surowe.matchAll(re)) {
    const nazwa = m[1].toLowerCase();
    if (!out.has(nazwa)) out.set(nazwa, dekoduj(m[2] ?? m[3] ?? m[4] ?? ''));
  }
  return out;
}

// Tokeny HTML: tekst, znacznik otwierający (z atrybutami), zamykający. Koniec znacznika szukany
// z pominięciem „>” w cudzysłowach (I-05). Komentarze są pomijane.
function* tokeny(html) {
  let i = 0;
  const n = html.length;
  while (i < n) {
    const lt = html.indexOf('<', i);
    if (lt === -1) { yield { typ: 'tekst', tekst: html.slice(i) }; return; }
    if (lt > i) yield { typ: 'tekst', tekst: html.slice(i, lt) };
    if (html.startsWith('<!--', lt)) {
      const koniec = html.indexOf('-->', lt + 4);
      i = koniec === -1 ? n : koniec + 3;
      continue;
    }
    const m = /^<(\/?)([a-zA-Z][a-zA-Z0-9-]*)/.exec(html.slice(lt, lt + 64));
    if (!m) { yield { typ: 'tekst', tekst: '<' }; i = lt + 1; continue; }
    let k = lt + m[0].length;
    let cudzyslow = null;
    while (k < n) {
      const c = html[k];
      if (cudzyslow) { if (c === cudzyslow) cudzyslow = null; } else if (c === '"' || c === "'") cudzyslow = c; else if (c === '>') break;
      k++;
    }
    const wnetrze = html.slice(lt + m[0].length, k);
    i = k + 1;
    const tag = m[2].toLowerCase();
    if (m[1] === '/') yield { typ: 'koniec', tag };
    else yield { typ: 'start', tag, attrs: atrybuty(wnetrze.replace(/\/\s*$/, '')), samozamykajacy: /\/\s*$/.test(wnetrze) };
  }
}

const klasy = (attrs) => (attrs.get('class') || '').split(/\s+/).filter(Boolean);

// Granice elementów liniowych: patrz MIEKKA.
function miekkieGranice(s) {
  return s
    // eslint-disable-next-line no-control-regex -- celowo: znaki sterujące do usunięcia z tekstu
    .replace(/[ \t\u00a0\n\u0000]*\uE000[ \t\u00a0\n\u0000]*/g, ': ')
    // eslint-disable-next-line no-control-regex -- celowo: znaki sterujące do usunięcia z tekstu
    .replace(/[ \t\u00a0]*\u0000[\u0000 \t\u00a0]*/g, (m, od, cale) => {
      const przed = cale[od - 1];
      const po = cale[od + m.length];
      if (przed === undefined || po === undefined || przed === '\n' || po === '\n') return '';
      if (/[ \t\u00a0]/.test(m)) return ' ';
      if (ZAMYKAJACE.test(po) || OTWIERAJACE.test(przed)) return '';
      return ' ';
    });
}

// Treść jednego wiersza (nagłówek, pozycja listy, komórka tabeli, odnośnik): bez nowych linii.
function wLinii(czesci) {
  return miekkieGranice(czesci.join('').replace(/\n+/g, ' ')).replace(/[ \t\u00a0]+/g, ' ').trim();
}

// Treść blokowa: akapity rozdzielone pustym wierszem, białe znaki zwinięte w każdym wierszu.
function wBloku(czesci) {
  return miekkieGranice(czesci.join(''))
    .split('\n')
    .map((l) => l.replace(/[ \t\u00a0]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Ucieczka Markdown: najpierw ukośnik wsteczny, inaczej tekst kończący się „\” zjadłby ucieczkę następnego znaku (CodeQL nr 4, nr 5).
const komorka = (s) => s.replace(/\\/g, '\\\\').replace(/\|/g, '\\|');

function tabelaGfm(t) {
  const wiersze = t.wiersze.filter((w) => w.komorki.length);
  if (!wiersze.length) return '';
  const kolumny = Math.max(...wiersze.map((w) => w.komorki.length));
  const pelny = (w) => [...w.komorki, ...Array(kolumny - w.komorki.length).fill('')];
  const idxNaglowka = Math.max(0, wiersze.findIndex((w) => w.naglowek));
  const naglowek = pelny(wiersze[idxNaglowka]);
  const reszta = wiersze.filter((_, i) => i !== idxNaglowka).map(pelny);
  const wiersz = (k) => `| ${k.join(' | ')} |`;
  return [wiersz(naglowek), `| ${Array(kolumny).fill('---').join(' | ')} |`, ...reszta.map(wiersz)].join('\n');
}

// <main> → Markdown: nagłówki, akapity, listy, tabele GFM, odnośniki i kod w linii.
// adresStrony: adres strony, względem którego rozwijane są odnośniki śródtekstowe.
export function tekstZHtml(html, adresStrony = MARKA.url) {
  const start = html.search(/<main\b/i);
  // ostatnie zamknięcie </main>, bez względu na wielkość liter (symetrycznie do otwarcia)
  let koniecMain = -1;
  for (const m of html.matchAll(/<\/main\s*>/gi)) koniecMain = m.index;
  if (start < 0 || koniecMain < 0) return '';
  const zrodlo = html.slice(start, koniecMain);
  const lista = [...tokeny(zrodlo)];

  // Zaznaczone pola wyboru (aktywny próg kalkulatora): etykieta <label for=…> dostaje pogrubienie.
  const zaznaczone = new Set(lista.filter((t) => t.typ === 'start' && t.tag === 'input' && t.attrs.has('checked') && t.attrs.get('id')).map((t) => t.attrs.get('id')));
  const zakladki = new Map(); // data-mode → etykieta zakładki
  let przechwyt = null; // { tryb, czesci } — tekst zakładki role="tab" zbierany mimo pomijania paska

  const korzen = { rodzaj: 'korzen', czesci: [] };
  const konteksty = [korzen];
  const bufor = () => {
    for (let i = konteksty.length - 1; i >= 0; i--) if (konteksty[i].czesci) return konteksty[i].czesci;
    return korzen.czesci;
  };
  const pisz = (s) => bufor().push(s);
  const stos = []; // { tag, pomin, kontekst }
  let pomijanie = 0;
  let naglowki = 0;

  for (const t of lista) {
    if (t.typ === 'tekst') {
      // białe znaki źródła HTML (także nowe linie) to jedna spacja; wiersze wyniku tworzą tylko bloki i <br>
      const tekst = dekoduj(t.tekst.replace(/[ \t\n\r\f]+/g, ' ')).replace(STERUJACE, '');
      if (przechwyt) przechwyt.czesci.push(tekst);
      if (pomijanie) continue;
      // białe znaki między wierszami i komórkami tabeli nie są treścią
      if (konteksty[konteksty.length - 1].rodzaj === 'tabela' && !tekst.trim()) continue;
      pisz(tekst.replace(/<(?=[A-Za-z/!?])/g, '\\<'));
      continue;
    }

    const { tag } = t;
    if (t.typ === 'start') {
      const a = t.attrs;
      if (tag === 'button' && a.get('role') === 'tab' && a.has('data-mode')) przechwyt = { tryb: a.get('data-mode'), czesci: [] };
      if (VOID.has(tag) || t.samozamykajacy) {
        if (!pomijanie && tag === 'br') pisz('\n');
        continue;
      }
      const przyciskTresci = tag === 'button' && !pomijanie && (naglowki > 0 || a.has('data-consent-open'));
      const pomin =
        (POMIJANE.has(tag) && !przyciskTresci) ||
        a.get('aria-hidden') === 'true' ||
        a.has('hidden') ||
        a.has('data-llms-ignore') ||
        a.get('role') === 'tablist' ||
        (tag === 'a' && klasy(a).includes('btn'));
      const wpis = { tag, pomin, kontekst: null };
      stos.push(wpis);
      if (pomin) { pomijanie++; continue; }
      if (pomijanie) continue;

      const h = tag.match(/^h([1-6])$/);
      if (h) {
        naglowki++;
        wpis.kontekst = { rodzaj: 'naglowek', poziom: Math.min(6, Number(h[1]) + 1), czesci: [] };
      } else if (tag === 'ul' || tag === 'ol') {
        const tryb = klasy(a).map((k) => /^m-(.+)$/.exec(k)).find(Boolean);
        pisz('\n\n');
        if (tryb && zakladki.has(tryb[1])) pisz(`**${zakladki.get(tryb[1])}:**\n\n`);
        wpis.kontekst = { rodzaj: 'lista', numerowana: tag === 'ol', n: 0 };
      } else if (tag === 'li') {
        wpis.kontekst = { rodzaj: 'pozycja', czesci: [] };
      } else if (tag === 'table') {
        wpis.kontekst = { rodzaj: 'tabela', wiersze: [], wNaglowku: false };
      } else if (tag === 'thead') {
        const tab = konteksty.findLast((k) => k.rodzaj === 'tabela');
        if (tab) tab.wNaglowku = true;
      } else if (tag === 'tbody' || tag === 'tfoot') {
        // bez znacznika w wyniku: wiersze zbiera kontekst tabeli
      } else if (tag === 'tr') {
        const tab = konteksty.findLast((k) => k.rodzaj === 'tabela');
        if (tab) tab.wiersze.push({ naglowek: tab.wNaglowku, komorki: [] });
      } else if (tag === 'td' || tag === 'th' || tag === 'caption') {
        wpis.kontekst = { rodzaj: tag === 'caption' ? 'podpis' : 'komorka', czesci: [] };
      } else if (tag === 'summary' || tag === 'blockquote' || tag === 'code') {
        wpis.kontekst = { rodzaj: tag, czesci: [] };
      } else if (tag === 'a') {
        wpis.kontekst = { rodzaj: 'odnosnik', href: a.get('href') || '', czesci: [] };
      } else if (tag === 'label' && zaznaczone.has(a.get('for'))) {
        pisz(' **');
        wpis.kontekst = { rodzaj: 'pogrubienie' };
      } else if (tag === 'output') {
        pisz(DWUKROPEK);
      } else if (BLOKOWE.has(tag)) {
        pisz('\n\n');
      } else {
        pisz(MIEKKA);
      }
      if (wpis.kontekst) konteksty.push(wpis.kontekst);
      continue;
    }

    // znacznik zamykający: zamknij do najbliższego pasującego (toleruje niedomknięte elementy)
    if (przechwyt && tag === 'button') {
      zakladki.set(przechwyt.tryb, wLinii(przechwyt.czesci));
      przechwyt = null;
    }
    let i = stos.length - 1;
    while (i >= 0 && stos[i].tag !== tag) i--;
    if (i < 0) continue;
    const zdjete = stos.splice(i).reverse();
    for (const z of zdjete) {
      if (z.pomin) { pomijanie--; continue; }
      if (pomijanie) continue;
      zamknij(z);
    }
  }
  while (stos.length) {
    const z = stos.pop();
    if (z.pomin) pomijanie--; else if (!pomijanie) zamknij(z);
  }
  return wBloku(korzen.czesci);

  function zamknij(z) {
    const k = z.kontekst;
    if (k) konteksty.splice(konteksty.lastIndexOf(k), 1);
    const tag = z.tag;
    if (!k) {
      if (tag === 'output') pisz(MIEKKA);
      else if (BLOKOWE.has(tag)) pisz('\n\n');
      else if (!['thead', 'tbody', 'tfoot', 'tr'].includes(tag)) pisz(MIEKKA);
      if (tag === 'thead') {
        const tab = konteksty.findLast((x) => x.rodzaj === 'tabela');
        if (tab) tab.wNaglowku = false;
      }
      return;
    }
    switch (k.rodzaj) {
      case 'naglowek': {
        naglowki--;
        const tekst = wLinii(k.czesci);
        if (!tekst) throw new Error(`llms-txt: pusty nagłówek <${tag}> w ${adresStrony} (treść nagłówka jest ukryta albo pominięta)`);
        pisz(`\n\n${'#'.repeat(k.poziom)} ${tekst}\n\n`);
        // pozycja listy z nagłówkiem (np. krok procesu: ol > li > h3) jest wypisywana blokami, bez znacznika listy
        const pozycja = konteksty.findLast((x) => x.rodzaj === 'pozycja');
        if (pozycja) pozycja.blokowa = true;
        break;
      }
      case 'lista':
        pisz('\n\n');
        break;
      case 'pozycja': {
        if (k.blokowa) {
          pisz(`\n\n${wBloku(k.czesci)}\n\n`);
          break;
        }
        const tekst = wLinii(k.czesci);
        const lista = konteksty.findLast((x) => x.rodzaj === 'lista');
        if (tekst) pisz(`\n${lista && lista.numerowana ? `${++lista.n}.` : '-'} ${tekst}`);
        break;
      }
      case 'tabela':
        pisz(`\n\n${tabelaGfm(k)}\n\n`);
        break;
      case 'komorka': {
        const tab = konteksty.findLast((x) => x.rodzaj === 'tabela');
        if (tab && tab.wiersze.length) tab.wiersze[tab.wiersze.length - 1].komorki.push(komorka(wLinii(k.czesci)));
        break;
      }
      case 'podpis': {
        const tekst = wLinii(k.czesci);
        if (tekst) pisz(`\n\n**${tekst}**\n\n`);
        break;
      }
      case 'summary': {
        const tekst = wLinii(k.czesci);
        if (tekst) pisz(`\n\n**${tekst}**\n\n`);
        break;
      }
      case 'blockquote': {
        const tekst = wBloku(k.czesci);
        if (tekst) pisz(`\n\n${tekst.split('\n').map((l) => (l ? `> ${l}` : '>')).join('\n')}\n\n`);
        break;
      }
      case 'code': {
        const tekst = wLinii(k.czesci);
        if (tekst) pisz(`${MIEKKA}\`${tekst.replace(/\\</g, '<')}\`${MIEKKA}`);
        break;
      }
      case 'odnosnik': {
        const tekst = wLinii(k.czesci);
        if (!tekst) break;
        pisz(MIEKKA);
        const href = k.href.trim();
        if (!href || /^(#|mailto:|tel:|javascript:)/i.test(href)) pisz(tekst);
        else pisz(`[${tekst.replace(/([\\[\]])/g, '\\$1')}](${new URL(href, adresStrony).href})`);
        pisz(MIEKKA);
        break;
      }
      case 'pogrubienie':
        pisz('** ');
        break;
      default:
        break;
    }
  }
}

// Adres z sitemapy → plik w dist/. Ścieżka katalogowa (np. przyszłe /blog/) → <katalog>/index.html.
export function plikDlaAdresu(adres) {
  const p = decodeURIComponent(new URL(adres).pathname);
  if (p === '/' || p === '') return 'index.html';
  const rel = p.replace(/^\//, '');
  return rel.endsWith('/') ? `${rel}index.html` : rel;
}

// Wpisy sitemapy: adres i data <lastmod>. Adres spoza MARKA.url albo brak poprawnej daty to błąd (I-09).
export function wpisySitemapy(sitemap, m = MARKA) {
  const origin = new URL(m.url).origin;
  const wpisy = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((u) => ({
    adres: ((u[1].match(/<loc>\s*([^<\s]+)\s*<\/loc>/) || [])[1]) || '',
    aktualizacja: ((u[1].match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/) || [])[1]) || '',
  }));
  if (wpisy.length === 0) throw new Error('llms-txt: sitemap.xml nie zawiera żadnego <url><loc>');
  for (const w of wpisy) {
    let u;
    try { u = new URL(w.adres); } catch { throw new Error(`llms-txt: niepoprawny adres w sitemap.xml: ${JSON.stringify(w.adres)}`); }
    if (u.origin !== origin) throw new Error(`llms-txt: adres z sitemapy ${w.adres} spoza ${m.url}`);
    if (!jestDataKalendarzowa(w.aktualizacja)) throw new Error(`llms-txt: adres z sitemapy ${w.adres} nie ma poprawnej daty <lastmod> RRRR-MM-DD (jest: ${JSON.stringify(w.aktualizacja)})`);
  }
  return wpisy;
}

function metaZawartosc(html, nazwa) {
  for (const t of tokeny(html.slice(0, Math.max(0, html.search(/<body\b/i)) || html.length))) {
    if (t.typ === 'start' && t.tag === 'meta' && (t.attrs.get('name') || '').toLowerCase() === nazwa) return t.attrs.get('content') || '';
  }
  return null;
}

export function zbierzStrony(distDir, m = MARKA) {
  const sitemap = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
  const strony = [];
  for (const { adres, aktualizacja } of wpisySitemapy(sitemap, m)) {
    const plik = plikDlaAdresu(adres);
    const pelna = path.join(distDir, plik);
    if (!fs.existsSync(pelna) || !fs.statSync(pelna).isFile()) {
      throw new Error(`llms-txt: adres z sitemapy ${adres} nie ma pliku ${plik} w dist/`);
    }
    const html = fs.readFileSync(pelna, 'utf8');
    const robots = (metaZawartosc(html, 'robots') || '').toLowerCase();
    if (robots.includes('noindex')) continue;
    const tytul = dekoduj((html.match(/<title>([\s\S]*?)<\/title>/i) || [null, ''])[1]).replace(/\s+/g, ' ').trim();
    const opis = (metaZawartosc(html, 'description') || '').trim();
    const tekst = tekstZHtml(html, adres);
    if (!tytul || !tekst) throw new Error(`llms-txt: strona ${plik} nie ma tytułu albo treści <main>`);
    strony.push({ adres, plik, tytul, opis, tekst, aktualizacja, opcjonalna: OPCJONALNE.has(plik), wiedza: jestWiedza(plik) });
  }
  return strony;
}

function naglowek(m) {
  const a = m.adres;
  return [
    `# ${m.nazwa}`,
    '',
    `> ${m.opis}`,
    '',
    `- Strona: ${m.url}`,
    `- Identyfikator encji: ${m.url}#organizacja`,
    `- Kontakt: ${m.email} · tel. ${m.telefonCzytelny}`,
    `- Firma: ${m.nazwa}, ${m.wlasciciel}, ${a.ulica}, ${a.kod} ${a.miasto} · NIP ${m.nip} · REGON ${m.regon} · od ${m.rokZalozenia}`,
    ...m.profile.map((p) => `- Profil: ${p}`),
  ];
}

// Adres lustra Markdown strony: https://revagy.pl/ → https://revagy.pl/index.html.md
export function adresLustra(adres, m = MARKA) {
  return new URL(`${plikDlaAdresu(adres)}.md`, m.url).href;
}

// Kanał RSS bloga (src/pages/wiedza/[rss].xml.ts); w llms.txt tylko wtedy, gdy plik jest w dist/.
export const SCIEZKA_RSS = 'wiedza/rss.xml';

/**
 * @param {object[]} strony wynik zbierzStrony
 * @param {object} m dane marki
 * @param {{ tytul: string, sciezka: string }[]} zasobyAgentow pliki dla agentów i narzędzi (ścieżki względem MARKA.url)
 * @param {{ rss?: boolean }} opcje rss: kanał RSS bloga jest w dist/ (wiersz w sekcji „Wiedza”)
 */
export function zbudujLlmsTxt(strony, m = MARKA, zasobyAgentow = [], { rss = false, wersje = [] } = {}) {
  const wiersz = (s) => `- [${s.tytul}](${s.adres})${s.opis ? `: ${s.opis}` : ''}`;
  const wiedza = strony.filter((s) => s.wiedza && !s.opcjonalna);
  return [
    ...naglowek(m),
    '',
    '## Strony',
    '',
    ...strony.filter((s) => !s.opcjonalna && !s.wiedza).map(wiersz),
    '',
    ...(wiedza.length ? [
      '## Wiedza',
      '',
      ...wiedza.map(wiersz),
      ...(rss ? [`- [Kanał RSS z najnowszymi artykułami](${new URL(SCIEZKA_RSS, m.url).href})`] : []),
      '',
    ] : []),
    '## Lustra Markdown',
    '',
    // Negocjacja Markdown (plan W3, T-20261220-110): serwer oddaje lustro także pod zwykłym adresem strony, gdy klient prosi o Markdown (bez text/html).
    'Każdą stronę z listy można też pobrać jako Markdown pod jej zwykłym adresem z nagłówkiem `Accept: text/markdown`. Pliki llms i lustra mają CORS (GET, HEAD).',
    '',
    ...strony.map((s) => `- [${s.tytul}](${adresLustra(s.adres, m)})`),
    ...(zasobyAgentow.length ? [
      '',
      '## Dla agentów i narzędzi',
      '',
      ...zasobyAgentow.map((z) => `- [${z.tytul}](${new URL(z.sciezka, m.url).href})`),
    ] : []),
    '',
    ...(wersje.length ? [
      '## Wersje językowe',
      '',
      ...wersje.map((w) => `- [${w.nazwa}](${w.adres}): ${w.opis}`),
      '',
    ] : []),
    '## Optional',
    '',
    ...strony.filter((s) => s.opcjonalna).map(wiersz),
    `- [Oferta w jednym pliku: strony usług, ceny, wdrożenia i kontakt, bez bloga](${new URL(PLIK_OFERTY, m.url).href})`,
    `- [Pełna treść wszystkich stron w jednym pliku](${new URL('llms-full.txt', m.url).href})`,
    '',
  ].join('\n');
}

// Plik pośredni dla agentów z mniejszym oknem kontekstu albo limitem pobrania (plan W3, T-20261220-110):
// te same sekcje co w llms-full.txt, ale tylko strony oferty: bez bloga /wiedza/ i bez stron opcjonalnych (polityka
// prywatności). Bez nowych twierdzeń. Pomiar 20.12.2026: ok. 144 KB wobec ok. 475 KB pełnego pliku.
export const PLIK_OFERTY = 'llms-oferta.txt';
export function zbudujLlmsOferta(strony, m = MARKA) {
  return zbudujLlmsFull(strony.filter((s) => !s.wiedza && !s.opcjonalna), m);
}

export function zbudujLlmsFull(strony, m = MARKA) {
  const czesci = [...naglowek(m), ''];
  for (const s of strony) {
    czesci.push('---', '', `## ${s.tytul}`, '', `Adres: ${s.adres}`, `Aktualizacja: ${s.aktualizacja}`, '');
    if (s.opis) czesci.push(`> ${s.opis}`, '');
    // nagłówki z treści o jeden poziom niżej niż tytuł strony, najwyżej 6 znaków # (I-08)
    czesci.push(s.tekst.replace(/^(#{1,6}) /gm, (_, h) => `${'#'.repeat(Math.min(6, h.length + 1))} `), '');
  }
  return czesci.join('\n');
}

// Lustro Markdown jednej strony (T-048): nagłówek z danymi strony i encji, potem treść <main> jak w llms-full.txt
// (nagłówki treści bez przesunięcia: h1 strony to „##”, bo „#” jest tytułem pliku).
export function zbudujLustro(s, m = MARKA) {
  return [
    `# ${s.tytul}`,
    '',
    ...(s.opis ? [`> ${s.opis}`, ''] : []),
    `- Adres: ${s.adres}`,
    `- Lustro Markdown: ${adresLustra(s.adres, m)}`,
    `- Identyfikator encji: ${m.url}#organizacja`,
    `- Aktualizacja: ${s.aktualizacja}`,
    `- Pełna treść witryny: ${new URL('llms-full.txt', m.url).href}`,
    '',
    '---',
    '',
    s.tekst,
    '',
  ].join('\n');
}

// ——— Wersje językowe (D-103, T-20261221-200) ———
// Każdy publiczny rynek obcy ma własne <prefiks>/llms.txt i <prefiks>/llms-full.txt z jego stronami (widoczne w mapie
// witryny, czyli zatwierdzone). Polskie llms.txt, llms-full.txt i llms-oferta.txt zostają tylko z polskimi stronami;
// polskie llms.txt wskazuje plik rynku jedną linią w sekcji „Wersje językowe”.
// Teksty plików rynku: TEKSTY_RYNKOW[kod]; rynek bez tekstów zatrzymuje build, gdy ma widoczne strony.
export const TEKSTY_RYNKOW = Object.freeze({
  en: Object.freeze({
    opisWersji: 'English version: selected pages for international B2B clients, prices in EUR net for clients outside Poland.',
    opis: 'REVAGY automates processes and deploys AI in B2B companies by connecting the systems they already work with. Consultations in English; clients outside Poland pay the same amounts in EUR net.',
    strona: 'Website',
    encja: 'Entity identifier',
    kontakt: 'Contact',
    tel: 'phone',
    firma: 'Company',
    kraj: 'Poland',
    nip: 'Tax ID (NIP)',
    od: 'since',
    profil: 'Profile',
    strony: 'Pages',
    lustra: 'Markdown mirrors',
    lustraOpis: 'Each page above is also available as Markdown at its own address with the `Accept: text/markdown` header. The llms files and mirrors allow CORS (GET, HEAD).',
    polska: 'Polish version (full offer, case studies and knowledge base)',
    pelna: 'Full text of the English pages in one file',
    adres: 'Address',
    lustro: 'Markdown mirror',
    aktualizacja: 'Updated',
    pelnaWitryny: 'Full text of the English pages',
  }),
});

/** Strony z llms/zbierzStrony podzielone na polskie i rynki obce (po katalogu pliku). */
export function podzielStrony(strony) {
  const pl = strony.filter((s) => rynekPliku(s.plik) === RYNEK_ZRODLOWY);
  // Strony rynku w kolejności rejestru wersji (src/i18n/strony.mjs): start, usługa, wdrożenie, O REVAGY, kontakt.
  const kolejnosc = wpisyRejestru().flatMap((s) => s.wersje.map((w) => w.plik));
  const ranga = (plik) => (kolejnosc.includes(plik) ? kolejnosc.indexOf(plik) : kolejnosc.length);
  const rynki = RYNKI_OBCE.map((r) => ({ rynek: r, strony: strony.filter((s) => rynekPliku(s.plik) === r).sort((a, b) => ranga(a.plik) - ranga(b.plik)) }))
    .filter((x) => x.strony.length);
  for (const { rynek: r } of rynki) {
    if (!TEKSTY_RYNKOW[r.kod]) throw new Error(`llms-txt: rynek ${r.kod} ma widoczne strony, a nie ma tekstów w TEKSTY_RYNKOW`);
  }
  return { pl, rynki };
}

const plikRynkuLlms = (r, nazwa) => `${r.prefiks}/${nazwa}`;

function naglowekRynku(r, m) {
  const t = TEKSTY_RYNKOW[r.kod];
  const a = m.adres;
  return [
    `# ${m.nazwa}`,
    '',
    `> ${t.opis}`,
    '',
    `- ${t.strona}: ${new URL(`${r.prefiks}/`, r.host).href}`,
    `- ${t.encja}: ${m.url}#organizacja`,
    `- ${t.kontakt}: ${m.email} · ${t.tel} ${m.telefonCzytelny}`,
    `- ${t.firma}: ${m.nazwa}, ${m.wlasciciel}, ${a.ulica}, ${a.kod} ${a.miasto}, ${t.kraj} · ${t.nip} ${m.nip} · REGON ${m.regon} · ${t.od} ${m.rokZalozenia}`,
    ...m.profile.map((p) => `- ${t.profil}: ${p}`),
  ];
}

/** Wiersz sekcji „Wersje językowe” polskiego llms.txt dla rynku z widocznymi stronami. */
export function wersjaRynku(r) {
  return { nazwa: r.nazwa, adres: new URL(plikRynkuLlms(r, 'llms.txt'), r.host).href, opis: TEKSTY_RYNKOW[r.kod].opisWersji };
}

/** <prefiks>/llms.txt: strony rynku, ich lustra, odnośnik do polskiego llms.txt i do pełnej treści rynku. */
export function zbudujLlmsTxtRynku(r, strony, m = MARKA) {
  const t = TEKSTY_RYNKOW[r.kod];
  const wiersz = (s) => `- [${s.tytul}](${s.adres})${s.opis ? `: ${s.opis}` : ''}`;
  return [
    ...naglowekRynku(r, m),
    '',
    `## ${t.strony}`,
    '',
    ...strony.filter((s) => !s.opcjonalna).map(wiersz),
    '',
    `## ${t.lustra}`,
    '',
    t.lustraOpis,
    '',
    ...strony.map((s) => `- [${s.tytul}](${adresLustra(s.adres, m)})`),
    '',
    '## Optional',
    '',
    ...strony.filter((s) => s.opcjonalna).map(wiersz),
    `- [${t.pelna}](${new URL(plikRynkuLlms(r, 'llms-full.txt'), r.host).href})`,
    `- [${t.polska}](${new URL('llms.txt', m.url).href})`,
    '',
  ].join('\n');
}

/** <prefiks>/llms-full.txt: pełna treść stron rynku, ten sam układ co llms-full.txt. */
export function zbudujLlmsFullRynku(r, strony, m = MARKA) {
  const t = TEKSTY_RYNKOW[r.kod];
  const czesci = [...naglowekRynku(r, m), ''];
  for (const s of strony) {
    czesci.push('---', '', `## ${s.tytul}`, '', `${t.adres}: ${s.adres}`, `${t.aktualizacja}: ${s.aktualizacja}`, '');
    if (s.opis) czesci.push(`> ${s.opis}`, '');
    czesci.push(s.tekst.replace(/^(#{1,6}) /gm, (_, h) => `${'#'.repeat(Math.min(6, h.length + 1))} `), '');
  }
  return czesci.join('\n');
}

/** Lustro Markdown strony rynku: nagłówek w języku rynku, odnośnik do pełnej treści rynku. */
export function zbudujLustroRynku(r, s, m = MARKA) {
  const t = TEKSTY_RYNKOW[r.kod];
  return [
    `# ${s.tytul}`,
    '',
    ...(s.opis ? [`> ${s.opis}`, ''] : []),
    `- ${t.adres}: ${s.adres}`,
    `- ${t.lustro}: ${adresLustra(s.adres, m)}`,
    `- ${t.encja}: ${m.url}#organizacja`,
    `- ${t.aktualizacja}: ${s.aktualizacja}`,
    `- ${t.pelnaWitryny}: ${new URL(plikRynkuLlms(r, 'llms-full.txt'), r.host).href}`,
    '',
    '---',
    '',
    s.tekst,
    '',
  ].join('\n');
}

/** @param {{ zasobyAgentow?: { tytul: string, sciezka: string }[] }} opcje */
export default function llmsTxt(opcje = {}) {
  return {
    name: 'revagy-llms-txt',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const distDir = fileURLToPath(dir);
        const { pl: strony, rynki } = podzielStrony(zbierzStrony(distDir));
        const zapisz = (rel, tresc) => {
          fs.mkdirSync(path.dirname(path.join(distDir, rel)), { recursive: true });
          fs.writeFileSync(path.join(distDir, rel), tresc, { encoding: 'utf8', mode: 0o644 });
        };
        const rss = fs.existsSync(path.join(distDir, SCIEZKA_RSS));
        zapisz('llms.txt', zbudujLlmsTxt(strony, MARKA, opcje.zasobyAgentow || [], { rss, wersje: rynki.map((x) => wersjaRynku(x.rynek)) }));
        zapisz('llms-full.txt', zbudujLlmsFull(strony));
        zapisz(PLIK_OFERTY, zbudujLlmsOferta(strony));
        for (const s of strony) zapisz(`${plikDlaAdresu(s.adres)}.md`, zbudujLustro(s));
        let obce = 0;
        for (const { rynek: r, strony: sr } of rynki) {
          zapisz(plikRynkuLlms(r, 'llms.txt'), zbudujLlmsTxtRynku(r, sr));
          zapisz(plikRynkuLlms(r, 'llms-full.txt'), zbudujLlmsFullRynku(r, sr));
          for (const s of sr) zapisz(`${plikDlaAdresu(s.adres)}.md`, zbudujLustroRynku(r, s));
          obce += sr.length;
        }
        logger.info(`llms.txt, llms-full.txt, ${PLIK_OFERTY} i ${strony.length} luster Markdown; wersje językowe: ${rynki.map((x) => x.rynek.kod).join(', ') || 'brak'} (${obce} luster)`);
      },
    },
  };
}
