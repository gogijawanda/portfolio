import { leetcode } from "./providers/leetcode.mjs";
import { geeks } from "./providers/geeks.mjs";
import { codeforces, hackerrank } from "./providers/community.mjs";
import { chef } from "./providers/chef.mjs";

export const sources = {
  LeetCode: leetcode,
  GeeksforGeeks: geeks,
  Codeforces: codeforces,
  CodeChef: chef,
  HackerRank: hackerrank,
};
