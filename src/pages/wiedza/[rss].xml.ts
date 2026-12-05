// Kanał RSS 2.0 bloga: /wiedza/rss.xml (T-20261204-007, plan 002, sekcja 8). Dane z kolekcji „wiedza”, plik
// składa zbudujRss() z integrations/sitemap.mjs (czysta funkcja, testy w tools/tests/rss.test.cjs).
// Trasa z parametrem, jak listing src/pages/[wiedza].astro: kanał powstaje tylko wtedy, gdy kolekcja ma co najmniej
// jeden opublikowany wpis (szkic: false), i zawiera wyłącznie opublikowane wpisy (plan 002, sekcja 5: szkic poza RSS).
// Dopóki wszystkie wpisy są szkicami, nie ma pliku /wiedza/rss.xml ani w produkcji (P-9), ani w podglądzie
// REVAGY_SZKICE=1 (tam wszystkie strony bloga mają noindex). Wygląd kanału sprawdza tools/tests/rss.test.cjs.
// Slug „rss” jest zarezerwowany w src/lib/wiedza/kolekcja.mjs, więc żaden wpis nie zajmie tego adresu.
import type { APIRoute } from 'astro';
import { wczytajBlog } from '../../lib/wiedza/blog';
import { ADRES_LISTINGU, adresWpisu, pelnyAdres } from '../../lib/wiedza/kolekcja.mjs';
import { klasterPoSlugu } from '../../lib/wiedza/klastry.mjs';
import { zbudujRss } from '../../../integrations/sitemap.mjs';

const ADRES_KANALU = '/wiedza/rss.xml';

export async function getStaticPaths() {
  const blog = await wczytajBlog();
  const wpisy = blog.wpisy.filter((w) => !w.data.szkic);
  return wpisy.length ? [{ params: { rss: 'rss' }, props: { wpisy } }] : [];
}

export const GET: APIRoute = ({ props }) => {
  const { wpisy } = props as { wpisy: Awaited<ReturnType<typeof wczytajBlog>>['wpisy'] };
  const tresc = zbudujRss({
    tytul: 'Wiedza o automatyzacji procesów | REVAGY',
    opis: 'Poradniki REVAGY dla finansów, sprzedaży, kadr i produkcji: co oddać automatowi, ile to kosztuje i od czego zacząć.',
    adres: pelnyAdres(ADRES_LISTINGU),
    adresKanalu: pelnyAdres(ADRES_KANALU),
    wpisy: wpisy.map((w) => ({
      tytul: w.data.tytul,
      opis: w.data.opis,
      adres: pelnyAdres(adresWpisu(w.id)),
      klaster: klasterPoSlugu(w.data.klaster).nazwa,
      opublikowano: w.data.datePublished,
      zmieniono: w.data.dateModified,
    })),
  });
  return new Response(tresc, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
