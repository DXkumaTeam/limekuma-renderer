/**
 * Request validation against openapi.yaml.
 *
 * Validators are compiled once at boot from the components schemas; the same
 * document is served at /openapi.json and generates the TS types.
 */

import Ajv2020, { type ErrorObject, type ValidateFunction } from "ajv/dist/2020";
import { readFileSync } from "node:fs";
import { parse } from "yaml";

const spec = parse(readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8")) as {
  components: { schemas: Record<string, unknown> };
};

const ajv = new Ajv2020({ strict: false, allErrors: true, allowUnionTypes: true });
const validators = new Map<string, ValidateFunction>();

function validator(schema: string): ValidateFunction {
  let compiled = validators.get(schema);
  if (!compiled) {
    compiled = ajv.compile({
      $ref: `#/components/schemas/${schema}`,
      components: spec.components,
    });
    validators.set(schema, compiled);
  }
  return compiled;
}

/** Validation errors as `path: message` strings, or `null` when valid. */
export function validate(schema: string, data: unknown): string[] | null {
  const check = validator(schema);
  if (check(data)) return null;
  return (check.errors ?? []).slice(0, 8).map((error: ErrorObject) => {
    const path = error.instancePath || "/";
    const missing = "missingProperty" in error.params ? ` (${String((error.params as { missingProperty: unknown }).missingProperty)})` : "";
    return `${path}: ${error.message}${missing}`;
  });
}

export function specDocument(): unknown {
  return spec;
}
