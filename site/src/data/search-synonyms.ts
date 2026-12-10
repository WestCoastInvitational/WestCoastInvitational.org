// Words people type into the site search that a page answers without using them.
// When a search word is in `words`, the pages in `pages` rank first for it.
// One lowercase word per entry, no spaces. Use page paths from the menu (data/nav.ts);
// a path that isn't a real page is ignored, so a renamed page just stops being boosted.

export interface SearchSynonym {
  words: string[];
  pages: string[];
}

export const searchSynonyms: SearchSynonym[] = [
  {
    words: ["fee", "fees", "cost", "costs", "price", "prices", "pricing", "pay", "paying", "payment", "payments", "money", "invoice", "refund", "refunds"],
    pages: ["/teams/signup"],
  },
  { words: ["register", "registration", "apply", "application", "deadline", "enroll"], pages: ["/teams/signup"] },
  { words: ["parking", "park", "load", "loadin", "unload", "arrival", "address", "location", "map"], pages: ["/event/venue"] },
  { words: ["hotel", "hotels", "motel", "stay", "staying", "lodging", "accommodation", "accommodations"], pages: ["/travel/hotels"] },
  { words: ["food", "lunch", "dinner", "breakfast", "eat", "eating", "meal", "meals", "snack", "snacks", "pizza"], pages: ["/event/food", "/travel/restaurants"] },
  { words: ["airport", "flight", "flights", "fly", "train", "bus", "transit", "ferry", "directions"], pages: ["/travel/getting-here"] },
  { words: ["visa", "visas", "passport", "invitation", "letter"], pages: ["/travel/international"] },
  { words: ["emergency", "hospital", "medical", "injury", "doctor", "urgent", "ambulance"], pages: ["/event/health-safety"] },
  { words: ["prize", "prizes", "trophy", "trophies", "winner", "winners"], pages: ["/event/awards"] },
  { words: ["livestream", "stream", "watch", "youtube"], pages: ["/teams/quick-links"] },
  { words: ["email", "phone", "call", "discord", "instagram"], pages: ["/contact"] },
];
