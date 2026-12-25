#!/bin/sh
# Pobiera wskazane commity albo gałęzie z origin, z logowaniem tokenem joba (GH_TOKEN).
# Checkout w CI działa z persist-credentials: false (#87), więc zwykłe pobranie nie działa w prywatnym repo.
# Token idzie przez środowisko (GIT_CONFIG_*): nie trafia do .git/config ani do listy procesów.
# Użycie: GH_TOKEN=… sh tools/ci/pobierz-commit.sh <sha|gałąź>…
set -eu
if [ "$#" -eq 0 ]; then echo "Użycie: GH_TOKEN=… sh tools/ci/pobierz-commit.sh <sha|gałąź>…" >&2; exit 2; fi
if [ -z "${GH_TOKEN:-}" ]; then echo "pobierz-commit: brak GH_TOKEN" >&2; exit 2; fi
GIT_CONFIG_COUNT=1
GIT_CONFIG_KEY_0="http.${GITHUB_SERVER_URL:-https://github.com}/.extraheader"
GIT_CONFIG_VALUE_0="AUTHORIZATION: basic $(printf 'x-access-token:%s' "$GH_TOKEN" | base64 | tr -d '\n')"
export GIT_CONFIG_COUNT GIT_CONFIG_KEY_0 GIT_CONFIG_VALUE_0
exec git fetch --no-tags --depth=1 origin "$@"
