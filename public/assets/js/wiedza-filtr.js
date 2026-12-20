/* Lista wpisów /wiedza.html: filtr działów i wyszukiwanie po tytule i opisie (#331).
   Bez JS blok filtra zostaje ukryty (atrybut hidden), a działy otwierają odnośniki do hubów w nagłówku strony.
   Karty ukrywane atrybutem hidden, bez animacji wysokości. Tekst wpisany przez czytelnika nie trafia do statystyk.
   ES2018 (Safari 13): bez ?. i ??. */
(function () {
  'use strict';
  var blok = document.querySelector('[data-filtr]');
  var lista = document.querySelector('.wpisy-siatka');
  if (!blok || !lista) return;
  var pole = blok.querySelector('input[type="search"]');
  var przyciski = Array.prototype.slice.call(blok.querySelectorAll('[data-dzial]'));
  var wynik = blok.querySelector('[data-filtr-wynik]');
  var pusto = document.querySelector('[data-filtr-pusto]');
  var karty = Array.prototype.slice.call(lista.querySelectorAll('li[data-klaster]'));

  // Małe litery bez polskich znaków i akcentów: „źródła” znajdzie się po „zrodla”.
  function normalizuj(t) {
    return String(t || '').toLocaleLowerCase('pl').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
  }
  var teksty = karty.map(function (li) { return normalizuj(li.getAttribute('data-szukaj')); });
  var dzial = '';

  // Po „z” dopełniacz: „z 1 artykułu”, „z 32 artykułów”.
  function odmiana(n) { return n === 1 ? 'artykułu' : 'artykułów'; }

  function zastosuj() {
    var slowa = normalizuj(pole.value).split(/\s+/).filter(Boolean);
    var widoczne = 0;
    karty.forEach(function (li, i) {
      var pasuje = (!dzial || li.getAttribute('data-klaster') === dzial) &&
        slowa.every(function (s) { return teksty[i].indexOf(s) !== -1; });
      li.hidden = !pasuje;
      if (pasuje) widoczne += 1;
    });
    var filtrujemy = Boolean(dzial || slowa.length);
    wynik.textContent = filtrujemy ? 'Pokazano ' + widoczne + ' z ' + karty.length + ' ' + odmiana(karty.length) + '.' : '';
    if (pusto) pusto.hidden = widoczne > 0;
  }

  przyciski.forEach(function (b) {
    b.addEventListener('click', function () {
      dzial = b.getAttribute('data-dzial') || '';
      przyciski.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      zastosuj();
    });
  });
  pole.addEventListener('input', zastosuj);
  blok.hidden = false;
}());
