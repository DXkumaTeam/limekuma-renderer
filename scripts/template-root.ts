/**
 * Dev convenience: point TEMPLATES_ROOT at the sibling templates repository
 * when it is checked out next to this one and the variable is unset. Servers
 * and CI still set TEMPLATES_ROOT explicitly.
 */

import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const sibling = fileURLToPath(new URL("../../limekuma-renderer-templates", import.meta.url));
if (!process.env.TEMPLATES_ROOT && existsSync(sibling)) process.env.TEMPLATES_ROOT = sibling;
