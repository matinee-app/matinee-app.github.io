import assert from "node:assert/strict";
import { test } from "node:test";
import { forSite } from "./texts.mjs";

test("links between the texts lead to this site's pages", () => {
  assert.equal(
    forSite(
      "docs/guide.md",
      "[a](../README.md) [b](../PRIVACY.md) [c](#updates)",
      "v1.0.0",
    ),
    "[a](/) [b](/privacy) [c](#updates)",
  );
  assert.equal(
    forSite("README.md", "[a](docs/guide.md#gamepad)", "v1.0.0"),
    "[a](/guide#gamepad)",
  );
});

test("other files of the repo open on GitHub, at the version the text is from", () => {
  assert.equal(
    forSite(
      "docs/guide.md",
      "[a](../SECURITY.md) [b](https://mpv.io) [c](mailto:x@y.z)",
      "v1.0.0",
    ),
    "[a](https://github.com/matinee-app/matinee/blob/v1.0.0/SECURITY.md) [b](https://mpv.io) [c](mailto:x@y.z)",
  );
});

test("the changelog keeps its issues and loses its commits and the old address", () => {
  const old = "https://github.com/mtfarkas/matinee";
  assert.equal(
    forSite(
      "CHANGELOG.md",
      `* a fix ([#12](${old}/issues/12)) ([d2eb286](${old}/commit/d2eb286ab87cc5d6))\r\n`,
      "v1.0.0",
    ),
    "* a fix ([#12](https://github.com/matinee-app/matinee/issues/12))\n",
  );
});

test("the third-party notices fit under the license's own heading", () => {
  assert.equal(
    forSite("THIRD-PARTY-NOTICES.md", "# Notices\n\n## mpv\n", "v1.0.0"),
    "## Notices\n\n### mpv\n",
  );
});

test("the guide leaves its contents list to the page and calls the README the home page", () => {
  assert.equal(
    forSite(
      "docs/guide.md",
      "See the [README](../README.md).\n\n- [A](#a)\n- [B](#b)\n\n## A\n",
      "v1.0.0",
    ),
    "See the [home page](/).\n\n## A\n",
  );
});
