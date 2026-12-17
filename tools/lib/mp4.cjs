'use strict';
/* Czas trwania i wymiary filmu z nagłówka pliku MP4 (pudełka moov > mvhd i moov > trak > tkhd), bez zależności.
   Walidator (tools/validate-dist.cjs) porównuje z nimi VideoObject.duration, width i height (T-047),
   żeby dane strukturalne mówiły to samo co plik filmu. */

function pudelka(buf, od, doo, cb) {
  let i = od;
  while (i + 8 <= doo) {
    let rozmiar = buf.readUInt32BE(i);
    const typ = buf.toString('latin1', i + 4, i + 8);
    let naglowek = 8;
    if (rozmiar === 1) { rozmiar = Number(buf.readBigUInt64BE(i + 8)); naglowek = 16; } else if (rozmiar === 0) rozmiar = doo - i;
    if (rozmiar < naglowek || i + rozmiar > doo) throw new Error(`MP4: uszkodzone pudełko ${JSON.stringify(typ)} w bajcie ${i}`);
    cb(typ, i + naglowek, i + rozmiar);
    i += rozmiar;
  }
}

/** @returns {{ sekundy: number, szerokosc: number, wysokosc: number }} */
function czytajMp4(buf) {
  let wynik = null;
  let szerokosc = null;
  let wysokosc = null;
  try {
    pudelka(buf, 0, buf.length, (typ, od, doo) => {
      if (typ !== 'moov') return;
      pudelka(buf, od, doo, (t2, o2, d2) => {
        if (t2 === 'mvhd') {
          const v = buf[o2];
          const skala = v ? buf.readUInt32BE(o2 + 20) : buf.readUInt32BE(o2 + 12);
          const czas = v ? Number(buf.readBigUInt64BE(o2 + 24)) : buf.readUInt32BE(o2 + 16);
          if (skala > 0) wynik = Math.round((czas / skala) * 1000) / 1000;
        }
        if (t2 === 'trak' && szerokosc === null) {
          pudelka(buf, o2, d2, (t3, o3) => {
            if (t3 !== 'tkhd' || szerokosc !== null) return;
            const p = buf[o3] ? o3 + 88 : o3 + 76;
            const w = buf.readUInt32BE(p) / 65536;
            const h = buf.readUInt32BE(p + 4) / 65536;
            if (w > 0 && h > 0) { szerokosc = w; wysokosc = h; }
          });
        }
      });
    });
  } catch (e) {
    if (/^MP4:/.test(e.message)) throw e;
    throw new Error(`MP4: nie da się odczytać nagłówka (${e.message})`, { cause: e });
  }
  if (wynik === null || szerokosc === null) throw new Error('MP4: brak pudełek moov/mvhd/tkhd (to nie jest plik MP4?)');
  return { sekundy: wynik, szerokosc, wysokosc };
}

module.exports = { czytajMp4 };
