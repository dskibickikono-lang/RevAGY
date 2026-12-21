'use strict';
/* Kontrola wersji językowych w dist/ (REVAGY International, D-103, karta T-20261221-200).
   Reguły rynków są w src/config/rynki.mjs. Sprawdza każdą stronę HTML:
   - <html lang> i adres kanoniczny zgodne z rynkiem katalogu (robi to sprawdzSeoStrony w validate-dist.cjs),
   - odnośniki hreflang: strona wskazuje samą siebie, kody znane z rynków, x-default dokładnie raz, cel istnieje,
     nie ma noindex i ma ten sam zestaw odnośników (wzajemność),
   - strona z noindex nie ma hreflang (wersja w budowie nie wchodzi do klastra),
   - wariant Austrii (de-at) nie jest kopią strony niemieckiej (de-de): ten sam tekst <main> = błąd.
   Bez tłumaczeń polskie strony nie mają hreflang i kontrola nic nie zgłasza. */

const htmlLib = require('./html.cjs');

const rynki = () => require('../../src/config/rynki.mjs');

function opisStrony(html) {
  const drzewo = htmlLib.parse(html);
  const htmlEl = htmlLib.find(drzewo, (n) => n.name === 'html');
  const linki = htmlLib.findAll(drzewo, (n) => n.name === 'link');
  const meta = htmlLib.findAll(drzewo, (n) => n.name === 'meta');
  const canonical = linki.find((l) => (l.attrs.rel || '').toLowerCase() === 'canonical');
  const robots = meta.find((m) => (m.attrs.name || '').toLowerCase() === 'robots');
  const main = htmlLib.find(drzewo, (n) => n.name === 'main');
  return {
    lang: htmlEl ? htmlEl.attrs.lang ?? null : null,
    canonical: canonical ? canonical.attrs.href ?? null : null,
    noindex: Boolean(robots && /noindex/i.test(robots.attrs.content || '')),
    alternatywy: linki
      .filter((l) => (l.attrs.rel || '').toLowerCase() === 'alternate' && l.attrs.hreflang !== undefined)
      .map((l) => ({ hreflang: l.attrs.hreflang, href: l.attrs.href ?? '' })),
    tekstMain: main ? htmlLib.collapse(htmlLib.textOf(main)) : '',
  };
}

const zestaw = (alt) => alt.map((a) => `${a.hreflang} ${a.href}`).sort().join('\n');

/**
 * @param {Map<string, ReturnType<typeof opisStrony>>} strony rel → opis strony
 * @returns {string[]} błędy
 */
function sprawdzWersjeJezykowe(strony, r = rynki()) {
  const errs = [];
  const znaneKody = new Set(['x-default', ...r.RYNKI.flatMap((x) => x.hreflang)]);
  const poAdresie = new Map();
  for (const [rel, s] of strony) if (s.canonical) poAdresie.set(s.canonical, rel);

  for (const [rel, s] of strony) {
    const alt = s.alternatywy;
    if (!alt.length) continue;
    if (s.noindex) { errs.push(`${rel}: strona z noindex nie może mieć odnośników hreflang`); continue; }
    const kody = alt.map((a) => a.hreflang);
    for (const k of kody) if (!znaneKody.has(k)) errs.push(`${rel}: nieznany kod hreflang „${k}” (src/config/rynki.mjs)`);
    const powtorzone = kody.filter((k, i) => kody.indexOf(k) !== i);
    if (powtorzone.length) errs.push(`${rel}: powtórzony hreflang ${[...new Set(powtorzone)].join(', ')}`);
    if (kody.filter((k) => k === 'x-default').length !== 1) errs.push(`${rel}: oczekiwano dokładnie jednego hreflang="x-default"`);
    if (!alt.some((a) => a.href === s.canonical && a.hreflang !== 'x-default')) errs.push(`${rel}: hreflang nie wskazuje samej strony (${s.canonical})`);
    for (const a of alt) {
      const cel = poAdresie.get(a.href);
      if (!cel) { errs.push(`${rel}: hreflang="${a.hreflang}" wskazuje adres spoza dist/ (${a.href})`); continue; }
      const sc = strony.get(cel);
      if (sc.noindex) errs.push(`${rel}: hreflang="${a.hreflang}" wskazuje stronę z noindex (${cel})`);
      else if (zestaw(sc.alternatywy) !== zestaw(alt)) errs.push(`${rel}: zestaw hreflang różni się od zestawu na ${cel} (brak wzajemności)`);
      if (a.hreflang !== 'x-default' && sc.lang && r.rynekPliku(cel).hreflang.indexOf(a.hreflang) === -1) {
        errs.push(`${rel}: hreflang="${a.hreflang}" wskazuje stronę rynku ${r.rynekPliku(cel).kod} (${cel})`);
      }
    }
  }

  // Wariant Austrii tylko z realną różnicą (bez stron identycznych z wersją niemiecką).
  for (const [rel, s] of strony) {
    const ry = r.rynekPliku(rel);
    if (!ry.bazowy) continue;
    const baza = r.plikRynku(r.rynek(ry.bazowy), rel.slice(ry.prefiks.length + 1));
    const sb = strony.get(baza);
    if (sb && s.tekstMain && s.tekstMain === sb.tekstMain) errs.push(`${rel}: treść <main> identyczna z ${baza}; wariant ${ry.kod} publikujemy tylko z różnicami`);
  }
  return errs;
}

module.exports = { opisStrony, sprawdzWersjeJezykowe };
