/**
 * Regenerates lib/api/schema.d.ts from the API's OpenAPI spec (PRD 4.2).
 * Never hand-edit the output; change the API and regenerate.
 *
 *   pnpm api:generate                                  # sibling ../penny-plan-backend checkout
 *   OPENAPI_SOURCE=https://api.example.com/docs-json pnpm api:generate
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import openapiTS, { astToString } from "openapi-typescript";

const source = process.env.OPENAPI_SOURCE ?? "../penny-plan-backend/openapi/openapi.json";
const input = /^https?:\/\//.test(source) ? new URL(source) : pathToFileURL(resolve(source));
const output = resolve("lib/api/schema.d.ts");

const banner = [
  "/**",
  " * GENERATED FILE - DO NOT EDIT.",
  " * Source: the pennyplan-api OpenAPI spec. Regenerate with `pnpm api:generate`.",
  " */",
  "",
].join("\n");

const ast = await openapiTS(input);
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, banner + astToString(ast));
console.log(`Wrote ${output} from ${source}`);
