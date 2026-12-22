import release from "@/matinee/release.json";

export const REPO = "https://github.com/matinee-app/matinee";
export const DOWNLOAD = `${REPO}/releases/latest`;
export const VERSION = release.version;
export const SIZE = `${Math.round(release.size / 1024 / 1024)} MB`;

export const SUMMARY =
  "Matinee is a free, open source Jellyfin player for Windows 10 and 11. It plays the original file through mpv and never asks your server to transcode.";

type Fact = [name: string, text: string];

export const ALSO: Fact[] = [
  ["Skips intros and credits", "With a button, or by itself."],
  ["Remembers your tracks", "Audio and subtitles, for each show."],
  ["Reconnects", "And carries on where it stopped."],
  ["Styles subtitles", "Font, size, colours, position and delay."],
];

export const BEFORE: Fact[] = [
  [
    "Windows will warn you",
    "Matinee isn't code-signed, because certificates cost money every year and this is a hobby project. Click More info, then Run anyway.",
  ],
  [
    "Setup or zip",
    "The setup keeps itself up to date. The zip needs no installing, and you update it yourself.",
  ],
  ["It never transcodes", "A file your PC can't decode won't play."],
  ["Windows and Jellyfin only, for now", "Emby, Plex and Linux are planned."],
];

/** The app as schema.org data. Only what the site also says in words: no ratings, which would be made up. */
export function app(site: URL, screenshots: string[]) {
  const url = (path: string) => new URL(path, site).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": url("/#site"),
        name: "Matinee",
        url: url("/"),
        inLanguage: "en",
        about: { "@id": url("/#app") },
      },
      {
        "@type": "SoftwareApplication",
        "@id": url("/#app"),
        name: "Matinee",
        description: SUMMARY,
        url: url("/"),
        image: url("/preview.png"),
        screenshot: screenshots.map(url),
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Windows 10, Windows 11",
        softwareRequirements: "Jellyfin 10.10 or newer",
        softwareVersion: release.version,
        dateModified: release.date,
        fileSize: SIZE,
        downloadUrl: DOWNLOAD,
        releaseNotes: url("/changelog"),
        softwareHelp: { "@type": "CreativeWork", url: url("/guide") },
        license: "https://spdx.org/licenses/GPL-3.0-or-later.html",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
        author: { "@type": "Person", name: "Mate Farkas" },
        sameAs: REPO,
      },
    ],
  };
}
