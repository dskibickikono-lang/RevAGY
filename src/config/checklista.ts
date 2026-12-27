// Zapis na checklistę gotowości do automatyzacji (PAK2-009). Osobny kontrakt od konsultacji (src/config/kontakt.ts):
// zgłoszenie z tej strony NIE jest zapytaniem o konsultację i w CRM ma własne, rozróżnialne źródło.
// STATUS: SZKIC TREŚCI. Klauzule poniżej wymagają potwierdzenia właściciela/prawnika przed wdrożeniem.
export const CHECKLISTA = {
  // Punkt wejścia bramki (propozycja: osobny location w nginx i trasa w forms-gateway; wymaga zgody właściciela).
  endpoint: '/api/checklista',
  leadMagnet: 'checklista-automatyzacji',
  // Źródło zapisywane przez bramkę w Attio (osobne od konsultacji, która ma temat audyt|wdrozenie|…).
  zrodloCrm: 'lead-magnet:checklista-automatyzacji',
  noticeVersion: 'revagy-2026-12-lm-checklista-draft',
} as const;

// DO POTWIERDZENIA PRZED WDROŻENIEM. Pobranie PDF nie zależy od zgody marketingowej.
export const CHECKLISTA_NOTICE = {
  text: 'Dane z formularza przetwarzamy, żeby wysłać Ci checklistę na podany adres e-mail i prowadzić ewidencję jej pobrań (art. 6 ust. 1 lit. b lub f RODO). Administratorem jest Dawid Skibicki, prowadzący działalność pod marką REVAGY. Odbiorcy: Hetzner (serwer), Attio (CRM), Cloudflare Turnstile (ochrona przed spamem), Google (poczta). Część z nich może przetwarzać dane poza EOG na podstawie standardowych klauzul umownych. Dane przechowujemy do 3 lat od ostatniego kontaktu. Pobranie checklisty nie wymaga zgody marketingowej. Szczegóły: ',
  url: 'https://revagy.pl/polityka-prywatnosci.html',
};

// Osobna, niezaznaczona domyślnie zgoda (art. 6 ust. 1 lit. a RODO). Odmowa = brak wiadomości marketingowych,
// PDF i tak jest dostarczany. Zgoda nie włącza Meta CAPI (to osobna zgoda z D-075).
export const CHECKLISTA_ZGODA_MARKETINGOWA =
  'Chcę dostawać od REVAGY wiadomości e-mail z praktycznymi wskazówkami o automatyzacji procesów i informacjami o usługach. Zgodę mogę wycofać w każdej chwili. (opcjonalnie)';
