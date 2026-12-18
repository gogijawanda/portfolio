import { test } from "node:test";
import assert from "node:assert/strict";
import { parseChef } from "./chef.mjs";

const profile = `
  <label>Username:</label><span> adroit_camp_62  </span>
  <h3>Practice Paths (1)</h3>
  <div class='learning__card'>
    <p class='card__title'>500 to 1000 difficulty problems</p>
    <span class='tooltiptext tooltiptextWidth'>1%</span>
  </div>
  <h3>Contests (0)</h3>
  <h3>Total Problems Solved: 1</h3>
`;
const badge = (name, src) => `
 <div class='badge'><div class='badge__image'><img src='${src}' /></div>
 <p class='badge__title'>${name}</p></div>
`;

test("CodeChef reads a practice path and omits the locked badge placeholder", () => {
  const result = parseChef(
    profile +
      badge(
        "No Badges Earned",
        "https://cdn.codechef.com/images/badges/locked.svg",
      ),
  );
  assert.deepEqual(
    result.metrics.map((m) => m.value),
    [1, 0, 1, "1%"],
  );
  assert.deepEqual(result.badges, []);
});
test("CodeChef accepts earned badges on platform hosts, filters duplicates and untrusted images", () => {
  const image = "https://cdn.codechef.com/images/badges/example.svg";
  const result = parseChef(
    profile +
      badge("Practice", image).repeat(2) +
      badge("Spam", "https://example.com/image.png"),
  );
  assert.deepEqual(result.badges, [{ name: "Practice", image }]);
});
test("CodeChef reads optional ratings and changed totals", () => {
  const updated =
    profile.replace("Solved: 1", "Solved: 2,000") +
    '<div class="rating-number">1460</div>(Highest Rating 1480)';
  assert.deepEqual(
    parseChef(updated).metrics.map((m) => m.value),
    [2000, 1460, 1480, 0, 1, "1%"],
  );
});
test("CodeChef declines invalid or mismatched profiles for cached fallback", () => {
  for (const text of [
    "<h1>Login</h1>",
    profile.replace("adroit_camp_62", "someone-else"),
    profile.replace("Solved: 1", "Solved: --"),
  ]) {
    assert.throws(() => parseChef(text));
  }
});
