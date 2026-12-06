'use strict';
// Wspólne części lokalnych serwerów testowych (#119): typy MIME i certyfikat samopodpisany z openssl.
// Używają: tools/smoke-test.cjs (serwer testu dymnego) i tools/lighthouse.cjs (serwer pomiaru Lighthouse).

const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
};

/**
 * Certyfikat samopodpisany (1 dzień) dla podanych hostów, tworzony przez openssl w katalogu tymczasowym.
 * Pierwszy host trafia do CN, wszystkie do subjectAltName. Katalog znika od razu po wczytaniu plików.
 * Błąd openssl (także brak programu: err.code === 'ENOENT') przechodzi do wywołującego.
 * @returns {{key:Buffer, cert:Buffer}}
 */
function utworzCertyfikat(hosty, { env = process.env, przedrostek = 'revagy-tls-' } = {}) {
  const lista = Array.isArray(hosty) ? hosty : [hosty];
  if (!lista.length) throw new Error('utworzCertyfikat: podaj co najmniej jeden host');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), przedrostek));
  const keyPath = path.join(dir, 'key.pem');
  const certPath = path.join(dir, 'cert.pem');
  try {
    execFileSync('openssl', [
      'req', '-x509', '-newkey', 'rsa:2048', '-nodes',
      '-keyout', keyPath, '-out', certPath, '-days', '1',
      '-subj', `/CN=${lista[0]}`,
      '-addext', `subjectAltName=${lista.map((h) => `DNS:${h}`).join(',')}`,
    ], { stdio: ['ignore', 'ignore', 'pipe'], env });
    return { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

module.exports = { MIME, utworzCertyfikat };
