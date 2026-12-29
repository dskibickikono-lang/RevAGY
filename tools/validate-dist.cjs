#!/usr/bin/env node
/* Walidator katalogu wynikowego (dist/) dla strony REVAGY.
   Oczekiwane pliki wylicza z repozytorium (plan T-20261205-008, krok 3): pliki z public/, strony z src/pages/*.astro,
   pliki generowane z tools/dom-contract.json (generatedFiles) i pliki bloga. Bez sum bajtowych stron. Sprawdza:
   - kompletność: każdy oczekiwany plik jest, żadnego nadmiarowego; brak symlinków, hardlinków,
     plików wykonywalnych, katalogu _astro/ i inline JS;
   - pliki z public/ skopiowane do dist/ bez zmian (ta sama suma SHA-256 co w repozytorium);
   - podstawy SEO każdej strony (doctype, lang="pl", <title>, meta description, adres kanoniczny, jeden H1)
     i formularz kontaktowy (contactForm);
   - listę skryptów stron (dla nowych podstron z tools/podstrony.json, jeśli plik istnieje);
   - mapę witryny: adresy z sitemap.xml = adresy kanoniczne stron bez noindex, w obie strony;
   - limity wagi mediów (mediaBudget);
   - dane strukturalne JSON-LD (jedyny dopuszczony blok <script> bez src, nie jest wykonywany)
     oraz pliki generowane przy buildzie: llms.txt i llms-full.txt (struktura Markdown, tabele GFM, odnośniki,
     parytet 1:1 pytań FAQ z widocznym HTML i FAQPage, tools/lib/llms-kontrola.cjs),
   - graf encji strony głównej (WebPage, FAQPage = widoczne pytania, VideoObject, OfferCatalog = Service podstron),
     VideoObject zgodny z nagłówkiem pliku MP4, WebPage.dateModified = <lastmod> w sitemap.xml (T-047).

   Użycie:
     node tools/validate-dist.cjs <katalog> [--manifest-out=<ścieżka>]
   Strona główna: bez bajtowej migawki; wygląd porównują zrzuty (tools/zrzuty-glownej.cjs, D-068).

   Eksport (dla tools/update-contract.cjs i narzędzi porównujących):
     parseHtml, extractHtmlContract, pageComparison, collectFiles, sha256File
*/
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { sprawdzPodstrone, plikiVideoObject, widocznePytania, porownajPytania } = require('./lib/podstrona.cjs');
const { sprawdzMarkdown, sekcjeLlmsFull, sprawdzPytaniaLlms } = require('./lib/llms-kontrola.cjs');
const { czytajMp4 } = require('./lib/mp4.cjs');
const htmlLib = require('./lib/html.cjs');
const { opisStrony, sprawdzWersjeJezykowe, stronyRynkow, sprawdzStronyRynkow, ETYKIETY_LLMS, kodRynku, plikiMaszynoweRynkow } = require('./lib/wersje-jezykowe.cjs');

// Adres z mapy witryny → plik w dist/ ('/' → index.html, katalog '/en/' → en/index.html).
function plikZAdresu(adres) {
  const p = decodeURIComponent(new URL(adres).pathname);
  if (p === '/' || p === '') return 'index.html';
  const rel = p.slice(1);
  return rel.endsWith('/') ? `${rel}index.html` : rel;
}
// Wersje językowe (D-103): lang i adres kanoniczny według rynku katalogu strony (src/config/rynki.mjs).
const RYNKI = require('../src/config/rynki.mjs');

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

function decodeEntities(str) {
  return str.replace(/&(#x?[0-9a-fA-F]+|nbsp|amp|lt|gt|quot|apos|#39);/g, (_, ent) => {
    switch (ent) {
      case 'nbsp': return '\u00a0';
      case 'amp': return '&';
      case 'lt': return '<';
      case 'gt': return '>';
      case 'quot': return '"';
      case 'apos':
      case '#39': return "'";
      default:
        if (ent.startsWith('#x') || ent.startsWith('#X')) {
          return String.fromCodePoint(parseInt(ent.slice(2), 16));
        }
        return String.fromCodePoint(parseInt(ent.slice(1), 10));
    }
  });
}

function normalizeText(str) {
  return decodeEntities(str).replace(/[ \t\r\n]+/g, ' ').trim();
}

function parseAttributes(raw) {
  const attrs = {};
  const attrList = [];
  let i = 0;
  const n = raw.length;
  while (i < n) {
    while (i < n && /\s/.test(raw[i])) i++;
    if (i >= n) break;
    if (raw[i] === '/' && i + 1 === n) break;
    const nameStart = i;
    while (i < n && !/[\s=/>]/.test(raw[i])) i++;
    const name = raw.slice(nameStart, i).toLowerCase();
    if (!name) { i++; continue; }
    while (i < n && /\s/.test(raw[i])) i++;
    let value = '';
    if (i < n && raw[i] === '=') {
      i++;
      while (i < n && /\s/.test(raw[i])) i++;
      if (i < n && (raw[i] === '"' || raw[i] === "'")) {
        const q = raw[i++];
        const valStart = i;
        while (i < n && raw[i] !== q) i++;
        value = decodeEntities(raw.slice(valStart, i));
        if (i < n && raw[i] === q) i++;
      } else {
        const valStart = i;
        while (i < n && !/[\s>]/.test(raw[i])) i++;
        value = decodeEntities(raw.slice(valStart, i));
      }
    }
    attrs[name] = value;
    attrList.push([name, value]);
  }
  return { attrs, attrList };
}

function parseHtml(html) {
  const root = { tag: '#root', attrs: {}, attrList: [], children: [], text: '' };
  const stack = [root];
  let doctype = null;
  let i = 0;
  const n = html.length;

  const current = () => stack[stack.length - 1];

  while (i < n) {
    const lt = html.indexOf('<', i);
    if (lt === -1) {
      const txt = html.slice(i);
      if (txt) current().children.push({ tag: '#text', text: txt });
      break;
    }
    if (lt > i) {
      current().children.push({ tag: '#text', text: html.slice(i, lt) });
    }
    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      i = end === -1 ? n : end + 3;
      continue;
    }
    if (/^<!doctype\s+/i.test(html.slice(lt, lt + 20))) {
      const gt = html.indexOf('>', lt);
      const rawDoc = html.slice(lt + 9, gt === -1 ? n : gt).trim();
      doctype = rawDoc.toLowerCase();
      i = gt === -1 ? n : gt + 1;
      continue;
    }
    if (html.startsWith('</', lt)) {
      const gt = html.indexOf('>', lt);
      const closeTag = html.slice(lt + 2, gt === -1 ? n : gt).trim().toLowerCase();
      for (let k = stack.length - 1; k >= 1; k--) {
        if (stack[k].tag === closeTag) {
          stack.length = k;
          break;
        }
      }
      i = gt === -1 ? n : gt + 1;
      continue;
    }

    // Open tag
    let j = lt + 1;
    while (j < n && !/[\s/>]/.test(html[j])) j++;
    const tag = html.slice(lt + 1, j).toLowerCase();
    let k = j;
    let quote = null;
    while (k < n) {
      const ch = html[k];
      if (quote) {
        if (ch === quote) quote = null;
      } else {
        if (ch === '"' || ch === "'") quote = ch;
        else if (ch === '>') break;
      }
      k++;
    }
    const rawTagBody = html.slice(j, k);
    const selfClosing = rawTagBody.trimEnd().endsWith('/');
    const { attrs, attrList } = parseAttributes(selfClosing ? rawTagBody.replace(/\/\s*$/, '') : rawTagBody);
    const node = { tag, attrs, attrList, children: [] };
    current().children.push(node);
    i = k < n ? k + 1 : n;

    if (tag === 'script' || tag === 'style') {
      if (!selfClosing) {
        const closeRe = new RegExp(`</${tag}\\s*>`, 'i');
        const rest = html.slice(i);
        const m = closeRe.exec(rest);
        if (m) {
          node.children.push({ tag: '#text', text: rest.slice(0, m.index) });
          i += m.index + m[0].length;
        } else {
          node.children.push({ tag: '#text', text: rest });
          i = n;
        }
      }
    } else if (!VOID_TAGS.has(tag) && !selfClosing) {
      stack.push(node);
    }
  }

  return { doctype, root };
}

function getText(node) {
  if (!node) return '';
  if (node.tag === '#text') return node.text;
  return node.children.map(getText).join('');
}

function walkElements(node, fn) {
  if (!node || node.tag === '#text') return;
  if (node.tag !== '#root') fn(node);
  for (const child of node.children) {
    walkElements(child, fn);
  }
}

function findFirst(node, tag) {
  let found = null;
  walkElements(node, (el) => {
    if (!found && el.tag === tag) found = el;
  });
  return found;
}

function extractHtmlContract(html) {
  const { doctype, root } = parseHtml(html);
  const htmlEl = findFirst(root, 'html');
  const headEl = findFirst(root, 'head');
  const bodyEl = findFirst(root, 'body');

  const titleEl = headEl ? findFirst(headEl, 'title') : null;
  const meta = [];
  const links = [];
  let canonical = null;
  const scripts = [];
  const jsonLd = [];
  const styles = [];
  const astroAttrs = [];

  walkElements(root, (el) => {
    for (const [k] of el.attrList) {
      if (k.startsWith('data-astro-')) astroAttrs.push(`${el.tag}[${k}]`);
    }
    if (el.tag === 'style') styles.push(getText(el));
    if (el.tag === 'script' && el.attrs.type === 'application/ld+json' && !el.attrs.src) {
      jsonLd.push({ text: getText(el).trim(), attrs: el.attrList.map(([k]) => k) });
    } else if (el.tag === 'script') {
      const bodyText = getText(el).trim();
      scripts.push({
        src: el.attrs.src ?? null,
        defer: Object.prototype.hasOwnProperty.call(el.attrs, 'defer'),
        async: Object.prototype.hasOwnProperty.call(el.attrs, 'async'),
        type: el.attrs.type ?? null,
        hasInlineBody: bodyText.length > 0,
      });
    }
  });

  if (headEl) {
    walkElements(headEl, (el) => {
      if (el.tag === 'meta') {
        meta.push({
          charset: el.attrs.charset ? el.attrs.charset.toLowerCase() : null,
          name: el.attrs.name ?? null,
          property: el.attrs.property ?? null,
          content: el.attrs.content ?? null,
        });
      } else if (el.tag === 'link') {
        if (el.attrs.rel === 'canonical') canonical = el.attrs.href ?? null;
        links.push({
          rel: el.attrs.rel ?? null,
          href: el.attrs.href ?? null,
          type: el.attrs.type ?? null,
          sizes: el.attrs.sizes ?? null,
          as: el.attrs.as ?? null,
          crossorigin: Object.prototype.hasOwnProperty.call(el.attrs, 'crossorigin'),
        });
      }
    });
  }

  const bodyDirectTags = bodyEl
    ? bodyEl.children
        .filter((c) => c.tag !== '#text' && c.tag !== 'script')
        .map((c) => ({ tag: c.tag, id: c.attrs.id ?? null, class: c.attrs.class ?? null }))
    : [];

  const mainEl = bodyEl ? findFirst(bodyEl, 'main') : null;
  const mainAttrs = mainEl ? { id: mainEl.attrs.id ?? null, class: mainEl.attrs.class ?? null } : null;
  const mainSections = mainEl
    ? mainEl.children
        .filter((c) => c.tag === 'section')
        .map((s) => ({
          tag: s.tag,
          id: s.attrs.id ?? null,
          class: s.attrs.class ?? null,
          ariaLabel: s.attrs['aria-label'] ?? null,
        }))
    : [];

  const keyedElements = [];
  const headings = [];
  const anchors = [];
  const videos = [];
  const localRefs = [];

  walkElements(headEl || root, (el) => {
    if (el.tag === 'link' && el.attrs.href && el.attrs.rel !== 'canonical') {
      localRefs.push({ tag: 'link', attr: 'href', val: el.attrs.href });
    }
  });

  if (bodyEl) {
    walkElements(bodyEl, (el) => {
      const data = {};
      const aria = {};
      for (const [k, v] of el.attrList) {
        if (k.startsWith('data-')) data[k] = v;
        if (k.startsWith('aria-')) aria[k] = v;
      }
      if (
        el.attrs.id !== undefined ||
        el.attrs.name !== undefined ||
        el.attrs.for !== undefined ||
        Object.keys(data).length > 0 ||
        Object.keys(aria).length > 0
      ) {
        keyedElements.push({
          tag: el.tag,
          id: el.attrs.id ?? null,
          name: el.attrs.name ?? null,
          for: el.attrs.for ?? null,
          data,
          aria,
        });
      }

      if (['h1', 'h2', 'h3', 'h4'].includes(el.tag)) {
        headings.push({
          tag: el.tag,
          id: el.attrs.id ?? null,
          text: normalizeText(getText(el)),
        });
      }

      if (el.tag === 'a') {
        anchors.push({
          href: el.attrs.href ?? null,
          class: el.attrs.class ?? null,
          dataTrack: el.attrs['data-track'] ?? null,
          ariaLabel: el.attrs['aria-label'] ?? null,
          text: normalizeText(getText(el)),
        });
        if (el.attrs.href) localRefs.push({ tag: 'a', attr: 'href', val: el.attrs.href });
      }

      if (el.tag === 'video') {
        const sources = el.children
          .filter((c) => c.tag === 'source')
          .map((s) => ({ src: s.attrs.src ?? null, type: s.attrs.type ?? null }));
        videos.push({
          class: el.attrs.class ?? null,
          poster: el.attrs.poster ?? null,
          preload: el.attrs.preload ?? null,
          dataAutoplay: Object.prototype.hasOwnProperty.call(el.attrs, 'data-autoplay'),
          dataMainVideo: Object.prototype.hasOwnProperty.call(el.attrs, 'data-main-video'),
          ariaLabel: el.attrs['aria-label'] ?? null,
          sources,
        });
        if (el.attrs.poster) localRefs.push({ tag: 'video', attr: 'poster', val: el.attrs.poster });
        for (const s of sources) {
          if (s.src) localRefs.push({ tag: 'source', attr: 'src', val: s.src });
        }
      }

      if (el.tag === 'script' && el.attrs.src) {
        localRefs.push({ tag: 'script', attr: 'src', val: el.attrs.src });
      }
      if (el.tag === 'img' && el.attrs.src) {
        localRefs.push({ tag: 'img', attr: 'src', val: el.attrs.src });
      }
    });
  }

  let calculator = null;
  if (bodyEl) {
    const calcIds = new Set([
      'calc-people', 'calc-hours', 'calc-rate',
      'share-40', 'share-60', 'share-80',
      'out-people', 'out-hours', 'out-rate',
      'res-hours', 'res-year', 'res-fte',
      'lab-now', 'lab-after', 'bar-now', 'bar-after',
    ]);
    const calcEntries = [];
    walkElements(bodyEl, (el) => {
      if (el.attrs.id && calcIds.has(el.attrs.id)) {
        calcEntries.push({
          id: el.attrs.id,
          tag: el.tag,
          type: el.attrs.type ?? null,
          name: el.attrs.name ?? null,
          min: el.attrs.min ?? null,
          max: el.attrs.max ?? null,
          step: el.attrs.step ?? null,
          value: el.attrs.value ?? null,
          checked: Object.prototype.hasOwnProperty.call(el.attrs, 'checked'),
          style: el.attrs.style ?? null,
          text: normalizeText(getText(el)),
        });
      }
    });
    if (calcEntries.length > 0) calculator = calcEntries;
  }

  return {
    doctype,
    htmlLang: htmlEl?.attrs.lang ?? null,
    title: titleEl ? normalizeText(getText(titleEl)) : null,
    canonical,
    meta,
    links,
    scripts,
    stylesCount: styles.length,
    astroAttrs,
    bodyDirectTags,
    mainAttrs,
    mainSections,
    keyedElements,
    headings,
    anchors,
    videos,
    calculator,
    localRefs,
    jsonLd,
  };
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function walkDirStrict(baseDir) {
  const errors = [];
  const files = [];

  function visit(dir) {
    const entries = fs.readdirSync(dir);
    entries.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    for (const name of entries) {
      const full = path.join(dir, name);
      const rel = path.relative(baseDir, full).split(path.sep).join('/');
      const st = fs.lstatSync(full);
      if (st.isSymbolicLink()) {
        errors.push(`Symlink zabroniony w artefakcie: ${rel}`);
        continue;
      }
      if (name === '.git' || name === 'site' || name === '_astro') {
        errors.push(`Zabroniony katalog w artefakcie: ${rel}`);
      }
      if (st.isDirectory()) {
        visit(full);
      } else if (st.isFile()) {
        if (st.nlink > 1) errors.push(`Hardlink zabroniony (nlink=${st.nlink}): ${rel}`);
        if ((st.mode & 0o111) !== 0) errors.push(`Plik wykonywalny zabroniony: ${rel}`);
        files.push({ rel, full, size: st.size });
      } else {
        errors.push(`Niedozwolony typ pliku specjalnego: ${rel}`);
      }
    }
  }

  visit(baseDir);
  files.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0));
  return { files, errors };
}

function resolveLocalRef(targetDir, pageRel, refVal) {
  if (/^(https?:|mailto:|data:|tel:|#)/i.test(refVal)) return { external: true };
  const clean = refVal.split('#')[0].split('?')[0];
  if (!clean) return { external: true };
  let relPath;
  if (clean.startsWith('/')) {
    relPath = clean === '/' ? 'index.html' : clean.slice(1);
    // Katalog strony startowej rynku (D-103): /en/ → en/index.html (tylko prefiksy rynków z src/config/rynki.mjs).
    if (/^[a-z-]+\/$/.test(relPath) && RYNKI.RYNKI_OBCE.some((r) => `${r.prefiks}/` === relPath)) relPath += 'index.html';
  } else if (clean === './') {
    relPath = 'index.html';
  } else {
    const baseDir = path.posix.dirname(pageRel);
    relPath = baseDir === '.' ? clean : path.posix.normalize(path.posix.join(baseDir, clean));
  }
  const diskPath = path.join(targetDir, ...relPath.split('/'));
  return { external: false, relPath, exists: fs.existsSync(diskPath) && fs.statSync(diskPath).isFile() };
}

// JSON-LD: parsowanie, @context, Organization zgodna ze spec z kontraktu (NIP, profile itd.)
function checkJsonLd(pageRel, block, spec, actualMap) {
  const errs = [];
  const raw = block.text;
  // Blok danych ma mieć wyłącznie atrybut type — defer/async/src/id itp. oznaczają pomyłkę
  const extraAttrs = block.attrs.filter((a) => a !== 'type');
  if (extraAttrs.length) errs.push(`${pageRel}: blok JSON-LD ma niedozwolone atrybuty: ${extraAttrs.join(', ')}`);
  if (/<\/|<!--/.test(raw)) errs.push(`${pageRel}: JSON-LD zawiera niezakodowane „</” lub „<!--”`);
  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    return [`${pageRel}: JSON-LD nie jest poprawnym JSON (${e.message})`];
  }
  if (data['@context'] !== 'https://schema.org') errs.push(`${pageRel}: JSON-LD bez @context https://schema.org`);
  const graph = Array.isArray(data['@graph']) ? data['@graph'] : [data];
  const types = graph.map((n) => n['@type']);
  for (const t of spec.types || []) {
    if (!types.includes(t)) errs.push(`${pageRel}: JSON-LD bez węzła @type=${t}`);
  }
  const org = graph.find((n) => n['@type'] === 'Organization');
  if (org && spec.organization) {
    for (const [k, v] of Object.entries(spec.organization)) {
      const got = org[k];
      const ok = Array.isArray(v) ? JSON.stringify(got) === JSON.stringify(v) : got === v;
      if (!ok) errs.push(`${pageRel}: JSON-LD Organization.${k}: oczekiwano ${JSON.stringify(v)}, jest ${JSON.stringify(got)}`);
    }
  }
  if (org && spec.regon) {
    const regon = (org.identifier || []).find((i) => i && i.propertyID === 'REGON');
    if (!regon || regon.value !== spec.regon) errs.push(`${pageRel}: JSON-LD Organization bez REGON ${spec.regon}`);
  }
  // Lokalne zasoby wskazane w JSON-LD muszą istnieć w dist/ (localRefs widzi tylko atrybuty HTML)
  if (org) {
    const local = [
      ['logo.url', org.logo && typeof org.logo === 'object' ? org.logo.url : org.logo],
      ['image', org.image],
    ];
    for (const [field, url] of local) {
      if (!url) { errs.push(`${pageRel}: JSON-LD Organization.${field} jest puste`); continue; }
      let u;
      try { u = new URL(url); } catch { errs.push(`${pageRel}: JSON-LD Organization.${field} nie jest adresem URL`); continue; }
      if (u.origin !== 'https://revagy.pl') continue;
      const rel = decodeURIComponent(u.pathname.replace(/^\//, ''));
      if (!actualMap.has(rel)) errs.push(`${pageRel}: JSON-LD Organization.${field} wskazuje na nieistniejący plik ${rel}`);
    }
  }
  if (spec.types && spec.types.includes('WebSite')) {
    const site = graph.find((n) => n['@type'] === 'WebSite');
    if (site) {
      if (org && site.url !== org.url) errs.push(`${pageRel}: JSON-LD WebSite.url (${site.url}) różni się od Organization.url (${org.url})`);
      if (!org || !org['@id'] || !site.publisher || site.publisher['@id'] !== org['@id']) {
        errs.push(`${pageRel}: JSON-LD WebSite.publisher.@id nie wskazuje na Organization.@id`);
      }
    }
  }
  return errs;
}

// llms.txt / llms-full.txt: treść zależy od stron, więc zamiast sumy SHA sprawdzamy strukturę
// i to, że każda strona z sitemapy jest opisana (oraz nic poza nimi).
// Ostrzeżenia (nie blokują): np. llms-full.txt rośnie z każdym wpisem bloga (plan W3, #360).
const OSTRZEZENIA = [];

function checkGeneratedFiles(targetDir, spec, actualMap) {
  const errs = [];
  if (!Object.keys(spec).length) return errs;
  const sitemapPath = path.join(targetDir, 'sitemap.xml');
  const wszystkieAdresy = fs.existsSync(sitemapPath)
    ? [...fs.readFileSync(sitemapPath, 'utf8').matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1])
    : [];
  // D-103: polskie pliki llms opisują tylko polskie strony z mapy, pliki rynku (reguła „rynek”) tylko strony rynku.
  const kodAdresu = (u) => kodRynku(plikZAdresu(u));
  for (const [rel, rules] of Object.entries(spec)) {
    const entry = actualMap.get(rel);
    if (!entry) continue;
    const sitemapUrls = wszystkieAdresy.filter((u) => kodAdresu(u) === (rules.rynek || 'pl'));
    const etykietaAdresu = ETYKIETY_LLMS[rules.rynek || 'pl'].adres;
    const sekcjeAdresow = (txt) => [...txt.matchAll(new RegExp(`^${etykietaAdresu}: (\\S+)$`, 'gm'))].map((m) => m[1]);
    const buf = fs.readFileSync(entry.full);
    const txt = buf.toString('utf8');
    if (!Buffer.from(txt, 'utf8').equals(buf)) { errs.push(`${rel}: plik nie jest poprawnym UTF-8`); continue; }
    if (rules.startsWith && !txt.startsWith(rules.startsWith)) errs.push(`${rel}: nie zaczyna się od ${JSON.stringify(rules.startsWith)}`);
    if (rules.minBytes && buf.length < rules.minBytes) errs.push(`${rel}: za mały (${buf.length} B < ${rules.minBytes} B)`);
    if (rules.maxBytes && buf.length > rules.maxBytes) errs.push(`${rel}: za duży (${buf.length} B > ${rules.maxBytes} B)`);
    if (rules.ostrzezenieOdBytes && buf.length > rules.ostrzezenieOdBytes) {
      OSTRZEZENIA.push(`${rel}: ${buf.length} B > ${rules.ostrzezenieOdBytes} B; agenci z limitem pobrania obetną plik, wskaż im llms-oferta.txt albo lustra stron`);
    }
    for (const must of rules.mustContain || []) {
      if (!txt.includes(must)) errs.push(`${rel}: brak wymaganego fragmentu ${JSON.stringify(must)}`);
    }
    // Struktura Markdown (T-047, I-02, I-06): puste nagłówki, #{7,}, znaki sterujące, surowe znaczniki HTML
    // poza kodem w linii, tabele GFM, lokalne odnośniki do istniejących plików.
    if (rel.endsWith('.txt') || rel.endsWith('.md')) {
      for (const b of sprawdzMarkdown(txt, { istnieje: (r) => actualMap.has(r) })) errs.push(`${rel}: ${b}`);
    }
    if (rules.faqParity) errs.push(...sprawdzFaqLlms(rel, txt, targetDir, sitemapUrls, etykietaAdresu));
    if (rules.json) {
      try { JSON.parse(txt); } catch (e) { errs.push(`${rel}: niepoprawny JSON (${e.message})`); }
      if (!txt.endsWith('\n')) errs.push(`${rel}: brak znaku nowej linii na końcu pliku`);
    }
    if (rules.lustro) errs.push(...sprawdzLustro(rel, txt, targetDir, ETYKIETY_LLMS[kodRynku(rel)] || ETYKIETY_LLMS.pl));
    if (rules.linksMatchSitemap) {
      const links = [...txt.matchAll(/\]\((https:\/\/revagy\.pl\/[^)\s]*)\)/g)].map((m) => m[1]);
      // Pliki maszynowe (.txt, .md, .json, .xml, np. kanał RSS bloga) nie są stronami z mapy witryny.
      const pageLinks = links.filter((u) => !/\.(txt|md|json|xml)$/.test(u));
      // Lustra Markdown (T-048): dokładnie jedno na każdą stronę z mapy witryny
      const lustra = links.filter((u) => u.endsWith('.md'));
      const oczekiwaneLustra = sitemapUrls.map((u) => new URL(`${plikZAdresu(u)}.md`, 'https://revagy.pl/').href);
      const brakLustra = oczekiwaneLustra.filter((u) => !lustra.includes(u));
      const obceLustra = lustra.filter((u) => !oczekiwaneLustra.includes(u));
      if (brakLustra.length) errs.push(`${rel}: brak luster Markdown: ${brakLustra.join(', ')}`);
      if (obceLustra.length) errs.push(`${rel}: lustra spoza mapy witryny: ${obceLustra.join(', ')}`);
      const missing = sitemapUrls.filter((u) => !pageLinks.includes(u));
      const extra = pageLinks.filter((u) => !sitemapUrls.includes(u));
      if (missing.length) errs.push(`${rel}: brak stron z sitemapy: ${missing.join(', ')}`);
      if (extra.length) errs.push(`${rel}: odnośniki spoza sitemapy: ${extra.join(', ')}`);
      for (const u of links.filter((x) => /\.(txt|xml)$/.test(x))) {
        const f = new URL(u).pathname.slice(1);
        if (!actualMap.has(f)) errs.push(`${rel}: odnośnik ${u} wskazuje na nieistniejący plik`);
      }
    }
    // Oferta bez bloga: sekcja dla każdej strony z mapy witryny spoza /wiedza/ (poza pominieteStrony) i żadnej z bloga.
    if (rules.sekcjeBezBloga) {
      const addrs = sekcjeAdresow(txt);
      const blog = (u) => /^https:\/\/revagy\.pl\/wiedza(\.html|\/)/.test(u);
      const pominiete = new Set(rules.pominieteStrony || []);
      const oczekiwane = sitemapUrls.filter((u) => !blog(u) && !pominiete.has(u));
      const missing = oczekiwane.filter((u) => !addrs.includes(u));
      const extra = addrs.filter((u) => !oczekiwane.includes(u));
      if (missing.length) errs.push(`${rel}: brak sekcji dla stron: ${missing.join(', ')}`);
      if (extra.length) errs.push(`${rel}: sekcje spoza oferty (blog albo spoza sitemapy): ${extra.join(', ')}`);
      if (addrs.length !== new Set(addrs).size) errs.push(`${rel}: zdublowane sekcje stron`);
    }
    if (rules.sectionsMatchSitemap) {
      const addrs = sekcjeAdresow(txt);
      const missing = sitemapUrls.filter((u) => !addrs.includes(u));
      const extra = addrs.filter((u) => !sitemapUrls.includes(u));
      if (missing.length) errs.push(`${rel}: brak sekcji dla stron: ${missing.join(', ')}`);
      if (extra.length) errs.push(`${rel}: sekcje stron spoza sitemapy: ${extra.join(', ')}`);
      if (addrs.length !== new Set(addrs).size) errs.push(`${rel}: zdublowane sekcje stron`);
    }
  }
  return errs;
}

// Pytania FAQ strony: widoczne (.qa) i z FAQPage w danych strukturalnych.
function pytaniaStrony(html) {
  const doc = htmlLib.parse(html);
  const widoczne = widocznePytania(doc);
  const faq = [];
  for (const blok of htmlLib.findAll(doc, (e) => e.name === 'script' && (e.attrs.type || '').toLowerCase() === 'application/ld+json')) {
    let dane;
    try { dane = JSON.parse(blok.children.map((c) => c.text || '').join('')); } catch { continue; }
    const graf = Array.isArray(dane && dane['@graph']) ? dane['@graph'] : [dane];
    for (const n of graf) {
      if (!n || ![].concat(n['@type']).includes('FAQPage')) continue;
      for (const q of Array.isArray(n.mainEntity) ? n.mainEntity : []) {
        faq.push({ pytanie: String((q && q.name) || '').replace(/\s+/gu, ' ').trim(), odpowiedz: String((q && q.acceptedAnswer && q.acceptedAnswer.text) || '').replace(/\s+/gu, ' ').trim() });
      }
    }
  }
  return { widoczne, faq };
}

// Parytet 1:1 pytań i odpowiedzi FAQ: widoczny HTML ↔ FAQPage ↔ sekcja strony w llms-full.txt (T-047).
function sprawdzFaqLlms(rel, txt, targetDir, sitemapUrls, etykietaAdresu = 'Adres') {
  const errs = [];
  // Plik rynku (D-103): sekcje z etykietą adresu w języku rynku, ten sam podział „---” co sekcjeLlmsFull.
  const sekcje = etykietaAdresu === 'Adres' ? sekcjeLlmsFull(txt) : new Map(String(txt).split(/^---$/m)
    .map((sekcja) => [(sekcja.match(new RegExp(`^${etykietaAdresu}: (\\S+)$`, 'm')) || [])[1], sekcja]).filter(([a]) => a));
  let razem = 0;
  for (const adres of sitemapUrls) {
    const plik = plikZAdresu(adres);
    const p = path.join(targetDir, plik);
    if (!fs.existsSync(p)) continue;
    const { widoczne, faq } = pytaniaStrony(fs.readFileSync(p, 'utf8'));
    razem += widoczne.length;
    errs.push(...sprawdzPytaniaLlms(sekcje.get(adres), widoczne, plik).map((b) => `${rel}: ${b}`));
    if (faq.length) errs.push(...sprawdzPytaniaLlms(sekcje.get(adres), faq, `${plik} (FAQPage)`).map((b) => `${rel}: ${b}`));
  }
  const naglowkiPytan = (txt.match(/^#{2,6} .+\?$/gm) || []).length;
  if (razem && naglowkiPytan < razem) errs.push(`${rel}: ${naglowkiPytan} nagłówków pytań, a strony mają ${razem} pytań FAQ`);
  return errs;
}

// VideoObject: czas trwania i wymiary równe nagłówkowi lokalnego pliku MP4 (contentUrl), T-047.
function sprawdzWideoMp4(pageRel, html, actualMap) {
  const errs = [];
  const doc = htmlLib.parse(html);
  for (const blok of htmlLib.findAll(doc, (e) => e.name === 'script' && (e.attrs.type || '').toLowerCase() === 'application/ld+json')) {
    let dane;
    try { dane = JSON.parse(blok.children.map((c) => c.text || '').join('')); } catch { continue; }
    const graf = Array.isArray(dane && dane['@graph']) ? dane['@graph'] : [dane];
    for (const n of graf.filter((x) => x && [].concat(x['@type']).includes('VideoObject'))) {
      let u;
      try { u = new URL(n.contentUrl); } catch { errs.push(`${pageRel}: VideoObject.contentUrl nie jest adresem URL`); continue; }
      if (u.origin !== 'https://revagy.pl') continue;
      const entry = actualMap.get(decodeURIComponent(u.pathname.slice(1)));
      if (!entry) continue; // brak pliku zgłasza kontrola plikiVideoObject
      let m;
      try { m = czytajMp4(fs.readFileSync(entry.full)); } catch (e) { errs.push(`${pageRel}: VideoObject.contentUrl ${u.pathname}: ${e.message}`); continue; }
      const czas = /^PT(\d+)S$/.exec(n.duration || '');
      if (!czas || Number(czas[1]) !== Math.round(m.sekundy)) errs.push(`${pageRel}: VideoObject.duration ${JSON.stringify(n.duration)}, a plik ${u.pathname} trwa ${m.sekundy} s (oczekiwano PT${Math.round(m.sekundy)}S)`);
      if (n.width !== undefined && n.width !== m.szerokosc) errs.push(`${pageRel}: VideoObject.width ${n.width}, a plik ${u.pathname} ma ${m.szerokosc} px`);
      if (n.height !== undefined && n.height !== m.wysokosc) errs.push(`${pageRel}: VideoObject.height ${n.height}, a plik ${u.pathname} ma ${m.wysokosc} px`);
    }
  }
  return errs;
}

// WebPage.dateModified = <lastmod> strony w sitemap.xml (jedna data zmiany treści, bez sztucznego odświeżania), T-047.
function sprawdzDatySitemapy(targetDir, actualMap) {
  const errs = [];
  const sitemapPath = path.join(targetDir, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) return errs;
  const lastmod = new Map([...fs.readFileSync(sitemapPath, 'utf8').matchAll(/<url>([\s\S]*?)<\/url>/g)].map((u) => [
    ((u[1].match(/<loc>\s*([^<\s]+)\s*<\/loc>/) || [])[1]) || '', ((u[1].match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/) || [])[1]) || null,
  ]));
  for (const [rel, entry] of actualMap) {
    if (!rel.endsWith('.html')) continue;
    const html = fs.readFileSync(entry.full, 'utf8');
    const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!m) continue;
    let dane;
    try { dane = JSON.parse(m[1]); } catch { continue; }
    const graf = Array.isArray(dane['@graph']) ? dane['@graph'] : [dane];
    const strona = graf.find((n) => n && [].concat(n['@type']).some((t) => ['WebPage', 'ContactPage', 'Article'].includes(t)) && n.dateModified);
    if (!strona) continue;
    // Strona z noindex nie trafia do mapy witryny (integrations/sitemap.mjs), więc nie ma tam daty do porównania.
    if (/<meta name="robots" content="[^"]*noindex/i.test(html)) continue;
    if (!lastmod.has(strona.url)) { errs.push(`${rel}: WebPage.url ${strona.url} nie ma wpisu w sitemap.xml`); continue; }
    if (lastmod.get(strona.url) !== strona.dateModified) errs.push(`${rel}: WebPage.dateModified ${strona.dateModified}, a <lastmod> w sitemap.xml ${lastmod.get(strona.url)}`);
  }
  return errs;
}

// Strona główna: graf encji (T-047). WebPage = adres kanoniczny, FAQPage i VideoObject należą do WebPage,
// każda usługa z OfferCatalog ma na swojej podstronie węzeł Service o tym samym @id, nazwie i opisie.
function sprawdzGrafGlownej(targetDir, actualMap) {
  const errs = [];
  const entry = actualMap.get('index.html');
  if (!entry) return errs;
  const html = fs.readFileSync(entry.full, 'utf8');
  const graf = (h) => {
    const m = h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!m) return [];
    try { const d = JSON.parse(m[1]); return Array.isArray(d['@graph']) ? d['@graph'] : [d]; } catch { return []; }
  };
  const g = graf(html);
  const typ = (t) => g.find((n) => n && [].concat(n['@type']).includes(t));
  const org = typ('Organization');
  const strona = typ('WebPage');
  const faq = typ('FAQPage');
  const wideo = typ('VideoObject');
  const parsed = extractHtmlContract(html);
  if (!strona) return ['index.html: JSON-LD bez WebPage'];
  if (strona.url !== parsed.canonical) errs.push(`index.html: WebPage.url ${strona.url} różni się od adresu kanonicznego ${parsed.canonical}`);
  if (strona.headline !== parsed.title) errs.push(`index.html: WebPage.headline różni się od <title>`);
  const opis = parsed.meta.find((x) => x.name === 'description');
  if (!opis || strona.description !== opis.content) errs.push('index.html: WebPage.description różni się od meta description');
  for (const [nazwa, prop] of [['og:title', parsed.title], ['og:description', opis && opis.content]]) {
    const m = parsed.meta.find((x) => x.property === nazwa);
    if (!m || m.content !== prop) errs.push(`index.html: ${nazwa} różni się od ${nazwa.endsWith('title') ? '<title>' : 'meta description'}`);
  }
  for (const [nazwa, prop] of [['twitter:title', parsed.title], ['twitter:description', opis && opis.content]]) {
    const m = parsed.meta.find((x) => x.name === nazwa);
    if (!m || m.content !== prop) errs.push(`index.html: ${nazwa} różni się od ${nazwa.endsWith('title') ? '<title>' : 'meta description'}`);
  }
  if (org && (!strona.about || strona.about['@id'] !== org['@id'])) errs.push('index.html: WebPage.about nie wskazuje Organization');
  if (faq && (!faq.isPartOf || faq.isPartOf['@id'] !== strona['@id'])) errs.push('index.html: FAQPage.isPartOf nie wskazuje WebPage');
  if (wideo && (!wideo.isPartOf || wideo.isPartOf['@id'] !== strona['@id'])) errs.push('index.html: VideoObject.isPartOf nie wskazuje WebPage');
  const katalog = org && org.hasOfferCatalog;
  if (!katalog || [].concat(katalog['@type'])[0] !== 'OfferCatalog' || !Array.isArray(katalog.itemListElement) || !katalog.itemListElement.length) {
    errs.push('index.html: Organization.hasOfferCatalog bez OfferCatalog z pozycjami');
    return errs;
  }
  for (const oferta of katalog.itemListElement) {
    const s = oferta && oferta.itemOffered;
    if (!s || !s.url) { errs.push('index.html: pozycja OfferCatalog bez itemOffered.url'); continue; }
    const rel = decodeURIComponent(new URL(s.url).pathname.slice(1));
    const podstrona = actualMap.get(rel);
    if (!podstrona) { errs.push(`index.html: OfferCatalog wskazuje nieistniejącą stronę ${rel}`); continue; }
    const usluga = graf(fs.readFileSync(podstrona.full, 'utf8')).find((n) => n && [].concat(n['@type']).includes('Service'));
    if (!usluga) { errs.push(`index.html: OfferCatalog wskazuje ${rel}, a ta strona nie ma węzła Service`); continue; }
    for (const pole of ['@id', 'name', 'description', 'url']) {
      if (usluga[pole] !== s[pole]) errs.push(`index.html: OfferCatalog ${rel}: Service.${pole} różni się od węzła na podstronie`);
    }
  }
  return errs;
}

// Lustro Markdown strony (dist/<plik>.md, T-048): nagłówek zgodny ze stroną i mapą witryny, pytania FAQ 1:1.
function sprawdzLustro(rel, txt, targetDir, e = ETYKIETY_LLMS.pl) {
  const errs = [];
  const plik = rel.replace(/\.md$/, '');
  const p = path.join(targetDir, plik);
  if (!fs.existsSync(p)) return [`${rel}: lustro strony, której nie ma w katalogu (${plik})`];
  const html = fs.readFileSync(p, 'utf8');
  const parsed = extractHtmlContract(html);
  const pole = (nazwa) => ((txt.match(new RegExp(`^- ${nazwa}: (.+)$`, 'm')) || [])[1]) || null;
  if (pole(e.adres) !== parsed.canonical) errs.push(`${rel}: „- ${e.adres}:” ${pole(e.adres)} różni się od adresu kanonicznego strony ${parsed.canonical}`);
  const tytul = (txt.match(/^# (.+)$/m) || [])[1];
  if (tytul !== parsed.title) errs.push(`${rel}: tytuł „${tytul}” różni się od <title> strony`);
  const sitemapPath = path.join(targetDir, 'sitemap.xml');
  const sm = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';
  // Wpis może mieć po <lastmod> odnośniki xhtml:link wersji językowych (D-103).
  const wpis = [...sm.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>(?:<xhtml:link [^>]*\/>)*<\/url>/g)].find((m) => m[1] === parsed.canonical);
  if (!wpis) errs.push(`${rel}: strony ${parsed.canonical} nie ma w sitemap.xml`);
  else if (pole(e.aktualizacja) !== wpis[2]) errs.push(`${rel}: „- ${e.aktualizacja}:” ${pole(e.aktualizacja)}, a <lastmod> w sitemap.xml ${wpis[2]}`);
  const lustro = new URL(`${plik}.md`, 'https://revagy.pl/').href;
  if (pole(e.lustro) !== lustro) errs.push(`${rel}: „- ${e.lustro}:” ${pole(e.lustro)}, oczekiwano ${lustro}`);
  const link = parsed.links.find((l) => l.rel === 'alternate' && l.type === 'text/markdown');
  // Strona główna: adres względny (bajty zamrożone); pozostałe strony od / (#110).
  const oczekiwany = plik === 'index.html' ? `${plik}.md` : `/${plik}.md`;
  if (!link || link.href !== oczekiwany) errs.push(`${plik}: brak <link rel="alternate" type="text/markdown" href="${oczekiwany}">`);
  const { widoczne, faq } = pytaniaStrony(html);
  errs.push(...sprawdzPytaniaLlms(txt, widoczne, `${rel}`));
  if (faq.length) errs.push(...sprawdzPytaniaLlms(txt, faq, `${rel} (FAQPage)`));
  return errs;
}

// #110: na każdej stronie poza główną (bajty zamrożone, D-015) wewnętrzne href/src/poster/srcset zaczynają się od /.
// Adres względny („kontakt.html”, „assets/…”, „./#x”) działa tylko w katalogu głównym; strona w podkatalogu
// (np. /wiedza/…) dostałaby złe style, skrypty i odnośniki. Dozwolone: /…, #…, schemat (https:, mailto:, tel:, data:).
const ATRYBUT_ADRESU = /\s(href|src|poster|srcset)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
const ADRES_DOZWOLONY = /^(?:\/|#|[a-z][a-z0-9+.-]*:)/i;
// Komentarze HTML kończą się też na „--!>” (WHATWG); usuwane do stabilnego wyniku, żeby zagnieżdżenie nie zostawiło „<!--” (CodeQL nr 14, nr 18).
function bezKomentarzy(html) {
  let s = html;
  let poprzedni;
  do { poprzedni = s; s = s.replace(/<!--[\s\S]*?--!?>/g, ''); } while (s !== poprzedni);
  return s;
}
function adresyWzgledne(html) {
  const bez = bezKomentarzy(html).replace(/<script\b[^>]*>[\s\S]*?<\/script\b[^>]*>/gi, (m) => m.slice(0, m.indexOf('>') + 1));
  const wynik = [];
  for (const m of bez.matchAll(ATRYBUT_ADRESU)) {
    const attr = m[1].toLowerCase();
    const val = (m[2] ?? m[3] ?? '').trim();
    const adresy = attr === 'srcset' ? val.split(',').map((x) => x.trim().split(/\s+/)[0]).filter(Boolean) : [val];
    for (const a of adresy) if (a && !ADRES_DOZWOLONY.test(a)) wynik.push({ attr, val: a });
  }
  return wynik;
}

// Blog /wiedza/ (T-20261204-007, zgłoszenie z PR #140): listing, huby, wpisy, strona o redakcji, ich lustra .md
// i kanał RSS powstają z kolekcji wpisów, więc nie ma ich w kontrakcie. Dopuszczamy je wzorcem i sprawdzamy
// regułami poniżej (sprawdzBlog), żeby pierwszy opublikowany wpis nie wymagał przepisania dom-contract.json.
// Obrazy udostępnienia wpisów (T-20261204-008): assets/img/wiedza/<slug>.jpg z tools/render-images.cjs --wiedza.
const PLIK_BLOGA = /^(?:wiedza\.html|wiedza\/[a-z0-9]+(?:-[a-z0-9]+)*\.html)(?:\.md)?$|^wiedza\/rss\.xml$|^assets\/img\/wiedza\/[a-z0-9]+(?:-[a-z0-9]+)*\.jpg$/;
const OBRAZ_WPISU = /^assets\/img\/wiedza\/([a-z0-9-]+)\.jpg$/;
const MAKS_OBRAZ_WPISU = 150000;
const jestPlikiemBloga = (rel) => PLIK_BLOGA.test(rel);
// Strony wdrożeń /wdrozenia/<slug>.html i ich lustra .md (#314, D-099) powstają z src/data/dowody.mjs, więc nie ma ich
// w kontrakcie; dopuszczamy je wzorcem jak blog. Treść sprawdza check-tresc.cjs (tryb „podstrona” bez filmu).
const PLIK_WDROZENIA = /^wdrozenia\/[a-z0-9]+(?:-[a-z0-9]+)*\.html(?:\.md)?$/;
const jestStronaWdrozenia = (rel) => PLIK_WDROZENIA.test(rel);
// Jedyny skrypt bez defer: panel zgód na telefonie musi być w układzie przed pierwszym malowaniem (D-114).
const BEZ_DEFER = /^\/?assets\/js\/panel-zgody\.js(\?|$)/;
const SKRYPTY_BLOGA = ['/assets/js/panel-zgody.js', '/assets/js/nav.js', '/assets/js/app.js', '/assets/js/wejscie.js', '/assets/js/analytics.js', '/assets/js/clarity.js'];
// Listing /wiedza.html ma dodatkowo filtr działów i wyszukiwanie (#331), zaraz po app.js.
const SKRYPTY_LISTINGU = ['/assets/js/panel-zgody.js', '/assets/js/nav.js', '/assets/js/app.js', '/assets/js/wiedza-filtr.js', '/assets/js/wejscie.js', '/assets/js/analytics.js', '/assets/js/clarity.js'];
const KANAL_RSS = 'wiedza/rss.xml';

// Blok „Poradniki do tego tematu” na stronach usług (T-20261204-011) zależy od wpisów w kolekcji „wiedza”. Kontrola
// treści (check-tresc) liczy stronę bez niego; blok sprawdza sprawdzPoradnikiUslug: do 3 odnośników, każdy do
// opublikowanego (bez noindex) wpisu /wiedza/<slug>.html.
const BLOK_PORADNIKOW = /<section class="section wrap" id="poradniki" data-llms-ignore>[\s\S]*?<\/section>/;
const bezPoradnikow = (html) => html.replace(BLOK_PORADNIKOW, '');
function sprawdzPoradnikiUslug(targetDir, actualMap) {
  const errs = [];
  for (const [rel, entry] of actualMap) {
    if (!rel.endsWith('.html') || jestPlikiemBloga(rel)) continue;
    const html = fs.readFileSync(entry.full, 'utf8');
    const blok = BLOK_PORADNIKOW.exec(html);
    if (!blok) continue;
    if (rel === 'index.html') { errs.push('index.html: blok „Poradniki do tego tematu” na stronie głównej'); continue; }
    const hrefy = [...blok[0].matchAll(/<h3[^>]*><a href="([^"]+)">/g)].map((m) => m[1]);
    if (hrefy.length < 1 || hrefy.length > 3) errs.push(`${rel}: blok „Poradniki do tego tematu” ma ${hrefy.length} wpis(ów), dozwolone 1–3`);
    for (const h of hrefy) {
      const m = /^\/(wiedza\/[a-z0-9]+(?:-[a-z0-9]+)*\.html)$/.exec(h);
      const wpis = m && actualMap.get(m[1]);
      if (!wpis) { errs.push(`${rel}: blok „Poradniki do tego tematu” wskazuje ${h}, którego nie ma w katalogu`); continue; }
      const p = extractHtmlContract(fs.readFileSync(wpis.full, 'utf8'));
      const robots = p.meta.find((x) => (x.name || '').toLowerCase() === 'robots');
      if (robots && /noindex/i.test(robots.content || '')) errs.push(`${rel}: blok „Poradniki do tego tematu” wskazuje wpis z noindex ${h}`);
    }
  }
  return errs;
}

function sprawdzBlog(targetDir, actualMap) {
  const errs = [];
  const zWersja = (src) => {
    const entry = actualMap.get(src.replace(/^\//, ''));
    return entry ? `${src}?v=${entry.sha256.slice(0, 8)}` : src;
  };
  const jestKanal = actualMap.has(KANAL_RSS);
  const indeksowane = new Set();
  for (const [rel, entry] of actualMap) {
    if (!jestPlikiemBloga(rel) || !rel.endsWith('.html')) continue;
    const html = fs.readFileSync(entry.full, 'utf8');
    const parsed = extractHtmlContract(html);
    if (html.includes('/_astro/')) errs.push(`${rel}: zawiera zabronioną referencję /_astro/`);
    if (parsed.stylesCount > 0) errs.push(`${rel}: zawiera wygenerowany blok <style>`);
    if (parsed.astroAttrs.length > 0) errs.push(`${rel}: zawiera atrybuty Astro (${parsed.astroAttrs.slice(0, 5).join(', ')})`);
    const oczekiwane = (rel === 'wiedza.html' ? SKRYPTY_LISTINGU : SKRYPTY_BLOGA).map(zWersja);
    const skrypty = parsed.scripts.map((sk) => sk.src);
    if (JSON.stringify(skrypty) !== JSON.stringify(oczekiwane)) errs.push(`${rel}: nieprawidłowe skrypty: oczekiwano ${JSON.stringify(oczekiwane)}, jest ${JSON.stringify(skrypty)}`);
    for (const sk of parsed.scripts) {
      if (sk.defer === BEZ_DEFER.test(sk.src) || sk.async || sk.type || sk.hasInlineBody) errs.push(`${rel}: <script src="${sk.src}"> musi mieć tylko defer (panel-zgody.js: bez defer), bez treści inline`);
    }
    for (const ref of parsed.localRefs) {
      const res = resolveLocalRef(targetDir, rel, ref.val);
      if (!res.external && !res.exists) errs.push(`${rel}: <${ref.tag} ${ref.attr}="${ref.val}"> wskazuje na nieistniejący plik (${res.relPath})`);
    }
    const robots = parsed.meta.find((m) => (m.name || '').toLowerCase() === 'robots');
    const noindex = Boolean(robots && /noindex/i.test(robots.content || ''));
    const rss = parsed.links.filter((l) => l.rel === 'alternate' && l.type === 'application/rss+xml');
    if (jestKanal && (rss.length !== 1 || rss[0].href !== `/${KANAL_RSS}`)) errs.push(`${rel}: brak <link rel="alternate" type="application/rss+xml" href="/${KANAL_RSS}">`);
    if (!jestKanal && rss.length) errs.push(`${rel}: odnośnik do kanału RSS, którego nie ma w katalogu`);
    if (noindex) {
      if (actualMap.has(`${rel}.md`)) errs.push(`${rel}.md: lustro strony z noindex (lustra tylko dla stron z mapy witryny)`);
      if (parsed.links.some((l) => l.rel === 'alternate' && l.type === 'text/markdown')) errs.push(`${rel}: strona z noindex linkuje lustro Markdown`);
    } else {
      indeksowane.add(parsed.canonical);
      if (!actualMap.has(`${rel}.md`)) errs.push(`${rel}: brak lustra Markdown ${rel}.md`);
    }
  }
  for (const [rel, entry] of actualMap) {
    if (!jestPlikiemBloga(rel) || !rel.endsWith('.md')) continue;
    const buf = fs.readFileSync(entry.full);
    const txt = buf.toString('utf8');
    if (!Buffer.from(txt, 'utf8').equals(buf)) { errs.push(`${rel}: plik nie jest poprawnym UTF-8`); continue; }
    if (!txt.startsWith('# ')) errs.push(`${rel}: nie zaczyna się od "# "`);
    for (const b of sprawdzMarkdown(txt, { istnieje: (r) => actualMap.has(r) })) errs.push(`${rel}: ${b}`);
    errs.push(...sprawdzLustro(rel, txt, targetDir));
  }
  // Obraz udostępnienia: JPEG do 150 kB, tylko dla wpisu bez noindex, wskazany w og:image tego wpisu.
  for (const [rel, entry] of actualMap) {
    const m = OBRAZ_WPISU.exec(rel);
    if (!m) continue;
    const wpis = `wiedza/${m[1]}.html`;
    const buf = fs.readFileSync(entry.full);
    if (!(buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)) errs.push(`${rel}: plik nie jest JPEG`);
    if (entry.size > MAKS_OBRAZ_WPISU) errs.push(`${rel}: za duży (${entry.size} B > ${MAKS_OBRAZ_WPISU} B)`);
    const strona = actualMap.get(wpis);
    if (!strona) { errs.push(`${rel}: obraz wpisu, którego nie ma w katalogu (${wpis})`); continue; }
    const parsed = extractHtmlContract(fs.readFileSync(strona.full, 'utf8'));
    if (!indeksowane.has(parsed.canonical)) errs.push(`${rel}: obraz wpisu z noindex (obrazy tylko dla opublikowanych wpisów)`);
    const og = parsed.meta.find((x) => x.property === 'og:image');
    if (!og || og.content !== `https://revagy.pl/${rel}`) errs.push(`${wpis}: og:image nie wskazuje obrazu wpisu https://revagy.pl/${rel}`);
  }
  if (jestKanal) {
    const buf = fs.readFileSync(actualMap.get(KANAL_RSS).full);
    const txt = buf.toString('utf8');
    if (!Buffer.from(txt, 'utf8').equals(buf)) errs.push(`${KANAL_RSS}: plik nie jest poprawnym UTF-8`);
    if (!txt.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) errs.push(`${KANAL_RSS}: brak deklaracji XML w pierwszej linii`);
    if (!/<rss\b[^>]*\bversion="2\.0"/.test(txt)) errs.push(`${KANAL_RSS}: brak <rss version="2.0">`);
    const pozycje = [...txt.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>[\s\S]*?<\/item>/g)].map((m) => m[1].trim());
    if (!pozycje.length) errs.push(`${KANAL_RSS}: kanał bez wpisów`);
    for (const u of pozycje) {
      if (!indeksowane.has(u)) errs.push(`${KANAL_RSS}: wpis ${u} nie jest stroną bloga bez noindex`);
    }
  }
  return errs;
}

const PODSTRONY_PATH = path.join(__dirname, 'podstrony.json');

// Formularz kontaktowy: jedna wspólna suma HTML (klucz witryny zastąpiony stałą), a kontrakt DOM
// strony liczony jest z HTML bez formularza i bez jego skryptu. Tej samej funkcji używa update-contract.cjs.
function pageComparison(pageRel, rawHtml) {
  const html = bezPoradnikow(rawHtml);
  const result = { comparisonHtml: html, formCount: 0, formHash: null, sitekeyOk: true, hasForm: false };
  const forms = [...html.matchAll(/<form\b[\s\S]*?<\/form>/g)];
  if ((pageRel === 'index.html' || pageRel === 'kontakt.html') && forms.length) {
    const formHtml = forms[0][0];
    const sitekey = formHtml.match(/data-sitekey="([^"]+)"/);
    const normalizedForm = formHtml.replace(/data-sitekey="[^"]*"/, 'data-sitekey="PUBLIC_SITEKEY"');
    result.hasForm = true;
    result.formCount = forms.length;
    result.sitekeyOk = Boolean(sitekey && sitekey[1].trim());
    result.formHash = crypto.createHash('sha256').update(normalizedForm).digest('hex');
    result.comparisonHtml = html.replace(formHtml, '').replace(/<script\b[^>]*src="\/?assets\/js\/kontakt\.js\?v=[0-9a-f]{8}"[^>]*>[\s\S]*?<\/script>/, '');
  }
  return result;
}

// Pliki katalogu wynikowego z sumami (ta sama lista co w manifeście wydania)
function collectFiles(targetDir) {
  const { files, errors } = walkDirStrict(targetDir);
  const actualMap = new Map();
  const manifestLines = [];
  for (const f of files) {
    const hash = sha256File(f.full);
    actualMap.set(f.rel, { sha256: hash, size: f.size, full: f.full });
    manifestLines.push(`${hash}  ${f.rel}\n`);
  }
  return { files, errors, actualMap, manifestLines };
}


// Oczekiwane pliki wyliczane z repozytorium (bez listy w kontrakcie).
const ROOT_REPO = path.join(__dirname, '..');
function plikiKatalogu(dir, base = '') {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory()
    ? plikiKatalogu(path.join(dir, e.name), `${base}${e.name}/`)
    : [`${base}${e.name}`]));
}
// Podgląd linku (#477): strona z mapy witryny ma własny obraz udostępnienia. Wspólny og.jpg zostaje tylko stronie głównej
// (jej podgląd to plansza marki) i stronom z noindex. Obraz z assets/img/og/: JPEG do 150 kB, użyty przez stronę.
const WSPOLNY_OBRAZ = 'https://revagy.pl/assets/img/og.jpg';
const STRONY_ZE_WSPOLNYM_OBRAZEM = new Set(['index.html']);
const OBRAZ_STRONY = /^assets\/img\/og\/[a-z0-9-]+\.jpg$/;
function sprawdzObrazyUdostepnien(actualMap) {
  const errs = [];
  const uzyte = new Set();
  for (const [rel, entry] of actualMap) {
    if (!rel.endsWith('.html')) continue;
    const { canonical, meta } = extractHtmlContract(fs.readFileSync(entry.full, 'utf8'));
    const og = meta.find((x) => x.property === 'og:image');
    if (og) uzyte.add(og.content);
    if (!canonical || meta.some((x) => x.name === 'robots' && /noindex/i.test(x.content || '')) || STRONY_ZE_WSPOLNYM_OBRAZEM.has(rel)) continue;
    if (!og) errs.push(`${rel}: brak og:image`);
    else if (og.content === WSPOLNY_OBRAZ) errs.push(`${rel}: wspólny obraz udostępnienia og.jpg; dodaj wiersz w src/config/obrazy-stron.mjs i uruchom npm run render:obrazy-stron -- --plik=${rel} (#477)`);
  }
  for (const [rel, entry] of actualMap) {
    if (!OBRAZ_STRONY.test(rel)) continue;
    const buf = fs.readFileSync(entry.full);
    if (!(buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)) errs.push(`${rel}: plik nie jest JPEG`);
    if (entry.size > MAKS_OBRAZ_WPISU) errs.push(`${rel}: za duży (${entry.size} B > ${MAKS_OBRAZ_WPISU} B)`);
    if (!uzyte.has(`https://revagy.pl/${rel}`)) errs.push(`${rel}: obraz udostępnienia, którego nie używa żadna strona`);
  }
  return errs;
}

/** Strony statyczne: src/pages/<nazwa>.astro → <nazwa>.html (trasy dynamiczne [..] to blog, sprawdza sprawdzBlog). */
// Wersje językowe (D-103): także src/pages/<prefiks rynku>/<nazwa>.astro → <prefiks>/<nazwa>.html.
function stronyZrodlowe(root = ROOT_REPO) {
  const zKatalogu = (kat, prefiks) => {
    const dir = path.join(root, 'src/pages', kat);
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir).filter((f) => f.endsWith('.astro') && !f.startsWith('[')).map((f) => prefiks + f.replace(/\.astro$/, '.html'));
  };
  // Strony rynków z rejestru src/i18n/strony.mjs (także w podkatalogach i z tras dynamicznych); plik .astro w katalogu
  // rynku bez wpisu zatrzymuje build (robotsRynku), a plik HTML bez wpisu jest „nadmiarowy”.
  const zRejestru = root === ROOT_REPO ? stronyRynkow().map((w) => w.plik) : [];
  return [...new Set([...zKatalogu('', ''), ...RYNKI.RYNKI_OBCE.flatMap((r) => zKatalogu(r.prefiks, `${r.prefiks}/`)), ...zRejestru])].sort();
}
function plikiPubliczne(root = ROOT_REPO) {
  return plikiKatalogu(path.join(root, 'public')).sort();
}

// Podstawy SEO strony (zamiast zamrożonego kontraktu DOM): doctype, lang, tytuł, opis, adres kanoniczny, jeden H1.
// Strona błędu (404) nie ma adresu kanonicznego ani opisu i ma noindex.
function sprawdzSeoStrony(rel, parsed) {
  const errs = [];
  if (parsed.doctype !== 'html') errs.push(`${rel}: brak <!doctype html>`);
  const lang = RYNKI.rynekPliku(rel).lang;
  if (parsed.htmlLang !== lang) errs.push(`${rel}: <html lang> = ${JSON.stringify(parsed.htmlLang)}, oczekiwano "${lang}"`);
  if (!parsed.title || !parsed.title.trim()) errs.push(`${rel}: pusty albo brak <title>`);
  const meta = (n) => parsed.meta.find((m) => (m.name || '').toLowerCase() === n);
  const h1 = parsed.headings.filter((h) => h.tag === 'h1').length;
  if (h1 !== 1) errs.push(`${rel}: oczekiwano jednego <h1>, jest ${h1}`);
  // Strona błędu rynku (np. en/404.html, D-103) ma te same reguły co 404.html.
  if (rel === '404.html' || (RYNKI.rynekPliku(rel) !== RYNKI.RYNEK_ZRODLOWY && rel.endsWith('/404.html'))) {
    if (parsed.canonical) errs.push(`${rel}: strona błędu nie może mieć adresu kanonicznego`);
    if (!/noindex/i.test((meta('robots') || {}).content || '')) errs.push(`${rel}: brak meta robots noindex`);
    return errs;
  }
  const oczek = RYNKI.adresPliku(rel);
  if (parsed.canonical !== oczek) errs.push(`${rel}: adres kanoniczny ${JSON.stringify(parsed.canonical)}, oczekiwano ${oczek}`);
  if (!((meta('description') || {}).content || '').trim()) errs.push(`${rel}: brak meta description`);
  return errs;
}

// Mapa witryny = adresy kanoniczne stron bez noindex, w obie strony. Plik .html z public/ (np. weryfikacja Google)
// nie jest stroną serwisu: jego zgodność z repozytorium sprawdza osobna kontrola plików publicznych (#114).
function checkSitemap(targetDir, actualMap, publiczne = []) {
  const zPublic = new Set(publiczne);
  const errs = [];
  const sitemapPath = path.join(targetDir, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) return ['sitemap.xml: brak pliku'];
  const locs = [...fs.readFileSync(sitemapPath, 'utf8').matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  const inSitemap = new Set(locs);
  if (inSitemap.size !== locs.length) errs.push('sitemap.xml: zdublowane adresy');
  const canonicals = new Map();
  for (const [rel, entry] of actualMap) {
    if (!rel.endsWith('.html') || zPublic.has(rel)) continue;
    const parsed = extractHtmlContract(fs.readFileSync(entry.full, 'utf8'));
    const robots = parsed.meta.find((m) => (m.name || '').toLowerCase() === 'robots');
    if (robots && /noindex/i.test(robots.content || '')) continue;
    if (!parsed.canonical) { errs.push(`${rel}: strona bez noindex nie ma adresu kanonicznego`); continue; }
    if (canonicals.has(parsed.canonical)) errs.push(`${rel}: ten sam adres kanoniczny co ${canonicals.get(parsed.canonical)} (${parsed.canonical})`);
    canonicals.set(parsed.canonical, rel);
  }
  for (const [url, rel] of canonicals) {
    if (!inSitemap.has(url)) errs.push(`sitemap.xml: brak adresu kanonicznego strony ${rel} (${url})`);
  }
  for (const url of inSitemap) {
    if (!canonicals.has(url)) errs.push(`sitemap.xml: adres ${url} nie jest adresem kanonicznym żadnej strony bez noindex`);
  }
  return errs;
}

// mediaBudget: { "assets/video/*.mp4": 1100000, ... } — gwiazdka obejmuje znaki bez „/”
function checkMediaBudget(contract, actualMap) {
  const errs = [];
  for (const [pattern, maxBytes] of Object.entries(contract.mediaBudget || {})) {
    const re = new RegExp(`^${pattern.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*')}$`);
    for (const [rel, entry] of actualMap) {
      if (re.test(rel) && entry.size > maxBytes) {
        errs.push(`mediaBudget: ${rel} ma ${entry.size} B, limit dla ${pattern} to ${maxBytes} B`);
      }
    }
  }
  return errs;
}

// tools/podstrony.json: { "strony": [ { "plik": "…html", "film": "…" | null } ] }; skrypty domyślne z tools/lib/dane.cjs.
// Strona z układem PodstronaLayout bez wiersza na liście to błąd: inaczej ominęłaby kontrole podstron, ofertę i mapę strony.
function readPodstronyScripts(plik = PODSTRONY_PATH, root = ROOT_REPO) {
  const { wczytajPodstrony, podstronyWZrodlach } = require('./lib/dane.cjs');
  let lista;
  try { lista = wczytajPodstrony(plik); } catch (e) { return { map: {}, pliki: [], errors: [e.message] }; }
  const map = {};
  for (const s of lista) map[s.plik] = s.skrypty;
  const pliki = lista.map((s) => s.plik);
  const errors = podstronyWZrodlach(root).filter((f) => !pliki.includes(f))
    .map((f) => `${f}: strona używa układu PodstronaLayout, a nie ma wiersza w tools/podstrony.json. Dopisz { "plik": "${f}", "film": "<nazwa z src/config/filmy.mjs>" } (strona bez filmu: "film": null)`);
  return { map, pliki, errors };
}

function main() {
  const args = process.argv.slice(2);
  const targetArg = args.find((a) => !a.startsWith('--'));
  const manifestArg = args.find((a) => a.startsWith('--manifest-out='));
  const unknownArgs = args.filter((a) => a.startsWith('--') && !a.startsWith('--manifest-out='));
  if (unknownArgs.length) {
    console.error(`Nieznane opcje: ${unknownArgs.join(' ')}`);
    process.exitCode = 1;
    return;
  }
  if (!targetArg) {
    console.error('Użycie: node tools/validate-dist.cjs <katalog> [--manifest-out=<plik>]');
    process.exitCode = 1;
    return;
  }
  const targetDir = path.resolve(targetArg);
  if (!fs.existsSync(targetDir) || !fs.statSync(targetDir).isDirectory()) {
    console.error(`Katalog nie istnieje: ${targetDir}`);
    process.exitCode = 1;
    return;
  }

  const contractPath = path.join(__dirname, 'dom-contract.json');
  const contract = JSON.parse(fs.readFileSync(contractPath, 'utf8'));

  const { files, errors, actualMap, manifestLines } = collectFiles(targetDir);

  // Pliki maszynowe rynków z widocznymi stronami (D-103) dochodzą do kontraktu z rejestru wersji językowych.
  const generatedFiles = { ...(contract.generatedFiles || {}), ...plikiMaszynoweRynkow() };
  const publiczne = plikiPubliczne();
  const strony = stronyZrodlowe();
  const expectedAll = new Set([...publiczne, ...strony, ...Object.keys(generatedFiles)]);
  for (const exp of expectedAll) {
    if (!actualMap.has(exp)) errors.push(`Brak wymaganego pliku: ${exp}`);
  }
  // Lustro Markdown strony (<strona>.md) jest dozwolone dla każdej strony; wymagane wymienia generatedFiles.
  const lustroStrony = (rel) => rel.endsWith('.html.md') && strony.includes(rel.slice(0, -3));
  for (const act of actualMap.keys()) {
    if (!expectedAll.has(act) && !jestPlikiemBloga(act) && !jestStronaWdrozenia(act) && !lustroStrony(act)) errors.push(`Nadmiarowy plik w katalogu: ${act}`);
  }

  // Pliki z public/ skopiowane bez zmian (suma jak w repozytorium)
  for (const rel of publiczne) {
    const got = actualMap.get(rel);
    if (!got) continue;
    const want = sha256File(path.join(ROOT_REPO, 'public', rel));
    if (got.sha256 !== want) errors.push(`Rozbieżność pliku publicznego ${rel}: w public/ ${want}, w katalogu ${got.sha256}`);
  }

  // Blok „Poradniki do tego tematu” (poza kontraktem stron, T-20261204-011)
  errors.push(...sprawdzPoradnikiUslug(targetDir, actualMap));

  // Mapa witryny i limity wagi mediów
  errors.push(...checkSitemap(targetDir, actualMap, publiczne));
  errors.push(...checkMediaBudget(contract, actualMap));

  // Sprawdź niezmienniki analytics.js
  const analyticsEntry = actualMap.get('assets/js/analytics.js');
  if (analyticsEntry) {
    const ajs = fs.readFileSync(analyticsEntry.full, 'utf8');
    const invariants = [
      "matomoUrl: 'https://stats.revagy.pl/'",
      "siteId: '1'",
      "hosts: ['revagy.pl', 'www.revagy.pl']",
      "cookieDomain: '*.revagy.pl'",
      "storageKey: 'revagy-zgoda-analityka'",
      "const panel = window.revagyPanel;",
      "window.revagyZgoda = {",
    ];
    for (const inv of invariants) {
      if (!ajs.includes(inv)) errors.push(`Naruszenie niezmiennika w analytics.js: brak ${inv}`);
    }
  }

  // Niezmienniki panel-zgody.js (D-114): ważność decyzji 12 miesięcy (#94) i odmowa z tym samym wyglądem co zgoda.
  const panelEntry = actualMap.get('assets/js/panel-zgody.js');
  if (panelEntry) {
    const pjs = fs.readFileSync(panelEntry.full, 'utf8');
    const invariants = [
      "const ZGODA_WAZNOSC_DNI = 365;",
      'class="btn btn-light" data-consent="nie"',
      'class="btn btn-light" data-consent="tak"',
    ];
    for (const inv of invariants) {
      if (!pjs.includes(inv)) errors.push(`Naruszenie niezmiennika w panel-zgody.js: brak ${inv}`);
    }
  }

  // Niezmienniki clarity.js (T-022, #112): ta sama zgoda co Matomo z jednej konfiguracji w analytics.js
  // (window.revagyZgoda i zdarzenie revagy:zgoda), tylko domena produkcyjna, projekt zhlvuu1fed
  const clarityEntry = actualMap.get('assets/js/clarity.js');
  if (clarityEntry) {
    const cjs = fs.readFileSync(clarityEntry.full, 'utf8');
    const invariants = [
      "const TAG_URL = 'https://www.clarity.ms/tag/zhlvuu1fed';",
      "window.revagyZgoda.hosty.includes(location.hostname)",
      "document.addEventListener('revagy:zgoda'",
      "if (window.revagyZgoda) zastosuj(window.revagyZgoda.analityka());",
      "window.clarity('consent', false)",
    ];
    for (const inv of invariants) {
      if (!cjs.includes(inv)) errors.push(`Naruszenie niezmiennika w clarity.js: brak ${inv}`);
    }
  }

  // Sprawdź każdą stronę HTML ze źródeł: skrypty, odnośniki, JSON-LD i podstawy SEO
  // Układ strony z 9f8c86f: app.js na stronie głównej (i podstronach z tools/podstrony.json), analytics.js i clarity.js (T-022) wszędzie
  // (podstrony ścieżką względną).
  // Nowe podstrony: lista skryptów z tools/podstrony.json (ma pierwszeństwo przed tablicą poniżej).
  // Listy skryptów bez parametru wersji; oczekiwany ?v= to pierwsze 8 znaków SHA-256 pliku (src/config/zasoby.mjs).
  // wejscie.js (S-04, T-047): zapis pierwszego wejścia na stronach z BaseLayout poza stroną główną (kontakt, polityka, 404).
  // nav.js (T-053, D-064): wspólna nawigacja na wszystkich stronach, zaraz po kontakt.js (gdy jest formularz).
  const defaultPageScripts = ['/assets/js/panel-zgody.js', '/assets/js/nav.js', '/assets/js/wejscie.js', '/assets/js/analytics.js', '/assets/js/clarity.js'];
  const zWersja = (src) => {
    const entry = actualMap.get(src.replace(/^\//, ''));
    return entry ? `${src}?v=${entry.sha256.slice(0, 8)}` : src;
  };
  const podstrony = readPodstronyScripts();
  errors.push(...podstrony.errors);
  const expectedScripts = {
    // podpowiedz-404.js (#343): najbliższy istniejący adres, tylko na polskiej stronie błędu.
    '404.html': ['/assets/js/panel-zgody.js', '/assets/js/nav.js', '/assets/js/podpowiedz-404.js', '/assets/js/wejscie.js', '/assets/js/analytics.js', '/assets/js/clarity.js'],
    'index.html': ['assets/js/panel-zgody.js', 'assets/js/nav.js', 'assets/js/app.js', 'assets/js/analytics.js', 'assets/js/clarity.js'],
    'kontakt.html': defaultPageScripts,
    'polityka-prywatnosci.html': defaultPageScripts,
    ...podstrony.map,
  };
  // Wersje językowe (D-103): strona rynku dostaje skrypty i reguły danych strukturalnych swojej roli (profilu)
  // z polskiego odpowiednika: podstrona → PodstronaLayout (sprawdzPodstrone), kontakt i dokument prawny → kontrakt
  // strony PL, 404 → skrypty wspólne, bez podpowiedzi adresu. Formularz: te same pola, nazwy i wartości co formularz PL (tekst przetłumaczony).
  const obce = new Map(stronyRynkow().map((w) => [w.plik, w]));
  const { SKRYPTY_PODSTRONY } = require('./lib/dane.cjs');
  for (const [plik, w] of obce) {
    expectedScripts[plik] = w.profil === 'podstrona' ? SKRYPTY_PODSTRONY : defaultPageScripts;
  }
  const podstronyObce = [...obce.values()].filter((w) => w.profil === 'podstrona').map((w) => w.plik);
  const ksztaltFormularza = (html) => {
    const f = /<form\b[\s\S]*?<\/form>/.exec(html);
    if (!f) return null;
    return [...f[0].matchAll(/<(input|select|textarea|option|button|form)\b([^>]*)>/g)]
      .map((m) => `${m[1]} ${[...m[2].matchAll(/\s(id|name|type|value|required|maxlength|minlength|pattern|autocomplete|action|method|data-notice-version|aria-describedby)(?:="([^"]*)")?/g)].map((a) => `${a[1]}=${a[2] ?? ''}`).join(' ')}`)
      .join('\n');
  };
  const kontaktPl = actualMap.get('kontakt.html');
  const formularzPl = kontaktPl ? ksztaltFormularza(fs.readFileSync(kontaktPl.full, 'utf8')) : null;

  for (const pageRel of strony) {
    const entry = actualMap.get(pageRel);
    if (!entry) continue;
    const html = fs.readFileSync(entry.full, 'utf8');
    if (html.includes('/_astro/')) errors.push(`${pageRel}: zawiera zabronioną referencję /_astro/`);

    const parsed = extractHtmlContract(html);
    let pageScripts = expectedScripts[pageRel] || defaultPageScripts;
    const cmp = pageComparison(pageRel, html);
    const obca = obce.get(pageRel);
    if (obca && /<form\b/.test(html)) {
      const formularze = (html.match(/<form\b/g) || []).length;
      if (obca.profil !== 'kontakt') errors.push(`${pageRel}: formularz tylko na stronie kontaktu rynku`);
      if (formularze !== 1) errors.push(`${pageRel}: oczekiwano jednego formularza`);
      if (!/<form\b[^>]*data-sitekey="[^"]+"/.test(html)) errors.push(`${pageRel}: formularz bez klucza witryny`);
      if (ksztaltFormularza(html) !== formularzPl) errors.push(`${pageRel}: pola formularza (id, name, wartości, ograniczenia) różnią się od formularza kontakt.html`);
      pageScripts = [...pageScripts];
      pageScripts.splice(1, 0, `/${contract.contactForm.script.replace(/^\//, '')}`); // zaraz po panel-zgody.js
    }
    if (cmp.hasForm) {
      if (cmp.formCount !== 1) errors.push(`${pageRel}: oczekiwano jednego formularza`);
      if (!cmp.sitekeyOk) errors.push(`${pageRel}: formularz bez klucza witryny`);
      if (cmp.formHash !== contract.contactForm.htmlSha256) errors.push(`${pageRel}: formularz niezgodny z kontraktem HTML`);
      // Strona główna zostaje przy adresie względnym (bajty zamrożone), pozostałe strony od / (#110).
      const skryptFormularza = contract.contactForm.script.replace(/^\//, '');
      pageScripts = [...pageScripts];
      pageScripts.splice(1, 0, pageRel === 'index.html' ? skryptFormularza : `/${skryptFormularza}`); // zaraz po panel-zgody.js
    }
    if (parsed.stylesCount > 0) errors.push(`${pageRel}: zawiera wygenerowany blok <style>`);
    if (parsed.astroAttrs.length > 0) errors.push(`${pageRel}: zawiera atrybuty Astro (${parsed.astroAttrs.slice(0, 5).join(', ')})`);

    // Weryfikacja skryptów
    pageScripts = pageScripts.map(zWersja);
    const gotScriptSrcs = parsed.scripts.map((s) => s.src);
    if (JSON.stringify(gotScriptSrcs) !== JSON.stringify(pageScripts)) {
      errors.push(`${pageRel}: nieprawidłowe skrypty: oczekiwano ${JSON.stringify(pageScripts)}, jest ${JSON.stringify(gotScriptSrcs)}`);
    }
    for (const s of parsed.scripts) {
      if (!s.src) errors.push(`${pageRel}: wykryto inline <script> bez src`);
      if (s.hasInlineBody) errors.push(`${pageRel}: <script src="${s.src}"> zawiera treść inline`);
      if (BEZ_DEFER.test(s.src)) {
        if (s.defer) errors.push(`${pageRel}: <script src="${s.src}"> ma defer, a musi działać przed pierwszym malowaniem`);
      } else if (!s.defer) errors.push(`${pageRel}: <script src="${s.src}"> nie ma atrybutu defer`);
      if (s.async) errors.push(`${pageRel}: <script src="${s.src}"> ma zabroniony atrybut async`);
      if (s.type) errors.push(`${pageRel}: <script src="${s.src}"> ma zabroniony atrybut type="${s.type}"`);
    }

    // Weryfikacja lokalnych odnośników
    for (const ref of parsed.localRefs) {
      const res = resolveLocalRef(targetDir, pageRel, ref.val);
      if (!res.external && !res.exists) {
        errors.push(`${pageRel}: <${ref.tag} ${ref.attr}="${ref.val}"> wskazuje na nieistniejący plik (${res.relPath})`);
      }
      // Style, skrypty i filmy: parametr ?v= musi być skrótem treści wskazanego pliku (S-05, D-05).
      if (!res.external && res.exists && /^assets\/(css|js|video)\//.test(res.relPath) && !/-kadr\.jpg$/.test(res.relPath)) {
        const chce = actualMap.get(res.relPath).sha256.slice(0, 8);
        const ma = (/\?v=([^#]*)/.exec(ref.val) || [])[1];
        if (ma !== chce) errors.push(`${pageRel}: <${ref.tag} ${ref.attr}="${ref.val}"> ma wersję ${ma === undefined ? 'brak' : ma}, oczekiwano ?v=${chce} (skrót treści pliku)`);
      }
    }

    // Dane strukturalne JSON-LD: tylko na stronach z kontraktu, poprawny JSON, zgodne z marką
    const ldSpec = (contract.structuredData || {})[obca && obca.profil !== 'podstrona' ? obca.pl : pageRel];
    // Podstrony z tools/podstrony.json mają własne reguły danych strukturalnych (niżej, tools/lib/podstrona.cjs).
    if (!ldSpec && parsed.jsonLd.length && !podstrony.pliki.includes(pageRel) && !podstronyObce.includes(pageRel)) errors.push(`${pageRel}: nieoczekiwany blok JSON-LD`);
    if (ldSpec) {
      if (parsed.jsonLd.length !== 1) errors.push(`${pageRel}: oczekiwano 1 bloku JSON-LD, jest ${parsed.jsonLd.length}`);
      else errors.push(...checkJsonLd(pageRel, parsed.jsonLd[0], ldSpec, actualMap));
    }

    // VideoObject: czas i wymiary z nagłówka pliku MP4 (każda strona z filmem w danych strukturalnych)
    errors.push(...sprawdzWideoMp4(pageRel, html, actualMap));
    // Strona główna (T-047): FAQPage = widoczne pytania 1:1, pliki VideoObject istnieją
    if (pageRel === 'index.html') {
      const { widoczne, faq } = pytaniaStrony(html);
      if (!widoczne.length) errors.push('index.html: brak widocznych pytań FAQ (.qa)');
      errors.push(...porownajPytania(widoczne, faq).map((b) => `index.html: ${b}`));
      for (const v of plikiVideoObject(html)) {
        if (v.rel === null) errors.push(`index.html: VideoObject.${v.pole} nie jest adresem URL (${v.adres})`);
        else if (!actualMap.has(v.rel)) errors.push(`index.html: VideoObject.${v.pole} wskazuje na nieistniejący plik ${v.rel}`);
      }
    }

    // Podstawy SEO (zamiast zamrożonego kontraktu DOM, plan T-20261205-008 krok 3)
    errors.push(...sprawdzSeoStrony(pageRel, parsed));
  }

  // Nowe podstrony: jeden blok danych strukturalnych, jeden adres strony, FAQPage = widoczne pytania,
  // VideoObject tylko przy <video>, style tylko --d:<liczba>ms. Działa także przed wpisaniem strony do kontraktu.
  for (const plik of [...podstrony.pliki, ...podstronyObce]) {
    const entry = actualMap.get(plik);
    if (!entry) { errors.push(`${plik}: brak strony wymienionej w tools/podstrony.json`); continue; }
    const htmlPodstrony = fs.readFileSync(entry.full, 'utf8');
    // Adres strony startowej rynku to katalog (en/index.html → https://revagy.pl/en/), więc reguły dostają ścieżkę adresu.
    const sciezkaAdresu = obce.has(plik) ? new URL(RYNKI.adresPliku(plik)).pathname.slice(1) : plik;
    errors.push(...sprawdzPodstrone(sciezkaAdresu, htmlPodstrony).map((b) => `${plik}: ${b}`));
    // Stan „film”: kadr startowy i plik filmu wskazane w VideoObject muszą istnieć w dist/ (D-022).
    for (const v of plikiVideoObject(htmlPodstrony)) {
      if (v.rel === null) errors.push(`${plik}: VideoObject.${v.pole} nie jest adresem URL (${v.adres})`);
      else if (!actualMap.has(v.rel)) errors.push(`${plik}: VideoObject.${v.pole} wskazuje na nieistniejący plik ${v.rel}`);
    }
  }

  // #110: adresy od / na wszystkich stronach HTML w dist/ poza główną (także na stronach spoza kontraktu i w podkatalogach).
  for (const [rel, entry] of actualMap) {
    if (!rel.endsWith('.html') || rel === 'index.html') continue;
    for (const w of adresyWzgledne(fs.readFileSync(entry.full, 'utf8'))) {
      errors.push(`${rel}: ${w.attr}="${w.val}" jest adresem względnym; wewnętrzne adresy muszą zaczynać się od / (#110)`);
    }
  }

  // Wersje językowe (D-103): hreflang wzajemny, x-default, bez noindex w klastrze, de-at różne od de-de.
  const opisy = new Map();
  for (const [rel, entry] of actualMap) {
    if (rel.endsWith('.html') && !publiczne.includes(rel)) opisy.set(rel, opisStrony(fs.readFileSync(entry.full, 'utf8')));
  }
  errors.push(...sprawdzWersjeJezykowe(opisy));
  errors.push(...sprawdzStronyRynkow(actualMap.keys(), opisy, (rel) => (actualMap.has(rel) ? fs.readFileSync(actualMap.get(rel).full, 'utf8') : null)));

  errors.push(...checkGeneratedFiles(targetDir, generatedFiles, actualMap));
  errors.push(...sprawdzBlog(targetDir, actualMap));
  errors.push(...sprawdzObrazyUdostepnien(actualMap));
  errors.push(...sprawdzDatySitemapy(targetDir, actualMap));
  errors.push(...sprawdzGrafGlownej(targetDir, actualMap));

  if (manifestArg) {
    const outPath = path.resolve(manifestArg.slice('--manifest-out='.length));
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, manifestLines.join(''), 'utf8');
    console.log(`Zapisano manifest (${manifestLines.length} plików): ${outPath}`);
  }

  for (const o of OSTRZEZENIA) console.log(`OSTRZEŻENIE: ${o}`);

  if (errors.length > 0) {
    console.error(`WALIDACJA BŁĄD (${errors.length} problemów):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exitCode = 1;
    return;
  }

  const genCount = Object.keys(generatedFiles).length;
  const manifestSha = crypto.createHash('sha256').update(manifestLines.join('')).digest('hex');
  console.log(`WALIDACJA OK: ${files.length} plików (${publiczne.length} plików z public/ bez zmian, ${strony.length} stron z podstawami SEO, ${genCount} plików generowanych). Manifest SHA-256: ${manifestSha}`);
}

if (require.main === module) {
  main();
} else {
  module.exports = { readPodstronyScripts, parseHtml, extractHtmlContract, pageComparison, collectFiles, sha256File, adresyWzgledne, jestPlikiemBloga, jestStronaWdrozenia, sprawdzBlog, sprawdzObrazyUdostepnien, bezPoradnikow, sprawdzPoradnikiUslug, sprawdzSeoStrony, stronyZrodlowe };
}
