import assert from "node:assert/strict";
import { test } from "node:test";
import { build, environment, example } from "../scripts/build.mjs";

const doc = {
  servers: [{ url: "https://api.example.test/api/v1" }],
  paths: {
    "/posts/{id}": { get: { operationId: "posts.get", summary: "Get a post", tags: ["Posts"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }] } },
    "/posts": {
      post: {
        operationId: "posts.save",
        tags: ["Posts"],
        requestBody: { content: { "application/json": { schema: { type: "object", required: ["action", "parts"], properties: { action: { enum: ["draft", "schedule"] }, parts: { type: "array", minItems: 1, items: { type: "object", required: ["text"], properties: { text: { type: "string" } } } }, note: { type: "string" } } } } } },
      },
    },
  },
};

test("example keeps required fields only", () => {
  assert.deepEqual(example(doc.paths["/posts"].post.requestBody.content["application/json"].schema), {
    action: "draft",
    parts: [{ text: "string" }],
  });
});

test("collection groups by tag and uses baseUrl and apiKey", () => {
  const c = build(doc);
  assert.equal(c.item[0].name, "Posts");
  assert.equal(c.item[0].item.length, 2);
  const get = c.item[0].item.find((i) => i.request.method === "GET");
  assert.equal(get.request.url.raw, "{{baseUrl}}/posts/:id");
  assert.equal(c.auth.bearer[0].value, "{{apiKey}}");
  assert.equal(c.variable[0].value, "https://api.example.test/api/v1");
});

test("environment has an empty apiKey", () => {
  assert.equal(environment(doc).values.find((v) => v.key === "apiKey").value, "");
});

test("description lists the spec's webhook events", () => {
  const c = build({ ...doc, webhooks: { "post.published": {} } });
  assert.match(c.info.description, /`post\.published`/);
  assert.doesNotMatch(build(doc).info.description, /Webhooks/);
});
