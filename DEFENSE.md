# Club Events defence notes

## What it does

Club Events helps student club members find upcoming events and reserve a place. A member can see and cancel their bookings under My reservations. An organizer can manage their own events and use a poster to draft the event details.

For the demo, reserve a place, find it under My reservations, then cancel it and check that the place is available again. In the organizer view, pick a poster, review the suggested fields, and publish the draft. The local demo can also show the manual form when there is no model key.

## The three files I will open

1. [HTTP routes](src/routes/http.mjs#L167) show where the server gets the signed-in user and dispatches reservation requests.
2. [Registration service](src/services/registrations.mjs#L8) shows how the app handles a full event, a duplicate booking and a cancellation by its owner.
3. [Poster service](src/services/poster.mjs#L16) shows how the app limits who can ask for a suggestion, times out the model call and checks the result before returning it to the editor.

## Decisions I can defend

- **One place for reservation rules.** The HTTP API and MCP tools call the same service. The route handles the request and response, the service applies the rules, and the data layer owns SQL. MCP runs locally over standard input and output and uses an ordinary application session. Its project tools list upcoming events, list the caller's reservations and reserve a place.
- **A reservation has its own row.** Members and events have a many-to-many relationship. A unique constraint on the member and event stops duplicate rows. Capacity is a separate rule, since two different members may try to take the last place. PostgreSQL persists deployed data and numbered migrations preserve existing records. Most tests use disposable SQLite fixtures.
- **Sign-in and ownership are separate checks.** Passwords use salted scrypt. GitHub and Google sign-in require an explicit link to an existing account with a matching verified email. After sign-in, the session identifies the caller. The service uses that identity to decide which bookings and events the caller can change.
- **A poster suggestion stays editable.** Gemini 3.5 Flash-Lite receives the chosen image, its type and extraction instructions. The service checks the title, timestamp and venue and stops waiting after five seconds. A missing key or unusable result leaves the organizer with the manual form. Publishing is a separate action.

## How I know it works

The service and HTTP tests cover full events, duplicate bookings, owner-only cancellation and taking the available place again. The provider tests use fake responses to check that linking and later sign-in resolve to the same account. The MCP test checks that a booking follows the same capacity rule as HTTP. The UI tests cover sign-in, reservation states and the poster fallback.

The latest recorded CI run on `f0283b8` shows 25 passed, zero failed and one skipped PostgreSQL migration test. An earlier disposable PostgreSQL run recorded all 26 passing, including the migration test. Both coverage thresholds passed in the latest CI run. The readiness report has separate checks for provider sign-in, persisted reservations and the editable poster draft on Render. [CI run](https://github.com/clicmsf/webdev-273223027/actions/runs/47570882618) · [Acceptance criteria](SPEC.md#traceability) · [Readiness evidence](READINESS.md)

## What is wrong with it

1. Google OAuth is in Testing, so only configured test users can use it. Password and GitHub sign-in are available for the demo.
2. The recorded request waterfall came from local Chromium. The authenticated request waterfall on Render still needs a capture. [Deployment gaps](READINESS.md#7-known-gaps-ranked-by-risk)

## The thing in this repository I did not write and cannot explain

The agent-assisted PostgreSQL booking transaction is the part to rehearse. Start with two members trying to reserve the last place. In the [registration service](src/services/registrations.mjs#L8), the first request locks the event row before counting bookings and inserting a row. The second request waits for the lock, then sees the first booking in its count and gets the full-event response. The [transaction helper](src/data/postgres.mjs#L21) rolls back on error and releases the connection. The defence question is where the lock starts and ends, and why the unique constraint alone would still allow two different members to take the last place.
