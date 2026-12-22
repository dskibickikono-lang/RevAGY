// Integracja Astro: po buildzie generuje dist/sitemap.xml ze zbudowanych stron (T-048, L16).
// Uruchamiana PRZED llmsTxt() i agenticWeb() (kolejność w astro.config.mjs), bo obie czytają sitemap.xml.
//
// - Strona trafia do mapy, gdy nie ma meta robots „noindex”. Adres to <link rel="canonical">.
// - <lastmod> to dateModified węzła strony (WebPage, ContactPage albo Article) z danych strukturalnych strony,
//   czyli jawna stała `aktualizacja` w pliku strony. Bez bieżącej daty: dwa buildy dają identyczny plik.
// - Plik .html skopiowany bez zmian z public/ (np. weryfikacja Google) pomijany (#114).
// - Strona bez noindex, bez adresu kanonicznego albo bez poprawnej daty (RRRR-MM-DD istniejącej w kalendarzu)
//   zatrzymuje build. Adres spoza MARKA.url też.
// - Wersje językowe (D-103): strona z <link rel="alternate" hreflang> dostaje te same odnośniki jako xhtml:link.
// - Kolejność: strona główna, podstrony w kolejności tools/podstrony.json, pozostałe strony alfabetycznie, na końcu
//   blog /wiedza/ (T-20261204-007): listing, huby w kolejności klastrów, strona o redakcji, wpisy alfabetycznie.
//   Szkic i hub poniżej progu mają noindex, więc nie trafiają do mapy (plan 002, sekcja 8).
// - Kanał RSS bloga (/wiedza/rss.xml) składa zbudujRss() z danych kolekcji „wiedza”; wywołuje ją trasa
//   src/pages/wiedza/[rss].xml.ts. Daty z wpisów, bez bieżącego czasu: dwa buildy dają identyczny plik.
// Bez zależności zewnętrznych.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MARKA } from '../src/config/marka.mjs';
import { jestDataKalendarzowa } from '../src/config/daty.mjs';
import { atrybuty, jestWiedza } from './llms-txt.mjs';
import { SLUGI_KLASTROW } from '../src/lib/wiedza/klastry.mjs';
import { REDAKCJA } from '../src/lib/wiedza/kolekcja.mjs';

// BlogPosting: wpis bloga (karta 006) ma tę samą dateModified co jego WebPage, więc mapa nadal widzi jedną datę.
const TYPY_STRONY = new Set(['WebPage', 'ContactPage', 'Article', 'BlogPosting', 'AboutPage', 'CollectionPage']);

function znaczniki(html, nazwa) {
  return [...html.matchAll(new RegExp(`<${nazwa}\\b((?:"[^"]*"|'[^']*'|[^'">])*)>`, 'gi'))].map((m) => atrybuty(m[1]));
}

/**
 * Wpis mapy dla jednej strony albo null (noindex).
 * @param {string} plik nazwa pliku w dist/ (do komunikatów)
 * @param {string} html
 */
export function wpisStrony(plik, html, m = MARKA) {
  const robots = znaczniki(html, 'meta').find((a) => (a.get('name') || '').toLowerCase() === 'robots');
  if (robots && /noindex/i.test(robots.get('content') || '')) return null;
  const canonical = znaczniki(html, 'link').find((a) => (a.get('rel') || '').toLowerCase().split(/\s+/).includes('canonical'));
  const adres = canonical && canonical.get('href');
  if (!adres) throw new Error(`sitemap: ${plik} nie ma noindex ani adresu kanonicznego`);
  if (new URL(adres).origin !== new URL(m.url).origin) throw new Error(`sitemap: adres kanoniczny ${adres} strony ${plik} spoza ${m.url}`);
  const daty = new Set();
  // Blok JSON-LD rozpoznawany po atrybucie type, także z innymi atrybutami (id, nonce) w dowolnej kolejności (#114).
  for (const blok of html.matchAll(/<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    let dane;
    try { dane = JSON.parse(blok[1]); } catch (e) { throw new Error(`sitemap: ${plik}: niepoprawny JSON-LD (${e.message})`, { cause: e }); }
    const graf = Array.isArray(dane['@graph']) ? dane['@graph'] : [dane];
    for (const n of graf) {
      if (n && [].concat(n['@type']).some((t) => TYPY_STRONY.has(t)) && n.dateModified && (n.url === adres || n.url === undefined)) daty.add(n.dateModified);
    }
  }
  if (daty.size !== 1) throw new Error(`sitemap: ${plik}: oczekiwano jednej daty dateModified strony w danych strukturalnych, jest ${daty.size} (${[...daty].join(', ')})`);
  const [lastmod] = daty;
  if (!jestDataKalendarzowa(lastmod)) throw new Error(`sitemap: ${plik}: dateModified „${lastmod}” nie jest datą RRRR-MM-DD istniejącą w kalendarzu`);
  // Wersje językowe (D-103): te same odnośniki hreflang co w <head> strony; bez nich wpis jak dotąd.
  const alternatywy = znaczniki(html, 'link')
    .filter((a) => (a.get('rel') || '').toLowerCase() === 'alternate' && a.get('hreflang'))
    .map((a) => ({ hreflang: a.get('hreflang'), href: a.get('href') }));
  return alternatywy.length ? { adres, lastmod, alternatywy } : { adres, lastmod };
}

// Blog /wiedza/: listing, huby (kolejność klastrów), strona o redakcji, wpisy (alfabetycznie).
export const KOLEJNOSC_BLOGA = Object.freeze(['wiedza.html', ...SLUGI_KLASTROW.map((k) => `wiedza/${k}.html`), `wiedza/${REDAKCJA}.html`]);

/** Kolejność: strona główna, potem pliki z listy `kolejnosc`, potem reszta alfabetycznie, na końcu blog (KOLEJNOSC_BLOGA). */
export function uporzadkuj(wpisy, kolejnosc = [], blog = KOLEJNOSC_BLOGA) {
  const ranga = (w) => {
    if (w.plik === 'index.html') return -1;
    if (kolejnosc.includes(w.plik)) return kolejnosc.indexOf(w.plik);
    if (!jestWiedza(w.plik)) return kolejnosc.length;
    return kolejnosc.length + 1 + (blog.includes(w.plik) ? blog.indexOf(w.plik) : blog.length);
  };
  return [...wpisy].sort((a, b) => ranga(a) - ranga(b) || (a.plik < b.plik ? -1 : a.plik > b.plik ? 1 : 0));
}

export function zbudujSitemap(wpisy) {
  const adresy = new Set();
  for (const w of wpisy) {
    if (adresy.has(w.adres)) throw new Error(`sitemap: zdublowany adres kanoniczny ${w.adres}`);
    adresy.add(w.adres);
  }
  // Przestrzeń xhtml tylko przy wersjach językowych: bez tłumaczeń plik zostaje bajt w bajt jak wcześniej.
  const zWersjami = wpisy.some((w) => w.alternatywy?.length);
  const linki = (w) => (w.alternatywy || []).map((a) => `<xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}"/>`).join('');
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    zWersjami
      ? '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'
      : '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...wpisy.map((w) => `  <url><loc>${w.adres}</loc><lastmod>${w.lastmod}</lastmod>${linki(w)}</url>`),
    '</urlset>',
    '',
  ].join('\n');
}

function plikiHtml(distDir, wzgledna = '') {
  const out = [];
  for (const nazwa of fs.readdirSync(path.join(distDir, wzgledna)).sort()) {
    const rel = wzgledna ? `${wzgledna}/${nazwa}` : nazwa;
    const st = fs.statSync(path.join(distDir, rel));
    if (st.isDirectory()) out.push(...plikiHtml(distDir, rel));
    else if (nazwa.endsWith('.html')) out.push(rel);
  }
  return out;
}

function kolejnoscZRepo() {
  const p = path.join(process.cwd(), 'tools', 'podstrony.json');
  if (!fs.existsSync(p)) return [];
  return JSON.parse(fs.readFileSync(p, 'utf8')).strony.map((s) => s.plik);
}

/**
 * Plik .html skopiowany bez zmian z public/ (np. plik weryfikacyjny Google Search Console google….html) nie jest
 * stroną serwisu: nie trafia do mapy i nie zatrzymuje builda brakiem adresu kanonicznego (#114).
 */
export function zPublic(distDir, plik, publicDir) {
  const zrodlo = path.join(publicDir, plik);
  if (!fs.existsSync(zrodlo)) return false;
  return fs.readFileSync(zrodlo).equals(fs.readFileSync(path.join(distDir, plik)));
}

export function sitemapZKatalogu(distDir, kolejnosc = kolejnoscZRepo(), publicDir = path.join(process.cwd(), 'public')) {
  const wpisy = [];
  for (const plik of plikiHtml(distDir)) {
    if (zPublic(distDir, plik, publicDir)) continue;
    const w = wpisStrony(plik, fs.readFileSync(path.join(distDir, plik), 'utf8'));
    if (w) wpisy.push({ plik, ...w });
  }
  if (!wpisy.length) throw new Error('sitemap: żadna strona nie trafiła do mapy witryny');
  return zbudujSitemap(uporzadkuj(wpisy, kolejnosc));
}

// ——— Kanał RSS bloga (/wiedza/rss.xml) ———

// Wszystkie wpisy (#375): przy 2 wpisach tygodniowo 100 to ok. roku archiwum; plik z pełną treścią nadal mały.
export const MAKS_WPISOW_RSS = 100;

// Znaczniki wokół treści wpisu w szablonie src/pages/wiedza/[strona].astro (sam tekst z Markdown, bez CTA, FAQ
// i źródeł). dodajTrescDoRss() wycina to, co między nimi, ze zbudowanej strony i wstawia jako content:encoded.
export const ZNACZNIK_TRESCI_RSS = ['<!--rss:tresc-->', '<!--/rss:tresc-->'];

const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const DNI = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MIESIACE = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Data RRRR-MM-DD jako data RFC 822 (RSS 2.0) o północy czasu polskiego, z przesunięciem +0100 albo +0200 (czas letni).
 * Bez bieżącego czasu: ta sama data daje zawsze ten sam napis.
 */
export function dataRss(data) {
  if (!jestDataKalendarzowa(data)) throw new Error(`rss: data „${data}” nie jest datą RRRR-MM-DD istniejącą w kalendarzu`);
  const [r, m, d] = data.split('-').map(Number);
  const dzien = new Date(Date.UTC(r, m - 1, d));
  // Przesunięcie sprawdzane 90 minut przed północą UTC: to chwila tuż przed albo tuż po północy w Polsce, więc dzień
  // zmiany czasu (ostatnia niedziela marca i października) dostaje przesunięcie obowiązujące o północy.
  const strefa = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Warsaw', timeZoneName: 'shortOffset' })
    .formatToParts(new Date(dzien.getTime() - 90 * 60 * 1000)).find((p) => p.type === 'timeZoneName').value;
  const godzin = Number((strefa.match(/^GMT([+-]\d+)$/) || [])[1]);
  if (godzin !== 1 && godzin !== 2) throw new Error(`rss: nieoczekiwana strefa czasu Europe/Warsaw „${strefa}” dla ${data}`);
  return `${DNI[dzien.getUTCDay()]}, ${String(d).padStart(2, '0')} ${MIESIACE[m - 1]} ${r} 00:00:00 +0${godzin}00`;
}

/**
 * Kanał RSS 2.0 bloga. Wpisy w kolejności od najnowszego (datePublished, potem dateModified, potem adres), najwyżej
 * MAKS_WPISOW_RSS. lastBuildDate = najpóźniejsza dateModified z kanału, więc plik zmienia się tylko przy zmianie wpisów.
 * @param {object} k
 * @param {string} k.tytul
 * @param {string} k.opis
 * @param {string} k.adres pełny adres listingu
 * @param {string} k.adresKanalu pełny adres pliku RSS
 * @param {{ tytul: string, opis: string, adres: string, klaster: string, opublikowano: string, zmieniono: string }[]} k.wpisy
 */
export function zbudujRss({ tytul, opis, adres, adresKanalu, wpisy, m = MARKA }) {
  const origin = new URL(m.url).origin;
  for (const [pole, w] of Object.entries({ tytul, opis, adres, adresKanalu })) {
    if (typeof w !== 'string' || !w.trim()) throw new Error(`rss: puste pole „${pole}” kanału`);
  }
  for (const a of [adres, adresKanalu]) if (new URL(a).origin !== origin) throw new Error(`rss: adres ${a} spoza ${m.url}`);
  if (!Array.isArray(wpisy) || !wpisy.length) throw new Error('rss: kanał bez wpisów');
  const adresy = new Set();
  for (const w of wpisy) {
    for (const pole of ['tytul', 'opis', 'adres', 'klaster']) {
      if (typeof w[pole] !== 'string' || !w[pole].trim()) throw new Error(`rss: wpis ${w.adres || '?'} bez pola „${pole}”`);
    }
    if (new URL(w.adres).origin !== origin) throw new Error(`rss: adres wpisu ${w.adres} spoza ${m.url}`);
    if (adresy.has(w.adres)) throw new Error(`rss: zdublowany wpis ${w.adres}`);
    adresy.add(w.adres);
    if (w.zmieniono < w.opublikowano) throw new Error(`rss: wpis ${w.adres}: data zmiany wcześniejsza niż data publikacji`);
  }
  const lista = [...wpisy]
    .sort((a, b) => b.opublikowano.localeCompare(a.opublikowano) || b.zmieniono.localeCompare(a.zmieniono) || (a.adres < b.adres ? -1 : 1))
    .slice(0, MAKS_WPISOW_RSS);
  const ostatnia = lista.reduce((x, w) => (w.zmieniono > x ? w.zmieniono : x), lista[0].zmieniono);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">',
    '  <channel>',
    `    <title>${xml(tytul)}</title>`,
    `    <link>${xml(adres)}</link>`,
    `    <description>${xml(opis)}</description>`,
    '    <language>pl-PL</language>',
    `    <copyright>${xml(m.nazwa)}</copyright>`,
    `    <lastBuildDate>${dataRss(ostatnia)}</lastBuildDate>`,
    `    <atom:link href="${xml(adresKanalu)}" rel="self" type="application/rss+xml"/>`,
    ...lista.flatMap((w) => [
      '    <item>',
      `      <title>${xml(w.tytul)}</title>`,
      `      <link>${xml(w.adres)}</link>`,
      `      <guid isPermaLink="true">${xml(w.adres)}</guid>`,
      `      <description>${xml(w.opis)}</description>`,
      `      <category>${xml(w.klaster)}</category>`,
      `      <pubDate>${dataRss(w.opublikowano)}</pubDate>`,
      '    </item>',
    ]),
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

/**
 * Pełna treść wpisów w kanale (#375): po buildzie do każdej pozycji z adresem /wiedza/<slug>.html dochodzi
 * <content:encoded> z HTML treści wpisu wyciętym z dist/ między ZNACZNIK_TRESCI_RSS. Adresy względne stają się
 * pełne. Fail-closed: wycinek ze skryptem albo stylem (w treści z Markdown ich nie ma), pozycja bez strony albo bez
 * znaczników zatrzymuje build.
 * @param {string} rss treść rss.xml z zbudujRss()
 * @param {(adres: string) => string} htmlStrony zwraca HTML zbudowanej strony dla pełnego adresu wpisu
 */
export function dodajTrescDoRss(rss, htmlStrony, m = MARKA) {
  const origin = new URL(m.url).origin;
  const [od, doZn] = ZNACZNIK_TRESCI_RSS;
  return rss.replace(/( {6}<link>([^<]+)<\/link>\n[\s\S]*?)( {6}<category>)/g, (calosc, przed, adresXml, kategoria) => {
    const adres = adresXml.replace(/&amp;/g, '&');
    const html = htmlStrony(adres);
    const i = html.indexOf(od);
    const j = html.indexOf(doZn, i + od.length);
    if (i < 0 || j < 0) throw new Error(`rss: strona ${adres} nie ma znaczników treści ${od}…${doZn}`);
    const wycinek = html.slice(i + od.length, j);
    if (/<(script|style)\b/i.test(wycinek)) throw new Error(`rss: treść wpisu ${adres} zawiera <script> albo <style> między znacznikami ${od}…${doZn}`);
    const tresc = wycinek
      .replace(/\s(href|src)="\/(?!\/)/g, ` $1="${origin}/`)
      .replace(/\s(href)="#/g, ` $1="${adres}#`)
      .trim();
    if (!tresc) throw new Error(`rss: pusta treść wpisu ${adres}`);
    return `${przed}      <content:encoded><![CDATA[${tresc.replace(/]]>/g, ']]]]><![CDATA[>')}]]></content:encoded>\n${kategoria}`;
  });
}

export default function sitemap() {
  return {
    name: 'revagy-sitemap',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const distDir = fileURLToPath(dir);
        const xml = sitemapZKatalogu(distDir);
        fs.writeFileSync(path.join(distDir, 'sitemap.xml'), xml, { encoding: 'utf8', mode: 0o644 });
        logger.info(`sitemap.xml: ${(xml.match(/<url>/g) || []).length} adresów`);
        const plikRss = path.join(distDir, 'wiedza', 'rss.xml');
        if (fs.existsSync(plikRss)) {
          const origin = new URL(MARKA.url).origin;
          const rss = dodajTrescDoRss(fs.readFileSync(plikRss, 'utf8'), (adres) => {
            const sciezka = new URL(adres).pathname;
            if (!adres.startsWith(`${origin}/`) || !/^\/wiedza\/[a-z0-9-]+\.html$/.test(sciezka)) throw new Error(`rss: nieoczekiwany adres wpisu ${adres}`);
            return fs.readFileSync(path.join(distDir, sciezka), 'utf8');
          });
          fs.writeFileSync(plikRss, rss, { encoding: 'utf8', mode: 0o644 });
          logger.info(`wiedza/rss.xml: pełna treść ${(rss.match(/<content:encoded>/g) || []).length} wpisów`);
        }
      },
    },
  };
}
