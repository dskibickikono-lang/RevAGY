---
id: T-20261217-118
title: Porządek gałęzi zdalnych (issue #118) i automatyczne usuwanie gałęzi po scaleniu
channel: pm-local
requested_by: owner
status: zrobione
created: 2026-12-17
updated: 2026-12-17
branch: agent/porzadek-galezi-118
base: main (aa80735)
---

# T-20261217-118 — porządek gałęzi zdalnych

Zgoda właściciela w wątku projektu 17.12.2026 18:31 CET: „Nie możesz ty włączyć?” (odpowiedź na pytanie o włączenie
automatycznego usuwania gałęzi po scaleniu i skasowanie starych gałęzi).

## 1. Ustawienie repozytorium

`gh api -X PATCH repos/dskibickikono-lang/RevAGY -F delete_branch_on_merge=true` → `delete_branch_on_merge: true`.
Od teraz GitHub sam usuwa gałąź PR-a po jego scaleniu.

## 2. Kryteria usunięcia

Gałąź zdalna została usunięta tylko gdy spełniała wszystkie warunki:

- głowa gałęzi jest osiągalna z `origin/main` (`git merge-base --is-ancestor`, `main` = `aa80735`), więc żaden commit nie ginie;
- ma scalony PR (`gh pr list --state merged`, wszystkie 189 miały);
- nie ma otwartego PR-a, nie jest `main`, gałęzią Dependabota, `agent/utwardzenie-hosta-88-89` ani `claude/wydanie-*-wynik`.

Bez force-pusha, bez zmian w kodzie.

## 3. Pozostawione gałęzie (14)

| Gałąź | SHA | Powód |
|---|---|---|
| `agent/monitoring-kontrola-6h` | `406893195a8a4f74acde17cc06a7a71319e63ec0` | ma niescalone commity |
| `agent/monitoring-skrypt-hosta` | `c91ef75c57a82a6b10ca417af37deef5fce56f13` | ma niescalone commity |
| `agent/paczka-a-atestacja` | `cb74608cc0af8b1afef813a11e73efd08d2bc5de` | ma niescalone commity |
| `agent/strona-zespol-revagy` | `7ea423dd95b4812c95ec3c7fc86c5c6f6e2cf14f` | otwarty PR #226 |
| `agent/utwardzenie-hosta-88-89` | `2c35faa4ab2e507c0fe71c54b86f7b694bddd12e` | wyłączona z zadania (bot / aktywny wątek) |
| `agent/wdrozenie-capi` | `36f20f8253c220a51860a8cb12e8fc0c6ffdde32` | ma niescalone commity |
| `agent/wydanie-main-fcdc052` | `43e04150e25ebee850f4625ab7d24cb8aa9cdde2` | ma niescalone commity |
| `claude/project-thread-8s7gpe` | `5c806ffd79214285529717f5a66be7691bfaabb2` | ma niescalone commity |
| `dependabot/github_actions/akcje-github-ac0bec43ef` | `f3a8d997ceecec836dc6df7bfc542298f7a65c63` | wyłączona z zadania (bot / aktywny wątek) |
| `main` | `aa80735a1e57a1b2e5fd3ef51c94a53822f61329` | gałąź główna |
| `podglad/etap-8-finanse` | `5c39efc756e970d3fe563853d1260ac07ca4cc0f` | ma niescalone commity |
| `podglad/etap-9-sprzedaz` | `a4ac829bfcd8cc01e888007632a79710c24fbae2` | ma niescalone commity |
| `podglad/strona-zespol-revagy` | `0d24d8d312f42e86f6d3414b090996757989f8dc` | ma niescalone commity |
| `podglad/t-024-baner` | `b8505b8cbe4c3839813ac4f72e8aab19ceb18d5f` | ma niescalone commity |

## 4. Usunięte gałęzie (189) — do odtworzenia

Odtworzenie jednej gałęzi: `git push origin <SHA>:refs/heads/<nazwa>` (commity są w historii `main`).

| Gałąź | SHA |
|---|---|
| `agent/R-T-20261204-015-1` | `dadbc7763e156565e9e7d64f2b5a298b66906f1a` |
| `agent/audyt-decyzje-oferty` | `f562d53914fd759b0b3d88ebfa578e19aaad4a3d` |
| `agent/audyt-decyzje-oferty-2` | `05f448dc463306bb07b2514c8faf0092ce341ffa` |
| `agent/audyt-k1-zwrot` | `db3e83e05734dbf0137411d2a9ccb42cbb1fa852` |
| `agent/audyt-k4-k7` | `3f0af56fe11b27dec3073a44712f7c37ec23dfb5` |
| `agent/audyt-k4-k8-rejestr` | `3197e19f807d570723add66ee4bd67bf870e6877` |
| `agent/audyt-nazwy-maszynowe` | `afe5e05daeaa1191c185ac699708f97c659bd7a7` |
| `agent/audyt-spojnosc` | `cab84685b50ede4d3154c43de79e69135dc044da` |
| `agent/audyt-sprzatanie` | `c380ac21c4ee1898fed01468b53349e6243a3d86` |
| `agent/backlog-kod` | `752cfce90f9d0de4b2a408af592e51bc7db38744` |
| `agent/backlog-kod-app-js` | `75ee6f06a74077b485abebe97cde9fc9ba44fd83` |
| `agent/backlog-kod-cele-dotykowe` | `843f10ebd8c6f4113ec5141f9ce10363191a24ae` |
| `agent/backlog-kod-clarity` | `480bc850740b0687a8178471d80d81e56651ac01` |
| `agent/backlog-kod-czysc-wyglad` | `24f0f4dcafc73b6508cc3d6fd559db720ae22bfd` |
| `agent/backlog-kod-dane-marki` | `91096623de051ae762f94c317fe116bb5cc7e65f` |
| `agent/backlog-kod-email-kontakt` | `3f9b99f9c3c67fc5efb86ab1ef1f7028071fc13f` |
| `agent/backlog-kod-etykieta-skali` | `a715672b1d38b361ad11a87097fca3f0b69f55a8` |
| `agent/backlog-kod-film-glownej` | `37a8c7325648eb83d5308f94a9c73e1addced54e` |
| `agent/backlog-kod-formularz` | `8cf9058786492b59294a782f5e43275386df0074` |
| `agent/backlog-kod-formularz-komponent` | `880aa21358c6d77423bc6528b48fb4e2ccdaa699` |
| `agent/backlog-kod-integracje` | `1b42693818d9a3fa806df0b69e235c3d0f59ac08` |
| `agent/backlog-kod-js-drobne` | `8143b8d641c444ec841b7dbcd4158523d4d2b5fd` |
| `agent/backlog-kod-kadr` | `cc73b0663cd5f3a436f6999546bd74444eb5925c` |
| `agent/backlog-kod-kadr-lcp` | `fe86063bcf09dc1b33f79612c29147b18782ab05` |
| `agent/backlog-kod-karta` | `9ceec931bbafe989716e1ca4f67e0846483d7f82` |
| `agent/backlog-kod-karta-etap3` | `a639762eabc142e4fd589b2dffcc489693a57f9a` |
| `agent/backlog-kod-komunikat-409` | `fec460869cc31b94481781f5b58e2e5802ce2cba` |
| `agent/backlog-kod-meta` | `ff8d7fef31c429f988fe76ab5d0e43ef7df9727f` |
| `agent/backlog-kod-narzedzia` | `6b0d8d882cbc0863af3aea49ad2d07d00f15a7d1` |
| `agent/backlog-kod-nav-martwa` | `34f6c7a2baa3bd45f4e010d0c4d062af0bb033c0` |
| `agent/backlog-kod-oferta-stale` | `20c30aa605cf92975ea9654d4d134484d3c26327` |
| `agent/backlog-kod-og-podstron` | `9e64be4471cacb09936eda5f5aa55eca89f3e2d2` |
| `agent/backlog-kod-tabele` | `86804f1d9a279fab3d426cc00633064ea5937995` |
| `agent/backlog-kod-turnstile` | `b6072c0b826491769903a2bbc64ecf167e803108` |
| `agent/backlog-kod-turnstile-kotwica` | `67055fe564dd4f9d150f102106300caff07faa4b` |
| `agent/blog-wydanie-1` | `65ef63422877df37a0c63aadc0b2e7115ca7c68c` |
| `agent/blokada-102-zasada-glownej` | `8784be67d8ecb68aa1122cc67f55d1108a04e270` |
| `agent/ceny-pakietow` | `a9d345c9d21c6966150477371c811c4fb2997d0c` |
| `agent/ci-smoke-96-104` | `c8df0b836ce83d01743be6da1f53c25db5b15e1b` |
| `agent/cls-naglowka-karta` | `44539c532964298fa0b3dd17f098fb5856667b2d` |
| `agent/cls-naglowka-po-wydaniu` | `d79d4ca06efae4146898e76b2ca4b07392cce202` |
| `agent/decyzja-07-12-blok-konwersji` | `b6931f24f6eaf9e22d1784f90703d84b51cd3da7` |
| `agent/decyzja-07-12-company-size` | `a1490571d7c45f8744a9aa44b42743050007b59b` |
| `agent/decyzja-07-12-meta` | `820314f375491eae57f4d1598948c3ced5bcf561` |
| `agent/dowody-nazwy-systemow` | `2dafe2722fa02a4937a262cf34ec9bf663aa598c` |
| `agent/duplikaty-tools-119` | `97d0c46133e73e816dd376388beecfe6e251e6cf` |
| `agent/indeksacja-wpisow` | `1d3f04311243436a7d66bb6144295a99579f853e` |
| `agent/instalacja-podgladu` | `d04fe09ae0a6d631cdda89415bd6ed446aed8527` |
| `agent/jedno-zrodlo-tresci-108` | `8321b2726bd2433f2f25e83687d40d9b5f55ab8a` |
| `agent/k6-rozdzial-danych` | `26390ee4a3395adef178a276ad871d3c2dd19daa` |
| `agent/karty-dubel-004` | `037bbd8b7e8c4992a82e8aabafdbbda3c0dadef7` |
| `agent/kontakt-zalozyciel` | `ae5bc1af7b1ead409d26a8b525c56a01cf5e1603` |
| `agent/krok7-podglad-pr` | `73c6a4b14684cc2970055b0be7b1cb3aefd5390b` |
| `agent/krok9-nazwy-na-podstronach` | `df5c630c89473e96c7e50a11eccb34e82fef04e1` |
| `agent/krok9-rejestr` | `31ec87c3e6ff8b01ae868084a93e9cd6c878d85a` |
| `agent/manifest-wydania-95` | `0f2abc22c290ae794c0baf664e3160c97149158e` |
| `agent/noc-clarity-maska` | `bbb2a868c82e1087c7b4d196e2eadeac5fd21727` |
| `agent/noc-eslint-skrypty` | `a9d8c013b9d5dbda505ac8d5659c77204c859493` |
| `agent/noc-filmy-dane` | `926a00e0597fd21ad9ba9b5d61a7608edb01fbe7` |
| `agent/noc-js-utm` | `ec4d8b0cca55f6d3361e40a43030b36b7b61dc7f` |
| `agent/noc-karty` | `32b68b16513c79dcb1c6c03bca4c45587cad96cd` |
| `agent/noc-lint` | `88146aa0ccbaebad4110182ab1b9a22988c657b0` |
| `agent/noc-lint-2` | `85d3f4c5365e78b5d247905eb2b7dc5a196052d1` |
| `agent/noc-plakaty` | `0021a30bf71ac4fb9dcc8c6c08ec66cc3f9fc802` |
| `agent/noc-readme` | `3f50cdd755172570a6007afa23d3311bb87e06cc` |
| `agent/noc-sitemap-public` | `4b9a051b7b150a92ecd6fc9bf312b0c121bc6f7a` |
| `agent/noc-typy` | `501fbdba14b3719b63c090be530eb2d10a995f67` |
| `agent/noc-uklady` | `942de9a1d740976875f0d99af8931ccfc0f1710c` |
| `agent/normalna-1-raport-glownej` | `cf1ddd82a5e9d2c8721d05bb57d0fc7523110c22` |
| `agent/normalna-2-menu-jedno-zrodlo` | `2a1e5f957f8477559fd4b96286c02cc963d562e6` |
| `agent/normalna-3-kontrakt-bez-sum` | `45b5842a4a822b041294b52a2acb897a089eba3e` |
| `agent/normalna-4-zrzuty-glownej` | `307b29e9a6e484203a29defefee88745604de5b1` |
| `agent/normalna-4b-zrzuty-stabilne` | `c76efb397a6092d716b038512cf9fde47b61dae6` |
| `agent/normalna-5-podstrona-bez-rejestracji` | `795d1d0b95b33c7d711137a48cd58b872a5abe63` |
| `agent/normalna-6-jak-pracujemy` | `dd3c17b16643a4931380c772be01bf979ac02410` |
| `agent/normalna-sciezka-astro` | `c47f68382aa589dedb0cb9c78870e67449a40ed0` |
| `agent/paczka-a-akcje-sha` | `56f48461e876ad888d8dc7233cfb9420ea8464b0` |
| `agent/paczka-a-karta` | `14f280307fe5b9a8b917bb68612fd1335bc048d1` |
| `agent/paczka-a-lighthouse-job` | `4a977a0932fc0fca2523a411c32ca718472da235` |
| `agent/paczka-a-lint-raport` | `72172d224b1994e0be23abecb967fefc38fae6fd` |
| `agent/paczka-a-testy-114` | `137dcda09764fde32f8f24d1579e259e3148fb7a` |
| `agent/paczka-a-testy-dist` | `9f068e491f3910f8520b58e4b17f14f56862b5ed` |
| `agent/paczka-a-wersje` | `9a9f3819f14a29aa66d483ccbf9fab7335241aa5` |
| `agent/paczka-e-monitoring-dns` | `e0c79adc71658c97a32d785c8eddb64437814fa6` |
| `agent/pkt3-014-z-bloga` | `f1349d46af5f1f9dc0e49f2e5afa1e7cf0141dbe` |
| `agent/pkt3-tresc-seo` | `4b73e14c475be961ea7569a809111770305ccdcc` |
| `agent/pkt3-wpisy-dane-automatyzacja` | `95107a2c4d52a01696d2866990c9042ebf9c7c6f` |
| `agent/pkt3-wpisy-kadry-sprzedaz` | `1d49a5f4232e03027629f8e497edabe5796d51e2` |
| `agent/pkt3-wpisy-produkcja` | `27681e8a464b79d006ed79114337cff19592dcce` |
| `agent/pkt3b-plan-wpisow` | `fc76107faf1c9732018e82d810bab0c6b4ddbcbc` |
| `agent/pkt3b-wpisy-a` | `8172f09d7c3d0ef36e5ebc0920f527b83ab5e2e6` |
| `agent/pkt3b-wpisy-b` | `61ff7049ef287dd1010b1a44e529169af1e80575` |
| `agent/pkt3b-wpisy-c` | `2cbc4c49d913e4f5ac2c06d8fa0a23200c048cf2` |
| `agent/pkt3b-wpisy-d` | `e2a4160127c9d8dd475fec573f982fbafeb04490` |
| `agent/plan-recenzja-agenta` | `c3f66d5374300eab0796f62bbaa4ef03147982ec` |
| `agent/podglad-utwardzenie` | `d6edd6d7bcefe85438ba86675e52a2ceca8d14ef` |
| `agent/porzadek-backlogu` | `f9040c95e3ec07c60091a379bd2ddfd666eef453` |
| `agent/porzadek-rejestru-i-dokumentow` | `eb2cadd4346f5110711ad5b6a2c2860e47e043cb` |
| `agent/recenzja-rejestr` | `7ed41952b2064f45e3f8bda6bd4e83aa6843bf82` |
| `agent/recenzja-rejestr-karta` | `1599b75c140a505bd07d23579b28087683784775` |
| `agent/recenzja-t1-dane` | `021b722f72678a0fed4021b2f9f83d666623f40b` |
| `agent/recenzja-t2-glowna` | `7d3c8327d3c067507c81fe3c21f9490f85d84867` |
| `agent/recenzja-t3-kontakt` | `b7a04074ae64e94b94372eb38fc04ce9d7988818` |
| `agent/recenzja-t4-spojnosc` | `2472a769d04fb625ba2eae9c56c7591f3b361872` |
| `agent/rejestr-d068-d069` | `4149279e6fee0a2b7f52bfd8fe54ca89f34eaa70` |
| `agent/rejestr-statusy-krok8` | `9b4c37a1d4a554502d7550db5b7357f9a928a8fb` |
| `agent/review-backlog-card` | `8991bcc83a3c0c8f00eb3127c36c8baf6acd330f` |
| `agent/segment-50-250` | `d8fb834e7ebceb4227a773868b880e296df5f268` |
| `agent/segment-50-250-karta` | `3cbaf76e421d6e61153f6c465f3e5efde01ac2a7` |
| `agent/serwer-naglowki` | `e3e73d40a6637249803c2a64ed865d4dba8a5b85` |
| `agent/serwer-naglowki-caddy` | `8027c7482512ed239b64db7ee3ca8db261922c34` |
| `agent/serwer-naglowki-hsts` | `c240fce9537c004b8004a6eada0d14a65a869e67` |
| `agent/serwer-naglowki-nginx` | `066e26c41968f692f62a0003824f26341a62ef7d` |
| `agent/serwer-naglowki-security-txt` | `df510f5c7fc0d10dde9ca04e115748595d093293` |
| `agent/serwer-naglowki-wydanie` | `c371758aa6ecce1bc78ee9755725232ffe01a0ee` |
| `agent/sprawdzenie-naglowkow-91` | `7fdda167f228d5d63aa7d0e62b112be7228b6ee5` |
| `agent/test-pole-wyglad` | `cc00798f58c79d892ee30a0e1f44379ea28c624c` |
| `agent/testy-js-101` | `2b78e8c9c0492cb40e7875d5f4582fc4c6a7a619` |
| `agent/wdrozenie-bramki` | `a4f3c21b844576964bae3e456217dab5495d91d5` |
| `agent/wdrozenie-capi-2` | `f015131bcc9d5e333dc763e31010693aeeaec429` |
| `agent/wydanie-main-0c9ee43` | `11b6c3767caffafaead18f94322413e9ed46e24e` |
| `agent/wydanie-main-2026-12-06` | `e834786f68b1b163e1bd50f29170e14e49c0ba34` |
| `agent/wydanie-main-2a6cf18` | `3e83a3901f8d3f8815e608a4ce4508aabdf6f26e` |
| `agent/wydanie-main-61f24f9` | `8e224d5a4facde11510c7d2c4f5743bb9096fc26` |
| `agent/wydanie-main-7b92834` | `5cadf9e9cf5ac167a15888d3578edf6240db4379` |
| `agent/wydanie-main-7c3fb87` | `d1f57d63d07573b98dd8f34e710e4e3dd26fcd92` |
| `agent/wydanie-main-828fbac` | `628ac6a6eb8970c2192783f3c091f83758e4fb67` |
| `agent/wydanie-main-856bdeb` | `1a17615017254cc96fc9d0f0b5e296e6021b1fee` |
| `agent/wydanie-main-b5c3682` | `2d05bcf9f6e2b5ac6db4a60c53466f697fabad2e` |
| `agent/wydanie-main-ce0a758` | `b518113da25463c0349f1f0d3dbc3120609556aa` |
| `agent/wydanie-main-db67ad3` | `35d35c8dc6c743f34e553982854473f71313cd0b` |
| `ci/turnstile-sitekey` | `25602ab8787c24b400dac4ac5153b9b342e2a287` |
| `claude/blog-006-schema-1796480807` | `48eb98a80f6b65624bd0d330fdedc90b85b84e47` |
| `claude/blog-007-integracja-1796482434` | `9e87748d1a10cd2bbf757ac03dfdc99dbb64654d` |
| `claude/blog-008-obrazy-1796483662` | `6cef3f747e33b4edacfb3268fca4cd77bada9926` |
| `claude/blog-010-integracja-1796484156` | `404e22d09477334ebd2db1a66673e21f202edca3` |
| `claude/blog-011-nawigacja-1796488957` | `ae882073acf0de5057b6893d1cac65b1b2c9b587` |
| `claude/blog-012-migracja-1796487828` | `e968abaabb6eccc81498ad877a47595d7e28c26e` |
| `claude/blog-karty-status-1796495077` | `dee68e54ccead3cd906fb24fba58c22c16a55a2a` |
| `claude/blog-lighthouse-1796487411` | `97c14b24ae5c4dce1a9972ec9a1b50833e624076` |
| `claude/blog-rejestr-fala1-1796488058` | `6e0214a595fc884efe164ca6656985b699c0467f` |
| `claude/meta-pixel-ci` | `7664e041b02577ea7257aa54f773330e45774b90` |
| `claude/oferta-w-skrocie-1796480407` | `2802c1d1e8054598b51085d252c61c33fd87b4b6` |
| `claude/porownanie-glownej-1796487667` | `4c113f7f5b1b19ebafb76c732027f1a1c870a5f6` |
| `claude/project-thread-098k98` | `e321eb9390c1bf6845e82ddf25e9cc62c1db4ffb` |
| `claude/project-thread-3y01yq` | `a2e79396633392dfc26620f7e88d9a91b63b2f3a` |
| `claude/project-thread-6vhou3` | `71a8e624ccbe0ac0904186c2b170916cdb0b133b` |
| `claude/project-thread-75cf7k` | `f112d522c8e805b9d131f6c2194daf5d023109ac` |
| `claude/project-thread-7ozn64` | `4c4210346899111522580375ea0a766f6a7fbaef` |
| `claude/project-thread-afmrej` | `b024240c87925a5e245da46ca70c0bf665d058f4` |
| `claude/project-thread-c27jp1` | `c58b48cfe264efc01fcc47aa7014210f0bb2b265` |
| `claude/project-thread-cqgc7i` | `d49f506f108e99418dedcbeea261a77a60d1445b` |
| `claude/project-thread-dq90yd` | `d1c1649f8cb1cbb7420df6fed0decfcef7dbb3ac` |
| `claude/project-thread-gbwbvn` | `10cd2fb80d9174e9e864aaf89e7a3175e9a8327e` |
| `claude/project-thread-nzw6e7` | `3832fd4b5eb50b5a248e7e9d9b4cc0655a34fd13` |
| `claude/project-thread-vifz1n` | `371fd0e5a222270f53391eced35ee2dd9e0c712d` |
| `claude/project-thread-wvajf5` | `52ee3a3f874961591d217b511e01657a3257e368` |
| `claude/project-thread-yl0mk0` | `40f90874ecc79ca9026a8c3cc8df2c382a806b6c` |
| `claude/project-thread-yl0mk0-1b` | `69fb86e529fb6a84e328f870faee8bc06de9c273` |
| `claude/wydanie-11337c3-zostaw-1796593610` | `a1be3980fccac9cc18c87a375acc22160349e367` |
| `claude/wydanie-856bdeb-wynik-1796633602` | `a7d721e0990e7207273832b56d0eb4a24fc9972e` |
| `docs/karty-po-wydaniu` | `1c10a4ef77b7ed29e516563f2a5fc0d889f9497e` |
| `docs/karty-po-wydaniu-43efbf5` | `334ea9f9f73bc3562118663b8749a6662d459de9` |
| `docs/karty-po-wydaniu-7cd0f71` | `556ca359a16343d2bd27c0dafd80a620d7960545` |
| `feat/bing-indexnow-clarity` | `42e97139b33fc00ad333a28cc4be9baa73e49037` |
| `feat/etap-9-sprzedaz` | `69d0236fe52d64f702e074dd2600f6848c737136` |
| `feat/film-6-finanse` | `1edbbcc8773aaaf7b5b2bd94620991b658ab4cf3` |
| `feat/film-7-kadry-i-place` | `d1908107874c9aaa4194e2540b1eed7652d889eb` |
| `feat/film-8-sprzedaz` | `460f775dd1c96c548f2dc9c3aa68ff96b1be896a` |
| `feat/t045-wydajnosc-wcag-polpak` | `0213c2a20854921075a5371bc511ccc4fea2e310` |
| `feat/t053-nawigacja-revolut-q4-2026` | `59861c0db8bd6cde0a5b53caca72d4577ad405a3` |
| `fix/baner-zgody-clarity` | `4e96cc0ea2e3f808e670725c8b2301146475351f` |
| `fix/d075-capi-lead-zgoda-marketingowa` | `0c3b422e04ed2eaf808c87326f0112c6aa8064d5` |
| `fix/mobile-marquee-tables` | `a7a1a3a12dfed514ac6e2c55c3b485d7bc95c880` |
| `fix/przycisk-filmu-aria-pressed` | `add93e615386af06ef43de98540b2d62d4f5a1fe` |
| `fix/usun-adnotacje-autora` | `9c834920e48936af83f693e448d92aa34bef5429` |
| `kono-state/d065-blog-decyzje` | `1402d24e499a80ae18a88abc3ad64d4988ab1fe0` |
| `kono-state/t040-wydanie-04c3a27` | `29c92427e9cf3b8df8411377388f7d6724093781` |
| `kono-state/t041-wydanie-1454c57` | `3c132a3d2fc4cb109dc4874e301c1b248691acd1` |
| `kono-state/t044-wydanie-f81e13f` | `a3aa37d3ee4253209c7ffd6c35f7cca4f432b52d` |
| `kono-state/t046-wydanie-85d0f66` | `df3f4912a5a9aedb2fc0aab074e4572cea73818f` |
| `migration/astro-static` | `899e85f6e7ed3f353a8fe8e53fcb1dd6a345da08` |
| `revert/tresc-sprzed-p0-p2` | `2f408ea85cd02372314c4c570d06be6ed3cff1b3` |
| `skibiai/dreamy-johnson-hfb3j4` | `67b3de28ccb9e7a8fb3c38b541275ff08170bdda` |
| `skibiai/fervent-curie-08fzzz` | `c199f8807af08007d30c3c46dc9239682da5d6d2` |
| `skibiai/kind-bell-p8w2vw` | `4c01b806abe4e56a4eefefc4743e3a6f2dc4f63b` |
| `skibiai/magical-mccarthy-unmqyo` | `64ff9bfd67d240f3b37f47de67da591a2d775407` |
| `skibiai/serene-bohr-2hdmui` | `0f91a690597bf57ac001802488576f5a2e59d11d` |
| `skibiai/trusting-shannon-g9jhj1` | `bde864da2de02001496ffe1bea0f581301b7ddc1` |
