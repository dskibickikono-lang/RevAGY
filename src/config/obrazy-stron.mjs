// Obrazy udostępnienia stron bez filmu i bez wpisu bloga (#477, #326): jedna lista dla układów, renderowania i kontroli.
// Plik: public/assets/img/og/<nazwa>.jpg (1200×630), renderowany przez `npm run render:obrazy-stron`
// (tools/render-images.cjs --strony) ze sceny tools/scenes/og-wpis.html i commitowany razem ze stroną.
// Brak pliku = błąd builda. Strona z mapy witryny ze wspólnym og.jpg = błąd check:dist (wyjątek: strona główna).
// Podstrony z miejscem na film mają kadr filmu (PodstronaLayout, #128); wpisy i huby bloga: src/lib/wiedza/obrazy.mjs.
// Tytuł na obrazie: nagłówek strony bez liczb i bez nazw firm. Obraz krąży bez strony, więc nie pokaże okresu ani metody
// pomiaru; liczby zostają na stronie. Strony z noindex zostają przy og.jpg do czasu publikacji.

import fs from 'node:fs';
import path from 'node:path';
import { MARKA } from './marka.mjs';
import { rynekPliku } from './rynki.mjs';

/** @type {Record<string, { dzial: string, tytul: string }>} */
export const OBRAZY_STRON = {
  'kontakt.html': { dzial: 'Kontakt', tytul: 'Sprawdź, co w Twojej firmie może robić się samo' },
  'o-revagy.html': { dzial: 'O REVAGY', tytul: 'Kto stoi za REVAGY i jak pracujemy' },
  'polityka-prywatnosci.html': { dzial: 'Dokumenty', tytul: 'Polityka prywatności' },
  'przed-decyzja.html': { dzial: 'Dla zarządu', tytul: 'Automatyzacja z REVAGY: co warto wiedzieć przed decyzją' },
  'wycieki-pieniedzy.html': { dzial: 'Finanse', tytul: 'AI szuka wycieków, a każdą złotówkę liczą sprawdzalne reguły' },
  'wiedza.html': { dzial: 'Wiedza', tytul: 'Wiedza o automatyzacji procesów' },
  'wiedza/jak-powstaja-materialy.html': { dzial: 'Wiedza', tytul: 'Jak powstają nasze materiały' },
  'wiedza/slownik.html': { dzial: 'Wiedza', tytul: 'Słownik pojęć' },
  'wdrozenia/alert-o-koncu-zezwolenia.html': { dzial: 'Wdrożenie', tytul: 'Alert o kończącym się zezwoleniu' },
  'wdrozenia/jeden-wlot-leadow-z-reklam.html': { dzial: 'Wdrożenie', tytul: 'Jeden wlot leadów z reklam' },
  'wdrozenia/kontakt-z-kandydatem.html': { dzial: 'Wdrożenie', tytul: 'Szybki kontakt z kandydatem' },
  'wdrozenia/lead-engine-nocny-potok-leadow.html': { dzial: 'Wdrożenie', tytul: 'Nocny potok leadów z ogłoszeń i rejestrów publicznych' },
  'wdrozenia/oferta-w-kwadrans.html': { dzial: 'Wdrożenie', tytul: 'Oferta handlowca w kwadrans' },
  'wdrozenia/oferta-z-kalkulatora-i-komunikatora.html': { dzial: 'Wdrożenie', tytul: 'Oferta z kalkulatora i z komunikatora zespołu' },
  'wdrozenia/raport-kosztow-nieruchomosci.html': { dzial: 'Wdrożenie', tytul: 'Raport kosztów nieruchomości' },
  'wdrozenia/raport-zarzadu-z-kilku-zrodel.html': { dzial: 'Wdrożenie', tytul: 'Jeden raport zarządu z kilku źródeł' },
  'wdrozenia/raport-zmianowy-w-zakladzie.html': { dzial: 'Wdrożenie', tytul: 'Raport zmianowy w zakładzie produkcyjnym' },
  'wdrozenia/umowa-z-klientem-w-tle.html': { dzial: 'Wdrożenie', tytul: 'Umowa z klientem powstaje w tle' },
  'wdrozenia/umowy-bez-przepisywania.html': { dzial: 'Wdrożenie', tytul: 'Umowy bez przepisywania' },
  'en/index.html': { dzial: 'Automation and AI', tytul: 'Automation and AI on the systems you already use' },
  'en/about.html': { dzial: 'About REVAGY', tytul: 'Who is behind REVAGY and how we work' },
  'en/contact.html': { dzial: 'Contact', tytul: 'See what could run by itself in your company' },
  'en/marketing-revops.html': { dzial: 'Marketing and RevOps', tytul: 'Marketing and RevOps without manual re-typing' },
  'en/privacy-policy.html': { dzial: 'Documents', tytul: 'Privacy policy' },
  'en/case-studies/single-intake-for-ad-leads.html': { dzial: 'Case study', tytul: 'One intake for ad leads' },
};

/** Ścieżka obrazu w public/: `wdrozenia/umowy.html` → `assets/img/og/wdrozenia-umowy.jpg`. */
export const sciezkaObrazuStrony = (plik) => `assets/img/og/${plik.replace(/\.html$/, '').replaceAll('/', '-')}.jpg`;

/**
 * Obraz i jego opis dla <MetaUdostepnien>; strona spoza listy → pusty obiekt (zostaje og.jpg i tytuł strony).
 * @param {string | undefined} plik nazwa pliku wynikowego, np. 'kontakt.html'
 * @returns {{ obraz?: string, opisObrazu?: string }}
 */
export function obrazStrony(plik, katalogPublic = path.join(process.cwd(), 'public')) {
  const wpis = plik && Object.hasOwn(OBRAZY_STRON, plik) ? OBRAZY_STRON[plik] : null;
  if (!wpis) return {};
  const rel = sciezkaObrazuStrony(plik);
  if (!fs.existsSync(path.join(katalogPublic, rel))) {
    throw new Error(`${plik}: brak obrazu udostępnienia public/${rel}. Wygeneruj: npm run render:obrazy-stron -- --plik=${plik}`);
  }
  const opisObrazu = rynekPliku(plik).lang === 'pl' ? `Plansza REVAGY z tytułem „${wpis.tytul}”` : `REVAGY title card: “${wpis.tytul}”`;
  return { obraz: new URL(`/${rel}`, MARKA.url).href, opisObrazu };
}
