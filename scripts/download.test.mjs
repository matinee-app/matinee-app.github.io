import assert from "node:assert/strict";
import { test } from "node:test";
import { download } from "./download.mjs";

const NO_WAIT = [0, 0, 0];

/** Answers each request with the next reply, or fails with it when it is an error. */
function answers(t, ...replies) {
  return t.mock.method(globalThis, "fetch", async () => {
    const reply = replies.shift();
    if (reply instanceof Error) throw reply;
    return reply;
  }).mock;
}

test("a download is tried again after a server error or a lost connection", async (t) => {
  const fetched = answers(
    t,
    new Response("", { status: 503 }),
    new TypeError("fetch failed"),
    new Response("text"),
  );
  assert.equal(String(await download("https://x.y/a", {}, NO_WAIT)), "text");
  assert.equal(fetched.callCount(), 3);
});

test("a download that keeps failing ends with the last error", async (t) => {
  const fetched = answers(
    t,
    ...[500, 502, 503, 504].map((status) => new Response("", { status })),
  );
  await assert.rejects(
    download("https://x.y/a", {}, NO_WAIT),
    /https:\/\/x\.y\/a: 504/,
  );
  assert.equal(fetched.callCount(), 4);
});

test("a file that isn't there is not asked for again", async (t) => {
  const fetched = answers(t, new Response("", { status: 404 }));
  await assert.rejects(download("https://x.y/a", {}, NO_WAIT), /404/);
  assert.equal(fetched.callCount(), 1);
});
