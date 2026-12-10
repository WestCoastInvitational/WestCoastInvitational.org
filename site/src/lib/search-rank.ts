// Ranks pages for the nav search. No DOM in here, so it can be tested on its own.
import { searchSynonyms } from "../data/search-synonyms";

export interface Entry {
  path: string;
  title: string;
  section: string;
  description: string;
  headings: string[];
  text: string;
}

interface Field {
  /** Folded text (see fold). */
  text: string;
  words: string[];
  weight: number;
}

export interface Doc extends Entry {
  fields: Field[];
}

export interface Hit {
  doc: Doc;
  score: number;
  /** How many of the query's words this page matched. */
  matched: number;
  /** What to highlight: query words, or the page's own word when a typo or synonym matched. */
  terms: string[];
}

export interface Results {
  hits: Hit[];
  /** How many words in the query count (small words like "the" and "to" don't, unless that's all there is). */
  wanted: number;
}

const MAX_RESULTS = 8;
const MAX_TERMS = 12; // a pasted paragraph shouldn't stall typing
const TITLE = 12; // weight of a title match; a synonym counts as much as one

// Small words that would match nearly every page.
const STOP = new Set(
  "a about also an and any are as at be by can do does for from has have how i if in is it its me much my need of on or our should so the their them there this to us want we what when where which who why will with you your".split(" ")
);

/** Lowercase, no accents, punctuation turned to spaces. */
export const fold = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// Hyphenated words are also indexed joined up, so "wifi" finds "Wi-Fi" and "loadin" finds "Load-in".
// En dashes are left alone: they mark ranges like "10–11".
const HYPHENATED = /[\p{L}\p{N}]+(?:[-‐‑][\p{L}\p{N}]+)+/gu;
const HAS_HYPHEN = /[\p{L}\p{N}][-‐‑][\p{L}\p{N}]/u;
const joined = (s: string) => fold(s).replaceAll(" ", "");

const pagePath = (p: string) => p.replace(/\/+$/, "") || "/";

// word -> the synonym groups it belongs to
const synonyms = new Map<string, { words: string[]; pages: Set<string> }[]>();
for (const group of searchSynonyms) {
  const entry = { words: group.words.map(fold), pages: new Set(group.pages.map(pagePath)) };
  for (const word of entry.words) synonyms.set(word, [...(synonyms.get(word) ?? []), entry]);
}

/** True if a and b are at most one typo apart (swap, insert, delete, or change). */
function nearly(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (i === a.length && i === b.length) return true;
  return (
    a.slice(i + 1) === b.slice(i + 1) || // change
    a.slice(i + 1) === b.slice(i) || // delete
    a.slice(i) === b.slice(i + 1) || // insert
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) // swap
  );
}

export function prepare(entries: Entry[]): Doc[] {
  const field = (text: string, weight: number): Field => {
    const folded = fold(text);
    const words = folded ? folded.split(" ") : [];
    for (const word of text.match(HYPHENATED) ?? []) words.push(joined(word));
    return { text: folded, words, weight };
  };
  return entries.map((e) => ({
    ...e,
    fields: [
      field(e.title, TITLE),
      field(e.section, 3),
      field(e.headings.join(" "), 5),
      field(e.description, 3),
      field(e.text, 1),
    ],
  }));
}

interface Match {
  score: number;
  word: string;
}

/**
 * How well one query word matches a page. Whole words count most, then the start of a word.
 * The end of a long compound word counts a little ("stream" in "livestream"), and never at title weight.
 * Text in the middle of a word never counts, so "fee" doesn't find "coffee".
 */
function exact(doc: Doc, term: string, prefix: boolean): Match | null {
  let best: Match | null = null;
  const take = (score: number, word: string) => {
    if (!best || score > best.score) best = { score, word };
  };
  for (const f of doc.fields) {
    for (const w of f.words) {
      if (w === term) take(f.weight, term);
      else if (prefix && w.startsWith(term)) take(f.weight * 0.75, term);
      else if (term.length >= 5 && w.length > term.length && w.endsWith(term)) take(0.5, w);
    }
  }
  return best;
}

/** One typo, for words of 5+ letters, matched only from the start of a word and scored below a real match. */
function typo(doc: Doc, term: string): Match | null {
  let best: Match | null = null;
  for (const f of doc.fields) {
    for (const w of f.words) {
      if (w.length < 4 || w[0] !== term[0] || (best && best.score >= f.weight * 0.5)) continue;
      const whole = nearly(term, w);
      // Still typing: "hotle" finds "hotels". The first three letters have to be right.
      const start = w.length > term.length && w.startsWith(term.slice(0, 3)) && nearly(term, w.slice(0, term.length));
      if (whole || start) best = { score: f.weight * 0.5, word: w };
    }
  }
  return best;
}

/** The synonym groups that point this query word at this page. */
function pinsFor(doc: Doc, term: string) {
  return (synonyms.get(term) ?? []).filter((g) => g.pages.has(pagePath(doc.path)));
}

/** The first word from a synonym group that appears on the page, so the snippet can show it. */
function pageWordFor(doc: Doc, groups: { words: string[] }[]): string | undefined {
  for (const g of groups) {
    for (const word of g.words) {
      if (doc.fields.some((f) => f.words.some((w) => w === word || w.startsWith(word)))) return word;
    }
  }
}

const onSite = (docs: Doc[], term: string) => docs.some((d) => exact(d, term, true));

/** The query's words. A hyphenated word stays whole ("wi-fi" -> "wifi") if the site has it that way. */
function queryWords(docs: Doc[], query: string): string[] {
  const words = query.split(/\s+/).flatMap((token) => {
    const parts = fold(token).split(" ").filter(Boolean);
    const whole = parts.join("");
    return parts.length > 1 && HAS_HYPHEN.test(token) && (synonyms.has(whole) || onSite(docs, whole)) ? [whole] : parts;
  });
  return [...new Set(words)].slice(0, MAX_TERMS);
}

export function search(docs: Doc[], query: string): Results {
  const q = fold(query);
  const all = queryWords(docs, query);
  const content = all.filter((t) => !STOP.has(t));
  const terms = content.length ? content : all;
  if (!terms.length) return { hits: [], wanted: 0 };
  const last = all[all.length - 1];

  // Short words only match whole words, except the one still being typed: "wi fi" shouldn't find "with first".
  const prefixOk = (t: string) => t.length > 2 || t === last;
  // Typos only get a chance when the word isn't on the site at all.
  const typoOk = new Map(terms.map((t) => [t, t.length >= 5 && !onSite(docs, t) && !synonyms.has(t)]));
  // A typo of a synonym still points at its page: "parkng" -> "parking".
  const alias = new Map(
    terms.map((t) => [t, typoOk.get(t) ? [...synonyms.keys()].find((k) => k[0] === t[0] && nearly(t, k)) : undefined])
  );

  const hits: Hit[] = [];
  const bestBets = new Set<Doc>();
  for (const doc of docs) {
    let score = 0;
    let matched = 0;
    let pinned = 0;
    const words: string[] = [];
    for (const term of terms) {
      let m = exact(doc, term, prefixOk(term)) ?? (typoOk.get(term) ? typo(doc, term) : null);
      const groups = [...pinsFor(doc, term), ...pinsFor(doc, alias.get(term) ?? "")];
      if (groups.length) {
        pinned++;
        const word = m?.word ?? pageWordFor(doc, groups) ?? term;
        m = { score: Math.max(m?.score ?? 0, TITLE), word };
      }
      if (!m) continue;
      matched++;
      score += m.score;
      words.push(m.word);
    }
    if (!matched) continue;

    const title = doc.fields[0].text;
    if (title === q) score += 30;
    else if (title.startsWith(q)) score += 15;
    else if (all.length > 1 && doc.fields.some((f) => ` ${f.text} `.includes(` ${q}`))) score += 8;

    // Every word in the query is a synonym for this page: it's the answer, so it goes first.
    if (pinned === terms.length) bestBets.add(doc);
    hits.push({ doc, score, matched, terms: [...new Set(words)] });
  }

  hits.sort(
    (a, b) =>
      b.matched - a.matched || // pages with every word first
      Number(bestBets.has(b.doc)) - Number(bestBets.has(a.doc)) ||
      b.score - a.score ||
      // Hub pages repeat their sub-pages' blurbs, so on a tie the sub-page (the real answer) goes first.
      Number(!a.doc.section) - Number(!b.doc.section)
  );
  return { hits: hits.slice(0, MAX_RESULTS), wanted: terms.length };
}

/** True if word appears at the start of a word in text (both folded). */
export const startsWord = (text: string, word: string) => ` ${text}`.includes(` ${word}`);
