import { defineConfig } from "astro/config";
import searchIndex from "./integrations/search-index.mjs";

// BASE_PATH is only set for the test site, which lives under /wci-preview.
export default defineConfig({
  site: "https://www.westcoastinvitational.org",
  base: process.env.BASE_PATH || "/",
  build: { format: "directory" },
  devToolbar: { enabled: false }, // it floats over the page and blocks hovering on localhost
  integrations: [searchIndex()],
});
