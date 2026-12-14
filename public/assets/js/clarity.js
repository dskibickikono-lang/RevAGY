/* REVAGY — Microsoft Clarity (projekt zhlvuu1fed) uruchamiany wyłącznie po zgodzie analitycznej.
   Zgoda to ta sama decyzja co dla Matomo: panel zgód i „Ustawienia prywatności” z analytics.js. Stan i hosty
   bierzemy z window.revagyZgoda i zdarzenia „revagy:zgoda” (jedna konfiguracja, #112), bez własnej kopii klucza.
   Bez zgody plik nie wysyła żadnego żądania do clarity.ms.
   Wycofanie zgody: Clarity kasuje swoje ciasteczka (_clck, _clsk), a przy kolejnych wejściach się nie ładuje. */
(() => {
  'use strict';

  const TAG_URL = 'https://www.clarity.ms/tag/zhlvuu1fed';
  // Poza produkcją Clarity się nie ładuje (jak Matomo): hosty z konfiguracji analytics.js.
  const onProduction = () => Boolean(window.revagyZgoda) && window.revagyZgoda.hosty.includes(location.hostname);

  let started = false;
  function start() {
    if (started || !onProduction()) return;
    started = true;
    // Kolejka jak w oficjalnym fragmencie Clarity: wywołania sprzed załadowania tagu czekają w clarity.q.
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    // Zgoda z banera obejmuje statystyki, nie reklamy.
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    const s = document.createElement('script');
    s.async = true;
    s.src = TAG_URL;
    document.head.appendChild(s);
  }

  // Ciasteczka Clarity kasujemy sami (#112): clarity('consent', false) działa tylko, gdy tag zdążył się załadować,
  // a strona po wycofaniu zgody przeładowuje się po 150 ms. Clarity zapisuje je dla domeny nadrzędnej
  // (.revagy.pl), więc usuwamy je bez domeny i dla każdej domeny nadrzędnej adresu.
  const CIASTECZKA = ['_clck', '_clsk'];
  function usunCiasteczka() {
    const czesci = location.hostname.split('.');
    const domeny = [''];
    for (let i = 0; i < czesci.length - 1; i++) domeny.push(`; domain=.${czesci.slice(i).join('.')}`);
    CIASTECZKA.forEach((nazwa) => domeny.forEach((domena) => {
      document.cookie = `${nazwa}=; Max-Age=0; path=/${domena}`;
    }));
  }

  function withdraw() {
    if (typeof window.clarity === 'function') window.clarity('consent', false);
    usunCiasteczka();
  }

  // Decyzja w panelu albo stan przy wejściu: analytics.js ogłasza go zdarzeniem (gdy ładuje się po tym pliku)
  // i trzyma w window.revagyZgoda (gdy ładuje się przed nim).
  const zastosuj = (zgoda) => (zgoda ? start() : withdraw());
  document.addEventListener('revagy:zgoda', (e) => zastosuj(Boolean(e.detail && e.detail.analityka === 'tak')));
  if (window.revagyZgoda) zastosuj(window.revagyZgoda.analityka());
})();
