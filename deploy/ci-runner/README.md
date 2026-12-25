# Testy RevAGY na własnym serwerze (runner `revagy-ci`)

Pliki do uruchamiania testów GitHub Actions na `skibiai`, obok strony. **Nic nie jest zainstalowane.** Instalacja, token,
zmiana zmiennej i widoczności repo wymagają osobnych zgód właściciela.

**Runnera nie wolno podłączać, dopóki repo jest publiczne:** PR z forka uruchomiłby obcy kod na serwerze ze stroną.
Launcher pyta GitHuba przed każdą rejestracją i odmawia, jeśli odpowiedź jest inna niż `private: true`.

| Plik | Co robi |
|---|---|
| `launcher.sh` | Pętla: czeka job → zasoby → blokada → repo prywatne → jeden kontener na jeden job. |
| `blokada.sh` | Plik `/var/lib/ci-jeden-naraz/blokada`, wspólny z testami LUK-kono-os. |
| `firewall.sh` | Sieć `revagy-ci`: internet tak, serwer, sieci prywatne i adres metadanych nie. |
| `workdisk.sh` | Dysk roboczy joba, najwyżej 6 GB (`/var/lib/revagy-ci/work.img`). |
| `Dockerfile` | Narzędzia, których workflowy szukają w systemie. Node i Chromium pobiera job. |
| `revagy-ci.service` | Usługa launchera i limity. |
| `revagy-ci-rebuild.{service,timer}` | Przebudowa obrazu w niedziele o 05:30. |

## Co chroni stronę

- Job ma najwyżej 2 CPU i 3 GB pamięci, niższy priorytet procesora i `oom-score-adj 1000`: gdy zabraknie pamięci, jądro
  zabija test, a nie stronę, Matomo ani formularz.
- Start tylko przy co najmniej 15 GB wolnego dysku i 4 GB dostępnej pamięci. Przerwanie joba poniżej 8 GB dysku albo
  512 MB pamięci.
- Jeden zestaw naraz: blokada `flock` wspólna z runnerem LUK-kono-os. Gdy tamten działa bez blokady, ten nie startuje.
- Kontener bez uprawnień administratora, bez gniazda Dockera i bez wspólnego cache między jobami.
- Blokada nie obejmuje bramki `tools/ci_local` z LUK-kono-os ani przebudowy obrazów. Tam chronią progi zasobów.

Konto `revagy-ci` należy do grupy `docker`, czyli ma uprawnienia równoważne administratorowi. Nie ma powłoki ani klucza SSH
i służy tylko tej usłudze.

## Komunikaty w dzienniku (`journalctl -u revagy-ci`)

`REPO_PUBLICZNE` repo nie jest prywatne; `DISK_LOW`, `MEM_LOW` za mało zasobów, próba za 5 min; `BLOKADA` od 15 min trwa
inny zestaw; `OBCY_TEST` testy LUK-kono-os działają bez wspólnej blokady; `KOLEJKA_FAIL`, `JIT_FAIL` token albo sieć;
`ZASOBY_KILL` job przerwany; `BEZ_JOBA` runner nic nie dostał i się wyrejestrował; `JOB_EXIT` koniec joba.

Bezczynnego runnera nie widać w ustawieniach GitHuba. To poprawny stan: rejestruje się dopiero, gdy czeka job.

## Warunki przed instalacją

1. Zgoda właściciela na SSH i instalację.
2. Repo jest prywatne. Pierwsza próba idzie na prywatnej kopii (`REVAGY_CI_REPO` w usłudze).
3. Runner LUK-kono-os ma włączone `KONO_CI_LOCK=/var/lib/ci-jeden-naraz/blokada` (jego README).
4. Settings → Actions → General: workflowy z PR-ów z forków wyłączone.
5. Właściciel tworzy token fine-grained tylko dla tego repo: „Administration: write” i „Actions: read”, ważny 90 dni.
6. `ARG RUNNER_VERSION` porównany z github.com/actions/runner/releases: GitHub odrzuca wersje starsze niż 30 dni od
   nowego wydania.

## Instalacja

```bash
nproc; free -m; df -h /; ip -4 route | grep 172.31.251 || echo "podsieć wolna"
sudo useradd --system --create-home --shell /usr/sbin/nologin revagy-ci && sudo usermod -aG docker revagy-ci
sudo install -d -m 0755 /opt/revagy-ci-runner && sudo cp deploy/ci-runner/* /opt/revagy-ci-runner/
sudo install -d -m 0700 /etc/revagy-ci      # właściciel zapisuje token: /etc/revagy-ci/pat, root:root, 0400
sudo -u revagy-ci docker build --label revagy-ci=1 -t revagy-ci-runner:latest /opt/revagy-ci-runner
sudo cp /opt/revagy-ci-runner/revagy-ci*.service /opt/revagy-ci-runner/revagy-ci-rebuild.timer /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now revagy-ci.service revagy-ci-rebuild.timer
```

Sprawdzenie izolacji: `docker run --rm --network revagy-ci --entrypoint curl revagy-ci-runner:latest -m 5 http://<publiczny
adres serwera>` oraz `http://169.254.169.254` mają skończyć się przekroczeniem czasu, a `-sI https://github.com` ma działać.
Potem zmienna repo `REVAGY_CI_RUNNER=self` i uruchomienie `CI` ręcznie.

## Wycofanie

1. Zmienna `REVAGY_CI_RUNNER`: usuń. Testy wracają na maszyny GitHuba.
2. `sudo systemctl disable --now revagy-ci.service revagy-ci-rebuild.timer` i usunięcie runnera w ustawieniach GitHuba.
3. **Dopiero potem** repo można ustawić jako publiczne. Odwrotna kolejność wystawia serwer na kod z forków.
4. Sprzątanie: `docker network rm revagy-ci`, `docker image rm revagy-ci-runner:latest`, `sudo umount /var/lib/revagy-ci/work`,
   reguły iptables dla `172.31.251.0/24`, katalogi `/opt/revagy-ci-runner` i `/etc/revagy-ci`. Pliku blokady nie usuwaj,
   jeśli używa go runner LUK-kono-os.
