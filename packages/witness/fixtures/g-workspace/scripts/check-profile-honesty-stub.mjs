#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const env = { ...process.env, WITNESS_FINDINGS_FILE: "profile-honesty.json" };
const r = spawnSync(process.execPath, [join(here, "emit-findings.mjs"), ...process.argv.slice(2)], {
  env,
  stdio: "inherit",
});
process.exit(r.status ?? 1);
