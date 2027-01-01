import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// Under a domain of its own the site sits at the root. The deploy workflow passes SITE_URL and BASE_PATH as
// GitHub Pages reports them, so the same build also works under <owner>.github.io/<repository>/.
const site = process.env.SITE_URL || "https://cimlens.com";
const base = process.env.BASE_PATH || "/";

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  // Compressing drops line breaks between words and the links or values beside them.
  compressHTML: false,
  redirects: { "/features/plugins-and-ai/": "/plugins/" },
  integrations: [sitemap()],
});
