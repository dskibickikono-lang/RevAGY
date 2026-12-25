#!/usr/bin/env bash
# Sieć `revagy-ci`: kontener testów ma internet (npm, GitHub), ale nie ma dostępu do serwera, sieci prywatnych
# ani adresu metadanych. Uruchamia root (ExecStartPre=+), można powtarzać.
set -euo pipefail
NET=revagy-ci
SUBNET=172.31.251.0/24
CHAIN=REVAGY-CI
docker network inspect "$NET" >/dev/null 2>&1 || docker network create --subnet "$SUBNET" "$NET" >/dev/null
iptables -N "$CHAIN" 2>/dev/null || iptables -F "$CHAIN"
iptables -A "$CHAIN" -m conntrack --ctstate ESTABLISHED,RELATED -j RETURN
for cel in 10.0.0.0/8 172.16.0.0/12 192.168.0.0/16 169.254.0.0/16 100.64.0.0/10 127.0.0.0/8; do
  iptables -A "$CHAIN" -d "$cel" -j DROP
done
iptables -C DOCKER-USER -s "$SUBNET" -j "$CHAIN" 2>/dev/null || iptables -I DOCKER-USER -s "$SUBNET" -j "$CHAIN"
# Ruch do samego serwera (publiczny adres i bramka mostu) idzie łańcuchem INPUT. DNS obsługuje Docker wewnątrz kontenera.
iptables -C INPUT -s "$SUBNET" -j DROP 2>/dev/null || iptables -I INPUT -s "$SUBNET" -j DROP
