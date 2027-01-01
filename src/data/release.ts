// The latest release, read from GitHub when the site is built. Until there is one (or when GitHub cannot be
// reached) the pages link to the releases page instead of to a file.
import { site } from "./site";

export type Platform = "mac" | "windows" | "linux";

export interface Asset {
  label: string;
  name: string;
  url: string;
  size: number;
}

export interface Release {
  version: string;
  date: string;
  notes: string;
  /** What the main button offers, per platform. */
  primary: Partial<Record<Platform, Asset>>;
  /** Every installer, per platform, the primary one first. */
  all: Record<Platform, Asset[]>;
}

interface GithubAsset {
  name: string;
  browser_download_url: string;
  size: number;
}

// First match wins as the platform's main download.
const kinds: { platform: Platform; label: string; test: (name: string) => boolean }[] = [
  { platform: "mac", label: "Disk image, Apple silicon and Intel", test: (n) => /universal.*\.dmg$/i.test(n) },
  { platform: "mac", label: "Disk image, Apple silicon", test: (n) => /(aarch64|arm64).*\.dmg$/i.test(n) },
  { platform: "mac", label: "Disk image, Intel", test: (n) => /(x64|x86_64).*\.dmg$/i.test(n) },
  { platform: "windows", label: "Installer", test: (n) => /setup\.exe$/i.test(n) },
  { platform: "windows", label: "MSI package, for managed installs", test: (n) => /\.msi$/i.test(n) },
  { platform: "linux", label: "AppImage", test: (n) => /\.AppImage$/i.test(n) },
  { platform: "linux", label: "Debian package", test: (n) => /\.deb$/i.test(n) },
  { platform: "linux", label: "RPM package", test: (n) => /\.rpm$/i.test(n) },
];

async function load(): Promise<Release | null> {
  const api = site.repo.replace("https://github.com/", "https://api.github.com/repos/") + "/releases/latest";
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const response = await fetch(api, { headers });
    if (!response.ok) return null;
    const data = await response.json();
    const all: Release["all"] = { mac: [], windows: [], linux: [] };
    for (const kind of kinds) {
      for (const asset of data.assets as GithubAsset[]) {
        if (kind.test(asset.name))
          all[kind.platform].push({ label: kind.label, name: asset.name, url: asset.browser_download_url, size: asset.size });
      }
    }
    const primary: Release["primary"] = {};
    for (const platform of ["mac", "windows", "linux"] as Platform[]) if (all[platform][0]) primary[platform] = all[platform][0];
    if (!Object.keys(primary).length) return null;
    return {
      version: String(data.tag_name).replace(/^v/, ""),
      date: String(data.published_at).slice(0, 10),
      notes: data.html_url,
      primary,
      all,
    };
  } catch {
    return null;
  }
}

export const release = await load();

export const platformNames: Record<Platform, string> = { mac: "macOS", windows: "Windows", linux: "Linux" };
