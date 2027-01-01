# CIMlens website

The website of [CIMlens](https://github.com/kickstage/cimlens), at cimlens.com. Static pages built with
[Astro](https://astro.build) and published on GitHub Pages.

```sh
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # into dist/
```

## Where things are

| Path | What |
| --- | --- |
| `src/data/site.ts` | name, links and company, used by every page |
| `src/data/features.ts` | the feature groups; each becomes a page under `/features/` |
| `src/data/release.ts` | reads the latest release from GitHub when the site is built |
| `src/pages/` | the pages |
| `screenshots/` | the screenshots, as captured (2880 × 1800); the build makes the sizes the pages need |
| `public/CNAME` | the domain GitHub Pages serves the site under |

## Downloads

The download buttons take their files from the latest GitHub release of `kickstage/cimlens`. Until a release
with installers exists they lead to the download page, which says so. The site is rebuilt every day and on
every push, so a new release appears without a change here; run the Deploy workflow by hand to have it at once.

## Screenshots

Screenshots only ever show public test models, such as ENTSO-E's CGMES test configurations. They are taken of
a 1440 × 900 window at 2x.

## The comparison page

`src/pages/cimdesk-alternative.astro` states facts about another product. Each comes from the public page
named at the top of that file. Check them against it again, and move the date, whenever the page is touched.
