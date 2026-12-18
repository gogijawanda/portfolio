const handle = "gogijawanda";
const profile = "https://leetcode.com/u/" + handle + "/";
const query = `query PublicStats($username: String!) {
  matchedUser(username: $username) {
    username
    badges { displayName icon }
    submitStatsGlobal { acSubmissionNum { difficulty count } }
  }
}`;

function solvedMetrics(counts) {
  if (!Array.isArray(counts)) throw new Error("Missing LeetCode totals");
  const byDifficulty = new Map(
    counts.map(({ difficulty, count }) => [difficulty.toLowerCase(), count]),
  );
  const tiers = ["Easy", "Medium", "Hard"].map((label) => {
    const value = byDifficulty.get(label.toLowerCase());
    if (!Number.isSafeInteger(value) || value < 0)
      throw new Error("Invalid LeetCode count");
    return { label, value };
  });
  // Counting by language would double-count some accepted problems.
  const solved = tiers.reduce((total, tier) => total + tier.value, 0);
  if (byDifficulty.has("all") && solved !== byDifficulty.get("all"))
    throw new Error("Inconsistent LeetCode total");

  return [{ label: "Solved", value: solved }, ...tiers];
}

// If LeetCode stops rendering totals, clearly label per-language counts instead.
function languageMetrics(languages) {
  if (!Array.isArray(languages))
    throw new Error("Missing LeetCode language data");
  const fields = ["Java", "MySQL", "Python", "JavaScript"];
  const metrics = fields.map((label) => ({
    label: label + " solved",
    value: languages.find((item) => item.languageName === label)
      ?.problemsSolved,
  }));
  if (!metrics.every(({ value }) => Number.isSafeInteger(value) && value >= 0))
    throw new Error("Incomplete LeetCode language counts");
  return metrics;
}

function snapshot(user, counts) {
  if (
    user?.username !== handle ||
    !Array.isArray(user.badges) ||
    !user.badges.length
  )
    throw new Error("Missing LeetCode profile data");
  const metrics =
    counts == null && user.languageProblemCount
      ? languageMetrics(user.languageProblemCount)
      : solvedMetrics(counts);
  const badges = user.badges.map(({ displayName, icon }) => {
    if (
      typeof displayName !== "string" ||
      !displayName.trim() ||
      typeof icon !== "string" ||
      !icon
    )
      throw new Error("Missing LeetCode badge");
    const url = new URL(icon, profile);
    if (
      !["https://leetcode.com", "https://assets.leetcode.com"].includes(
        url.origin,
      )
    )
      throw new Error("Unrecognized LeetCode asset host");
    return { name: displayName, image: url.href };
  });
  return { handle, metrics, badges };
}

// Public LeetCode profile pages include an alternate source for the same counts.
export function parseLeetcodeProfile(html) {
  const data = html.match(
    /<script\b[^>]*\bid=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i,
  )?.[1];
  if (!data) throw new Error("Missing LeetCode profile state");
  const queries = JSON.parse(data).props.pageProps.dehydratedState.queries;
  const results = queries
    .filter(
      ({ queryKey: [, params] }) =>
        params?.username === handle || params?.userSlug === handle,
    )
    .map(({ state }) => state.data);
  const user = Object.assign({}, ...results.map((item) => item?.matchedUser));
  const counts = results.find((item) => item?.userProfileUserQuestionProgressV2)
    ?.userProfileUserQuestionProgressV2?.numAcceptedQuestions;
  return snapshot(user, counts);
}

export async function leetcode() {
  const deadline = AbortSignal.timeout(7000);
  try {
    const response = await fetch("https://leetcode.com/graphql/", {
      method: "POST",
      signal: AbortSignal.timeout(3500),
      headers: { "Content-Type": "application/json", Referer: profile },
      body: JSON.stringify({ query, variables: { username: handle } }),
    });
    if (!response.ok) throw new Error("LeetCode query failed");
    const user = (await response.json()).data?.matchedUser;
    return snapshot(user, user?.submitStatsGlobal?.acSubmissionNum);
  } catch {
    const response = await fetch(profile, { signal: deadline });
    if (!response.ok) throw new Error("LeetCode profile unavailable");
    return parseLeetcodeProfile(await response.text());
  }
}
