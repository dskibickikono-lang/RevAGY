import { defineConfig, envField } from 'astro/config';
import sitemap from './integrations/sitemap.mjs';
import llmsTxt from './integrations/llms-txt.mjs';
import agenticWeb, { ZASOBY_AGENTOW } from './integrations/agentic-web.mjs';
import { MARKA } from './src/config/marka.mjs';

export default defineConfig({
  // Adres bazowy z jednego źródła danych marki (src/config/marka.mjs).
  site: MARKA.url,
  output: 'static',
  trailingSlash: 'never',
  compressHTML: false,
  build: { format: 'file' },
  // Publiczny klucz witryny Turnstile. Brak albo pusta wartość = build bez formularza (wariant mailto);
  // format niepustej wartości sprawdza src/config/kontakt.ts.
  env: {
    schema: {
      PUBLIC_TURNSTILE_SITEKEY: envField.string({ context: 'client', access: 'public', optional: true, max: 64 }),
      // Publiczne ID piksela Meta (docs/meta-capi.md). Brak albo pusta wartość = bez piksela i zgody marketingowej;
      // format sprawdza src/config/meta.ts. Token Conversions API nigdy nie trafia do builda strony.
      PUBLIC_META_PIXEL_ID: envField.string({ context: 'client', access: 'public', optional: true, max: 32 }),
      // Włącz po uruchomieniu trasy Forms Gateway i odbiorze treści informacji.
      CHECKLISTA_FORM_ENABLED: envField.boolean({ context: 'server', access: 'public', default: false }),
      CHECKLISTA_MARKETING_CLAUSE_VERSION: envField.string({ context: 'server', access: 'public', optional: true, max: 64 }),
    },
  },
  // Kolejność ma znaczenie (T-048): sitemap() tworzy dist/sitemap.xml ze zbudowanych stron, llmsTxt() czyta go
  // i zapisuje llms.txt, llms-full.txt oraz lustra *.html.md, agenticWeb() zapisuje pliki dla agentów AI i narzędzi
  // (api-static/*.json, .well-known/*.json, openapi.json).
  integrations: [sitemap(), llmsTxt({ zasobyAgentow: ZASOBY_AGENTOW }), agenticWeb()],
});
