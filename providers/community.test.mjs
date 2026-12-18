import { test } from "node:test";
import assert from "node:assert/strict";
import { codeforcesAPI, parseCF, parseHR } from "./community.mjs";
test("HackerRank keeps earned badge levels and challenge counts", () => {
  const row = {
    badge_name: "Java",
    badge_type: "java",
    level: 3,
    stars: 5,
    solved: 20,
  };
  const data = parseHR({ status: true, models: [row, { ...row, stars: 0 }] });
  assert.equal(data.badges.length, 1);
  assert.equal(data.badges[0].stars, 5);
  assert.equal(data.metrics[0].value, 20);
  assert.throws(() => parseHR({ status: false }));
});
test("Codeforces counts distinct accepted problems only", () => {
  const p = { problem: { index: "A", contestId: 1234 }, verdict: "OK" };
  const data = codeforcesAPI(
    {
      status: "OK",
      result: [{ handle: "GurwinderSingh", maxRating: 721, rating: 699 }],
    },
    {
      status: "OK",
      result: [
        p,
        p,
        {
          ...p,
          verdict: "WRONG_ANSWER",
          problem: { index: "B", contestId: 1234 },
        },
      ],
    },
  );
  assert.equal(data.metrics[0].value, 1);
  assert.throws(() => parseCF("unavailable"));
  assert.equal(
    parseCF(
      "GurwinderSingh Contest rating: <span>699</span> (max. newbie, 721) 15 problems solved for all time 2 days in a row max.",
    ).metrics[2].value,
    721,
  );
});
