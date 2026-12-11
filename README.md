# indrava-postman

A [Postman](https://www.postman.com) collection (v2.1) for the [Indrava](https://indrava.net) API:
one request per operation, grouped by area, with example bodies. It is generated from
[indrava-openapi](https://github.com/IndravaPosting/indrava-openapi) by a script in this repo.

## Use it

1. In Postman, **Import** `indrava.postman_collection.json` and `indrava.postman_environment.json`.
2. Select the **Indrava** environment and set `apiKey` to a key from the **Developers** screen of
   the app (<https://app.indrava.net>). Keys are shown once; this file ships without one.
3. Run **Account > Who this key or token is** first: it answers for any valid key and lists its scopes.

`baseUrl` defaults to `https://api.indrava.net/api/v1`. Without the `posts:publish` scope a key
can only save drafts.

## Webhooks

Postman collections cannot describe incoming webhooks. The events Indrava sends are typed
(envelope and data) in the `webhooks` section of the OpenAPI spec; the collection's description lists them.

## Regenerate

```sh
npm run update-spec   # fetch the latest openapi.json
npm run build         # writes the collection and environment (Node 20+, no dependencies)
npm test
```

Do not edit the JSON files by hand. Docs: <https://indrava.forumulate.com>. MIT licensed.
