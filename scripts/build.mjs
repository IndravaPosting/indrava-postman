#!/usr/bin/env node
// Builds a Postman collection v2.1 from the Indrava OpenAPI document.
// usage: node scripts/build.mjs <openapi.json> <out.json>
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SCHEMA = "https://schema.getpostman.com/json/collection/v2.1.0/collection.json";

/** A small example value of a JSON Schema: required fields only, first enum value, minimal numbers. */
export function example(s) {
  if (!s || typeof s !== "object") return null;
  if (s.default !== undefined) return s.default;
  if (s.const !== undefined) return s.const;
  if (s.enum) return s.enum[0];
  const any = s.anyOf ?? s.oneOf;
  if (any) return example(any.find((p) => !p.not && p.type !== "null") ?? any[0]);
  if (s.allOf) return Object.assign({}, ...s.allOf.map(example));
  const type = Array.isArray(s.type) ? s.type.find((t) => t !== "null") : s.type;
  switch (type) {
    case "string":
      return s.format === "date-time" ? "2027-01-31T09:00:00Z" : "string";
    case "integer":
    case "number":
      return Math.max(s.minimum ?? 0, 0);
    case "boolean":
      return false;
    case "array":
      return s.minItems ? [example(s.items)] : [];
    case "object": {
      const out = {};
      for (const name of s.required ?? []) out[name] = example(s.properties?.[name]);
      return out;
    }
    default:
      return null;
  }
}

export function build(doc) {
  const folders = new Map();
  for (const [path, methods] of Object.entries(doc.paths)) {
    for (const [method, op] of Object.entries(methods)) {
      const tag = op.tags?.[0] ?? op.operationId.split(".")[0];
      const params = op.parameters ?? [];
      const segments = path.split("/").filter(Boolean).map((p) => p.replace(/^\{(\w+)\}$/, ":$1"));
      const body = op.requestBody?.content?.["application/json"]?.schema;
      const noAuth = Array.isArray(op.security) && op.security.length === 0;
      const item = {
        name: op.summary ?? op.operationId,
        request: {
          method: method.toUpperCase(),
          header: [
            ...(body ? [{ key: "Content-Type", value: "application/json" }] : []),
            ...(op.operationId === "posts.save"
              ? [{ key: "Idempotency-Key", value: "{{$guid}}", disabled: true }]
              : []),
          ],
          url: {
            raw: `{{baseUrl}}/${segments.join("/")}`,
            host: ["{{baseUrl}}"],
            path: segments,
            query: params
              .filter((p) => p.in === "query")
              .map((p) => ({ key: p.name, value: "", disabled: true, description: p.schema?.type })),
            variable: params
              .filter((p) => p.in === "path")
              .map((p) => ({ key: p.name, value: `{{${p.name}}}` })),
          },
          description: [`\`${op.operationId}\``, op.description].filter(Boolean).join("\n\n"),
          ...(body && {
            body: {
              mode: "raw",
              raw: JSON.stringify(example(body), null, 2),
              options: { raw: { language: "json" } },
            },
          }),
          ...(noAuth && { auth: { type: "noauth" } }),
        },
        response: [],
      };
      if (!folders.has(tag)) folders.set(tag, []);
      folders.get(tag).push(item);
    }
  }
  const server = doc.servers?.[0]?.url ?? "https://api.indrava.net/api/v1";
  return {
    info: {
      name: "Indrava API",
      description: [
        "Every operation of the Indrava API. Set `apiKey` in the environment (a key from the Developers screen of the app).",
        // Postman cannot model incoming webhooks: point at the spec, where each event is typed.
        doc.webhooks &&
          `Webhooks: Indrava sends these events, each typed (envelope and data) in the OpenAPI spec's \`webhooks\` section: ${Object.keys(doc.webhooks).map((t) => `\`${t}\``).join(", ")}.`,
      ]
        .filter(Boolean)
        .join("\n\n"),
      schema: SCHEMA,
      version: "0.1.0",
    },
    auth: {
      type: "bearer",
      bearer: [{ key: "token", value: "{{apiKey}}", type: "string" }],
    },
    variable: [{ key: "baseUrl", value: server }],
    item: [...folders.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, item]) => ({ name, item })),
  };
}

export function environment(doc) {
  return {
    id: "indrava-environment",
    name: "Indrava",
    values: [
      { key: "baseUrl", value: doc.servers?.[0]?.url ?? "https://api.indrava.net/api/v1", enabled: true },
      { key: "apiKey", value: "", type: "secret", enabled: true },
    ],
    _postman_variable_scope: "environment",
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [input, output] = process.argv.slice(2);
  if (!input || !output) {
    console.error("usage: node scripts/build.mjs <openapi.json> <out.json>");
    process.exit(2);
  }
  const doc = JSON.parse(readFileSync(input, "utf8"));
  writeFileSync(output, `${JSON.stringify(build(doc), null, 2)}\n`);
  writeFileSync("indrava.postman_environment.json", `${JSON.stringify(environment(doc), null, 2)}\n`);
  const count = Object.values(doc.paths).reduce((n, m) => n + Object.keys(m).length, 0);
  console.log(`${count} requests written to ${output}`);
}
