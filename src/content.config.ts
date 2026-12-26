// Kolekcje treści (T-20261204-005). Jedna kolekcja: „wiedza” — wpisy bloga /wiedza/ w Markdown (plan 002, sekcja 5).
// Schemat sprawdza każde pole; błędny wpis zatrzymuje build. Reguły między wpisami (powiązania, filar, unikalne adresy,
// daty) sprawdza src/lib/wiedza/kolekcja.mjs. Slug = nazwa pliku bez .md (adres /wiedza/<slug>.html).
// MDX dopiero po osobnej zgodzie (E0-9).
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SLUGI_KLASTROW, USLUGI } from './lib/wiedza/klastry.mjs';

const DATA = /^\d{4}-\d{2}-\d{2}$/;
const tekst = (min = 1, max?: number) => (max ? z.string().trim().min(min).max(max) : z.string().trim().min(min));

const wiedza = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/wiedza' }),
  schema: z.object({
    // H1 i headline; ≤ 70 znaków.
    tytul: tekst(1, 70),
    // <title> bez dopisku „ | REVAGY” (z dopiskiem ≤ 60 znaków, D-062 L13). Bez pola: tytul.
    tytulSeo: tekst(1, 51).optional(),
    // meta description i zdanie na karcie.
    opis: tekst(110, 160),
    // Odpowiedź w 2–3 zdaniach pod H1.
    lead: tekst(1, 400),
    klaster: z.enum(SLUGI_KLASTROW as [string, ...string[]]),
    // Dokładnie jedna strona usługi (z usług klastra).
    usluga: z.enum(USLUGI as [string, ...string[]]),
    powiazane: z.array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)).min(2).max(3),
    // Slug pasującego wdrożenia (/wdrozenia/<slug>.html) na kartę pod treścią (#473); sprawdza src/lib/wiedza/wdrozenie.mjs.
    wdrozenie: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
    datePublished: z.string().regex(DATA),
    dateModified: z.string().regex(DATA),
    fraza: tekst(1, 120),
    intencja: z.enum(['informacyjna', 'porownawcza', 'transakcyjna']),
    // Teza do obrazu OG i karty wyróżnionej; liczba musi być w rejestrze twierdzeń (tools/rejestr-twierdzen.json).
    teza: z.object({ liczba: tekst(1, 24), opis: tekst(1, 140) }).strict(),
    wSkrocie: z.array(z.object({ etykieta: tekst(1, 40), tresc: tekst(1, 240) }).strict()).min(1).max(6).optional(),
    // Tylko realne pytania; z nich FAQ na stronie i w danych strukturalnych.
    // odnosnik: opcjonalny link pod odpowiedzią (jak na podstronach, komponent Pytania); nie trafia do FAQPage.
    pytania: z.array(z.object({
      pytanie: tekst(1, 200),
      odpowiedz: tekst(1, 1200),
      odnosnik: z.object({ href: z.string().regex(/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*[a-z0-9]+(?:-[a-z0-9]+)*\.html$/), tekst: tekst(1, 80) }).strict().optional(),
    }).strict()).min(1).optional(),
    // Temat prawny (KSeF, RODO, AI Act): źródło urzędowe i data stanu prawnego.
    temaPrawny: z.boolean().default(false),
    zrodla: z.array(z.object({ nazwa: tekst(1, 160), adres: z.url({ protocol: /^https$/ }), stan: z.string().regex(DATA) }).strict()).min(1).optional(),
    // Dzień, po którym treść z terminem („do 31 grudnia”) wymaga przeglądu (#469). Nie trafia na stronę; ostrzega
    // kontrola dat (tools/lib/daty-kontrole.cjs) 14 dni wcześniej i po terminie.
    przegladDo: z.string().regex(DATA).optional(),
    // Tekst filarowy klastra (najwyżej 1 na klaster).
    filar: z.boolean().default(false),
    // true = poza produkcyjnym dist/, mapą, RSS i llms*.
    szkic: z.boolean().default(false),
  }).strict(),
});

export const collections = { wiedza };
