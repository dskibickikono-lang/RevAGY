#!/usr/bin/env bash
# Launcher runnera testów RevAGY (revagy-ci.service, konto `revagy-ci`). Pętla: czy czeka job → zasoby → wspólna
# blokada „jeden zestaw naraz” → czy repo jest prywatne → konfiguracja JIT → jeden kontener na jeden job → następny.
# Runner rejestruje się w GitHubie dopiero, gdy job czeka, więc bezczynny nie trzyma blokady ani pamięci.
# Token czyta z $CREDENTIALS_DIRECTORY/pat (systemd LoadCredential=). Do kontenera idzie tylko jednorazowa
# konfiguracja JIT. Opis, instalacja i wycofanie: deploy/ci-runner/README.md.
set -euo pipefail

REPO="${REVAGY_CI_REPO:?ustaw REVAGY_CI_REPO (właściciel/repo)}"
IMAGE="${REVAGY_CI_IMAGE:-revagy-ci-runner:latest}"
CPUS="${REVAGY_CI_CPUS:-2}"
MEMORY="${REVAGY_CI_MEMORY:-3g}"
MIN_FREE_GB="${REVAGY_CI_MIN_FREE_GB:-15}"      # start joba
KILL_FREE_GB="${REVAGY_CI_KILL_FREE_GB:-8}"     # przerwanie joba
MIN_MEM_MB="${REVAGY_CI_MIN_MEM_MB:-4096}"      # start joba
KILL_MEM_MB="${REVAGY_CI_KILL_MEM_MB:-512}"     # przerwanie joba
MAX_BEZCZYNNY_S="${REVAGY_CI_MAX_BEZCZYNNY_S:-120}"
LOCK="${REVAGY_CI_LOCK:-/var/lib/ci-jeden-naraz/blokada}"
MEMINFO="${REVAGY_CI_MEMINFO:-/proc/meminfo}"
WORK_HOST="${REVAGY_CI_WORK:-/var/lib/revagy-ci/work}"   # montuje workdisk.sh
OBIEGI="${REVAGY_CI_OBIEGI:-0}"                 # 0 = bez końca; liczba obiegów tylko dla testów
WORK_CT=/home/runner/actions-runner/_work
LABEL=revagy-ci
JOB=revagy-ci-job
OBCY_JOB=kono-ci-job                            # kontener testów LUK-kono-os
PAT_FILE="${CREDENTIALS_DIRECTORY:?brak CREDENTIALS_DIRECTORY (uruchamiaj przez systemd)}/pat"
API=https://api.github.com

log() { echo "$*" >&2; }

api() {  # api <metoda> <ścieżka> [opcje curl]; token w pliku konfiguracji, nie w argumentach (widać je w `ps`)
  local metoda="$1" sciezka="$2"; shift 2
  curl -sS --max-time 30 -X "$metoda" \
    --config <(printf 'header = "Authorization: Bearer %s"\n' "$(cat "$PAT_FILE")") \
    -H "Accept: application/vnd.github+json" -H "X-GitHub-Api-Version: 2022-11-28" "$@" "$API$sciezka"
}

czeka_job() {  # 0 = czeka job z etykietą revagy-ci, 1 = nic nie czeka, 2 = błąd API
  local stan przebiegi id joby
  for stan in queued in_progress; do
    przebiegi="$(api GET "/repos/$REPO/actions/runs?status=$stan&per_page=100" -f | jq -r '.workflow_runs[].id')" || return 2
    for id in $przebiegi; do
      joby="$(api GET "/repos/$REPO/actions/runs/$id/jobs?per_page=100" -f \
        | jq -r --arg l "$LABEL" '[.jobs[] | select(.status == "queued" and (.labels | index($l)))] | length')" || return 2
      if [ "$joby" -gt 0 ]; then return 0; fi
    done
  done
  return 1
}

prywatne() {  # tylko jednoznaczne `private: true`; błąd API albo inna odpowiedź = nie
  api GET "/repos/$REPO" -f | jq -e '.private == true' >/dev/null
}

wolne_gb() { df --output=avail -BG "$DOCKER_ROOT" | tail -n 1 | tr -dc '0-9'; }
wolna_pamiec_mb() { awk '/^MemAvailable:/ { print int($2 / 1024) }' "$MEMINFO"; }

zasoby() {
  local gb mb
  gb="$(wolne_gb)"; mb="$(wolna_pamiec_mb)"
  if [ "${gb:-0}" -lt "$MIN_FREE_GB" ]; then log "DISK_LOW: wolne ${gb:-?} GB < $MIN_FREE_GB GB"; return 1; fi
  if [ "${mb:-0}" -lt "$MIN_MEM_MB" ]; then log "MEM_LOW: dostępne ${mb:-?} MB < $MIN_MEM_MB MB"; return 1; fi
}

wyczysc() {  # pliki należą do uid 1001 z kontenera, więc kasuje je kontener z tego samego obrazu
  docker run --rm --network none --cap-drop ALL --security-opt no-new-privileges --memory 256m \
    -v "$WORK_HOST:$WORK_CT" --entrypoint bash "$IMAGE" \
    -c "find $WORK_CT -mindepth 1 -delete && mkdir -p $WORK_CT/_tmp"
}

pilnuj() {  # pilnuj <pid docker run> <id runnera>: miejsce, pamięć i runner, który nie dostał joba
  local pid="$1" runner="$2" start="$SECONDS" zajety=0 gb mb kod
  while kill -0 "$pid" 2>/dev/null; do
    sleep 10
    gb="$(wolne_gb)"; mb="$(wolna_pamiec_mb)"
    if [ "${gb:-0}" -lt "$KILL_FREE_GB" ] || [ "${mb:-0}" -lt "$KILL_MEM_MB" ]; then
      log "ZASOBY_KILL: wolne ${gb:-?} GB, dostępne ${mb:-?} MB - przerywam job (na GitHubie: failure)"
      docker kill "$JOB" >/dev/null 2>&1 || true
      continue
    fi
    if [ "$zajety" = 1 ]; then continue; fi
    if docker top "$JOB" 2>/dev/null | grep 'Runner\.Worker' >/dev/null; then zajety=1; continue; fi
    if [ $((SECONDS - start)) -lt "$MAX_BEZCZYNNY_S" ]; then continue; fi
    # Job wziął ktoś inny albo go anulowano. Najpierw wyrejestrowanie: po 204 runner nie dostanie już joba.
    kod="$(api DELETE "/repos/$REPO/actions/runners/$runner" -o /dev/null -w '%{http_code}' || true)"
    if [ "$kod" = 204 ]; then
      log "BEZ_JOBA: runner czekał ${MAX_BEZCZYNNY_S} s, zwalniam blokadę"
      docker kill "$JOB" >/dev/null 2>&1 || true
    fi
  done
}

jeden_job() {  # wołane z trzymaną blokadą
  local obcy jit runner konfiguracja nazwa pid rc
  # Test LUK-kono-os działający mimo naszej blokady = tamten launcher jej nie używa. Nie startujemy obok niego.
  obcy="$(docker ps -q --filter "name=^${OBCY_JOB}\$")" || { log "DOCKER_FAIL: nie można odczytać kontenerów"; return 1; }
  if [ -n "$obcy" ]; then log "OBCY_TEST: działa $OBCY_JOB bez wspólnej blokady (KONO_CI_LOCK) - nie startuję"; return 1; fi
  zasoby || return 1
  docker rm -f "$JOB" >/dev/null 2>&1 || true
  wyczysc || { log "WORKDIR_CLEAN_FAIL"; return 1; }
  if ! prywatne; then log "REPO_PUBLICZNE: GitHub nie potwierdził, że $REPO jest prywatne - nie rejestruję runnera"; return 1; fi
  nazwa="$LABEL-$(date -u +%Y%m%dT%H%M%S)"
  if ! jit="$(api POST "/repos/$REPO/actions/runners/generate-jitconfig" -f \
      -d "{\"name\":\"$nazwa\",\"runner_group_id\":1,\"labels\":[\"self-hosted\",\"linux\",\"x64\",\"$LABEL\"],\"work_folder\":\"_work\"}" \
      | jq -er '"\(.runner.id) \(.encoded_jit_config)"')"; then
    log "JIT_FAIL: brak konfiguracji JIT (token wygasł albo brak sieci)"; return 1
  fi
  runner="${jit%% *}"; konfiguracja="${jit#* }"
  # Jedyne montowanie z hosta: dysk roboczy o stałym rozmiarze. Nie ma wspólnego cache, więc job nie zostawia śladów.
  docker run --rm --name "$JOB" --network "$LABEL" \
    --cpus "$CPUS" --cpu-shares 256 --memory "$MEMORY" --memory-swap "$MEMORY" --shm-size 512m \
    --pids-limit 2048 --oom-score-adj 1000 --cap-drop ALL --security-opt no-new-privileges \
    -v "$WORK_HOST:$WORK_CT" -e TMPDIR="$WORK_CT/_tmp" \
    "$IMAGE" "$konfiguracja" >&2 &
  pid=$!
  pilnuj "$pid" "$runner"
  wait "$pid" && rc=0 || rc=$?
  log "JOB_EXIT=$rc"
  wyczysc || log "WORKDIR_CLEAN_FAIL po jobie"
}

DOCKER_ROOT="$(docker info -f '{{.DockerRootDir}}')"
mountpoint -q "$WORK_HOST" || { log "WORKDISK_FAIL: $WORK_HOST nie jest zamontowany (workdisk.sh)"; exit 1; }
[ -r "$LOCK" ] || { log "LOCK_FAIL: brak pliku blokady $LOCK (blokada.sh)"; exit 1; }

n=0
while true; do
  if [ "$OBIEGI" -gt 0 ] && [ "$n" -ge "$OBIEGI" ]; then exit 0; fi
  n=$((n + 1))
  czeka_job && rc=0 || rc=$?
  if [ "$rc" = 1 ]; then sleep 30; continue; fi
  if [ "$rc" != 0 ]; then log "KOLEJKA_FAIL: nie można odczytać kolejki jobów (token, uprawnienie Actions: read, sieć)"; sleep 60; continue; fi
  if ! zasoby; then sleep 300; continue; fi
  exec 9<"$LOCK"
  # Czekanie na blokadę daje zmianę: po każdym jobie wchodzi ten, kto już czeka.
  if ! flock -w 900 9; then log "BLOKADA: od 15 min trwa inny zestaw testów"; exec 9<&-; continue; fi
  jeden_job && rc=0 || rc=$?
  exec 9<&-
  if [ "$rc" = 0 ]; then sleep 2; else sleep 300; fi
done
