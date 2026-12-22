import type { APIRoute } from "astro";
import { ALSO, BEFORE, DOWNLOAD, REPO, SIZE, SUMMARY, VERSION } from "@/site";

// The site in short, for assistants (llmstxt.org)
export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const facts = [...ALSO, ...BEFORE].map(
    ([name, text]) => `- ${name}: ${text}`,
  );
  return new Response(`# Matinee

> ${SUMMARY}

- Version: ${VERSION} (${SIZE})
- Price: free, open source under GPL-3.0-or-later
- Needs: Windows 10 or 11, and a Jellyfin server, 10.10 or newer
- Works with a mouse, a keyboard or a gamepad
${facts.join("\n")}

## Pages

- [Guide](${url("/guide")}): every feature, keyboard shortcut and gamepad button
- [Changelog](${url("/changelog")}): what changed in each version
- [Privacy](${url("/privacy")}): what Matinee sends and keeps
- [License](${url("/license")}): the license and third-party notices

## Elsewhere

- [Download](${DOWNLOAD}): the latest release
- [Source code](${REPO})
- [Report a problem](${REPO}/issues/new/choose)
`);
};
