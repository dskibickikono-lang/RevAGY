# Karty zadań: numeracja

- Numer karty bierze się z `origin/main` tuż przed pierwszym commitem karty: `git fetch origin main`, potem kolejny
  wolny numer po najwyższym `T-…` w `kono-state/tasks/` na `main`.
- Przy kilku sesjach naraz dwie karty mogą dostać ten sam numer. Wtedy zmienia numer karta scalona później,
  a w jej treści zostaje zdanie, pod jakim numerem występuje w starszych PR i commitach.

Status karty jest w polu `status:` nagłówka każdej karty.
