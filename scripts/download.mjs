import { setTimeout as wait } from "node:timers/promises";

const WAITS = [1_000, 3_000, 9_000]; // milliseconds before each new try

/** The bytes at the address. Server errors and lost connections are tried again, as they tend to pass; a 404 won't. */
export async function download(url, headers = {}, waits = WAITS) {
  for (let tries = 0; ; tries++) {
    let problem;
    try {
      const reply = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(60_000),
      });
      if (reply.ok) return Buffer.from(await reply.arrayBuffer());
      problem = new Error(`${url}: ${reply.status} ${reply.statusText}`);
      if (reply.status < 500) tries = waits.length;
    } catch (error) {
      problem = new Error(`${url}: ${error.message}`, { cause: error });
    }
    if (tries >= waits.length) throw problem;
    console.warn(`${problem.message.trim()}, trying again`);
    await wait(waits[tries]);
  }
}
