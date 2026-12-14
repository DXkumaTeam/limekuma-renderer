/**
 * Cross-checks the render route table against `openapi.yaml` and the fixtures.
 *
 *   bun run scripts/check-routes.ts
 *
 * Catches drift the type system cannot: a path added on one side only, a
 * route bound to the wrong request schema, a schema id that does not exist,
 * or a render endpoint without a fixture for smoke/preview use.
 */

import { existsSync } from "node:fs";

import { parse } from "yaml";

import { routes } from "../src/routes";

interface Operation {
  post?: {
    requestBody?: {
      content?: Record<string, { schema?: { $ref?: string } }>;
    };
  };
}

const spec = parse(await Bun.file(new URL("../openapi.yaml", import.meta.url)).text()) as {
  paths?: Record<string, Operation>;
  components?: { schemas?: Record<string, unknown> };
};

let failures = 0;
const fail = (message: string): void => {
  failures++;
  console.log(`FAIL ${message}`);
};

const specPaths = Object.keys(spec.paths ?? {}).filter((path) => path.startsWith("/render/"));
const routePaths = Object.keys(routes);

for (const path of specPaths) {
  if (!(path in routes)) fail(`${path} is in openapi.yaml but has no route`);
}

for (const path of routePaths) {
  if (!specPaths.includes(path)) fail(`${path} has a route but is not in openapi.yaml`);
  const fixture = new URL(`../fixtures/${path.slice("/render/".length)}.json`, import.meta.url);
  if (!existsSync(fixture)) fail(`${path} has no fixtures/${path.slice("/render/".length)}.json`);
}

const schemas = spec.components?.schemas ?? {};
for (const path of routePaths) {
  const ref = spec.paths?.[path]?.post?.requestBody?.content?.["application/json"]?.schema?.$ref;
  const specSchema = ref?.split("/").at(-1);
  if (!specSchema) {
    fail(`${path} has no application/json request schema in openapi.yaml`);
    continue;
  }
  if (specSchema !== routes[path].schema) {
    fail(`${path} validates against ${routes[path].schema} but openapi.yaml declares ${specSchema}`);
  }
  if (!(specSchema in schemas)) fail(`${path} references missing schema ${specSchema}`);
}

for (const schema of new Set(Object.values(routes).map((route) => route.schema))) {
  if (!(schema in schemas)) fail(`route schema ${schema} is missing from components.schemas`);
}

console.log(failures === 0 ? `routes match openapi.yaml (${routePaths.length} endpoints)` : `route drift: ${failures}`);
process.exitCode = failures === 0 ? 0 : 1;
export {};
