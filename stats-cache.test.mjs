import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createCache, refreshMs } from "./stats-cache.mjs";

test("stats refresh, coalesce, persist, retry and isolate failures", async (t) => {
  const folder = await mkdtemp(join(tmpdir(), "portfolio-test-"));
  t.after(() => rm(folder, { recursive: true, force: true }));
  let now = 1000,
    calls = 0;
  const options = { folder, clock: () => now, log: () => {} };
  const profile = (n) => ({
    handle: "test",
    badges: [],
    metrics: [{ label: "Solved", value: n }],
  });
  const sources = {
    A: async () => {
      calls++;
      if (calls === 2) throw Error("blocked");
      return profile(calls);
    },
    B: async () => profile(now),
  };
  const baseline = { A: profile(0), B: profile(0) };
  const read = await createCache(sources, baseline, options);
  await Promise.all([read(), read(), read()]);
  assert.equal(calls, 1);
  const readAgain = await createCache(sources, baseline, options);
  assert.equal((await readAgain()).A.checkedAt, 1000);
  assert.equal(calls, 1);
  now += refreshMs;
  const partial = await readAgain();
  assert.equal(partial.A.stale, true);
  assert.equal(partial.A.metrics[0].value, 1);
  assert.equal(partial.B.metrics[0].value, now);
  await readAgain();
  assert.equal(calls, 2);
  now += 300000;
  const recovered = await readAgain();
  assert.equal(recovered.A.metrics[0].value, 3);
  assert.equal(recovered.A.stale, false);
});
