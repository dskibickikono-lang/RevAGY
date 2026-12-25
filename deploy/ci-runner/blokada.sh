#!/usr/bin/env bash
# Plik wspólnej blokady „jeden zestaw testów naraz” dla runnerów RevAGY i LUK-kono-os (flock, tylko odczyt).
# Uruchamia root (ExecStartPre=+). Istniejącego pliku nie podmienia: nowy plik to inna blokada.
set -euo pipefail
LOCK="${REVAGY_CI_LOCK:-/var/lib/ci-jeden-naraz/blokada}"
install -d -m 0755 "$(dirname "$LOCK")"
touch "$LOCK"
chmod 0444 "$LOCK"
