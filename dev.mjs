// Local development only. The same entry point runs from VS Code and npm.
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 24 || (major === 24 && minor < 5)) {
  console.error(
    "Install Node.js 24 LTS (24.5 or newer) from https://nodejs.org and restart VS Code.",
  );
  process.exit(1);
}
if (!existsSync("node_modules/vite/package.json")) {
  console.log("First launch: installing portfolio dependencies with npm ci…");
  execSync("npm ci --no-audit --no-fund", { stdio: "inherit" });
}
const { start } = await import("./app.mjs");
await start({ development: true });
