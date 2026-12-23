// Rejestr wersji językowych stron (REVAGY International, D-103, karta T-20261221-200).
// Każdy wpis łączy stronę polską (pole pl: plik w dist/) z jej tłumaczeniami; wersja rynku leży pod
// <prefiks rynku>/<plik> (rynki: src/config/rynki.mjs).
// status: 'w-budowie' (noindex, poza mapą witryny i bez hreflang) albo 'zatwierdzone' (po akceptacji treści przez
// właściciela). zrodla: { '<plik źródłowy PL>': '<SHA-256>' } z chwili tłumaczenia; zmiana źródła PL zgłasza
// tłumaczenie do ponownego sprawdzenia (tools/check-tlumaczenia.cjs, --zapisz odświeża skróty).
// Plik .mjs (nie .json), żeby czytały go układy Astro, integracje i narzędzia CJS bez atrybutów importu.
// Poniżej wyłącznie dane JSON: narzędzie --zapisz przepisuje je w całości.

export default {
  "strony": [
    {
      "pl": "index.html",
      "wersje": {
        "en": {
          "plik": "index.html",
          "status": "zatwierdzone",
          "zrodla": {
            "src/data/oferta.mjs": "84c63df1ed3c7affb7dbbf19a11d263845611aa88584e00b6aff9c7d6c76c975",
            "src/data/tresc-oferty.mjs": "29a15bb459abe4593286f1dadacb106e9ab4ecf6dcee77899df9c6b2dc091b71"
          }
        }
      }
    },
    {
      "pl": "marketing-revops.html",
      "wersje": {
        "en": {
          "plik": "marketing-revops.html",
          "status": "zatwierdzone",
          "zrodla": {
            "src/pages/marketing-revops.astro": "bc5ed44d229a3a57ec2da9e9b008a79b478ec7140a14ef6a3dddaccfc7635155",
            "src/data/bezpieczenstwo.mjs": "276897f8fa72fa1243e015f52e3ea6e311132151d3fc2d42b581f904a3452b58",
            "src/data/oferta.mjs": "84c63df1ed3c7affb7dbbf19a11d263845611aa88584e00b6aff9c7d6c76c975",
            "src/data/tresc-oferty.mjs": "29a15bb459abe4593286f1dadacb106e9ab4ecf6dcee77899df9c6b2dc091b71"
          }
        }
      }
    },
    {
      "pl": "wdrozenia/jeden-wlot-leadow-z-reklam.html",
      "wersje": {
        "en": {
          "plik": "case-studies/single-intake-for-ad-leads.html",
          "status": "zatwierdzone",
          "zrodla": {
            "src/data/dowody.mjs": "f1c2599b5271b5ac4b783c6b5151ca596d0690e3fd9f161881dc29cb92631f38"
          }
        }
      }
    },
    {
      "pl": "o-revagy.html",
      "wersje": {
        "en": {
          "plik": "about.html",
          "status": "zatwierdzone",
          "zrodla": {
            "src/pages/o-revagy.astro": "fc75d30fcac381144924fee05eef56a2be14cf44b63382db9e53037846680d44",
            "src/data/profil.json": "f6a7b39e65a4e1645070d7942721c1c5b4100419c2ddb1baac9107888af5ae67",
            "src/data/tresc-oferty.mjs": "29a15bb459abe4593286f1dadacb106e9ab4ecf6dcee77899df9c6b2dc091b71"
          }
        }
      }
    },
    {
      "pl": "kontakt.html",
      "wersje": {
        "en": {
          "plik": "contact.html",
          "status": "zatwierdzone",
          "zrodla": {
            "src/pages/kontakt.astro": "35bbd883afbd048c617f2e328ac7c86f6d49929712beb5ee18423c8882605be7",
            "src/config/kontakt.ts": "9394558e071c33ae39acabdf980b7a0d071cc22348dae4968655e5963dd25896",
            "src/components/FormularzKontaktowy.astro": "48d8598a4e50e430136419d87e5d34293a9332e0e96b4a6df866e3c47c90f338",
            "public/assets/js/kontakt.js": "aadbdd8048a3e801eac07a32426fb43fba4e91985f3c327f734e896c40a41701"
          }
        }
      }
    },
    {
      "pl": "polityka-prywatnosci.html",
      "wersje": {
        "en": {
          "plik": "privacy-policy.html",
          "status": "zatwierdzone",
          "zrodla": {
            "src/pages/polityka-prywatnosci.astro": "2802b6bd320a0c741a01dd49dc7a8fe15cc717690999d90bd9ba473f69899af6"
          }
        }
      }
    },
    {
      "pl": "404.html",
      "wersje": {
        "en": {
          "plik": "404.html",
          "status": "w-budowie",
          "zrodla": {
            "src/pages/404.astro": "217fcf1d80e280f474e2eb9e34c288bea754e285430f0c5df3236ff2f66bf867"
          }
        }
      }
    }
  ]
};
