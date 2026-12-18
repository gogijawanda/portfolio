const handle = "gurwinderc7bh";
const url = "https://www.geeksforgeeks.org/profile/" + handle + "?tab=activity";

const count = (value) => Number.isSafeInteger(value) && value >= 0;

// The public profile serializes its statistics as a Next.js flight record.
// Parse the two layers of JSON, never evaluate page scripts.
export function parseGeeks(html) {
  const scripts = html.matchAll(
    /self\.__next_f\.push\((\[1,\s*"(?:[^"\\]|\\.)*"\])\)/g,
  );
  let payload = "";
  for (const [, chunk] of scripts) {
    payload += JSON.parse(chunk)[1];
  }
  for (const row of payload.split("\n")) {
    if (!row.includes('"total_problems_solved"')) continue;
    const model = JSON.parse(row.slice(row.indexOf(":") + 1));
    const profile = model?.[3];
    if (profile?.username !== handle) continue;
    const stats = profile.articleCount;
    if (!count(stats?.total_problems_solved) || !count(stats.score)) continue;
    const metrics = [
      { label: "Problems solved", value: stats.total_problems_solved },
      { label: "Coding score", value: stats.score },
    ];
    if (count(stats.institute_rank) && stats.institute_rank > 0) {
      metrics.push({
        label: "Institute rank",
        value: "#" + stats.institute_rank,
      });
    }
    if (count(stats.pod_solved_longest_streak)) {
      const days = stats.pod_solved_longest_streak;
      metrics.push({
        label: "Best POTD streak",
        value: days + (days === 1 ? " day" : " days"),
      });
    }
    // This profile's public activity record exposes no badge collection.
    return { handle, metrics, badges: [] };
  }
  throw new Error("GeeksforGeeks profile statistics unavailable");
}

export async function geeks() {
  const response = await fetch(url, { signal: AbortSignal.timeout(6500) });
  if (!response.ok) throw new Error("GeeksforGeeks HTTP " + response.status);
  return parseGeeks(await response.text());
}
