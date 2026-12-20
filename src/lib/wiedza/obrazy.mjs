// Obraz udostępnienia wpisu (karta T-20261204-008, plan 002, sekcja 7; #128).
// Opublikowany wpis ma własny obraz 1200×630: public/assets/img/wiedza/<slug>.jpg, renderowany przez
// `npm run render:obrazy-wiedzy` (tools/render-images.cjs --wiedza) i commitowany razem z wpisem. Brak pliku = błąd builda.
// Szkic dostaje wspólny og.jpg (obrazy szkiców nie trafiają do public/).
// Ten sam adres idzie do og:image, twitter:image i BlogPosting.image.
// Hub klastra (#326): indeksowany hub ma obraz public/assets/img/wiedza/<klaster>.jpg (ta sama ścieżka co strona huba
// /wiedza/<klaster>.html), renderowany przez `npm run render:obrazy-wiedzy -- --huby`. Hub z noindex dostaje wspólny og.jpg
// (validate-dist dopuszcza obraz tylko dla strony bez noindex).

import fs from 'node:fs';
import path from 'node:path';
import { MARKA } from '../../config/marka.mjs';

export const sciezkaObrazuWpisu = (slug) => `assets/img/wiedza/${slug}.jpg`;

export function obrazWpisu(wpis, katalogPublic = path.join(process.cwd(), 'public')) {
  if (wpis.data.szkic) return MARKA.obraz;
  const rel = sciezkaObrazuWpisu(wpis.id);
  if (!fs.existsSync(path.join(katalogPublic, rel))) {
    throw new Error(`wiedza/${wpis.id}: brak obrazu udostępnienia public/${rel}. Wygeneruj: npm run render:obrazy-wiedzy -- --slug=${wpis.id}`);
  }
  return new URL(`/${rel}`, MARKA.url).href;
}

export function obrazHuba(klaster, katalogPublic = path.join(process.cwd(), 'public')) {
  if (!klaster.indeksowany) return MARKA.obraz;
  const rel = sciezkaObrazuWpisu(klaster.slug);
  if (!fs.existsSync(path.join(katalogPublic, rel))) {
    throw new Error(`wiedza/${klaster.slug}: brak obrazu udostępnienia huba public/${rel}. Wygeneruj: npm run render:obrazy-wiedzy -- --huby`);
  }
  return new URL(`/${rel}`, MARKA.url).href;
}
