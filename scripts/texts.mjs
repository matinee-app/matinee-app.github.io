// What a text from the Matinee repo needs before it can be a page here.
export const REPO = "https://github.com/matinee-app/matinee";

/** Where a file of the Matinee repo is a page of this site. */
const PAGES = {
  "README.md": "/",
  "docs/guide.md": "/guide",
  "CHANGELOG.md": "/changelog",
  "PRIVACY.md": "/privacy",
  LICENSE: "/license",
  "THIRD-PARTY-NOTICES.md": "/license",
};

/** @param {string} file its path in the Matinee repo @param {string} text @param {string} ref the tag or branch it is from */
export function forSite(file, text, ref) {
  text = text.replaceAll("\r\n", "\n");
  if (file === "CHANGELOG.md") {
    text = text
      .replace(/ \(\[[0-9a-f]{7,40}\]\([^)]*\/commit\/[^)]*\)\)/g, "")
      .replaceAll("https://github.com/mtfarkas/matinee/", `${REPO}/`);
  }
  if (file === "docs/guide.md") {
    // The page has its own contents, and Home in place of the README
    text = text
      .replace(/^(?:- \[[^\]]+\]\(#[^)]+\)\n)+\n?/m, "")
      .replaceAll("[README](", "[home page](");
  }
  // These sit under the license, on the same page.
  if (file === "THIRD-PARTY-NOTICES.md") text = text.replace(/^#+ /gm, "#$&");
  return text.replace(
    /\]\((?![a-z][a-z0-9+.-]*:|#|\/)([^)\s]+)\)/gi,
    (_, link) => {
      const [path, id] = link.split("#");
      const target = new URL(path, `https://x/${file}`).pathname.slice(1);
      const page = PAGES[target];
      return `](${page ?? `${REPO}/blob/${ref}/${target}`}${id ? `#${id}` : ""})`;
    },
  );
}
