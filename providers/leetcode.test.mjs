import assert from "node:assert/strict";
import { test } from "node:test";
import { leetcode } from "./leetcode.mjs";

const username = "gogijawanda";
const badges = [
  {
    displayName: "365 Days Badge",
    icon: "https://assets.leetcode.com/static_assets/marketing/lg365.png",
  },
  {
    displayName: "Oct LeetCoding Challenge",
    icon: "/static/images/badges/dcc-2026-10.png",
  },
];
const counts = [
  { difficulty: "Hard", count: 29 },
  { difficulty: "Easy", count: 233 },
  { difficulty: "Medium", count: 185 },
];
const user = {
  username,
  badges,
  submitStatsGlobal: {
    acSubmissionNum: [...counts, { difficulty: "All", count: 447 }],
  },
};
const page = (counts, badges) => {
  const queries = [
    {
      queryKey: ["userPublicProfile", { username }],
      state: { data: { matchedUser: { username } } },
    },
    {
      queryKey: ["userBadges", { username }],
      state: { data: { matchedUser: { badges } } },
    },
    {
      queryKey: ["userProfileUserQuestionProgressV2", { userSlug: username }],
      state: {
        data: {
          userProfileUserQuestionProgressV2: { numAcceptedQuestions: counts },
        },
      },
    },
  ];
  const data = { props: { pageProps: { dehydratedState: { queries } } } };
  return (
    '<script id="__NEXT_DATA__" type="application/json">' +
    JSON.stringify(data) +
    "</script>"
  );
};

test("LeetCode counts unique accepted questions and resolves badge URLs", async (t) => {
  const fetcher = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ data: { matchedUser: user } }),
  );
  const stats = await leetcode();
  assert.deepEqual(
    stats.metrics.map((m) => m.value),
    [447, 233, 185, 29],
  );
  assert.equal(
    stats.badges[1].image,
    "https://leetcode.com/static/images/badges/dcc-2026-10.png",
  );
  assert.equal(fetcher.mock.callCount(), 1);
});
test("LeetCode reads embedded profile state when GraphQL is unavailable", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) =>
    url.endsWith("/graphql/")
      ? new Response("", { status: 503 })
      : new Response(page(counts, badges)),
  );
  const stats = await leetcode();
  assert.deepEqual(
    stats.metrics.map((m) => m.value),
    [447, 233, 185, 29],
  );
  assert.equal(stats.badges.length, 2);
});
test("LeetCode never substitutes zeros or untrusted artwork after upstream errors", async (t) => {
  const fetcher = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(page(counts.slice(1), badges)),
  );
  await assert.rejects(leetcode(), /Invalid LeetCode count/);
  fetcher.mock.mockImplementation(
    async () =>
      new Response(
        page(counts, [{ ...badges[1], icon: "https://example.org/image.png" }]),
      ),
  );
  await assert.rejects(leetcode(), /asset host/);
});
test("LeetCode marks language counts clearly when both total sources are missing", async (t) => {
  const languageProblemCount = ["Java", "MySQL", "Python", "JavaScript"].map(
    (languageName, i) => ({ languageName, problemsSolved: [433, 11, 8, 3][i] }),
  );
  const html = page(undefined, badges).replace(
    '"matchedUser":{"username"',
    '"matchedUser":{"languageProblemCount":' +
      JSON.stringify(languageProblemCount) +
      ',"username"',
  );
  t.mock.method(globalThis, "fetch", async () => new Response(html));
  const stats = await leetcode();
  assert.deepEqual(stats.metrics[0], { label: "Java solved", value: 433 });
});
