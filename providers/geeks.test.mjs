import { test } from "node:test";
import assert from "node:assert/strict";
import { parseGeeks } from "./geeks.mjs";

function profile({
  handle = "gurwinderc7bh",
  solved = 101,
  score = 291,
  rank = 73,
  days = 5,
} = {}) {
  const articleCount = {
    total_problems_solved: solved,
    score,
    institute_rank: rank,
    pod_solved_longest_streak: days,
  };
  const text =
    "a:" +
    JSON.stringify(["$", "$L", null, { username: handle, articleCount }]) +
    "\n";
  return [text.slice(0, 90), text.slice(90)]
    .map(
      (chunk) =>
        "<script>self.__next_f.push(" +
        JSON.stringify([1, chunk]) +
        ")</script>",
    )
    .join("");
}

test("GFG reads split profile data, honors new totals and does not invent badges", () => {
  const profileData = parseGeeks(profile({ solved: 102 }));
  assert.deepEqual(
    profileData.metrics.map((m) => m.value),
    [102, 291, "#73", "5 days"],
  );
  assert.deepEqual(profileData.badges, []);
});
test("GFG can represent zero without a rank", () => {
  assert.deepEqual(
    parseGeeks(
      profile({ solved: 0, score: 0, rank: null, days: 0 }),
    ).metrics.map((m) => m.value),
    [0, 0, "0 days"],
  );
});
test("GFG invalid values, incorrect profiles and missing data fail for cached fallback", () => {
  for (const text of [
    profile({ solved: null }),
    profile({ score: -1 }),
    profile({ handle: "someone-else" }),
    "Blocked",
  ]) {
    assert.throws(() => parseGeeks(text));
  }
});
