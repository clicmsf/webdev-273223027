# Readiness report: Club Events

## 1. Live URL and how to verify it

Live URL: https://webdev-273223027.onrender.com

The Render service is live over HTTPS. `GET /health` returned `{"status":"ok","db":"ok"}`, and the live events page showed three upcoming events. I reserved Project Showcase before the next deploy. After a redeploy and rollback, the same reservation was still visible in the events page.

How I checked: opened Render and confirmed the live service, opened the health URL, reserved Project Showcase on the live events page, then reloaded that page after a deploy and after rollback. Neon Tables also showed registration rows in the connected database. The final green CI commit was auto-deployed and `/health` still returned `{"status":"ok","db":"ok"}`.

On 5 December 2026, the organizer, provider sign-in and poster changes were released in commit `a98c3b9`. How I checked: all four GitHub Actions jobs passed, including the Docker build. Render returned HTTP 200 from `/health` with the database reachable, and the served event editor matched that commit byte for byte. [Release CI](https://github.com/clicmsf/webdev-273223027/actions/runs/47507101438)

The GitHub OAuth client and a dedicated free-tier Gemini key were configured in Render later that day. Render deployed the updated environment successfully. The login page showed the GitHub option, and an existing password member signed in and loaded two upcoming events. [Render deployment](https://dashboard.render.com/web/srv-dc4q30p5efls73aa9nrg/deploys/dep-dc9ujtavcj2c73cts2gg)

Google OAuth is now live on the Render origin. I configured the web client with the exact production callback, added the organizer's Google account as a test user, and approved the email-address sign-in permission. I linked it to the existing organizer account, signed out, and completed a fresh Google-only sign-in; the organizer events page loaded. The callback verified the replacement client secret. I then disabled and deleted the original secret. Google Cloud is still in Testing status, with the organizer account listed as a test user.

GitHub OAuth was also linked to the same organizer using its verified primary email. After signing out, GitHub-only sign-in loaded the organizer events page. Both provider callbacks now have live same-account evidence.

The Labs 1–4 audit release `1c1e2cb` added the separate My reservations screen. How I checked: [GitHub CI](https://github.com/clicmsf/webdev-273223027/actions/runs/47513205176) succeeded, Render marked the release live, the served browser modules matched the commit byte for byte, and a signed-out request to `/reservations` redirected to login. [Audited Render release](https://dashboard.render.com/web/srv-dc4q30p5efls73aa9nrg/deploys/dep-dc9v32c0916s73d1vai0)

## 2. Environment variables

| Name | Purpose | Where the value comes from | Secret? | Current state |
| --- | --- | --- | --- | --- |
| `DATABASE_URL` | Required Postgres connection for the HTTP app | Neon project Connect panel | Yes | Set in Render; live health and saved registrations confirm it reaches Neon |
| `PORT` | HTTP listener port | Render supplies it; local default is 3000 | No | Supplied by Render |
| `DB_PATH` | Optional SQLite file for standalone MCP when no database URL is set | Local path; default is `.local/club.db` | No | Not used by the production HTTP server |
| `SEED_PASSWORD` | Password for the one-time demo-account setup command | Chosen for `npm run setup` | Yes | Setup-only; not required by the running service |
| `GEMINI_API_KEY` | Enables poster suggestions | Google AI Studio | Yes | Dedicated key saved in Render from a free-tier project |
| `PUBLIC_BASE_URL` | Canonical origin for provider callbacks | Public Render origin | No | The deployed origin is recorded in `course.json` |
| `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` | Enable GitHub sign-in | GitHub OAuth app settings | ID is public, secret is private | Saved in Render; live link and GitHub-only sign-in both succeeded with the verified primary email |
| `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` | Enable Google sign-in | Google Cloud OAuth client settings | ID is public, secret is private | Saved in Render; live link and fresh sign-in both succeeded with the replacement secret. The original secret was removed. Google Cloud remains in Testing status with the organizer account as a test user |
| `CLUB_SESSION_TOKEN` | Authenticated identity for local stdio MCP tools | A valid Club Events session | Yes | Local MCP only |

How I checked: Compared application and script settings with the blank examples. Confirmed the production health response and the GitHub authorization redirect after saving the environment. The local sign-in suite verifies both callback addresses, verified-email linking, and the password fallback with no client configured.

## 3. What happens when things fail

With Neon reachable, the live health endpoint returned HTTP 200 and `{"status":"ok","db":"ok"}`. The live missing route returned `{"error":"Not found"}`. Local HTTP tests showed that a failed database query returns HTTP 503 with `{"status":"error","db":"down"}`, malformed JSON to `POST /api/registrations` returns HTTP 400 with one short sentence, and a valid anonymous write returns HTTP 401. The server logs the internal error details.

I tested the CI gate with a deliberately incorrect health-test expectation. GitHub Actions failed that commit, and Render Events showed no deployment for it. After restoring the test, the next green commit deployed. I then deployed a visible heading change and rolled back to the prior deploy. Render's event times show rollback started at 7:11:35 PM and the service was live at 7:11:50 PM on 27 November 2026: 15 seconds by the Render timeline. The rollback restored the original heading. Render disabled auto-deploy during rollback; I set it back to `After CI Checks Pass` and confirmed that option was selected. The later green commit `2cf5af1` passed all four CI jobs and was deployed by Render. From the Codespace, malformed JSON sent to live `POST /api/registrations` returned HTTP 400 with `{"error":"Send a valid JSON request body."}`; a valid anonymous body (`{"eventId":1}`) returned HTTP 401. Both requests had no session cookie, and the anonymous route guard ran before the reservation service.

How I checked: ran `npm test` (20/20), `npm run coverage`, and the missing-variable startup command; opened the live missing route and health endpoint; sent both write-route requests from the Codespace and observed 400/401; checked the failed and restored Actions runs, the Render Events page and the post-rollback service setting.

## 4. Four states of one screen

The events and My reservations screens report loading, explain empty lists, offer retry after connection failure, and confirm reservation changes inline. Sign-in has a blank form, progress, readable errors, and a redirect after success. The organizer editor also reports model progress, failure and success.

How I checked: Ran an isolated Chromium browser suite with a disposable database. See [the UI checklist and captures](docs/UI.md). The earlier live reservation after a redeploy remains the production persistence evidence.

## 5. Request waterfall

A local Chromium reload at 380 pixels, with cache disabled and 150 ms emulated latency, recorded eight app requests and a 778 ms finish. The document initiated the style and script loads. The event editor and shared session client modules loaded before the browser started the three API calls in parallel. The last response was `/api/me`.

How I checked: Captured the DevTools Protocol network events in Playwright. [Raw timing evidence](docs/ui/waterfall.json). The authenticated Render waterfall still needs a live measurement after this revision deploys.

## 6. Security basics checked

The broad and sharper Git-history searches from the prior Exercise 4 session were reviewed; no real credential was found in the repository history. No `.env` is committed. A valid anonymous write returned HTTP 401 on the live site; malformed JSON returned HTTP 400. Automated tests cover refusing another account's registration deletion, but I did not attempt that deletion from a second account on the deployed site.

The session cookie uses `HttpOnly`, `SameSite=Lax`, `Path=/` and a one-day `Max-Age`; it adds `Secure` for HTTPS or `x-forwarded-proto: https`. HttpOnly prevents page JavaScript from reading the cookie, SameSite=Lax limits cross-site sends, Secure restricts it to HTTPS, and Path limits where it is sent. The live service URL uses HTTPS. Chrome displayed an organization policy notice blocking DevTools on the Render dashboard; I have no live DevTools Network capture.

How I checked: reviewed the broad and sharp searches from the prior session, inspected `src/services/auth.mjs`, checked the repo for a committed `.env`, ran the local authorization tests, sent live malformed and anonymous POST requests from the Codespace, opened the live HTTPS site and observed the DevTools policy notice. I did not run a live second-account deletion.

## 7. Known gaps, ranked by risk

1. **Google access is limited to the configured test user.** Google and GitHub both linked to the existing organizer and independently signed into the organizer events page. Google Cloud remains in Testing status.
   How I checked: Completed a live Google callback, signed out, and signed in with Google; repeated the same link and sign-out/sign-in flow with GitHub. The local suite also verifies both providers' PKCE flows and same-account sessions.
2. **Live second-account deletion and the authenticated network waterfall remain unverified.** The ownership rules, keyboard flow, screen states and waterfall were checked locally. The pr…666 tokens truncated…|
|---|---|
| Start the server directly and through the npm script | Both `node mcp-server/check.mjs -- node mcp-server/server.js` and `node mcp-server/check.mjs -- npm run --silent mcp` passed **12/12**. The start command is in the [MCP README](../mcp-server/README.md). |
| Initialize with the same request ID, a protocol version, server info and tool capabilities | The protocol checker and the recorded session cover the reply fields. |
| Ignore the initialized notification and use stdout for protocol replies | The checker and `test/mcp.test.mjs` verify notification silence and parse the stdout replies as JSON. |
| List the two lecture tools with input schemas and useful descriptions | `find_lecture` and `search_lectures` appear in the tool list. The latter reads the course lecture data by keyword. |
| Return lecture 5, treat lecture 99 as a tool failure, and recover after errors | The protocol tests cover a valid lecture result, an out-of-range tool result, error `-32602` for invalid calls, error `-32601` for an unknown method, and a successful call afterward. |
| Use a real agent without naming the tool and repeat with a changed description | Two isolated Codex CLI sessions independently discovered the lecture tools and successfully called `find_lecture({"number":7})`. The current and vague descriptions returned the same topics for this question. The vague description lived in a disposable copy. |
| Keep a transcript, experiment explanation, session log and usage | The [MCP README](../mcp-server/README.md), [agent log](../AGENT_LOG.md), and [usage log](../USAGE.md) contain the protocol session, real tool calls, observations, and recorded token counts. |
| Show the exercise to the course assistant | The course demonstration is the student's step. The repository has runnable evidence for it. |

[Official Lab 1 brief](https://webdev-course.tu-sofia.workers.dev/en/resources/exercises/1/)

## Lab 2 — Specification and first vertical slice

| Requirement | Evidence |
|---|---|
| Choose one project and write goals, non-goals and constraints | [SPEC.md](../SPEC.md) selects Club events and records its goals, four concrete non-goals and technical constraints. |
| Write eight project criteria and three slice-one criteria with IDs | The spec covers AC-1–AC-20, including AC-9–AC-11 for the first slice. It names tests and records changes in the Spec vs result section. |
| Define the model, auth, MCP tools and UI | The spec covers the model input, output and fallback, provider account linking, three project tools with descriptions, and three navigable screens. |
| Provide a real REST API and a relational many-to-many design | `src/routes/http.mjs` exposes the app API. Users and events connect through registrations in PostgreSQL. `clubs` supplies the club relation. |
| Enforce authentication and roles | The deployed password login opened the member screen. HTTP tests verify anonymous redirects, 401 API responses, 403 role and ownership refusals, session logout, and same-account provider linking. |
| Serve a protected list backed by real rows | The live member account displayed two upcoming events from Neon. The first-slice tests demonstrate sorting and the effect of deleting a seeded test row. |
| Supply startup commands and environment placeholders | [AGENTS.md](../AGENTS.md), [CLAUDE.md](../CLAUDE.md), the [README](../README.md), and [the environment example](../.env.example) cover setup. A fresh PostgreSQL instance applied the migrations twice successfully. |
| Keep the logs, pass the structural check and publish | `node checks/ex2.mjs` passed **32/32**. The repository, commits, and course evidence are on GitHub. |
| Show the slice and explain the specification | The formal Codespace demonstration and discussion belong to the student's review. |

[Official Lab 2 brief](https://webdev-course.tu-sofia.workers.dev/en/resources/exercises/2/)

## Lab 3 — Reservations feature

| Requirement | Evidence |
|---|---|
| Plan the feature and make at least five stepwise commits | The history includes the plan, migration, service, API, MCP, model, UI and evidence commits beginning with `523ccf9`. [The architecture note](feature-3.md) explains the request and identifies the intentionally combined browser view, state and fetch helper. |
| Add a numbered migration and run it from an empty database | The initial PostgreSQL migration provides the registrations relation and uniqueness constraint. A fresh PostgreSQL 17 database migrated twice successfully, and the PostgreSQL upgrade test preserved existing records. |
| Put the business rules in the service | `reservePlace`, `cancelReservation` and `myRegistrations` are shared by HTTP and MCP. The PostgreSQL path locks the relevant row inside its transaction. SQL is in the data layer. |
| Cover failure cases and owner authorization with real HTTP tests | Tests cover 409 for a full or duplicate reservation, 403 for another owner's reservation, 401 when signed out, 404 for a missing record, and 422 for invalid input. |
| Prove the tests catch removal of a rule | In an isolated copy with the capacity check removed, two targeted tests failed. The maintained source kept the rule, and the normal suite passed. |
| Trace implemented criteria to named tests | `node checks/ex3.mjs` passed **18/18**. The HTTP, service, MCP, migration and browser tests name the relevant AC IDs. |
| Include browser states and a safe model fallback | Chromium tests checked loading, empty, failure, success and retry, including cancellation from My reservations. Fake Gemini responses exercised a validated result, invalid output, and a missing-key fallback. |
| Record the plan, changes and usage, then review the diff | [AGENT_LOG.md](../AGENT_LOG.md), [USAGE.md](../USAGE.md), and [exercise evidence](exercise-3-evidence.md) record the work. The student still needs to explain the plan and the architecture in the review. |

[Official Lab 3 brief](https://webdev-course.tu-sofia.workers.dev/en/resources/exercises/3/)

## Lab 4 — Production readiness

| Requirement | Evidence |
|---|---|
| Build a Docker image, run CI on push and enforce coverage | GitHub Actions builds the Dockerfile and checks coverage, tests, MCP and the spec. The audit ran **26 tests with zero skips** against fresh PostgreSQL and SQLite fixtures. Coverage was 100% across service lines, branches and functions, and 95.60% across source lines. |
| Prove that CI can stop a deployment | Both the intentionally broken coverage check and a later deliberate test failure show red CI runs. The readiness report records the recovered release and rollback. [Coverage failure](https://github.com/clicmsf/webdev-273223027/actions/runs/46015314828) · [Test failure](https://github.com/clicmsf/webdev-273223027/actions/runs/46038590875) · [Recovered CI](https://github.com/clicmsf/webdev-273223027/actions/runs/46039439569) |
| Serve HTTPS with a health check, readable errors and a persistent database | The [Render app](https://webdev-273223027.onrender.com/health) returned HTTP 200 with Neon reachable. The audit verified a safe 404, a readable 400 for malformed data and 401 for a signed-out write. An isolated app using an unreachable PostgreSQL port returned 503. Earlier live evidence records a reservation surviving redeploy and rollback. |
| Keep configuration in the environment and scan for committed keys | The example has placeholders. A Git history scan inspected 7,087 added lines and found no matches for the tested Gemini, GitHub, Google OAuth, Neon credential and private-key patterns. The student performs their own secret check for the course review. |
| Show the UI's four states, keyboard access, responsiveness and contrast | The [UI checklist](UI.md) records browser assertions and screenshots on the three screens. Browser checks include 380, 768 and 1280 pixel viewports, keyboard actions and axe-core checks. |
| Explain screen rendering and provide a request waterfall | The architecture table covers all screens and waiting states. The throttled Chromium capture has **8** same-origin requests and finished in **778 ms** in the isolated audit run. The three data requests started after the JavaScript modules loaded. [Timing data](ui/waterfall.json) |
| Show working live linked sign-in | Google OAuth is configured for the Render origin. The organizer Google account was added as a test user, linked to the existing organizer, then signed out and back in through Google. The replacement secret was verified after the original was deleted. GitHub was also linked with the verified primary email and independently signed in to the same organizer account. Google Cloud remains in Testing status. |
| Describe and verify the model feature | The Gemini key is installed in Render. The readiness report names the data sent, pricing, timeout and behavior with the key unset. The browser test proves editable validated drafts and manual fallback. A live synthetic poster request returned a validated editable draft (title, future date and venue); the event was not published. |
| Verify ownership, document cookies and list what remains | The isolated API suite proved a 403 for a second account and a 401 when signed out. The readiness report records live anonymous failures, the cookie flags and open items. A live authenticated second-account deletion attempt remains separate from the isolated test. |
| Provide the readiness report, environment files, deployment URL and logs | [READINESS.md](../READINESS.md) has nine sections, verification notes, ranked gaps, model and MCP details. `course.json` holds the live URL, and `node checks/ex4.mjs` passed **34/34**. |
| Show the running app to the course assistant | The student performs the live review. The logs distinguish demonstrated outcomes from course acceptance. |

[Official Lab 4 brief](https://webdev-course.tu-sofia.workers.dev/en/resources/exercises/4/)
