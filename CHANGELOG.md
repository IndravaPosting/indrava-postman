# Changelog

## 0.2.6 (2026-12-11)

- `includeBroadcast` on `POST /posts`, its dry run and `POST /posts/validate`: required (400 `broadcast_not_confirmed`) when a key or token sends partner broadcast channels by id.

## 0.2.5 (2026-12-11)

- `broadcast` on channels: a partner/broadcast channel (Discord partner broadcasts).
- `unknown_field` validation errors for a field the API does not know.
- Connect links: invite status `connected` and `usedAt`; the connect answer `use_oauth_start`.

## 0.2.4 (2026-12-11)

- Channel post templates: `GET /channels/templates` (every channel's template, with `source`:
  `channel` or `default`), `PATCH /channels/{channelId}/template` (change part of one),
  `PUT /channels/templates` (set many channels at once); `GET` of one template now always answers,
  with `source`.
- Copy-only posts: `parts` is optional on create, dry run and validate (the post's `copy` fills it);
  `copy` on `PATCH /posts/{id}`; `campaign` and `ignore` on posts; dry run and validate answer per
  channel in `channels[]`.
- Link presets: `GET /links/presets`, `POST /links/presets/{name}/apply` (`link-in-first-comment`).
- UTM: `GET /links/utm/resolve` (the tags one channel's links would get, and where each came from),
  `PUT /links/channels/utm` (many channels at once); `shortenOnX` in link settings.
- 701 operations (was 694).

## 0.2.3 (2026-12-11)

- Spec refreshed and collection rebuilt:
  - Channel post templates: `GET`/`PUT`/`DELETE /channels/{channelId}/template`.
  - `copy` on posts (create, dry run, validate, get, list): stored copy variants.
  - `standard.firstCommentPin` (pin the first comment, reported `not_supported` per platform) and
    `shortenToFit`; target setting `inboxCaption` (TikTok inbox uploads).
  - Link domains: `POST /links/domains/{host}/dns/cloudflare` sets the DNS records, `GET /dns/domain-connect` links to a Domain Connect flow;
    the setup snippets changed (visitor IP and country forwarded).
  - 694 operations (was 689).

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
