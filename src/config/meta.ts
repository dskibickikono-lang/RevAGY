import { PUBLIC_META_PIXEL_ID } from 'astro:env/client';

// Publiczne ID piksela Meta (T-20261208-001, docs/meta-capi.md). To nie jest sekret: produkcyjnie 2699529653836588.
// Zmienna zadeklarowana w astro.config.mjs (env.schema). Pusta = piksel, zgoda marketingowa i POST PageView wyłączone,
// a strona jest bajt w bajt taka jak przed zmianą. Token Conversions API należy wyłącznie do forms-gateway.
export const META_PIXEL_ID = (PUBLIC_META_PIXEL_ID || '').trim();

if (META_PIXEL_ID && !/^[0-9]{10,20}$/.test(META_PIXEL_ID)) {
  throw new Error('PUBLIC_META_PIXEL_ID ma nieprawidłowy format (oczekiwano samych cyfr, np. 2699529653836588).');
}

// Atrybut skryptu analytics.js: undefined = Astro pomija atrybut (brak zmian w HTML).
export const META_PIXEL_ATTR = META_PIXEL_ID || undefined;
