import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

export const refreshMs = 15 * 60_000;
const retryMs = 5 * 60_000;

function valid(data, original) {
  return (
    data?.handle === original.handle &&
    Array.isArray(data?.badges) &&
    Array.isArray(data.metrics) &&
    data.metrics.length > 0 &&
    data.metrics.every(
      (m) =>
        typeof m?.label === "string" &&
        (Number.isFinite(m.value) || typeof m.value === "string"),
    )
  );
}

// Independent timers and one in-flight request per source. A failing profile
// never overwrites the last successful result, or blocks subsequent reads.
export async function createCache(
  sources,
  baseline,
  { folder = ".cache", clock = Date.now, log = console.warn } = {},
) {
  const entries = await Promise.all(
    Object.entries(sources).map(async ([name, get]) => {
      const path = join(folder, name + ".json");
      const original = baseline[name];
      let value = { ...original, checkedAt: null, stale: true };
      let pending,
        next = 0;
      try {
        const saved = JSON.parse(await readFile(path, "utf8"));
        if (
          valid(saved, original) &&
          Number.isSafeInteger(saved.checkedAt) &&
          saved.checkedAt <= clock()
        ) {
          value = saved;
          next = value.checkedAt + refreshMs;
        }
      } catch (error) {
        if (error.code !== "ENOENT")
          log("Ignoring unreadable profile cache", name);
      }
      const load = async () => {
        try {
          const updated = await get();
          if (!valid(updated, original)) throw Error("Incomplete statistics");
          value = { ...updated, checkedAt: clock(), stale: false };
          next = clock() + refreshMs;
        } catch (error) {
          value = { ...value, stale: true };
          next = clock() + retryMs;
          log(name, "retaining last known statistics:", error.message);
          return;
        }
        try {
          await mkdir(folder, { recursive: true });
          const tmp = path + "." + process.pid + ".tmp";
          await writeFile(tmp, JSON.stringify(value));
          await rename(tmp, path);
        } catch {
          log("Using memory cache for", name);
        }
      };
      return async () => {
        if (clock() >= next) {
          pending ??= load().finally(() => {
            pending = null;
          });
          await pending;
        }
        return [name, value];
      };
    }),
  );
  return async () =>
    Object.fromEntries(await Promise.all(entries.map((fn) => fn())));
}
