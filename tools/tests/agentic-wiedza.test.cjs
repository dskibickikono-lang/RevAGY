'use strict';
/* T-20261204-007 (#108): blog /wiedza/ w plikach dla agentów (integrations/agentic-web.mjs).
   Lista wpisów z danych strukturalnych zbudowanych stron (czyli z kolekcji), bez ręcznej kopii treści;
   bez opublikowanych wpisów pliki bez zmian; kontrola cytatów tylko na treści <main>. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { tmp, zapisz, REPO } = require('./pomoc.cjs');

const imp = (rel) => import(pathToFileURL(path.join(REPO, rel)).href);
const wczytaj = () => imp('integrations/agentic-web.mjs');
const ZM = '2026-12-05';

const okruszki = (adres, poziomy) => ({
  '@type': 'BreadcrumbList', '@id': `${adres}#okruszki`,
  itemListElement: poziomy.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
});
const GLOWNA = ['Strona główna', 'https://revagy.pl/'];
const WIEDZA = ['Wiedza', 'https://revagy.pl/wiedza.html'];
const FINANSE = ['Finanse', 'https://revagy.pl/wiedza/finanse.html'];

function stronaWiedzy(adres, { typ = 'WebPage', poziomy, headline, opublikowano, zmieniono = ZM, dodatkowe = [] }) {
  const graf = [
    { '@type': typ, '@id': `${adres}#strona`, url: adres, name: poziomy[poziomy.length - 1][0], headline, description: `Opis ${headline}`,
      ...(opublikowano ? { datePublished: opublikowano } : {}), dateModified: zmieniono },
    okruszki(adres, poziomy),
    ...dodatkowe,
  ];
  return `<!doctype html><html lang="pl"><head><title>${headline}</title><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graf })}</script></head><body><main id="start"><h1>${headline}</h1></main></body></html>\n`;
}

function katalogBloga() {
  const dir = tmp('revagy-agentic-wiedza-');
  zapisz(dir, 'wiedza.html', stronaWiedzy('https://revagy.pl/wiedza.html', { typ: 'CollectionPage', poziomy: [GLOWNA, WIEDZA], headline: 'Wiedza | REVAGY' }));
  zapisz(dir, 'wiedza/finanse.html', stronaWiedzy('https://revagy.pl/wiedza/finanse.html', { typ: 'CollectionPage', poziomy: [GLOWNA, WIEDZA, FINANSE], headline: 'Poradniki: Finanse | REVAGY' }));
  zapisz(dir, 'wiedza/obieg-faktur.html', stronaWiedzy('https://revagy.pl/wiedza/obieg-faktur.html', {
    poziomy: [GLOWNA, WIEDZA, FINANSE, ['Obieg faktur kosztowych w firmie 50–250 osób', 'https://revagy.pl/wiedza/obieg-faktur.html']],
    headline: 'Obieg faktur kosztowych | REVAGY', opublikowano: '2026-12-01', zmieniono: '2026-12-04',
  }));
  zapisz(dir, 'wiedza/ksef.html', stronaWiedzy('https://revagy.pl/wiedza/ksef.html', {
    poziomy: [GLOWNA, WIEDZA, FINANSE, ['KSeF krok po kroku', 'https://revagy.pl/wiedza/ksef.html']],
    headline: 'KSeF | REVAGY', zmieniono: '2026-12-05',
    // Karta 006: BlogPosting z headline = tytuł wpisu i datePublished.
    dodatkowe: [{ '@type': 'BlogPosting', headline: 'KSeF w firmie: krok po kroku', datePublished: '2026-12-03', dateModified: '2026-12-05' }],
  }));
  return dir;
}

test('zbierzWpisyWiedzy: tylko wpisy (okruszki 4-poziomowe), dane z JSON-LD gotowych stron, od najnowszej publikacji', async () => {
  const m = await wczytaj();
  const dir = katalogBloga();
  const lustra = m.lustraMarkdown(['https://revagy.pl/', 'https://revagy.pl/wiedza.html', 'https://revagy.pl/wiedza/finanse.html',
    'https://revagy.pl/wiedza/obieg-faktur.html', 'https://revagy.pl/wiedza/ksef.html']);
  const wpisy = m.zbierzWpisyWiedzy(dir, lustra);
  assert.deepEqual(wpisy, [
    {
      adres: 'https://revagy.pl/wiedza/ksef.html', tytul: 'KSeF w firmie: krok po kroku', opis: 'Opis KSeF | REVAGY',
      klaster: { nazwa: 'Finanse', adres: 'https://revagy.pl/wiedza/finanse.html' },
      dataPublikacji: '2026-12-03', aktualizacja: '2026-12-05', lustroMarkdown: 'https://revagy.pl/wiedza/ksef.html.md',
    },
    {
      adres: 'https://revagy.pl/wiedza/obieg-faktur.html', tytul: 'Obieg faktur kosztowych w firmie 50–250 osób', opis: 'Opis Obieg faktur kosztowych | REVAGY',
      klaster: { nazwa: 'Finanse', adres: 'https://revagy.pl/wiedza/finanse.html' },
      dataPublikacji: '2026-12-01', aktualizacja: '2026-12-04', lustroMarkdown: 'https://revagy.pl/wiedza/obieg-faktur.html.md',
    },
  ]);
  assert.deepEqual(m.zbierzWpisyWiedzy(dir, m.lustraMarkdown(['https://revagy.pl/'])), [], 'bez stron bloga pusta lista');
});

test('zbierzWpisyWiedzy: wpis bez datePublished albo z dwiema datami zatrzymuje build', async () => {
  const m = await wczytaj();
  const dir = tmp('revagy-agentic-wiedza-');
  const adres = 'https://revagy.pl/wiedza/x.html';
  const poziomy = [GLOWNA, WIEDZA, FINANSE, ['X', adres]];
  zapisz(dir, 'wiedza/x.html', stronaWiedzy(adres, { poziomy, headline: 'X' }));
  assert.throws(() => m.zbierzWpisyWiedzy(dir, m.lustraMarkdown([adres])), /jednej daty datePublished/);
  zapisz(dir, 'wiedza/x.html', stronaWiedzy(adres, { poziomy, headline: 'X', opublikowano: '2026-12-01', dodatkowe: [{ '@type': 'BlogPosting', datePublished: '2026-12-02' }] }));
  assert.throws(() => m.zbierzWpisyWiedzy(dir, m.lustraMarkdown([adres])), /jednej daty datePublished/);
  assert.throws(() => m.zbierzWpisyWiedzy(dir, m.lustraMarkdown(['https://revagy.pl/wiedza/brak.html'])), /brak strony/);
});

// Minimalne podstrony dla zbudujOferte (tor produkcja i logistyka jest wymagany).
const PODSTRONY = [{
  plik: 'produkcja-i-logistyka.html', adres: 'https://revagy.pl/produkcja-i-logistyka.html', tytul: 'Produkcja', opis: 'Opis', okruszek: 'Produkcja',
  aktualizacja: '2026-11-21', usluga: { nazwa: 'Automatyzacja produkcji', opis: 'Opis usługi' }, poradnik: false,
}];
const WPIS = {
  adres: 'https://revagy.pl/wiedza/ksef.html', tytul: 'KSeF', opis: 'Opis', klaster: { nazwa: 'Finanse', adres: 'https://revagy.pl/wiedza/finanse.html' },
  dataPublikacji: '2026-12-03', aktualizacja: '2026-12-05', lustroMarkdown: 'https://revagy.pl/wiedza/ksef.html.md',
};

test('pliki dla agentów: bez wpisów bloga bez pola „wiedza”, bez umiejętności i bez ścieżek /wiedza/ (pliki jak przed blogiem)', async () => {
  const m = await wczytaj();
  const lustra = m.lustraMarkdown(['https://revagy.pl/', 'https://revagy.pl/produkcja-i-logistyka.html']);
  const baza = { zmodyfikowano: ZM, podstrony: PODSTRONY, lustra, znanePodstrony: ['produkcja-i-logistyka.html'] };
  const bez = m.zbudujWszystko(baza);
  const zPustym = m.zbudujWszystko({ ...baza, wiedza: [], rss: false });
  for (const rel of Object.keys(bez)) assert.equal(m.serializuj(zPustym[rel]), m.serializuj(bez[rel]), rel);
  assert.equal('wiedza' in bez['api-static/offerings.json'], false);
  assert.ok(!m.serializuj(bez['openapi.json']).includes('/wiedza/'));
  assert.ok(!bez['.well-known/agent.json'].skills.some((s) => s.id === 'wiedza'));
  assert.ok(!m.serializuj(bez['.well-known/mcp.json']).includes('rss.xml'));
});

test('pliki dla agentów: z wpisami pole „wiedza” w offerings.json, umiejętność w karcie agenta, RSS w MCP i OpenAPI', async () => {
  const m = await wczytaj();
  const lustra = m.lustraMarkdown(['https://revagy.pl/', 'https://revagy.pl/produkcja-i-logistyka.html', 'https://revagy.pl/wiedza.html', WPIS.adres]);
  const pliki = m.zbudujWszystko({ zmodyfikowano: ZM, podstrony: PODSTRONY, lustra, znanePodstrony: ['produkcja-i-logistyka.html'], wiedza: [WPIS], rss: true });
  const oferta = pliki['api-static/offerings.json'];
  assert.deepEqual(oferta.wiedza, { adres: 'https://revagy.pl/wiedza.html', rss: 'https://revagy.pl/wiedza/rss.xml', wpisy: [WPIS] });
  assert.notEqual(oferta.wiedza.wpisy[0], WPIS, 'kopia, nie referencja do wejścia');
  const skill = pliki['.well-known/agent.json'].skills.find((s) => s.id === 'wiedza');
  assert.ok(skill && skill.outputModes.includes('application/rss+xml'));
  assert.ok(pliki['.well-known/mcp.json'].staticResources.some((r) => r.url === 'https://revagy.pl/wiedza/rss.xml' && r.mimeType === 'application/rss+xml'));
  const api = pliki['openapi.json'];
  assert.ok(api.paths['/wiedza/rss.xml'].get.responses[200].content['application/rss+xml']);
  assert.deepEqual(api.paths['/wiedza/{strona}.html.md'].get.parameters[0].schema.enum, ['ksef']);
  assert.ok(api.paths['/{strona}.html.md'].get.parameters[0].schema.enum.includes('wiedza'));
  // Schemat Oferta opisuje pole „wiedza” (opcjonalne) zgodnie z wygenerowanym plikiem.
  const schemat = api.components.schemas.Oferta;
  assert.ok(!schemat.required.includes('wiedza'));
  assert.deepEqual(Object.keys(schemat.properties.wiedza.properties.wpisy.items.properties), Object.keys(WPIS));
  for (const k of Object.keys(oferta)) assert.ok(k in schemat.properties, `schemat zna pole ${k}`);
});

test('tekstStrony i sprawdzCytaty: liczy się tylko treść <main>, nie nagłówek, stopka ani <head>', async () => {
  const m = await wczytaj();
  const html = '<!doctype html><html><head><meta name="description" content="Zdanie w head."></head><body><nav>Zdanie w menu.</nav>'
    + '<main id="start"><p>Zdanie&nbsp;w treści.</p></main><footer>Zdanie w stopce.</footer></body></html>';
  assert.equal(m.tekstStrony(html), 'Zdanie w treści.');
  assert.equal(m.tekstStrony('<html><body><p>Bez main</p></body></html>'), null);
  const dir = tmp('revagy-agentic-wiedza-');
  zapisz(dir, 'a.html', html);
  zapisz(dir, 'b.html', '<html><body><p>Zdanie w treści.</p></body></html>');
  assert.deepEqual(m.sprawdzCytaty(dir, [{ plik: 'a.html', tekst: 'Zdanie w treści.' }]), []);
  assert.equal(m.sprawdzCytaty(dir, [{ plik: 'a.html', tekst: 'Zdanie w stopce.' }]).length, 1);
  assert.equal(m.sprawdzCytaty(dir, [{ plik: 'a.html', tekst: 'Zdanie w menu.' }]).length, 1);
  assert.match(m.sprawdzCytaty(dir, [{ plik: 'b.html', tekst: 'Zdanie w treści.' }])[0], /nie ma elementu <main>/);
});

test('pliki dla agentów z wpisami bloga przechodzą kontrolę treści check-tresc (liczby, nazwy systemów, frazy)', async () => {
  const m = await wczytaj();
  const { sprawdzJsonTresc } = require('../lib/tresc-maszynowe.cjs');
  const { wszystkieNazwy } = require('../lib/tresc.cjs');
  const czytajJson = (rel) => JSON.parse(fs.readFileSync(path.join(REPO, 'tools', rel), 'utf8'));
  const argumenty = { nazwy: wszystkieNazwy(czytajJson('nazwy-systemow.json')), frazy: czytajJson('zakazane-frazy.json').frazy, rejestr: czytajJson('rejestr-twierdzen.json') };
  // Prawdziwe podstrony z repo nie są potrzebne: kontrola dotyczy pól dodanych dla bloga (daty, adresy, opisy RSS).
  const lustra = m.lustraMarkdown(['https://revagy.pl/', 'https://revagy.pl/produkcja-i-logistyka.html', 'https://revagy.pl/wiedza.html', WPIS.adres]);
  const pliki = m.zbudujWszystko({ zmodyfikowano: ZM, podstrony: PODSTRONY, lustra, znanePodstrony: ['produkcja-i-logistyka.html'], wiedza: [WPIS, { ...WPIS, adres: 'https://revagy.pl/wiedza/b.html', lustroMarkdown: 'https://revagy.pl/wiedza/b.html.md' }], rss: true });
  const bez = m.zbudujWszystko({ zmodyfikowano: ZM, podstrony: PODSTRONY, lustra: lustra.slice(0, 2), znanePodstrony: ['produkcja-i-logistyka.html'] });
  for (const [rel, dane] of Object.entries(pliki)) {
    // Błędy, których nie ma bez bloga, pochodzą z pól bloga.
    const przed = new Set(sprawdzJsonTresc({ dane: bez[rel], ...argumenty }));
    const nowe = sprawdzJsonTresc({ dane, ...argumenty }).filter((b) => !przed.has(b));
    assert.deepEqual(nowe, [], `${rel}:\n${nowe.join('\n')}`);
  }
});
