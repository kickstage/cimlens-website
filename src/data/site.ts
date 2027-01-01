// Everything about the product that more than one page says.
export const site = {
  name: "CIMlens",
  tagline: "The open-source viewer and editor for CGMES models",
  description:
    "CIMlens is a free, open-source desktop application for CGMES and CIM models, written in Rust: browse, validate, edit, compare and query CIMXML files on macOS, Windows and Linux.",
  repo: "https://github.com/kickstage/cimlens",
  releases: "https://github.com/kickstage/cimlens/releases",
  issues: "https://github.com/kickstage/cimlens/issues",
  docs: "https://docs.cimlens.com",
  licence: "MIT",
  company: {
    name: "Kick Stage d.o.o.",
    brand: "Kickstage",
    url: "https://kickstage.com",
  },
};

/** A path of this site, below wherever the site is published. */
export function href(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
