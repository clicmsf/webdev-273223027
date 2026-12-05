# Peer project review · Club Calendar

Reviewed commit `0927b485db3749161f6ce63ecce1cfc476674b6d`. [Pinned source](https://github.com/AGH2084/webdev-273223001/tree/0927b485db3749161f6ce63ecce1cfc476674b6d)

Source review draft. The severities and verdicts are proposals for the student's triage. The review used the pinned public files and existing test assertions. See the [Lab 5 checklist](docs/lab-5-checklist.md) for the student checks and second independent pass.

| ID | Title | Severity | Location | Source | Verdict | Evidence |
| --- | --- | --- | --- | --- | --- | --- |

| R1 | Browser request handling is split across the screens | Low | [Shared API helper](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/src/web/api.js#L1-L8), [calendar](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/src/web/events.js#L22-L26), [sign-in](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/src/web/login.js#L17-L30) | Codex source review | Confirmed in source, pending student verdict | The calendar and sign-in make direct calls and implement their own timeout and error handling. Detail and editor use the shared helper. The spec records this boundary inconsistency. [Architecture note](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/SPEC.md#L90-L94) |
| R2 | Sign-in UI displays a parser message for a non-JSON failure | Low | [Sign-in handler](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/src/web/login.js#L17-L32) | Codex source review | Confirmed in source, pending student verdict | The form parses the response as JSON before checking its status. A parse failure reaches the branch that displays the exception's message. The existing sign-in test supplies JSON for both outcomes. [Sign-in test](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/test/web.test.js#L82-L95) |
| R3 | Suspected cancellation without a reservation ownership check | High if true | [Cancellation service](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/src/services/registrations.js#L18-L25), [MCP dispatch](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/mcp-server/project-tools.js#L11-L18) | Codex source review | False positive in source, pending student verdict | The service compares the registration owner with the authenticated user before the delete. HTTP and MCP call that service. The existing HTTP test asserts a refusal for another account and verifies that the owner still has the reservation. [HTTP test](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/test/feature-api.test.js#L19-L25) |
| R4 | A partial poster suggestion can erase manually entered title or venue | Low | [Poster validation](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/src/services/poster.js#L38-L49), [editor](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/src/web/editor.js#L63-L71) | Codex source review | Confirmed in source, pending student verdict | Missing title or venue becomes an empty string. The service can return a suggestion containing another valid field, and the editor assigns both strings unconditionally. Manually entered values in those two fields can therefore be replaced by blanks. |

## Model and MCP observations

- The model service checks organizer role and consent, then sends the selected image data and MIME type with extraction instructions. The service supplies a manual fallback and maps the returned fields before the browser shows them. Saving is a separate editor action. [Model service](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/src/services/poster.js#L17-L49), [provider adapter](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/src/model/poster-client.js#L5-L22), [editor](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/src/web/editor.js#L26-L39)
- The four project MCP tools dispatch to event and registration services. The registration list is scoped to the authenticated user, and the same cancellation rule applies to MCP and HTTP. [MCP dispatch](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/mcp-server/project-tools.js#L3-L20), [registration services](https://github.com/AGH2084/webdev-273223001/blob/0927b485db3749161f6ce63ecce1cfc476674b6d/src/services/registrations.js#L18-L27)

## Precision per pass

The Codex source review traced the browser, model and MCP paths and checked existing assertions. Final counts and precision await the student's triage and second independent pass.

## Confirmed issues no agent found

The student's independent manual pass is pending.

## Replies to the review of my project

Waiting for the peer review of Club Events.
