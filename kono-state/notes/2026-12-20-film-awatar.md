# Film Marketing i RevOps z awatarem AI — plan wpięcia na stronę (do akceptacji)

Karta: `T-20261220-320`. Stan: montaż gotowy poza repo (`/mnt/project-files/filmy-studio/awatar/`), strona bez zmian.
Ten plan czeka na zgodę właściciela (reguła 8); nic z poniższego nie jest zrobione.

## Problem
Obecny film (#319) gra na podstronie jako wyciszona pętla (`MiejsceNaFilm.astro`: `muted loop`, `preload="none"`)
w limitach `mediaBudget` (mp4 1,1 MB, webm 700 kB). Wersja z awatarem ma głos i realistyczny obraz: 86 s to 2,4 MB
w mp4; zmieszczenie jej w 1,1 MB zepsułoby twarz awatara.

## Propozycja (wariant A, rekomendowany)
1. Wyciszona pętla #319 zostaje bez zmian (szybkie ładowanie, nic się nie zmienia dla obecnych odwiedzających).
2. Pod filmem przycisk „Obejrzyj z prezenterką i dźwiękiem”: otwiera drugi plik `marketing-revops-awatar.mp4`/`.webm`
   z `controls`, `preload="none"`, napisami `<track kind="captions" srclang="pl">` (plik `.vtt`) i bez autoodtwarzania.
3. Stałe zdanie pod filmem: „Prezenter w tym filmie to awatar wygenerowany przez AI.” (brief #320, AI Act art. 50).
4. `VideoObject` wersji z awatarem z polem `transcript` (teksty awatara + napisy ujęć 1–5).
5. Waga: mp4 ≤ 2,5 MB, webm ≤ 1,8 MB tylko dla pliku `*-awatar.*` (osobny wpis w `mediaBudget`).

Wariant B (bez zmian kodu odtwarzacza): podmienić obecny film na montaż bez dźwięku z napisami. Tańszy, ale traci głos,
dla którego powstał awatar.

## Pliki
- W zakresie sesji filmu: `public/assets/video/marketing-revops-awatar.{mp4,webm,vtt}`, wpis w `src/config/filmy.mjs`.
- Poza zakresem (osobna zgoda lub inna sesja): `src/components/MiejsceNaFilm.astro` (przycisk, `<track>`, `controls`),
  `tools/dom-contract.json` (`mediaBudget`), `src/pages/marketing-revops.astro` (zdanie o awatarze),
  ewentualnie `tools/validate-dist.cjs`, jeśli sprawdza atrybuty `<video>`.

## Do decyzji właściciela
- Czy awatar i głos są akceptowalne (wygląd, tempo mowy, wymowa „REVAGY” jako „rewagi”).
- Wariant A czy B; czy plansza końcowa ma powtarzać zdanie awatara w napisie (dziś powtarza).
- Format 9:16 do rolek: z obecnych ujęć da się wyciąć pion (twarz w środku kadru), bez nowych kosztów.
