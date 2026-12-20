// Klastry bloga /wiedza/ (plan 002, sekcja 4; P-1 = A z 05.12.2026: siódmy klaster „Automatyzacja procesów”;
// D-100 z 20.12.2026: ósmy klaster „Marketing i RevOps”, #317).
// Jedno źródło dla schematu kolekcji (src/content.config.ts), hubów, listingu i testów. Plik .mjs bez zależności Astro.
// Klastry nie trafiają do menu (tylko listing, okruszki i etykiety). Kolejność = kolejność etykiet na listingu.
// `uslugi`: strony usług, do których może prowadzić wpis klastra (pole `usluga` wpisu); pierwsza to filar komercyjny huba.
// `przycisk`: napis przycisku huba do strony usługi. `temat`: krótki opis do kafla „Tematy” na listingu. `wstep`: unikalny tekst huba (2–3 zdania, bez liczb i nazw systemów).

const klaster = (slug, nazwa, uslugi, przycisk, temat, wstep) => Object.freeze({
  slug, nazwa, uslugi: Object.freeze(uslugi), przycisk, temat, wstep,
});

export const KLASTRY = Object.freeze([
  klaster('finanse', 'Finanse', ['/finanse.html'], 'Zobacz, co automatyzujemy w finansach',
    'Faktury, KSeF, windykacja',
    'Teksty dla działu finansów: obieg faktur kosztowych, przypomnienia o należnościach i uzgodnienia z bankiem. Piszemy o tym, co da się oddać automatowi, a co zostaje przy akceptacji i decyzjach księgowych.'),
  klaster('sprzedaz', 'Sprzedaż', ['/sprzedaz.html'], 'Zobacz, co automatyzujemy w sprzedaży',
    'Leady, oferty, raporty',
    'Teksty dla zespołów sprzedaży: jak zapytanie z formularza albo poczty trafia do systemu CRM bez przepisywania, jak połączyć CRM z programem księgowym i jak złożyć raport sprzedaży bez ręcznego zbierania danych.'),
  klaster('marketing-i-revops', 'Marketing i RevOps', ['/marketing-revops.html'], 'Zobacz, co automatyzujemy w marketingu',
    'Leady, kampanie, treści',
    'Teksty dla marketingu i zespołów RevOps: jak lead z reklamy i formularza trafia do CRM razem z kampanią, jak mierzyć czas reakcji na leady i koszt leada sprzedażowego oraz jak przygotować treści z AI, które publikuje człowiek.'),
  klaster('kadry-i-place', 'Kadry i płace', ['/kadry-i-place.html'], 'Zobacz, co automatyzujemy w kadrach i płacach',
    'Onboarding, czas pracy',
    'Teksty dla działów kadr i płac: przyjęcie pracownika, czas pracy, premie i umowy. Pokazujemy, jak dane przechodzą z systemu HR do programu kadrowo-płacowego raz, z kontrolą każdego pola.'),
  klaster('produkcja-i-logistyka', 'Produkcja i logistyka', ['/produkcja-i-logistyka.html'], 'Zobacz pilot dla produkcji i logistyki',
    'Zamówienia, dokumenty',
    'Teksty dla zakładów produkcyjnych i firm logistycznych: zamówienia z poczty w systemie ERP, dokumenty wysyłkowe i przewozowe oraz planowanie, które wyrosło z arkusza. Każdy tekst kończy się listą rzeczy do sprawdzenia przed pilotem.'),
  klaster('integracje-i-agenci-ai', 'Integracje i agenci AI', ['/integracja-systemow.html', '/agenci-ai.html'], 'Zobacz, jak łączymy systemy',
    'Łączenie systemów, agenci',
    'Jak połączyć systemy, na których firma już pracuje, i kiedy agent AI ma sens, a kiedy wystarczy zwykła integracja. Porównania rozwiązań, rachunek kosztów i granice tego, co oddajemy automatowi.'),
  klaster('dane-i-bezpieczenstwo', 'Dane i bezpieczeństwo', ['/dane-i-bezpieczenstwo.html'], 'Zobacz, gdzie są dane po wdrożeniu',
    'RODO, dostęp do danych',
    'Gdzie są dane po automatyzacji, kto ma do nich dostęp i co mówią przepisy: RODO, AI Act i wewnętrzne zasady korzystania z AI. Przy każdym temacie prawnym podajemy źródło urzędowe i datę stanu prawnego.'),
  klaster('automatyzacja-procesow', 'Automatyzacja procesów', ['/dla-firm.html'], 'Zobacz, jak automatyzujemy procesy',
    'Wybór procesu, audyt',
    'Od czego zacząć automatyzację: jak wybrać pierwszy proces, co sprawdza audyt, jak policzyć, czy wdrożenie się zwróci, i jak zarząd dostaje raport bez ręcznego składania danych. Teksty przekrojowe, niezależne od działu.'),
]);

export const SLUGI_KLASTROW = Object.freeze(KLASTRY.map((k) => k.slug));

// Strony usług dozwolone w polu `usluga` (suma usług klastrów).
export const USLUGI = Object.freeze([...new Set(KLASTRY.flatMap((k) => k.uslugi))]);

export function klasterPoSlugu(slug) {
  const k = KLASTRY.find((x) => x.slug === slug);
  if (!k) throw new Error(`wiedza: nieznany klaster „${slug}”.`);
  return k;
}

// H1 huba: „Finanse: faktury, KSeF, windykacja” (pierwsza litera tematu mała, chyba że to skrót, np. „RODO”).
export function naglowekHuba(k) {
  const t = /^.\p{Ll}/u.test(k.temat) ? k.temat[0].toLocaleLowerCase('pl') + k.temat.slice(1) : k.temat;
  return `${k.nazwa}: ${t}`;
}
export const tytulHuba = (k) => `Poradniki: ${k.nazwa} | REVAGY`;
// Opis huba do meta description (110–160 znaków, sprawdza tools/tests/szkielet-bloga.test.cjs).
const OPISY = Object.freeze({
  'finanse': 'Poradniki dla działu finansów: obieg faktur kosztowych, KSeF, przypomnienia o należnościach i uzgodnienia z bankiem bez przepisywania.',
  'sprzedaz': 'Poradniki dla sprzedaży: zapytanie z formularza i poczty w systemie CRM bez przepisywania, szybsze oferty i raporty bez zbierania danych.',
  'marketing-i-revops': 'Poradniki dla marketingu i RevOps: lead z reklamy w CRM razem z kampanią, czas reakcji na leady, koszt leada sprzedażowego i treści z akceptacją.',
  'kadry-i-place': 'Poradniki dla kadr i płac: przyjęcie pracownika, czas pracy, premie i umowy. Dane z systemu HR trafiają do kadr i płac raz, z kontrolą pól.',
  'produkcja-i-logistyka': 'Poradniki dla produkcji i logistyki: zamówienia z poczty w systemie ERP, dokumenty przewozowe i raporty zmianowe bez ręcznego przepisywania.',
  'integracje-i-agenci-ai': 'Jak połączyć systemy, na których firma już pracuje, i kiedy agent AI ma sens, a kiedy wystarczy zwykła integracja. Porównania i rachunek kosztów.',
  'dane-i-bezpieczenstwo': 'RODO, AI Act i polityka AI w firmie: gdzie są dane po automatyzacji, kto ma do nich dostęp. Przy tematach prawnych podajemy źródło i datę stanu prawnego.',
  'automatyzacja-procesow': 'Od czego zacząć automatyzację: jak wybrać pierwszy proces, co sprawdza audyt i jak policzyć, czy wdrożenie się zwróci. Teksty przekrojowe.',
});
export const opisHuba = (k) => OPISY[k.slug];
