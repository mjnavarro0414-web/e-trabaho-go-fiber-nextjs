/**
 * Everyday words, Filipino and English, for each kind of work, by category
 * slug. They let "tubero" find someone who wrote "Plumber".
 */
const words: Record<string, string[]> = {
  carpentry: ["karpintero", "konstruksiyon", "karpinterya", "carpenter", "construction", "mason", "kantero", "welder", "pintor", "painter", "bubong", "roof", "furniture", "muwebles"],
  electrical: ["elektrisyan", "electrician", "kuryente", "wiring", "aircon", "appliance"],
  plumbing: ["tubero", "plumber", "tubo", "gripo", "faucet", "pipe", "barado"],
  "cleaning-laundry": ["labandera", "paglalaba", "labada", "laundry", "linis", "paglilinis", "cleaner", "kasambahay", "plantsa", "ironing"],
  tutoring: ["tutor", "pagtuturo", "guro", "teacher", "turo", "lessons"],
  "driving-delivery": ["driver", "pagmamaneho", "tsuper", "drayber", "delivery", "hatid", "tricycle", "traysikel", "hakot", "lipat"],
  "farm-fishing": ["magsasaka", "pagsasaka", "pangingisda", "farmer", "mangingisda", "fisherman", "bukid", "palay", "ani", "harvest"],
  "food-catering": ["kusinero", "pagluluto", "kusinera", "cook", "luto", "handaan", "baker", "panadero"],
  "beauty-wellness": ["manikurista", "pagpapaganda", "manicure", "barbero", "barber", "gupit", "haircut", "masahe", "massage", "hilot", "makeup"],
  "retail-sales": ["tindera", "pagtitinda", "pagbebenta", "tindero", "cashier", "kahera", "sales", "tindahan"],
  "office-clerical": ["encoder", "opisina", "typist", "clerk", "bookkeeper", "secretary", "sekretarya"],
};

/** The kinds of work a search is about, as category slugs. */
export function categoriesFor(query: string) {
  const typed = query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return Object.entries(words)
    .filter(([, known]) =>
      typed.some((word) =>
        known.some(
          (entry) =>
            entry === word || (word.length >= 4 && entry.startsWith(word)),
        ),
      ),
    )
    .map(([slug]) => slug);
}
