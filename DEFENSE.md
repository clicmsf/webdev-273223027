# Club Events defence notes

These technical answers were prepared with agent assistance from the repository and recorded checks. They describe the implementation and its trade-offs. The defence is an oral walkthrough of the same evidence.

## What it does

Club Events gives student club members an upcoming events calendar with current availability. Members reserve and cancel their own places, and organizers manage their events and can turn a poster into an editable event draft.

For the demo, sign in, reserve an available place, open My reservations, then cancel and check that availability returns. Switch to an organizer account to show a poster suggestion. Review its fields and explain that the Publish action is what creates the event. Use a disposable local run without a model key to show manual entry after the suggestion fails.

## The three files I will open

1. [Registration service](src/services/registrations.mjs#L8) shows the capacity, duplicate and ownership rules. Point to the transaction around the capacity check and insert.
2. [HTTP routes](src/routes/http.mjs#L160) show the boundary between the transport and the registration service. The route extracts the session, calls the service and maps its result to a response.
3. [Poster service](src/services/poster.mjs#L16) shows the organizer check, the provider call, the five-second timeout and validation. The editor receives a suggestion and the publish route handles persistence.

## Decisions I can defend

- **Stack.** Node runs both the HTTP app and the local MCP server. The browser uses static HTML, CSS and JavaScript. This keeps the reservation flow easy to trace from a click to a request. PostgreSQL gives the deployment a persistent relational store while disposable SQLite fixtures keep most tests fast. Shared browser code would be worth expanding if the screens grew significantly.
- **Where the rules live.** HTTP and MCP call the same reservation service. That keeps the capacity limit and duplicate check consistent across both entry points. The data layer owns SQL and transactions. On PostgreSQL, the registration transaction locks the event row before counting reservations and inserting one, so two requests cannot both claim the last place. The unique constraint also protects each user–event pair.
- **Authentication and authorization.** Local passwords use salted scrypt. Both password and provider login create an ordinary application session. An existing user explicitly links GitHub or Google while signed in. The provider flow uses one-time state and S256 PKCE, and linking requires a verified email matching the local account. Later login looks up the stored provider identity to recover the same user. The session identifies the caller, while the service separately checks whether that caller owns the reservation or organizer event.
- **Model choice.** Gemini 3.5 Flash-Lite reads a poster image directly and can draft a title, date and venue. The provider receives the selected image, MIME type and extraction instructions. The service validates the title, a future timestamp and membership in the known venue list. A missing key, timeout or unusable result leaves the organizer able to enter the event manually. The organizer confirms the draft. A different model would be worth evaluating if real posters regularly failed validation or quota limited the feature.
- **MCP scope.** The three project tools list upcoming events, list the current account's reservations and reserve a place. They use a valid ordinary session, with the same service checks the REST routes use. The tool list omits organizer editing and attendee data, and the MCP transport is local stdio.
- **Data shape.** Users, clubs, events and registrations model the core workflow. An event belongs to a club and may have an owning organizer. Registrations connect users and events many-to-many, with a unique user–event pair. A reservation is a row of its own because it is created, listed and cancelled independently. Numbered migrations preserve deployed data as the schema changes.

## How I know it works

The service and HTTP tests cover full events, duplicate bookings, owner-only cancellation and taking the available place again. The provider tests exercise verified linking and the same user record with fake provider responses. The MCP test checks that an authenticated tool call follows the same capacity rule. The browser tests exercise sign-in, the reservation screens, readable errors, keyboard interaction, responsive widths and the poster fallback. The PostgreSQL test upgrades existing data and checks that events and registrations survive.

The local baseline had 26 application tests pass with PostgreSQL enabled and zero skips. Service coverage reached 100% for lines, branches and functions, and overall source line coverage was 95.60%. Coverage shows which code ran. The assertions and the tests' fixtures show which behaviors were verified. The recorded live checks cover provider sign-in, database persistence, and a real editable poster draft. [Traceability](SPEC.md#traceability) · [Readiness evidence](READINESS.md)

## What is wrong with it

1. Google OAuth is in Testing, so only configured test users can use the Google sign-in path. GitHub and password sign-in are available for the demonstration. [Known deployment gaps](READINESS.md#7-known-gaps-ranked-by-risk)
2. The measured request waterfall came from local Chromium. The authenticated Render waterfall was unavailable in the recorded browser session. Keep the local performance numbers tied to their test conditions. [UI evidence](docs/UI.md#browser-evidence)

## The thing in this repository I did not write and cannot explain

The agent-assisted implementation worth walking through in detail is the PostgreSQL transaction behind reservations. In [the data layer](src/data/db.mjs#L138), trace how one transaction obtains a connection, locks the event row, counts bookings and either commits the insert or rolls back. The critical question is what happens when two requests arrive for one remaining place. This section identifies the code to rehearse, without attributing personal authorship or knowledge to the student.
