import { setTimeout as pause } from "node:timers/promises";

const handle = "GurwinderSingh";
const metric = (label, value) => ({ label, value });
async function request(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(4200) });
  if (!response.ok) throw new Error("Profile unavailable: " + response.status);
  return response;
}

export function parseCF(html) {
  const plain = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  const solved = plain.match(/([\d,]+) problems? solved for all time/i);
  const contest = plain.match(
    /Contest rating:\s*(-?\d+)\s*\(max\.[^,]+,\s*(-?\d+)/i,
  );
  const streak = plain.match(/(\d+) days? in a row max\./i);
  if (!solved || !contest || !streak || !plain.includes(handle))
    throw Error("Codeforces profile unavailable");
  return {
    handle,
    metrics: [
      metric("Solved", Number(solved[1].replaceAll(",", ""))),
      metric("Rating", +contest[1]),
      metric("Peak rating", +contest[2]),
      metric("Best streak", streak[1] + " days"),
    ],
    badges: [],
  };
}
export function codeforcesAPI(info, submissions) {
  const user = info.result?.[0];
  if (
    info.status !== "OK" ||
    user?.handle !== handle ||
    !Number.isInteger(user.maxRating) ||
    !Number.isInteger(user.rating) ||
    submissions.status !== "OK" ||
    !Array.isArray(submissions.result)
  )
    throw Error("Incomplete Codeforces data");
  const solved = new Set();
  for (const { verdict, problem } of submissions.result) {
    if (verdict !== "OK") continue;
    if (!problem?.index || (!problem.contestId && !problem.problemsetName))
      throw Error("Unknown Codeforces problem");
    solved.add(
      (problem.contestId ?? problem.problemsetName) + ":" + problem.index,
    );
  }
  return {
    handle,
    metrics: [
      metric("Solved", solved.size),
      metric("Rating", user.rating),
      metric("Peak rating", user.maxRating),
    ],
    badges: [],
  };
}
export async function codeforces() {
  try {
    return parseCF(
      await (await request("https://codeforces.com/profile/" + handle)).text(),
    );
  } catch {
    const api = async (path) =>
      (await request("https://codeforces.com/api/user." + path)).json();
    const info = await api("info?handles=" + handle);
    await pause(2100);
    return codeforcesAPI(info, await api("status?handle=" + handle));
  }
}

export function parseHR(data) {
  if (!data.status || !Array.isArray(data.models) || !data.models.length)
    throw Error("HackerRank data unavailable");
  const metrics = [],
    badges = [];
  for (const row of data.models) {
    const { badge_name: label, badge_type: type, stars, level, solved } = row;
    if (
      !Number.isInteger(stars) ||
      stars < 0 ||
      stars > 6 ||
      !Number.isInteger(solved) ||
      solved < 0 ||
      !label
    )
      throw Error("Incomplete HackerRank badge");
    if (!stars) continue;
    const name = type === "sql" ? "SQL" : label;
    metrics.push(metric(name, solved));
    badges.push({ type, name, stars, level });
  }
  if (!badges.length) throw Error("Missing HackerRank badges");
  return { handle: "gurwindergogi071", metrics, badges };
}
export async function hackerrank() {
  return parseHR(
    await (
      await request(
        "https://www.hackerrank.com/rest/hackers/gurwindergogi071/badges",
      )
    ).json(),
  );
}
