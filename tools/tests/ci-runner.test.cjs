'use strict';
/* deploy/ci-runner (karta T-20261225-040): launcher testów na serwerze. Atrapy docker, curl, df, mountpoint i sleep;
   flock i jq są prawdziwe. Test pilnuje, kiedy runner NIE może się zarejestrować i że działa jeden zestaw naraz. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { REPO } = require('./pomoc.cjs');

const KAT = path.join(REPO, 'deploy', 'ci-runner');
const czytaj = (plik) => fs.readFileSync(path.join(KAT, plik), 'utf8');
const sa = (nazwa) => spawnSync('sh', ['-c', `command -v ${nazwa}`]).status === 0;
const brak = process.platform !== 'linux' || !['bash', 'flock', 'jq'].every(sa);
const skip = brak && process.env.CI !== 'true' ? 'wymaga Linuksa z bash, flock i jq' : false;
const TOKEN = 'token-testowy-runnera';

const ATRAPY = {
  // Kontener joba żyje, dopóki nie zabije go `docker kill` albo nie minie JOB_KROKI obrotów.
  docker: `echo "docker $*" >> "$DZIENNIK"
case "$1" in
  info) echo /var/lib/docker ;;
  ps) [ -z "\${OBCY:-}" ] || echo abc123 ;;
  top) [ -z "\${PRACUJE:-}" ] || echo "1001 Runner.Worker spawnclient" ;;
  kill) touch "$KAT_TESTU/zabity" ;;
  run) case "$*" in *"--name revagy-ci-job"*)
      flock -n "$REVAGY_CI_LOCK" true && echo "BLOKADA-WOLNA" >> "$DZIENNIK" || echo "BLOKADA-ZAJETA" >> "$DZIENNIK"
      i=0; while [ $i -lt "\${JOB_KROKI:-3}" ] && [ ! -e "$KAT_TESTU/zabity" ]; do i=$((i+1)); /bin/sleep 0.05; done ;;
    esac ;;
esac`,
  curl: `echo "curl $*" >> "$DZIENNIK"
metoda=; url=; while [ $# -gt 0 ]; do case "$1" in
  -X) metoda="$2"; shift ;;
  --config) grep -q "Bearer ${TOKEN}" "$2" && echo "TOKEN-OK" >> "$DZIENNIK"; shift ;;
  https://*) url="$1" ;;
esac; shift; done
case "$metoda $url" in
  *generate-jitconfig) echo '{"runner":{"id":77},"encoded_jit_config":"KONFIGURACJA"}' ;;
  "DELETE "*/actions/runners/77) printf '%s' "\${USUN_KOD:-204}" ;;
  *"/actions/runs?status=queued"*) [ -z "\${API_PADA:-}" ] || exit 22; echo '{"workflow_runs":[{"id":5}]}' ;;
  *"/actions/runs?status=in_progress"*) echo '{"workflow_runs":[]}' ;;
  */actions/runs/5/jobs*) echo "{\\"jobs\\":[{\\"status\\":\\"\${JOB_STAN:-queued}\\",\\"labels\\":[\\"self-hosted\\",\\"\${JOB_ETYKIETA:-revagy-ci}\\"]}]}" ;;
  *) [ "\${REPO_ODP:-}" != blad ] || exit 22; printf '%s\\n' "\${REPO_ODP:-{\\"private\\":true\\}}" ;;
esac`,
  df: 'echo Avail; echo "${WOLNE_GB:-20}G"',
  mountpoint: 'exit 0',
  sleep: '/bin/sleep 0.02',
};

function srodowisko(env = {}) {
  const kat = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-ci-'));
  const bin = path.join(kat, 'bin');
  fs.mkdirSync(bin);
  for (const [nazwa, tresc] of Object.entries(ATRAPY)) fs.writeFileSync(path.join(bin, nazwa), `#!/bin/bash\n${tresc}\n`, { mode: 0o755 });
  fs.writeFileSync(path.join(kat, 'pat'), `${TOKEN}\n`);
  fs.writeFileSync(path.join(kat, 'blokada'), '', { mode: 0o444 });
  fs.writeFileSync(path.join(kat, 'meminfo'), `MemTotal: 8000000 kB\nMemAvailable:    ${(env.PAMIEC_MB || 5000) * 1024} kB\n`);
  const dziennik = path.join(kat, 'dziennik');
  fs.writeFileSync(dziennik, '');
  return {
    kat, dziennik: () => fs.readFileSync(dziennik, 'utf8'),
    env: {
      PATH: `${bin}:${process.env.PATH}`, KAT_TESTU: kat, DZIENNIK: dziennik, CREDENTIALS_DIRECTORY: kat, LC_ALL: 'C.UTF-8',
      REVAGY_CI_REPO: 'konto/repo', REVAGY_CI_LOCK: path.join(kat, 'blokada'), REVAGY_CI_MEMINFO: path.join(kat, 'meminfo'),
      REVAGY_CI_OBIEGI: '1', ...env,
    },
  };
}
function launcher(env) {
  const s = srodowisko(env);
  try {
    const r = spawnSync('bash', [path.join(KAT, 'launcher.sh')], { env: s.env, encoding: 'utf8', timeout: 20000 });
    return { kod: r.status, err: r.stderr, wyjscie: r.stdout + r.stderr, dziennik: s.dziennik() };
  } finally {
    fs.rmSync(s.kat, { recursive: true, force: true });
  }
}
const REJESTRACJA = /generate-jitconfig/;
const START = /docker run .*--name revagy-ci-job/;

test('launcher: czekający job w prywatnym repo dostaje jeden ograniczony kontener pod blokadą', { skip }, () => {
  const r = launcher();
  assert.equal(r.kod, 0, r.err);
  assert.match(r.err, /JOB_EXIT=0/);
  assert.match(r.dziennik, /BLOKADA-ZAJETA/);
  const start = r.dziennik.split('\n').find((l) => START.test(l));
  for (const opcja of ['--cpus 2', '--memory 3g', '--memory-swap 3g', '--oom-score-adj 1000', '--cap-drop ALL',
    '--security-opt no-new-privileges', '--pids-limit 2048', '--network revagy-ci', '--rm']) {
    assert.ok(start.includes(opcja), `brak ${opcja}: ${start}`);
  }
  assert.equal((start.match(/ -v /g) || []).length, 1, 'jedyne montowanie to dysk roboczy');
  assert.doesNotMatch(start, /docker\.sock|--privileged/);
});

test('launcher: token nie trafia do argumentów, kontenera ani dziennika', { skip }, () => {
  const r = launcher();
  assert.match(r.dziennik, /TOKEN-OK/);
  assert.doesNotMatch(r.dziennik + r.wyjscie, new RegExp(TOKEN));
});

for (const [nazwa, env, komunikat] of [
  ['repo publiczne', { REPO_ODP: '{"private":false}' }, /REPO_PUBLICZNE/],
  ['nieznana odpowiedź o repo', { REPO_ODP: '{}' }, /REPO_PUBLICZNE/],
  ['błąd API przy sprawdzaniu repo', { REPO_ODP: 'blad' }, /REPO_PUBLICZNE/],
  ['mało pamięci', { PAMIEC_MB: 4000 }, /MEM_LOW/],
  ['mało miejsca', { WOLNE_GB: '14' }, /DISK_LOW/],
  ['test LUK-kono-os bez wspólnej blokady', { OBCY: '1' }, /OBCY_TEST/],
  ['błąd odczytu kolejki', { API_PADA: '1' }, /KOLEJKA_FAIL/],
  ['nic nie czeka', { JOB_STAN: 'completed' }, null],
  ['czeka job dla innej maszyny', { JOB_ETYKIETA: 'ubuntu-latest' }, null],
]) {
  test(`launcher: ${nazwa} = brak rejestracji runnera`, { skip }, () => {
    const r = launcher(env);
    assert.equal(r.kod, 0, r.err);
    assert.doesNotMatch(r.dziennik, REJESTRACJA);
    assert.doesNotMatch(r.dziennik, START);
    if (komunikat) assert.match(r.err, komunikat);
  });
}

test('launcher: runner bez joba wyrejestrowuje się i zwalnia blokadę, pracującego nie rusza', { skip }, () => {
  const bez = launcher({ REVAGY_CI_MAX_BEZCZYNNY_S: '0', JOB_KROKI: '200' });
  assert.match(bez.err, /BEZ_JOBA/);
  assert.ok(bez.dziennik.indexOf('DELETE') < bez.dziennik.indexOf('docker kill'), 'najpierw wyrejestrowanie');
  const praca = launcher({ REVAGY_CI_MAX_BEZCZYNNY_S: '0', JOB_KROKI: '6', PRACUJE: '1' });
  assert.doesNotMatch(praca.dziennik, /DELETE|docker kill/);
  const odmowa = launcher({ REVAGY_CI_MAX_BEZCZYNNY_S: '0', JOB_KROKI: '6', USUN_KOD: '422' });
  assert.match(odmowa.dziennik, /DELETE/);
  assert.doesNotMatch(odmowa.dziennik, /docker kill/);
});

test('launcher: spadek miejsca w trakcie joba przerywa test', { skip }, () => {
  const r = launcher({ REVAGY_CI_KILL_FREE_GB: '21', JOB_KROKI: '200' });
  assert.match(r.err, /ZASOBY_KILL/);
  assert.match(r.dziennik, /docker kill revagy-ci-job/);
});

test('launcher: czeka na blokadę trzymaną przez inny zestaw testów', { skip }, async () => {
  const s = srodowisko();
  try {
    const obcy = spawn('flock', [s.env.REVAGY_CI_LOCK, '/bin/sleep', '1.5'], { stdio: 'ignore' });
    const koniecObcego = new Promise((ok) => obcy.on('exit', ok));
    await new Promise((ok) => setTimeout(ok, 300));
    const nasz = spawn('bash', [path.join(KAT, 'launcher.sh')], { env: s.env, stdio: 'ignore' });
    const koniecNaszego = new Promise((ok) => nasz.on('exit', ok));
    await new Promise((ok) => setTimeout(ok, 700));
    assert.doesNotMatch(s.dziennik(), REJESTRACJA, 'rejestracja mimo cudzej blokady');
    await koniecObcego;
    assert.equal(await koniecNaszego, 0);
    assert.match(s.dziennik(), START);
  } finally {
    fs.rmSync(s.kat, { recursive: true, force: true });
  }
});

test('blokada.sh: powtórzone uruchomienie zostawia ten sam plik', { skip }, () => {
  const kat = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-blokada-'));
  try {
    const plik = path.join(kat, 'wspolne', 'blokada');
    const uruchom = () => spawnSync('bash', [path.join(KAT, 'blokada.sh')], { env: { PATH: process.env.PATH, REVAGY_CI_LOCK: plik } });
    assert.equal(uruchom().status, 0);
    const { ino } = fs.statSync(plik);
    assert.equal(uruchom().status, 0);
    assert.equal(fs.statSync(plik).ino, ino);
  } finally {
    fs.rmSync(kat, { recursive: true, force: true });
  }
});

test('runner: sieć odcięta od serwera, obraz zgodny z package.json, unit czyta token przez LoadCredential', () => {
  const zapora = czytaj('firewall.sh');
  for (const siec of ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '169.254.0.0/16']) assert.ok(zapora.includes(siec), siec);
  assert.match(zapora, /iptables -I INPUT -s "\$SUBNET" -j DROP/);
  const { devDependencies } = JSON.parse(fs.readFileSync(path.join(REPO, 'package.json'), 'utf8'));
  assert.ok(czytaj('Dockerfile').includes(`ARG PLAYWRIGHT_VERSION=${devDependencies.playwright}\n`), 'wersja Playwrighta w obrazie');
  assert.ok(czytaj('Dockerfile').includes(`ARG NODE_VERSION=${fs.readFileSync(path.join(REPO, '.nvmrc'), 'utf8').trim()}\n`), 'wersja Node w obrazie');
  assert.match(czytaj('revagy-ci.service'), /^LoadCredential=pat:\/etc\/revagy-ci\/pat$/m);
});
