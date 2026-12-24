// Starts every run from the starter content, with a fresh production build.
import { execSync } from "node:child_process";
import { rmSync } from "node:fs";

rmSync(".data-test", { recursive: true, force: true });
rmSync(".next/cache/fetch-cache", { recursive: true, force: true });
if (!process.env.SKIP_BUILD) execSync("npx next build", { stdio: "inherit" });
