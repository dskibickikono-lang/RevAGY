'use strict';
/* Kontrola kontraktowa plików Markdown generowanych przy buildzie (dist/llms.txt, dist/llms-full.txt; T-047, I-02, I-06):
   - brak pustych nagłówków, nagłówków głębszych niż 6 poziomów i znaków sterujących,
   - brak surowych znaczników HTML poza kodem w linii (`…`); tekst „\<form>” (z ukośnikiem) jest zdaniem o znaczniku,
     a nie znacznikiem — wykrywanie strukturalne, nie po pojedynczych słowach (I-06),
   - tabele w formacie GFM: wiersz nagłówka, wiersz separatora „| --- |”, ta sama liczba kolumn w każdym wierszu,
   - lokalne odnośniki [tekst](https://revagy.pl/…) wskazują istniejące pliki,
   - pytania i odpowiedzi FAQ każdej strony obecne 1:1 (sprawdzPytaniaLlms).
   Używa tools/validate-dist.cjs (checkGeneratedFiles). */

const ORIGIN = 'https://revagy.pl';
const norm = (s) => String(s ?? '').replace(/\s+/gu, ' ').trim();
// eslint-disable-next-line no-control-regex -- celowo: znaki sterujące
const STERUJACE = /[\u0000-\u0008\u000b-\u001f\u007f]/;
const ZNACZNIK = /(?<!\\)<\/?[A-Za-z][A-Za-z0-9-]*(?:\s[^<>]*)?\/?>/;
const SEPARATOR = /^\|(?: *:?-{3,}:? *\|)+$/;

/** Wiersz bez treści kodu w linii (`…`), żeby przykłady znaczników w kodzie nie były traktowane jak HTML. */
const bezKodu = (l) => l.replace(/`[^`\n]*`/g, '``');

/** Liczba kolumn wiersza tabeli GFM (separator „|” bez „\|”). */
const kolumny = (l) => l.split(/(?<!\\)\|/).length - 2;

/** Markdown → zwykły tekst do porównań: odnośniki jako sam tekst, bez pogrubień, kodu i ucieczek. */
function zwyklyTekst(s) {
  return norm(String(s)
    .replace(/\[((?:\\.|[^\]\\])*)\]\([^)\s]*\)/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/\\([<|[\]\\])/g, '$1'));
}

/**
 * @param {string} tekst treść pliku Markdown
 * @param {{ istnieje?: (rel: string) => boolean, origin?: string }} [opcje] istnieje: czy plik dist/<rel> istnieje
 * @returns {string[]} błędy
 */
function sprawdzMarkdown(tekst, { istnieje = () => true, origin = ORIGIN } = {}) {
  const bledy = [];
  const linie = String(tekst).split('\n');
  linie.forEach((l, i) => {
    const nr = i + 1;
    if (STERUJACE.test(l)) bledy.push(`wiersz ${nr}: znak sterujący (U+${l.match(STERUJACE)[0].codePointAt(0).toString(16).padStart(4, '0').toUpperCase()})`);
    if (/^#{1,6}\s*$/.test(l)) bledy.push(`wiersz ${nr}: pusty nagłówek „${l}”`);
    if (/^#{7,}/.test(l)) bledy.push(`wiersz ${nr}: nagłówek głębszy niż 6 poziomów`);
    const bez = bezKodu(l);
    const m = bez.match(ZNACZNIK);
    if (m) bledy.push(`wiersz ${nr}: znacznik HTML poza kodem w linii: ${m[0].slice(0, 60)}`);
    for (const o of bez.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)) {
      let u;
      try { u = new URL(o[1]); } catch { bledy.push(`wiersz ${nr}: niepoprawny adres odnośnika ${o[1]}`); continue; }
      if (u.origin !== origin) continue;
      let rel = decodeURIComponent(u.pathname).replace(/^\//, '');
      if (!rel) rel = 'index.html';
      else if (rel.endsWith('/')) rel += 'index.html';
      if (!istnieje(rel)) bledy.push(`wiersz ${nr}: odnośnik ${o[1]} wskazuje na nieistniejący plik ${rel}`);
    }
  });
  // tabele: ciągłe bloki wierszy zaczynających się od „|”
  for (let i = 0; i < linie.length;) {
    if (!linie[i].startsWith('|')) { i++; continue; }
    let j = i;
    while (j < linie.length && linie[j].startsWith('|')) j++;
    const blok = linie.slice(i, j);
    const gdzie = `tabela w wierszu ${i + 1}`;
    if (blok.length < 2 || !SEPARATOR.test(blok[1])) bledy.push(`${gdzie}: brak wiersza separatora „| --- |” pod nagłówkiem`);
    const n = kolumny(blok[0]);
    blok.forEach((w, k) => {
      if (!w.endsWith('|')) bledy.push(`${gdzie}: wiersz ${i + k + 1} nie kończy się znakiem „|”`);
      else if (kolumny(w) !== n) bledy.push(`${gdzie}: wiersz ${i + k + 1} ma ${kolumny(w)} kolumn, nagłówek ${n}`);
    });
    i = j;
  }
  return bledy;
}

/** llms-full.txt → mapa adres strony → treść jej sekcji (sekcje rozdziela wiersz „---”, adres w wierszu „Adres: …”). */
function sekcjeLlmsFull(tekst) {
  const out = new Map();
  for (const sekcja of String(tekst).split(/^---$/m)) {
    const m = sekcja.match(/^Adres: (\S+)$/m);
    if (m) out.set(m[1], sekcja);
  }
  return out;
}

/**
 * Pytania i odpowiedzi strony w jej sekcji llms-full.txt, w tej samej kolejności co na stronie.
 * Odpowiedź to akapity pod nagłówkiem pytania do następnego nagłówka, bez akapitu z samym odnośnikiem
 * (komponent Pytania dodaje go pod odpowiedzią; nie jest częścią FAQPage).
 * @param {string|undefined} sekcja
 * @param {{pytanie: string, odpowiedz: string}[]} pytania
 * @param {string} plik nazwa strony do komunikatów
 */
function sprawdzPytaniaLlms(sekcja, pytania, plik) {
  if (!pytania.length) return [];
  if (sekcja === undefined) return [`${plik}: brak sekcji strony w llms-full.txt, a strona ma ${pytania.length} pytań FAQ`];
  const bledy = [];
  const linie = sekcja.split('\n');
  const naglowki = [];
  linie.forEach((l, i) => { const m = /^#{1,6} (.*)$/.exec(l); if (m) naglowki.push({ i, tekst: zwyklyTekst(m[1]) }); });
  let od = 0;
  pytania.forEach((q, n) => {
    const idx = naglowki.findIndex((h, k) => k >= od && h.tekst === norm(q.pytanie));
    if (idx === -1) { bledy.push(`${plik}: pytanie ${n + 1} „${norm(q.pytanie).slice(0, 80)}” nie ma nagłówka w llms-full.txt`); return; }
    od = idx + 1;
    const koniec = idx + 1 < naglowki.length ? naglowki[idx + 1].i : linie.length;
    const akapity = linie.slice(naglowki[idx].i + 1, koniec).join('\n').split(/\n\s*\n/).map((a) => a.trim()).filter(Boolean)
      .filter((a) => !/^\[(?:\\.|[^\]\\])*\]\([^)\s]*\)$/.test(a));
    const odp = zwyklyTekst(akapity.join(' '));
    if (odp !== norm(q.odpowiedz)) bledy.push(`${plik}: odpowiedź ${n + 1} w llms-full.txt „${odp.slice(0, 80)}”, na stronie „${norm(q.odpowiedz).slice(0, 80)}”`);
  });
  return bledy;
}

module.exports = { sprawdzMarkdown, sekcjeLlmsFull, sprawdzPytaniaLlms, zwyklyTekst };
