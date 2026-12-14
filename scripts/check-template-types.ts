/**
 * Type-checks every mounted `.svelte` and `.slots.ts` file with svelte-check.
 *
 *   TEMPLATES_ROOT=/path/to/templates bun run scripts/check-template-types.ts
 *
 * Runs in a throwaway copy because templates import `./page-types` and
 * friends from the renderer `src/`; the copy gets those modules so the
 * relative imports resolve. The mounted tree itself stays untouched.
 */

import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.env.TEMPLATES_ROOT;
if (!root) {
  console.error("TEMPLATES_ROOT must point at the templates repository");
  process.exit(1);
}

const shadow = mkdtempSync(join(tmpdir(), "lkr-types-"));
for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
  cpSync(join(root, entry.name), join(shadow, entry.name), { recursive: true });
}

// Modules templates import through the renderer-src fallback.
const shared = ["card-types.ts", "fraction.ts", "page-types.ts", "sheet-const.ts", "sheet-rank.ts"];
for (const name of shared) {
  const target = join(shadow, name);
  if (!existsSync(target)) cpSync(new URL(`../src/${name}`, import.meta.url), target);
}

mkdirSync(shadow, { recursive: true });
writeFileSync(
  join(shadow, "tsconfig.json"),
  JSON.stringify(
    {
      compilerOptions: {
        target: "ES2023",
        module: "Preserve",
        moduleResolution: "bundler",
        lib: ["ES2023", "DOM", "DOM.Iterable"],
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        verbatimModuleSyntax: true,
      },
      include: ["**/*.svelte", "**/*.ts"],
    },
    null,
    2,
  ),
);

writeFileSync(join(shadow, "svelte.config.js"), "export default {};\n");
// Run with node: under bun, svelte-check picks its experimental native TS 7
// checker, which needs extra content-mapper setup.
const child = Bun.spawnSync(
  [
    "node",
    fileURLToPath(new URL("../node_modules/svelte-check/bin/svelte-check", import.meta.url)),
    "--workspace",
    shadow,
    "--tsconfig",
    join(shadow, "tsconfig.json"),
    "--threshold",
    "error",
    "--output",
    "human",
  ],
  { stdio: ["ignore", "inherit", "inherit"] },
);

rmSync(shadow, { recursive: true, force: true });
console.log(child.exitCode === 0 ? "template types ok" : "template type errors");
process.exitCode = child.exitCode;
export {};
