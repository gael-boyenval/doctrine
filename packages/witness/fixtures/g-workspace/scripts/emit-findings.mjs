#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const file = process.env.WITNESS_FINDINGS_FILE;
if (!file) throw new Error("WITNESS_FINDINGS_FILE required");
const data = readFileSync(join(here, "..", "findings", file), "utf8");
if (process.argv.includes("--json")) process.stdout.write(data);
process.exit(data.trim() === "[]" ? 0 : 1);
