// Rejestr wersji językowych stron (REVAGY International, D-103, karta T-20261221-200).
// Każdy wpis łączy stronę polską (pole pl: plik w dist/) z jej tłumaczeniami; wersja rynku leży pod
// <prefiks rynku>/<plik> (rynki: src/config/rynki.mjs).
// status: 'w-budowie' (noindex, poza mapą witryny i bez hreflang) albo 'zatwierdzone' (po akceptacji treści przez
// właściciela). zrodla: { '<plik źródłowy PL>': '<SHA-256>' } z chwili tłumaczenia; zmiana źródła PL zgłasza
// tłumaczenie do ponownego sprawdzenia (tools/check-tlumaczenia.cjs, --zapisz odświeża skróty).
// Plik .mjs (nie .json), żeby czytały go układy Astro, integracje i narzędzia CJS bez atrybutów importu.
// Poniżej wyłącznie dane JSON: narzędzie --zapisz przepisuje je w całości.

export default {
  "strony": []
};
