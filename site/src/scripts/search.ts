// Nav search: loads /search.json on first use and ranks pages as you type (ranking lives in lib/search-rank.ts).
import { url } from "../lib/url";
import { prepare, search, startsWord, type Doc, type Entry } from "../lib/search-rank";

const SNIPPET = 70; // characters of context on each side of the match

const root = document.querySelector<HTMLElement>(".search");

// One word as a pattern, letting a hyphen sit between any two letters: "wifi" also finds "Wi-Fi".
const pattern = (word: string) => [...word].map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[-‐‑]?");
/** Matches any of the words, only where a word starts (so "fee" never lights up inside "coffee"). */
const wordStarts = (terms: string[]) =>
  terms.length
    ? new RegExp(`(?<![\\p{L}\\p{N}])(${[...terms].sort((a, b) => b.length - a.length).map(pattern).join("|")})`, "giu")
    : null;

/** Appends text to el with every query term wrapped in <mark>. */
function highlight(el: HTMLElement, text: string, terms: string[]) {
  const re = wordStarts(terms.filter((t) => t.length > 1));
  if (!re) {
    el.append(text);
    return;
  }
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
  const re = wordStarts(terms);
  const at = re ? doc.text.search(re) : -1;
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
      if (mine === ticket) status.textContent = "Search isn’t working right now. Try the menu instead.";
      return;
    }
    if (mine !== ticket) return; // a newer keystroke already took over

    const { hits, wanted } = search(all, query);
    hits.forEach(({ doc, terms }, n) => {
      const { text, jump } = snippet(doc, terms);
      const li = document.createElement("li");
      li.setAttribute("role", "none"); // the listbox owns the options directly
      const a = document.createElement("a");
      a.className = "search__hit";
      a.id = `search-hit-${n}`;
      a.setAttribute("role", "option");
      a.setAttribute("aria-selected", "false");
      // Text fragments scroll to and flash the matched word in browsers that support them.
      const titleMatch = terms.some((t) => startsWord(doc.fields[0].text, t));
      a.href = url(doc.path) + (jump && !titleMatch ? `#:~:text=${encodeURIComponent(jump)}` : "");

      // Page name, then the section it's in, as plain muted text: "Pit Information · Team Info"
      const name = document.createElement("span");
      name.className = "search__name";
      const title = document.createElement("span");
      title.className = "search__title";
      highlight(title, doc.title, terms);
      name.append(title);
      if (doc.section) {
        const where = document.createElement("span");
        where.className = "search__where";
        const dot = document.createElement("span");
        dot.setAttribute("aria-hidden", "true");
        dot.textContent = " · ";
        where.append(dot, doc.section);
        name.append(where);
      }
      const snip = document.createElement("span");
      snip.className = "search__snip";
      highlight(snip, text, terms);
      a.append(name, snip);
      li.append(a);
      list.append(li);
    });
    const partial = hits.length > 0 && hits[0].matched < wanted;
    status.textContent = !hits.length
      ? `Nothing found for “${query}”. Try a different word, or ask us on the Contact page.`
      : partial
        ? "No page has all of those words. These have some of them."
        : `${hits.length} result${hits.length === 1 ? "" : "s"}`;
    status.classList.toggle("is-quiet", hits.length > 0 && !partial);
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
      // First Esc clears the box, the next closes the list. Focus stays in the box, so keyboard users
      // keep their place. Once both are done, Esc passes through and closes the phone menu.
      if (input.value) {
        e.stopPropagation();
        input.value = "";
        render();
      } else if (!panel.hidden) {
        e.stopPropagation();
        close();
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

  /** Puts the cursor in the search box, opening the phone menu first if the box is hidden in it. */
  function reveal() {
    if (!input.offsetParent) document.querySelector<HTMLButtonElement>(".nav__toggle")?.click();
    input.focus();
    input.select();
  }

  // Phones and narrow windows: the search button next to the menu button.
  document.querySelector(".nav__find")?.addEventListener("click", reveal);

  // "/" or Ctrl/Cmd+K jumps to search from anywhere on the page.
  document.addEventListener("keydown", (e) => {
    const typing = (e.target as HTMLElement).closest("input, textarea, select, [contenteditable]");
    const slash = e.key === "/" && !typing;
    const k = e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey);
    if (!slash && !k) return;
    e.preventDefault();
    reveal();
  });
}
