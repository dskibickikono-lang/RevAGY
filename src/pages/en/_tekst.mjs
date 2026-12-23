// Wspólne teksty angielskiego pilotażu (D-103, T-20261221-200, etap 2). Tekst zatwierdzony przez właściciela
// 22.12.2026 (prywatny plik „pilotaz-en-tekst.md”). Ceny dla klientów spoza Polski: te same liczby w EUR netto,
// liczone z src/data/oferta.mjs, żeby zmiana ceny PL od razu zmieniała wersję EN (i sygnalizowała przegląd tłumaczenia).
import { OFERTA } from '../../data/oferta.mjs';

/** '1 990 zł' → 'EUR 1,990 net'. Rzuca błąd, gdy format kwoty PL się zmieni (wtedy trzeba sprawdzić tekst EN). */
export function kwotaEur(kwotaPl) {
  const m = /^(\d{1,3}(?: \d{3})*) zł(?: netto)?$/.exec(String(kwotaPl).trim());
  if (!m) throw new Error(`kwotaEur: nieznany format kwoty „${kwotaPl}”.`);
  return `EUR ${m[1].replace(/ /g, ',')} net`;
}

/** '14 dni roboczych' → '14 working days'. */
export function dniEn(dniPl) {
  const m = /^(\d+) dni roboczych$/.exec(String(dniPl).trim());
  if (!m) throw new Error(`dniEn: nieznany format „${dniPl}”.`);
  return `${m[1]} working days`;
}

export const AUDYT_EUR = kwotaEur(OFERTA.kwotaAudytu);

/** Oferta audytu w JSON-LD (Service.offers) dla klientów spoza Polski: ta sama liczba co AUDYT_EUR, w EUR netto (D-103 pkt 9). */
export function ofertaAudytuEur(adres) {
  const kwota = Number(AUDYT_EUR.replace(/^EUR ([\d,]+) net$/, '$1').replace(/,/g, ''));
  if (!Number.isFinite(kwota) || kwota <= 0) throw new Error(`ofertaAudytuEur: nie odczytano kwoty z „${AUDYT_EUR}”.`);
  return {
    '@type': 'Offer',
    name: 'Process audit',
    url: adres,
    priceSpecification: { '@type': 'UnitPriceSpecification', price: kwota, priceCurrency: 'EUR', valueAddedTaxIncluded: false },
  };
}

export const KONTAKT_EN = '/en/contact.html';

export const KROKI_EN = [
  { nazwa: 'Consultation', tekst: 'A free 25-minute consultation on one process. Afterwards you get a one-page process card to keep.' },
  { nazwa: 'Audit', tekst: `A process audit, 3–5 working days, ${AUDYT_EUR}, fully credited against the implementation, with a full refund if you cancel before the on-site working visit, at the latest 14 days after payment. Travel costs for a visit outside Poland are agreed separately before the audit. Outcome: a report with the scope and price of the implementation.` },
  { nazwa: 'Implementation', tekst: `The first integration or automation runs within ${dniEn(OFERTA.dniPierwszejAutomatyzacji)} of the day we get access to your systems, at a fixed price quoted after the audit. Outcome: a working flow between your systems.` },
  { nazwa: 'Ongoing care', tekst: 'Monitoring and response times written into the contract. Outcome: continuous monitoring and a report on how it runs.' },
];

export const WARTOSCI_EN = ['25-minute consultation.', 'Process card after the call.', 'Free of charge.'];

export const UJAWNIENIE_EN = 'Case studies marked “KONO Group” come from companies in the KONO Group, which is a REVAGY client.';
