#!/usr/bin/env bash
# Dysk roboczy joba o stałym maksymalnym rozmiarze: rzadki plik ext4 montowany przez loop. Zajmuje tyle, ile job
# naprawdę zapisał, nigdy ponad REVAGY_CI_WORK_SIZE. Uruchamia root (ExecStartPre=+), można powtarzać.
set -euo pipefail
SIZE="${REVAGY_CI_WORK_SIZE:-6G}"
DIR=/var/lib/revagy-ci
IMG="$DIR/work.img"
MNT="$DIR/work"
RUNNER_UID=1001   # użytkownik `runner` z Dockerfile

install -d -m 0755 "$DIR" "$MNT"
if mountpoint -q "$MNT"; then exit 0; fi
if [ ! -f "$IMG" ]; then
  truncate -s "$SIZE" "$IMG"
  mkfs.ext4 -q -F -m 0 -L revagy-ci "$IMG"
fi
mount -o loop,discard,nodev,nosuid "$IMG" "$MNT"
# lost+found (root 0700) zablokowałby czyszczenie katalogu kontem runnera.
if [ -d "$MNT/lost+found" ]; then rmdir "${MNT:?}/lost+found"; fi
chown "$RUNNER_UID:$RUNNER_UID" "$MNT"
chmod 0750 "$MNT"
