// Integracja Astro: po buildzie generuje dist/sitemap.xml ze zbudowanych stron (T-048, L16).
// Uruchamiana PRZED llmsTxt() i agenticWeb() (kolejność w astro.config.mjs), bo obie czytają sitemap.xml.
//
// - Strona trafia do mapy, gdy nie ma meta robots „noindex”. Adres to <link rel="canonical">.
// - <lastmod> to dateModified węzła strony (WebPage, ContactPage albo Article) z danych strukturalnych strony,
//   czyli jawna stała `aktualizacja` w pliku strony. Bez bieżącej daty: dwa buildy dają identyczny plik.
// - Strona bez noindex, bez adresu kanonicznego albo bez poprawnej daty (RRRR-MM-DD istniejącej w kalendarzu)
//   zatrzymuje build. Adres spoza MARKA.url też.
// - Kolejność: strona główna, podstrony w kolejności tools/podstrony.json, pozostałe strony alfabetycznie.
// Bez zależności zewnętrznych.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MARKA } from '../src/config/marka.mjs';
import { jestDataKalendarzowa } from '../src/config/daty.mjs';
import { atrybuty } from './llms-txt.mjs';

const TYPY_STRONY = new Set(['WebPage', 'ContactPage', 'Article', 'AboutPage', 'CollectionPage']);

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
  for (const blok of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let dane;
    try { dane = JSON.parse(blok[1]); } catch (e) { throw new Error(`sitemap: ${plik}: niepoprawny JSON-LD (${e.message})`); }
    const graf = Array.isArray(dane['@graph']) ? dane['@graph'] : [dane];
    for (const n of graf) {
      if (n && [].concat(n['@type']).some((t) => TYPY_STRONY.has(t)) && n.dateModified && (n.url === adres || n.url === undefined)) daty.add(n.dateModified);
    }
  }
  if (daty.size !== 1) throw new Error(`sitemap: ${plik}: oczekiwano jednej daty dateModified strony w danych strukturalnych, jest ${daty.size} (${[...daty].join(', ')})`);
  const [lastmod] = daty;
  if (!jestDataKalendarzowa(lastmod)) throw new Error(`sitemap: ${plik}: dateModified „${lastmod}” nie jest datą RRRR-MM-DD istniejącą w kalendarzu`);
  return { adres, lastmod };
}

/** Kolejność: strona główna, potem pliki z listy `kolejnosc`, potem reszta alfabetycznie. */
export function uporzadkuj(wpisy, kolejnosc = []) {
  const ranga = (w) => (w.plik === 'index.html' ? -1 : kolejnosc.includes(w.plik) ? kolejnosc.indexOf(w.plik) : kolejnosc.length);
  return [...wpisy].sort((a, b) => ranga(a) - ranga(b) || (a.plik < b.plik ? -1 : a.plik > b.plik ? 1 : 0));
}

export function zbudujSitemap(wpisy) {
  const adresy = new Set();
  for (const w of wpisy) {
    if (adresy.has(w.adres)) throw new Error(`sitemap: zdublowany adres kanoniczny ${w.adres}`);
    adresy.add(w.adres);
  }
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...wpisy.map((w) => `  <url><loc>${w.adres}</loc><lastmod>${w.lastmod}</lastmod></url>`),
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

export function sitemapZKatalogu(distDir, kolejnosc = kolejnoscZRepo()) {
  const wpisy = [];
  for (const plik of plikiHtml(distDir)) {
    const w = wpisStrony(plik, fs.readFileSync(path.join(distDir, plik), 'utf8'));
    if (w) wpisy.push({ plik, ...w });
  }
  if (!wpisy.length) throw new Error('sitemap: żadna strona nie trafiła do mapy witryny');
  return zbudujSitemap(uporzadkuj(wpisy, kolejnosc));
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
      },
    },
  };
}
