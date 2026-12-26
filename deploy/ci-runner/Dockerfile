# Obraz testów RevAGY: jeden kontener = jeden job. Zawiera to, czego workflowy na maszynie GitHuba szukają w systemie
# albo instalują przez sudo. Node pobiera actions/setup-node (.nvmrc), Chromium `npx playwright install chromium`.
# Brak narzędzia ma dać błąd joba, więc nowe narzędzie w workflow dopisujemy też tutaj.
# Wersje Node (.nvmrc) i Playwrighta (package.json) pilnuje tools/tests/ci-runner.test.cjs.
ARG NODE_VERSION=26.15.1
FROM node:${NODE_VERSION}-bookworm-slim AS node

FROM ubuntu:24.04

ARG RUNNER_VERSION=2.339.1
# Z tej wersji bierze się lista bibliotek systemowych Chromium.
ARG PLAYWRIGHT_VERSION=1.66.0
ENV DEBIAN_FRONTEND=noninteractive LANG=C.UTF-8

# Node z oficjalnego obrazu: pakiet Ubuntu 24.04 (Node 18) jest za stary dla Playwrighta.
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/npm

RUN apt-get update -qq \
 && apt-get install -y -qq --no-install-recommends \
      ca-certificates curl ffmpeg file git jq libatomic1 libicu74 libkrb5-3 libnginx-mod-http-brotli-filter nginx \
      openssl pipx procps python3 rsync shellcheck tzdata unzip xz-utils zip zlib1g \
 && ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
 && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx \
 && npx --yes "playwright@${PLAYWRIGHT_VERSION}" install-deps chromium \
 && rm -rf /var/lib/apt/lists/* /root/.npm

RUN useradd --create-home --uid 1001 runner && install -d -o runner -g runner /home/runner/actions-runner
USER runner
WORKDIR /home/runner/actions-runner
RUN curl -fsSL -o runner.tgz \
      "https://github.com/actions/runner/releases/download/v${RUNNER_VERSION}/actions-runner-linux-x64-${RUNNER_VERSION}.tar.gz" \
 && tar xzf runner.tgz && rm runner.tgz

ENTRYPOINT ["./run.sh", "--jitconfig"]
