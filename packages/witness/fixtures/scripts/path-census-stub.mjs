import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

if (process.argv.includes("--json")) {
  const here = dirname(fileURLToPath(import.meta.url));
  const fixture = process.argv.includes("--empty")
    ? "empty.json"
    : "violations.json";
  process.stdout.write(readFileSync(join(here, "..", "path-census", fixture), "utf8"));
}
