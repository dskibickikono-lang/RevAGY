'use strict';
/* Test deploy/monitoring/revagy-zdrowie.sh bez hosta: curl, systemctl, df i openssl są atrapami w PATH (#82). */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');

const SKRYPT = path.join(__dirname, '../../deploy/monitoring/revagy-zdrowie.sh');
const HEARTBEAT = 'https://monitoring.example/api/v1/heartbeat/ATRAPA';

const ATRAPY = {
  curl: `#!/bin/sh
echo "$*" >> "$ATRAPA_LOG"
for a in "$@"; do last="$a"; done
case "$last" in
  *8095*) [ "\${ATRAPA_BRAMKA:-ok}" = ok ] ;;
  *) [ "\${ATRAPA_SYGNAL:-ok}" = ok ] ;;
esac
`,
  systemctl: `#!/bin/sh
for a in "$@"; do last="$a"; done
case " \${ATRAPA_MARTWE:-} " in *" $last "*) exit 3 ;; esac
exit 0
`,
  df: `#!/bin/sh
echo "Filesystem 1024-blocks Used Available Capacity Mounted on"
echo "/dev/sda1 100 50 50 \${ATRAPA_DYSK:-42}% /"
`,
  openssl: `#!/bin/sh
case "$1" in
  s_client) echo "-----BEGIN CERTIFICATE-----"; echo "ATRAPA"; echo "-----END CERTIFICATE-----" ;;
  x509)
    case " $* " in
      *" -checkend "*) [ "\${ATRAPA_CERT:-ok}" = ok ] ;;
      *) cat ;;
    esac ;;
esac
`,
};

function uruchom(env = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-zdrowie-'));
  const bin = path.join(dir, 'bin');
  fs.mkdirSync(bin);
  for (const [nazwa, tresc] of Object.entries(ATRAPY)) fs.writeFileSync(path.join(bin, nazwa), tresc, { mode: 0o755 });
  const log = path.join(dir, 'curl.log');
  fs.writeFileSync(log, '');
  const r = spawnSync('sh', [SKRYPT], {
    encoding: 'utf8',
    env: { PATH: `${bin}:${process.env.PATH}`, ATRAPA_LOG: log, ZDROWIE_DYSKI: '/', ...env },
  });
  const wywolania = fs.readFileSync(log, 'utf8').trim().split('\n').filter(Boolean);
  fs.rmSync(dir, { recursive: true, force: true });
  return { kod: r.status, out: r.stdout + r.stderr, wywolania };
}

test('wszystko w porządku: kod 0 i sygnał na adres heartbeatu (bez /fail)', () => {
  const r = uruchom({ ZDROWIE_URL: HEARTBEAT });
  assert.equal(r.kod, 0, r.out);
  assert.match(r.out, /zdrowie: OK/);
  const sygnal = r.wywolania.filter((w) => w.includes('monitoring.example'));
  assert.equal(sygnal.length, 1);
  assert.ok(sygnal[0].endsWith(HEARTBEAT));
});

test('awaria bramki: kod 1 i sygnał /fail z opisem', () => {
  const r = uruchom({ ZDROWIE_URL: HEARTBEAT, ATRAPA_BRAMKA: 'zle' });
  assert.equal(r.kod, 1);
  assert.match(r.out, /bramka: brak 200/);
  const sygnal = r.wywolania.find((w) => w.includes('monitoring.example'));
  assert.ok(sygnal.endsWith(`${HEARTBEAT}/fail`), sygnal);
  assert.match(sygnal, /bramka/);
});

test('nieaktywna usługa, pełny dysk i kończący się certyfikat są zgłaszane razem', () => {
  const r = uruchom({ ZDROWIE_URL: `${HEARTBEAT}/`, ATRAPA_MARTWE: 'forms-gateway', ATRAPA_DYSK: '91', ATRAPA_CERT: 'zle', ZDROWIE_CERTY: 'revagy.pl' });
  assert.equal(r.kod, 1);
  assert.match(r.out, /usługa forms-gateway nieaktywna/);
  assert.match(r.out, /dysk \/ zajęty w 91%/);
  assert.match(r.out, /certyfikat revagy.pl wygasa w ciągu 21 dni/);
  assert.ok(r.wywolania.some((w) => w.endsWith(`${HEARTBEAT}/fail`)), 'adres z końcowym / nie dubluje ukośnika');
});

test('próg dysku: 79% przechodzi, 80% alarmuje', () => {
  assert.equal(uruchom({ ATRAPA_DYSK: '79' }).kod, 0);
  assert.equal(uruchom({ ATRAPA_DYSK: '80' }).kod, 1);
});

test('bez ZDROWIE_URL skrypt tylko wypisuje wynik i nic nie wysyła', () => {
  const r = uruchom({});
  assert.equal(r.kod, 0);
  assert.match(r.out, /brak ZDROWIE_URL/);
  assert.ok(!r.wywolania.some((w) => w.includes('heartbeat')));
});

test('nieudane wysłanie sygnału nie zmienia wyniku kontroli', () => {
  const r = uruchom({ ZDROWIE_URL: HEARTBEAT, ATRAPA_SYGNAL: 'zle' });
  assert.equal(r.kod, 0);
  assert.match(r.out, /nie udało się wysłać sygnału/);
});

test('skrypt nie wypisuje adresu heartbeatu i nie zawiera sekretów', () => {
  const r = uruchom({ ZDROWIE_URL: HEARTBEAT, ATRAPA_BRAMKA: 'zle' });
  assert.ok(!r.out.includes('ATRAPA'), r.out);
  const tresc = fs.readFileSync(SKRYPT, 'utf8');
  assert.doesNotMatch(tresc, /heartbeat\/[A-Za-z0-9]{8,}/);
  assert.doesNotMatch(tresc, /https:\/\/uptime\.betterstack\.com/);
});
