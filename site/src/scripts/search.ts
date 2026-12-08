// Nav search: loads /search.json on first use and ranks pages as you type.
import { url } from "../lib/url";

interface Entry {
  path: string;
  title: string;
  section: string;
  description: string;
  headings: string[];
  text: string;
}

interface Doc extends Entry {
  fields: { text: string; weight: number }[];
}

interface Hit {
  doc: Doc;
  score: number;
  /** What to highlight: the query terms, with any typo swapped for the word it matched. */
  terms: string[];
}

const MAX_RESULTS = 8;
const SNIPPET = 70; // characters of context on each side of the match

const root = document.querySelector<HTMLElement>(".search");

// Lowercase, no accents, punctuation turned to spaces.
const fold = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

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

function prepare(entries: Entry[]): Doc[] {
  return entries.map((e) => {
    const fields = [
      { text: fold(e.title), weight: 12 },
      { text: fold(e.section), weight: 3 },
      { text: fold(e.headings.join(" ")), weight: 5 },
      { text: fold(e.description), weight: 3 },
      { text: fold(e.text), weight: 1 },
    ];
    return { ...e, fields };
  });
}

/** How well one term matches a page, and the word it matched (differs from term only for typos). */
function scoreTerm(doc: Doc, term: string): { score: number; word: string } {
  let best = 0;
  for (const f of doc.fields) {
    if (!f.text) continue;
    const at = ` ${f.text}`.indexOf(` ${term}`);
    // Start of a word counts most, anywhere inside a word counts a little.
    const s = at >= 0 ? f.weight : f.text.includes(term) ? f.weight * 0.4 : 0;
    best = Math.max(best, s);
  }
  if (best > 0 || term.length < 4) return { score: best, word: term };

  // No exact match: allow one typo, scored a bit below a real match in the same field.
  for (const f of doc.fields) {
    for (const w of f.text.split(" ")) {
      if (w.length < 3) continue;
      if (nearly(term, w) || (w.length > term.length && nearly(term, w.slice(0, term.length)))) {
        return { score: f.weight * 0.6, word: w };
      }
    }
  }
  return { score: 0, word: term };
}

function search(docs: Doc[], query: string): Hit[] {
  const q = fold(query);
  const terms = [...new Set(q.split(" ").filter(Boolean))];
  if (!terms.length) return [];
  const hits: Hit[] = [];
  for (const doc of docs) {
    let score = 0;
    const matched: string[] = [];
    for (const term of terms) {
      const m = scoreTerm(doc, term);
      if (m.score === 0) {
        score = 0;
        break;
      }
      score += m.score;
      matched.push(m.word);
    }
    if (!score) continue;
    const title = doc.fields[0].text;
    if (title === q) score += 30;
    else if (title.startsWith(q)) score += 15;
    else if (terms.length > 1 && doc.fields.some((f) => f.text.includes(q))) score += 8;
    hits.push({ doc, score, terms: matched });
  }
  // Hub pages repeat their sub-pages' blurbs, so on a tie the sub-page (the real answer) goes first.
  return hits.sort((a, b) => b.score - a.score || Number(!a.doc.section) - Number(!b.doc.section)).slice(0, MAX_RESULTS);
}

/** Appends text to el with every query term wrapped in <mark>. */
function highlight(el: HTMLElement, text: string, terms: string[]) {
  const pattern = terms
    .filter((t) => t.length > 1)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  if (!pattern) {
    el.append(text);
    return;
  }
  const re = new RegExp(`(${pattern})`, "gi");
  text.split(re).forEach((part, i) => {
    if (i % 2) {
      const mark = document.createElement("mark");
      mark.textContent = part;
      el.append(mark);
    } else if (part) el.append(part);
  });
}

/** A short bit of the page around the first match, and the word to scroll to. */
function snippet(doc: Doc, terms: string[]): { text: string; jump?: string } {
  const lower = doc.text.toLowerCase();
  let at = -1;
  for (const t of terms) {
    const i = lower.search(new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
    if (i >= 0 && (at < 0 || i < at)) at = i;
  }
  if (at < 0) return { text: doc.description || doc.text.slice(0, SNIPPET * 2) };
  let start = Math.max(0, at - SNIPPET);
  let end = Math.min(doc.text.length, at + SNIPPET);
  if (start > 0) start = doc.text.indexOf(" ", start) + 1;
  if (end < doc.text.length) end = doc.text.lastIndexOf(" ", end);
  const jump = doc.text.slice(at).match(/^[\p{L}\p{N}'’-]+/u)?.[0];
  return { text: `${start > 0 ? "…" : ""}${doc.text.slice(start, end)}${end < doc.text.length ? "…" : ""}`, jump };
}

if (root) {
  const input = root.querySelector<HTMLInputElement>(".search__input")!;
  const panel = root.querySelector<HTMLElement>(".search__panel")!;
  const start = root.querySelector<HTMLElement>(".search__start")!;
  const list = root.querySelector<HTMLUListElement>(".search__results")!;
  const status = root.querySelector<HTMLElement>(".search__status")!;

  let docs: Promise<Doc[]> | null = null;
  let active = -1;
  let ticket = 0;

  const load = () =>
    (docs ??= fetch(url("/search.json"))
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<Entry[]>;
      })
      .then(prepare)
      .catch((err) => {
        docs = null; // try again next time
        throw err;
      }));

  const options = () => [...list.querySelectorAll<HTMLAnchorElement>("[role=option]")];

  function setActive(i: number) {
    const opts = options();
    active = opts.length ? (i + opts.length) % opts.length : -1;
    opts.forEach((o, n) => o.setAttribute("aria-selected", String(n === active)));
    const current = opts[active];
    if (current) {
      input.setAttribute("aria-activedescendant", current.id);
      current.scrollIntoView({ block: "nearest" });
    } else input.removeAttribute("aria-activedescendant");
  }

  function open() {
    panel.hidden = false;
    input.setAttribute("aria-expanded", "true");
    root!.classList.add("is-open");
  }

  function close() {
    panel.hidden = true;
    input.setAttribute("aria-expanded", "false");
    root!.classList.remove("is-open");
    setActive(-1);
  }

  async function render() {
    const query = input.value.trim();
    const mine = ++ticket;
    start.hidden = query !== "";
    list.replaceChildren();
    setActive(-1);
    if (!query) {
      status.textContent = "";
      return;
    }
    let all: Doc[];
    try {
      if (!docs) status.textContent = "Searching…";
      all = await load();
    } catch {
      if (mine === ticket) status.textContent = "Search isn't working right now. Try the menu instead.";
      return;
    }
    if (mine !== ticket) return; // a newer keystroke already took over

    const hits = search(all, query);
    hits.forEach(({ doc, terms }, n) => {
      const { text, jump } = snippet(doc, terms);
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "search__hit";
      a.id = `search-hit-${n}`;
      a.setAttribute("role", "option");
      a.setAttribute("aria-selected", "false");
      // Text fragments scroll to and flash the matched word in browsers that support them.
      const titleMatch = terms.some((t) => doc.fields[0].text.includes(t));
      a.href = url(doc.path) + (jump && !titleMatch ? `#:~:text=${encodeURIComponent(jump)}` : "");

      if (doc.section) {
        const where = document.createElement("span");
        where.className = "search__where";
        where.textContent = doc.section;
        a.append(where);
      }
      const title = document.createElement("span");
      title.className = "search__title";
      highlight(title, doc.title, terms);
      const snip = document.createElement("span");
      snip.className = "search__snip";
      highlight(snip, text, terms);
      a.append(title, snip);
      li.append(a);
      list.append(li);
    });
    status.textContent = hits.length
      ? `${hits.length} result${hits.length === 1 ? "" : "s"}`
      : `Nothing found for “${query}”. Try a different word, or ask us on the Contact page.`;
    status.classList.toggle("is-quiet", hits.length > 0);
    if (hits.length) setActive(0);
  }

  input.addEventListener("focus", () => {
    open();
    load().catch(() => {}); // warm the index before the first keystroke
  });
  input.addEventListener("input", () => {
    open();
    render();
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      open();
      setActive(active + (e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Enter") {
      const target = options()[active] ?? options()[0];
      if (target) {
        e.preventDefault();
        target.click();
      }
    } else if (e.key === "Escape") {
      e.stopPropagation(); // don't also close the phone menu
      if (input.value) {
        input.value = "";
        render();
      } else {
        close();
        input.blur();
      }
    }
  });

  // Matters when the result is on this same page: only the hash changes, so nothing reloads.
  list.addEventListener("click", (e) => {
    if ((e.target as Element).closest("a")) {
      close();
      input.blur();
    }
  });

  list.addEventListener("pointermove", (e) => {
    const opt = (e.target as Element).closest<HTMLAnchorElement>("[role=option]");
    if (opt) setActive(options().indexOf(opt));
  });

  document.addEventListener("pointerdown", (e) => {
    if (!root.contains(e.target as Node)) close();
  });
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget as Node | null)) close();
  });

  // "/" or Ctrl/Cmd+K jumps to search from anywhere on the page.
  document.addEventListener("keydown", (e) => {
    const typing = (e.target as HTMLElement).closest("input, textarea, select, [contenteditable]");
    const slash = e.key === "/" && !typing;
    const k = e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey);
    if (!slash && !k) return;
    e.preventDefault();
    if (!input.offsetParent) document.querySelector<HTMLButtonElement>(".nav__toggle")?.click(); // phone menu
    input.focus();
    input.select();
  });
}
