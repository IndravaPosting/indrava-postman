# Changelog

## 0.2.2 (2026-12-11)

- Spec refreshed: the OpenAPI `webhooks` section types every event Indrava sends.
- The collection description lists the webhook events (Postman cannot model incoming webhooks).

## 0.2.1

- `GET /links/domains/{host}/setup`: the setup snippets for a short-link domain (proxy or redirect).
- Link domains take and answer `pathPrefix` and `mode` (short links on a path of your own domain).
- `firstCommentDelayMinutes`: post the first comment a set number of minutes after the post.
- Preview parts carry `kind` (post, comment or reply).
- Channels answer `expiresAt` and `statusReason`; the API sends a `channel.expiring` webhook
  before a channel's access runs out.
- `GET /channels/{channelId}/options/{field}`: live options for a provider field.
- 689 operations (was 686).

## 0.2.0

- One request for every operation of the live API: 686 (was 270).

## 0.1.0

- Initial release: Postman collection and environment generated from the OpenAPI spec.
