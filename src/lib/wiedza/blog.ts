// Wczytanie kolekcji „wiedza” dla stron bloga: walidacja reguł między wpisami (kolekcja.mjs) i tryb szkiców.
// Szkice widać w `astro dev` i w buildzie z REVAGY_SZKICE=1; produkcyjny build ich nie zawiera.
import { getCollection } from 'astro:content';
import { stanBloga, trybSzkicow } from './kolekcja.mjs';

export async function wczytajBlog() {
  const wpisy = await getCollection('wiedza');
  return stanBloga(wpisy, { szkice: trybSzkicow(process.env, import.meta.env.DEV) });
}
