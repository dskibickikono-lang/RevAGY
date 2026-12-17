'use strict';
// Wspólne wywołanie ffmpeg dla skryptów render-* (#119): nadpisuje pliki wyjściowe (-y), wypisuje tylko błędy,
// a wyjście programu idzie na konsolę. Błąd ffmpeg (także brak programu) przechodzi do wywołującego.

const { execFileSync } = require('node:child_process');

function ffmpeg(args) {
  return execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
}

module.exports = { ffmpeg };
