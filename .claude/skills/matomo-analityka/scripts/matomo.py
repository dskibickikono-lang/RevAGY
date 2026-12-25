#!/usr/bin/env python3
"""Odczyt raportów Matomo (stats.revagy.pl) przez Reporting API. Tylko odczyt.

Sekrety bierze w czasie działania z pliku .env w katalogu repo (albo ze zmiennych środowiska):
  MATOMO_API_KEY         token_auth (wymagany)
  MATOMO_BASIC_USER      login do bramki nginx „REVAGY statystyki” (opcjonalny, zbędny po wgraniu T-20261224-010)
  MATOMO_BASIC_PASSWORD  hasło do tej bramki
  MATOMO_URL             opcjonalnie, domyślnie https://stats.revagy.pl/
  MATOMO_SITE_ID         opcjonalnie, domyślnie 1

Żadna wartość sekretu nie trafia na ekran, do plików ani do komunikatów błędów.

Użycie:
  python matomo.py sprawdz
  python matomo.py raport [--dni 30] [--json]
  python matomo.py api Metoda.get [klucz=wartosc ...]
      np. api Actions.getPageUrls period=range date=last30 flat=1 filter_limit=20
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

DOMYSLNY_URL = "https://stats.revagy.pl/"
# Tylko metody odczytu: Moduł.get… oraz kilka jawnie dozwolonych. Nic, co zmienia dane w Matomo.
WZOR_ODCZYTU = re.compile(r"^[A-Z][A-Za-z]+\.get[A-Za-z]*$")
DOZWOLONE_DODATKOWO: set[str] = set()


def znajdz_env() -> Path | None:
    for katalog in [Path.cwd(), *Path.cwd().parents, *Path(__file__).resolve().parents]:
        kandydat = katalog / ".env"
        if kandydat.is_file() and (katalog / "package.json").is_file():
            return kandydat
    return None


def wczytaj_konfiguracje() -> dict[str, str]:
    konf: dict[str, str] = {}
    sciezka = znajdz_env()
    if sciezka:
        for linia in sciezka.read_text(encoding="utf-8").splitlines():
            m = re.match(r"^\s*(?:export\s+)?([A-Za-z_]\w*)\s*=\s*(.*)\s*$", linia)
            if m:
                konf[m.group(1)] = m.group(2).strip().strip('"').strip("'")
    for klucz in ("MATOMO_API_KEY", "MATOMO_BASIC_USER", "MATOMO_BASIC_PASSWORD", "MATOMO_URL", "MATOMO_SITE_ID"):
        if os.environ.get(klucz):
            konf[klucz] = os.environ[klucz]
    return konf


class BladMatomo(Exception):
    pass


class Klient:
    def __init__(self, konf: dict[str, str]):
        self.token = konf.get("MATOMO_API_KEY", "")
        if not self.token:
            raise BladMatomo("Brak MATOMO_API_KEY w .env.")
        self.url = konf.get("MATOMO_URL", DOMYSLNY_URL).rstrip("/") + "/index.php?module=API"  # w adresie, bo nginx limituje POST bez module=API jak logowanie
        self.id_site = konf.get("MATOMO_SITE_ID", "1")
        self.naglowki = {"User-Agent": "revagy-matomo-skill/1.0", "Accept": "application/json"}
        uzytkownik, haslo = konf.get("MATOMO_BASIC_USER", ""), konf.get("MATOMO_BASIC_PASSWORD", "")
        self.ma_basic = bool(uzytkownik and haslo)
        if self.ma_basic:
            para = base64.b64encode(f"{uzytkownik}:{haslo}".encode()).decode()
            self.naglowki["Authorization"] = f"Basic {para}"
        self._sekrety = [s for s in (self.token, haslo) if s]

    def _ocenzuruj(self, tekst: str) -> str:
        for s in self._sekrety:
            tekst = tekst.replace(s, "***")
        return tekst

    def wywolaj(self, metoda: str, **parametry) -> object:
        if not (WZOR_ODCZYTU.match(metoda) or metoda in DOZWOLONE_DODATKOWO):
            raise BladMatomo(f"Odrzucono {metoda}: skill wykonuje tylko metody odczytu (Moduł.get…).")
        dane = {"module": "API", "method": metoda, "format": "JSON", "idSite": self.id_site, "format_metrics": "0"}
        dane.update({k: str(v) for k, v in parametry.items() if v is not None})
        dane["token_auth"] = self.token  # zawsze w treści POST, nigdy w adresie
        zadanie = urllib.request.Request(self.url, data=urllib.parse.urlencode(dane).encode(), headers=self.naglowki)
        try:
            with urllib.request.urlopen(zadanie, timeout=60) as odp:
                tresc = odp.read().decode("utf-8")
        except urllib.error.HTTPError as e:
            if e.code == 401 and e.headers.get("WWW-Authenticate", "").lower().startswith("basic"):
                powod = "brak MATOMO_BASIC_USER/MATOMO_BASIC_PASSWORD w .env" if not self.ma_basic else "złe dane bramki"
                raise BladMatomo(f"HTTP 401 z bramki nginx przed Matomo ({powod}).") from None
            raise BladMatomo(f"HTTP {e.code} dla {metoda}.") from None
        except urllib.error.URLError as e:
            raise BladMatomo(self._ocenzuruj(f"Brak połączenia: {e.reason}")) from None
        try:
            wynik = json.loads(tresc)
        except json.JSONDecodeError:
            raise BladMatomo(f"Odpowiedź nie jest JSON (metoda {metoda}).") from None
        if isinstance(wynik, dict) and wynik.get("result") == "error":
            raise BladMatomo(self._ocenzuruj(f"Matomo: {wynik.get('message', 'błąd')}"))
        return wynik


def zakres(dni: int) -> dict[str, str]:
    # previousN = N pełnych dni przed dzisiaj (bez niepełnego dnia bieżącego)
    return {"period": "range", "date": f"previous{dni}"}


def wiersze(dane, limit=10):
    return dane[:limit] if isinstance(dane, list) else []


def raport(klient: Klient, dni: int) -> dict:
    z = zakres(dni)
    poprzedni = {"period": "range", "date": f"previous{dni * 2}"}
    lista = lambda **p: {"filter_limit": 15, "flat": 1, **z, **p}  # noqa: E731
    r = {
        "zakres": z,
        "podsumowanie": klient.wywolaj("VisitsSummary.get", **z),
        "podsumowanie_2x_okres": klient.wywolaj("VisitsSummary.get", **poprzedni),
        "kanaly": klient.wywolaj("Referrers.getReferrerType", **z),
        "wyszukiwarki": klient.wywolaj("Referrers.getSearchEngines", **lista()),
        "slowa_kluczowe": klient.wywolaj("Referrers.getKeywords", **lista()),
        "strony_www": klient.wywolaj("Referrers.getWebsites", **lista()),
        "kampanie": klient.wywolaj("Referrers.getCampaigns", **lista()),
        "strony": klient.wywolaj("Actions.getPageUrls", **lista()),
        "wejscia": klient.wywolaj("Actions.getEntryPageUrls", **lista()),
        "wyjscia": klient.wywolaj("Actions.getExitPageUrls", **lista()),
        "linki_wychodzace": klient.wywolaj("Actions.getOutlinks", **lista()),
        "zdarzenia": klient.wywolaj("Events.getCategory", **lista(secondaryDimension="eventAction")),
        "zdarzenia_nazwy": klient.wywolaj("Events.getName", **lista(filter_limit=30)),
        "urzadzenia": klient.wywolaj("DevicesDetection.getType", **z),
        "przegladarki": klient.wywolaj("DevicesDetection.getBrowsers", **lista(filter_limit=6)),
        "kraje": klient.wywolaj("UserCountry.getCountry", **lista(filter_limit=8)),
        "czas_wizyty": klient.wywolaj("VisitorInterest.getNumberOfVisitsPerVisitDuration", **z),
    }
    return r


def _pct(x) -> str:
    try:
        return f"{float(x) * 100:.0f}%"
    except (TypeError, ValueError):
        return "—"


def wypisz_markdown(r: dict) -> None:
    s = r["podsumowanie"] if isinstance(r["podsumowanie"], dict) else {}
    s2 = r["podsumowanie_2x_okres"] if isinstance(r["podsumowanie_2x_okres"], dict) else {}
    wiz = int(s.get("nb_visits", 0) or 0)
    wiz_prev = int(s2.get("nb_visits", 0) or 0) - wiz
    print(f"# Matomo: {r['zakres']['date']} ({r['zakres']['period']})\n")
    print(f"- Wizyty: {wiz} (poprzedni okres tej samej długości: {wiz_prev})")
    # Przy period=range Matomo zwykle nie liczy unikalnych odwiedzających (wymaga ustawienia serwera).
    uniq = s.get("nb_uniq_visitors")
    print(f"- Odsłony/akcje: {s.get('nb_actions', '—')}" + (f" · Unikalni odwiedzający: {uniq}" if uniq else ""))
    print(f"- Odrzucenia: {_pct(s.get('bounce_rate'))} · Akcje/wizytę: {s.get('nb_actions_per_visit', '—')} · "
          f"Śr. czas: {s.get('avg_time_on_site', '—')} s")

    def tabela(tytul, dane, kol="label", metryki=("nb_visits",), limit=10):
        rows = wiersze(dane, limit)
        print(f"\n## {tytul}")
        if not rows:
            print("(brak danych)")
            return
        for w in rows:
            wart = " · ".join(f"{m}={w.get(m, '—')}" for m in metryki)
            print(f"- {w.get(kol, w.get('label'))}: {wart}")

    for w in wiersze(r["kanaly"], 20):
        if w.get("nb_visits"):
            w["bounce_rate"] = round(int(w.get("bounce_count", 0) or 0) / int(w["nb_visits"]), 2)
    tabela("Kanały", r["kanaly"], metryki=("nb_visits", "bounce_rate"))
    tabela("Wyszukiwarki", r["wyszukiwarki"])
    tabela("Słowa kluczowe", r["slowa_kluczowe"])
    tabela("Strony polecające", r["strony_www"])
    tabela("Kampanie", r["kampanie"])
    tabela("Najczęstsze strony", r["strony"], metryki=("nb_hits", "nb_visits", "avg_time_on_page", "bounce_rate", "exit_rate"))
    tabela("Strony wejścia", r["wejscia"], metryki=("entry_nb_visits", "entry_bounce_count", "bounce_rate"))
    tabela("Strony wyjścia", r["wyjscia"], metryki=("exit_nb_visits", "exit_rate"))
    tabela("Linki wychodzące", r["linki_wychodzace"], metryki=("nb_hits",))
    tabela("Zdarzenia (kategoria – akcja)", r["zdarzenia"], metryki=("nb_events", "nb_visits"), limit=20)
    tabela("Zdarzenia (nazwy)", r["zdarzenia_nazwy"], metryki=("nb_events",), limit=20)
    tabela("Urządzenia", [w for w in wiersze(r["urzadzenia"], 20) if w.get("nb_visits")], limit=5)
    tabela("Przeglądarki (Headless = automat)", r["przegladarki"], limit=6)
    tabela("Kraje", r["kraje"], limit=8)
    tabela("Czas wizyty", r["czas_wizyty"], limit=10)


def main() -> int:
    for strumien in (sys.stdout, sys.stderr):
        if hasattr(strumien, "reconfigure"):
            strumien.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description="Odczyt Matomo (tylko odczyt).")
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("sprawdz", help="sprawdza dostęp do API")
    pr = sub.add_parser("raport", help="raport ruchu, SEO i zachowań")
    pr.add_argument("--dni", type=int, default=30)
    pr.add_argument("--json", action="store_true")
    pa = sub.add_parser("api", help="dowolna metoda odczytu")
    pa.add_argument("metoda")
    pa.add_argument("parametry", nargs="*", help="klucz=wartosc")
    a = p.parse_args()

    try:
        klient = Klient(wczytaj_konfiguracje())
        if a.cmd == "sprawdz":
            wersja = klient.wywolaj("API.getMatomoVersion")
            strona = klient.wywolaj("SitesManager.getSiteFromId")
            nazwa = strona.get("name") if isinstance(strona, dict) else "?"
            print(f"OK: Matomo {wersja.get('value') if isinstance(wersja, dict) else wersja}, strona {klient.id_site}: {nazwa}")
        elif a.cmd == "raport":
            r = raport(klient, a.dni)
            if a.json:
                print(json.dumps(r, ensure_ascii=False, indent=1))
            else:
                wypisz_markdown(r)
        else:
            params = dict(x.split("=", 1) for x in a.parametry if "=" in x)
            if "token_auth" in params:
                raise BladMatomo("Nie podawaj token_auth w argumentach; skill bierze go z .env.")
            params.setdefault("period", "range")
            params.setdefault("date", "previous30")
            print(json.dumps(klient.wywolaj(a.metoda, **params), ensure_ascii=False, indent=1))
    except BladMatomo as e:
        print(f"BŁĄD: {e}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
