#!/usr/bin/env python3
"""Podgląd PR na podglad.revagy.pl (plan T-20261205-008 krok 7, karta T-20261206-002).

Model „serwer pobiera”: skrypt pyta GitHub, który otwarty PR ma etykietę „podglad”, pobiera artefakt wydania
z zielonego przebiegu CI tego PR (ten sam plik, który po scaleniu trafia na produkcję), sprawdza sumy
i przełącza dowiązanie <katalog>/current. CI nie ma dostępu do serwera. Bez PR z etykietą pokazuje stronę
„brak aktywnego podglądu”. Tylko biblioteka standardowa Pythona 3.

Ustawienia (zmienne środowiska, zwykle /etc/revagy-podglad.env, plik poza repozytorium):
  PODGLAD_TOKEN    token GitHub tylko do odczytu (fine-grained: Actions read, Pull requests read) — wymagany
  PODGLAD_REPO     właściciel/repozytorium — wymagany
  PODGLAD_KATALOG  domyślnie /var/www/podglad.revagy.pl
  PODGLAD_ETYKIETA domyślnie podglad
  PODGLAD_API      domyślnie https://api.github.com (testy podmieniają na atrapę)

Kody: 0 podgląd aktualny, przełączony albo wyłączony; 1 błąd (stan na dysku bez zmian).
Token nie trafia do logów ani na dysk.
"""
import hashlib
import io
import json
import os
import shutil
import sys
import tarfile
import tempfile
import urllib.error
import urllib.parse
import urllib.request
import zipfile

LIMIT_PACZKI = 300 * 1024 * 1024  # górna granica rozmiaru pobieranego artefaktu i paczki w nim
LIMIT_ROZPAKOWANIA = 1024 * 1024 * 1024  # górna granica sumy rozmiarów plików po rozpakowaniu (dziś ok. 10 MB paczki)
LIMIT_WPISOW = 20000  # górna granica liczby plików i katalogów w paczce
LIMIT_SUM = 64 * 1024  # górna granica rozmiaru SHA256SUMS
WORKFLOW_CI = "ci.yml"  # artefakt wydania bierzemy tylko z tego workflow
ZOSTAW_WYDAN = 2  # ile ostatnich katalogów podglądu zostaje na dysku


class Blad(Exception):
    pass


class _BezPrzekierowan(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


def _zadanie(url, token=None, przekierowania=True):
    naglowki = {"Accept": "application/vnd.github+json", "User-Agent": "revagy-podglad", "X-GitHub-Api-Version": "2022-11-28"}
    if token:
        naglowki["Authorization"] = "Bearer " + token
    req = urllib.request.Request(url, headers=naglowki)
    opener = urllib.request.build_opener() if przekierowania else urllib.request.build_opener(_BezPrzekierowan)
    return opener.open(req, timeout=60)


def api(cfg, sciezka):
    """Żądanie do API GitHub z tokenem. Przekierowania wyłączone: token nie może pójść pod inny adres
    (np. po zmianie nazwy repozytorium GitHub odpowiada 301; wtedy błąd, a PODGLAD_REPO trzeba poprawić)."""
    try:
        with _zadanie(cfg["api"] + sciezka, cfg["token"], przekierowania=False) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        raise Blad(f"GitHub API {sciezka.split('?')[0]}: kod {e.code}") from None
    except (urllib.error.URLError, TimeoutError, ValueError) as e:
        raise Blad(f"GitHub API {sciezka.split('?')[0]}: {type(e).__name__}") from None


def pobierz_artefakt(cfg, artefakt_id):
    """Pobiera zip artefaktu. GitHub odpowiada przekierowaniem na magazyn plików: drugie żądanie idzie bez tokenu."""
    url = f"{cfg['api']}/repos/{cfg['repo']}/actions/artifacts/{artefakt_id}/zip"
    try:
        try:
            r = _zadanie(url, cfg["token"], przekierowania=False)
        except urllib.error.HTTPError as e:
            if e.code not in (301, 302, 303, 307, 308) or not e.headers.get("Location"):
                raise Blad(f"pobranie artefaktu: kod {e.code}") from None
            r = _zadanie(e.headers["Location"])
        with r:
            dane = r.read(LIMIT_PACZKI + 1)
    except (urllib.error.URLError, TimeoutError) as e:
        raise Blad(f"pobranie artefaktu: {type(e).__name__}") from None
    if len(dane) > LIMIT_PACZKI:
        raise Blad("artefakt większy niż limit")
    return dane


def wybierz_pr(cfg):
    """Otwarty PR z etykietą, ostatnio zmieniony. PR z forka pomijamy. Zwraca {numer, sha} albo None."""
    q = urllib.parse.urlencode({"labels": cfg["etykieta"], "state": "open", "sort": "updated", "direction": "desc", "per_page": 20})
    for pozycja in api(cfg, f"/repos/{cfg['repo']}/issues?{q}"):
        if "pull_request" not in pozycja:
            continue
        pr = api(cfg, f"/repos/{cfg['repo']}/pulls/{int(pozycja['number'])}")
        repo_glowy = ((pr.get("head") or {}).get("repo") or {}).get("full_name", "")
        if repo_glowy.lower() != cfg["repo"].lower():
            print(f"podglad: PR {pozycja['number']} pochodzi z forka, pomijam")
            continue
        return {"numer": int(pr["number"]), "sha": str(pr["head"]["sha"])}
    return None


def znajdz_artefakt(cfg, sha):
    """Artefakt revagy-dist-* z zakończonego powodzeniem przebiegu workflow CI (.github/workflows/ci.yml,
    zdarzenie pull_request) dla commita sha z tego samego repozytorium. Inne workflow są pomijane."""
    q = urllib.parse.urlencode({"head_sha": sha, "event": "pull_request", "status": "success", "per_page": 20})
    przebiegi = api(cfg, f"/repos/{cfg['repo']}/actions/workflows/{WORKFLOW_CI}/runs?{q}").get("workflow_runs", [])
    for przebieg in przebiegi:
        repo_glowy = (przebieg.get("head_repository") or {}).get("full_name", "")
        if (
            przebieg.get("path") != f".github/workflows/{WORKFLOW_CI}"
            or przebieg.get("head_sha") != sha
            or przebieg.get("conclusion") != "success"
            or repo_glowy.lower() != cfg["repo"].lower()
        ):
            continue
        lista = api(cfg, f"/repos/{cfg['repo']}/actions/runs/{int(przebieg['id'])}/artifacts?per_page=100")
        for a in lista.get("artifacts", []):
            if str(a.get("name", "")).startswith("revagy-dist-") and not a.get("expired"):
                return int(a["id"])
    return None


def rozpakuj(dane_zip, cel):
    """Zip artefaktu → sprawdzenie SHA256SUMS → rozpakowanie paczki strony do katalogu cel."""
    try:
        z = zipfile.ZipFile(io.BytesIO(dane_zip))
    except zipfile.BadZipFile:
        raise Blad("artefakt nie jest plikiem zip") from None
    nazwy = z.namelist()
    if "SHA256SUMS" not in nazwy:
        raise Blad("artefakt bez pliku SHA256SUMS")
    if z.getinfo("SHA256SUMS").file_size > LIMIT_SUM:
        raise Blad("SHA256SUMS większy niż limit")
    sumy = {}
    for wiersz in z.read("SHA256SUMS").decode("utf-8").splitlines():
        czesci = wiersz.split()
        if len(czesci) == 2:
            sumy[czesci[1].lstrip("*")] = czesci[0]
    paczki = [n for n in nazwy if n.startswith("revagy-dist-") and n.endswith(".tar.gz") and "/" not in n]
    if len(paczki) != 1:
        raise Blad("artefakt powinien zawierać dokładnie jedną paczkę revagy-dist-*.tar.gz")
    if z.getinfo(paczki[0]).file_size > LIMIT_PACZKI:
        raise Blad("paczka w artefakcie większa niż limit")
    paczka = z.read(paczki[0])
    if sumy.get(paczki[0]) != hashlib.sha256(paczka).hexdigest():
        raise Blad("suma SHA-256 paczki nie zgadza się z SHA256SUMS")
    korzen = os.path.realpath(cel)
    with tarfile.open(fileobj=io.BytesIO(paczka), mode="r:gz") as t:
        # Spis paczki czytany po jednym wpisie, żeby limit liczby wpisów zadziałał przed zbudowaniem pełnej listy.
        wpisy, suma = [], 0
        for m in t:
            wpisy.append(m)
            suma += max(m.size, 0)
            if len(wpisy) > LIMIT_WPISOW:
                raise Blad("paczka ma więcej wpisów niż limit")
            if suma > LIMIT_ROZPAKOWANIA:
                raise Blad("paczka po rozpakowaniu większa niż limit")
        for m in wpisy:
            if not (m.isfile() or m.isdir()):
                raise Blad(f"paczka zawiera niedozwolony wpis: {m.name}")
            docelowy = os.path.realpath(os.path.join(korzen, m.name))
            if docelowy != korzen and not docelowy.startswith(korzen + os.sep):
                raise Blad(f"paczka wychodzi poza katalog: {m.name}")
        for m in wpisy:
            m.mode = 0o755 if m.isdir() else 0o644
            m.uid = m.gid = 0
            m.uname = m.gname = ""
            if hasattr(tarfile, "data_filter"):
                t.extract(m, korzen, set_attrs=False, filter="data")
            else:
                t.extract(m, korzen, set_attrs=False)
    if not os.path.isfile(os.path.join(korzen, "index.html")):
        raise Blad("paczka bez index.html")
    for sciezka_kat, katalogi, pliki in os.walk(korzen):
        os.chmod(sciezka_kat, 0o755)
        for p in pliki:
            os.chmod(os.path.join(sciezka_kat, p), 0o644)


STRONA_PUSTA = """<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Brak aktywnego podglądu</title></head>
<body style="font-family:system-ui,sans-serif;max-width:40rem;margin:15vh auto;padding:0 1.5rem;line-height:1.5">
<h1>Brak aktywnego podglądu</h1>
<p>Żaden otwarty PR nie ma etykiety „{etykieta}”. Nadaj ją PR-owi, który chcesz obejrzeć; podgląd pojawi się tu w ciągu kilku minut po zielonym CI.</p>
</body></html>
"""


def przelacz(katalog, nazwa):
    """Atomowe przełączenie dowiązania current → wydania/<nazwa>."""
    tymczasowe = os.path.join(katalog, ".current.nowe")
    if os.path.lexists(tymczasowe):
        os.remove(tymczasowe)
    os.symlink(os.path.join("wydania", nazwa), tymczasowe)
    os.replace(tymczasowe, os.path.join(katalog, "current"))


def aktualne(katalog):
    try:
        return os.path.basename(os.readlink(os.path.join(katalog, "current")))
    except OSError:
        return None


def posprzataj(katalog, zostaw):
    wydania = os.path.join(katalog, "wydania")
    wpisy = sorted((e for e in os.scandir(wydania) if e.is_dir(follow_symlinks=False)), key=lambda e: e.stat().st_mtime, reverse=True)
    zachowane = 0
    for e in wpisy:
        if e.name in zostaw or e.name == "pusty":
            continue
        zachowane += 1
        if zachowane >= ZOSTAW_WYDAN:
            shutil.rmtree(e.path, ignore_errors=True)


def main(env=os.environ):
    cfg = {
        "token": env.get("PODGLAD_TOKEN", ""),
        "repo": env.get("PODGLAD_REPO", ""),
        "katalog": env.get("PODGLAD_KATALOG", "/var/www/podglad.revagy.pl"),
        "etykieta": env.get("PODGLAD_ETYKIETA", "podglad"),
        "api": env.get("PODGLAD_API", "https://api.github.com").rstrip("/"),
    }
    if not cfg["token"] or cfg["repo"].count("/") != 1:
        print("podglad: brak PODGLAD_TOKEN albo PODGLAD_REPO (właściciel/repozytorium)", file=sys.stderr)
        return 1
    wydania = os.path.join(cfg["katalog"], "wydania")
    try:
        os.makedirs(wydania, exist_ok=True)
        pr = wybierz_pr(cfg)
        if pr is None:
            if aktualne(cfg["katalog"]) != "pusty":
                pusty = os.path.join(wydania, "pusty")
                os.makedirs(pusty, exist_ok=True)
                tresc = STRONA_PUSTA.format(etykieta=cfg["etykieta"])
                for plik in ("index.html", "404.html"):
                    with open(os.path.join(pusty, plik), "w", encoding="utf-8") as f:
                        f.write(tresc)
                with open(os.path.join(pusty, "_podglad.txt"), "w", encoding="utf-8") as f:
                    f.write("brak aktywnego podglądu\n")
                przelacz(cfg["katalog"], "pusty")
                print("podglad: brak PR z etykietą, pokazuję stronę „brak aktywnego podglądu”")
            posprzataj(cfg["katalog"], {"pusty"})
            return 0
        if not all(c in "0123456789abcdef" for c in pr["sha"]) or len(pr["sha"]) != 40:
            raise Blad("nieoczekiwany format SHA")
        nazwa = f"pr-{pr['numer']}-{pr['sha'][:12]}"
        if aktualne(cfg["katalog"]) == nazwa:
            return 0
        artefakt = znajdz_artefakt(cfg, pr["sha"])
        if artefakt is None:
            print(f"podglad: PR {pr['numer']} @ {pr['sha'][:7]} nie ma jeszcze zielonego CI z artefaktem; zostaje poprzedni stan")
            return 0
        dane = pobierz_artefakt(cfg, artefakt)
        roboczy = tempfile.mkdtemp(prefix=".nowe-", dir=wydania)
        try:
            rozpakuj(dane, roboczy)
            with open(os.path.join(roboczy, "_podglad.txt"), "w", encoding="utf-8") as f:
                f.write(f"PR {pr['numer']}\ncommit {pr['sha']}\n")
            os.chmod(os.path.join(roboczy, "_podglad.txt"), 0o644)
            docelowy = os.path.join(wydania, nazwa)
            if os.path.exists(docelowy):
                shutil.rmtree(docelowy)
            os.rename(roboczy, docelowy)
        except BaseException:
            shutil.rmtree(roboczy, ignore_errors=True)
            raise
        przelacz(cfg["katalog"], nazwa)
        posprzataj(cfg["katalog"], {nazwa})
        print(f"podglad: pokazuję PR {pr['numer']} @ {pr['sha'][:7]}")
        return 0
    except Blad as e:
        print(f"podglad: BŁĄD: {e}", file=sys.stderr)
        return 1
    except (OSError, KeyError, TypeError, ValueError, tarfile.TarError) as e:
        print(f"podglad: BŁĄD: {type(e).__name__}: {e}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
