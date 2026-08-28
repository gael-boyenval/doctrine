import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const data = readFileSync(join(here, "..", "findings", "lazy-imports-empty.json"), "utf8");
if (process.argv.includes("--json")) process.stdout.write(data);
process.exit(0);
