/* Strona 404 (#343): podpowiedź najbliższego istniejącego adresu, np. /dla-frm.html → /dla-firm.html.
   Lista adresów z /sitemap.xml, więc nowe strony i wpisy działają bez zmian tutaj. Porównanie w przeglądarce, wpisany adres
   nigdzie nie wychodzi. Bez JS, mapy albo podobnego adresu blok zostaje ukryty (atrybut hidden).
   ES2018 (Safari 13): bez ?. i ??. */
(function () {
  'use strict';
  var blok = document.querySelector('[data-podpowiedz]');
  if (!blok || !window.fetch) return;

  // Małe litery bez polskich znaków, bez rozszerzenia i końcowego ukośnika; „_”, spacja i „%20” jak myślnik.
  function normalizuj(sciezka) {
    var t = sciezka;
    try { t = decodeURIComponent(t); } catch (_) { /* błędne kodowanie: porównujemy zapis z adresu */ }
    return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l')
      .replace(/[\s_]+/g, '-').replace(/\/{2,}/g, '/').replace(/\/+$/, '').replace(/\.(html?|php|aspx?|md)$/, '').replace(/^\//, '');
  }

  // Odległość edycyjna z limitem długości (adresy z zewnątrz bywają bardzo długie).
  function odleglosc(a, b) {
    var poprzedni = [];
    for (var j = 0; j <= b.length; j++) poprzedni[j] = j;
    for (var i = 1; i <= a.length; i++) {
      var biezacy = [i];
      for (var k = 1; k <= b.length; k++) {
        biezacy[k] = Math.min(poprzedni[k] + 1, biezacy[k - 1] + 1, poprzedni[k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1));
      }
      poprzedni = biezacy;
    }
    return poprzedni[b.length];
  }
  function ostatni(t) { return t.slice(t.lastIndexOf('/') + 1); }
  // Najwyżej co czwarty znak inny; poniżej 4 znaków tylko zapis identyczny.
  function podobne(a, b) {
    var d = odleglosc(a, b);
    return d <= Math.floor(Math.min(a.length, b.length) / 4) ? d : Infinity;
  }

  function najblizsza(szukany, sciezki) {
    if (!szukany || szukany.length > 120) return null;
    var wynik = null;
    var koszt = Infinity;
    sciezki.forEach(function (sciezka) {
      var cel = normalizuj(sciezka);
      if (!cel) return; // strona główna ma własny przycisk
      // Sama końcówka (np. stary katalog przed nazwą wpisu) liczy się nieco słabiej niż cały adres.
      var k = Math.min(podobne(szukany, cel), podobne(ostatni(szukany), ostatni(cel)) + 0.5);
      if (k < koszt) { koszt = k; wynik = sciezka; }
    });
    return wynik;
  }

  fetch('/sitemap.xml').then(function (r) { return r.ok ? r.text() : ''; }).then(function (xml) {
    var sciezki = (xml.match(/<loc>[^<]+<\/loc>/g) || []).map(function (l) {
      return new URL(l.slice(5, -6)).pathname;
    });
    var sciezka = najblizsza(normalizuj(location.pathname), sciezki);
    if (!sciezka) return;
    var link = blok.querySelector('a');
    link.href = sciezka;
    link.textContent = 'revagy.pl' + sciezka;
    blok.hidden = false;
  }).catch(function () { /* brak mapy albo sieci: strona 404 działa bez podpowiedzi */ });
}());
