// Builds /search.json from the site's own rendered pages, so the nav search finds real page text.
// Build: reads the HTML Astro just wrote. Dev: crawls the dev server whenever the index is requested.
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const INDEX = "search.json";

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…" };

function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code) => {
    if (code[0] === "#") {
      const n = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[code.toLowerCase()] ?? m;
  });
}

const toText = (html) => decode(html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const all = (html, re) => [...html.matchAll(re)].map((m) => toText(m[1])).filter(Boolean);

/** Turns one page's HTML into a search entry, or null for pages that shouldn't be found. */
function extract(html, sitePath) {
  if (/http-equiv=["']?refresh/i.test(html)) return null; // short-link redirects
  let main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  if (!main) return null;

  main = main.replace(/<(script|style|svg|template|noscript)\b[\s\S]*?<\/\1>/gi, " ");
  const crumbs = all(main.match(/<nav\b[^>]*class="crumbs"[^>]*>([\s\S]*?)<\/nav>/i)?.[1] ?? "", /<li\b[^>]*>([\s\S]*?)<\/li>/gi);
  // Breadcrumbs, side menus and prev/next links name other pages; leave them out so results stay on topic.
  main = main.replace(/<(nav|aside)\b[\s\S]*?<\/\1>/gi, " ");

  const pageTitle = toText(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "").split(" · ")[0];
  const title = sitePath === "/" ? "Home" : all(main, /<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)[0] || pageTitle;
  const description = decode(html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] ?? "");

  return {
    path: sitePath,
    title,
    section: crumbs.length > 2 ? crumbs[1] : "",
    description,
    headings: all(main, /<h[2-4]\b[^>]*>([\s\S]*?)<\/h[2-4]>/gi),
    text: toText(main.replace(/<h1\b[\s\S]*?<\/h1>/gi, " ")),
  };
}

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(full)));
    else if (entry.name.endsWith(".html")) out.push(full);
  }
  return out;
}

/** Dev only: follow internal links from the home page and index every page found. */
async function crawl(origin, base) {
  const seen = new Set(["/"]);
  const queue = ["/"];
  const pages = [];
  while (queue.length) {
    const batch = queue.splice(0, 6);
    await Promise.all(
      batch.map(async (sitePath) => {
        const res = await fetch(`${origin}${base}${sitePath.slice(1)}${sitePath === "/" ? "" : "/"}`);
        if (!res.ok) return;
        const html = await res.text();
        const entry = extract(html, sitePath);
        if (entry) pages.push(entry);
        for (const [, href] of html.matchAll(/href="([^"#?]+)/g)) {
          if (!href.startsWith(base) || /\.[a-z0-9]+$/i.test(href)) continue;
          const next = `/${href.slice(base.length)}`.replace(/\/+$/, "") || "/";
          if (seen.size < 300 && !seen.has(next)) {
            seen.add(next);
            queue.push(next);
          }
        }
      })
    );
  }
  return pages.sort((a, b) => a.path.localeCompare(b.path));
}

export default function searchIndex() {
  let base = "/";
  return {
    name: "wci-search-index",
    hooks: {
      "astro:config:done": ({ config }) => {
        base = config.base.endsWith("/") ? config.base : `${config.base}/`;
      },
      "astro:server:setup": ({ server }) => {
        server.middlewares.use(async (req, res, next) => {
          if (req.url?.split("?")[0] !== `${base}${INDEX}`) return next();
          try {
            const pages = await crawl(`http://${req.headers.host}`, base);
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(pages));
          } catch (err) {
            next(err);
          }
        });
      },
      "astro:build:done": async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const pages = [];
        for (const file of await htmlFiles(root)) {
          const rel = path.relative(root, file).split(path.sep).join("/");
          if (rel === "404.html") continue;
          const sitePath = `/${rel.replace(/(^|\/)index\.html$/, "")}`.replace(/\/$/, "") || "/";
          const entry = extract(await readFile(file, "utf8"), sitePath);
          if (entry) pages.push(entry);
        }
        pages.sort((a, b) => a.path.localeCompare(b.path));
        await writeFile(path.join(root, INDEX), JSON.stringify(pages));
        logger.info(`Search index: ${pages.length} pages`);
      },
    },
  };
}
