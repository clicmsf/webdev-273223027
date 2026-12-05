# Web Development course · your workspace

## Run Club Events

Use Node.js 22 and `npm ci`. Set `DATABASE_URL` privately to a PostgreSQL connection. Run `npm run migrate` to prepare the database and `npm start` to open the app on port 3000. The app also applies pending numbered migrations as it begins serving traffic. Its health check returns 503 while the database cannot be reached. Existing events, accounts and reservations are preserved by the event-management migration.

To add a local account, set `SEED_PASSWORD` in your private environment and run `npm run setup -- member@example.test member` or `npm run setup -- organizer@example.test organizer`. Existing accounts keep their password and role. Use the actual verified provider email instead of an example address for a linking demonstration.

For provider sign-in, set `PUBLIC_BASE_URL` to `https://webdev-273223027.onrender.com` and configure either of these web OAuth clients in Render.

| Provider | Render environment variables | Registered callback URL |
|---|---|---|
| GitHub | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | `https://webdev-273223027.onrender.com/api/auth/github/callback` |
| Google | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `https://webdev-273223027.onrender.com/api/auth/google/callback` |

Sign in with the local password first, choose the account to link on the events page and approve the provider's request. The verified email must match the existing Club Events account. GitHub uses the primary verified address. After signing out, the provider button opens the same account. See [GitHub's OAuth app guide](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps) or [Google's server-flow guide](https://developers.google.com/identity/openid-connect/openid-connect).

For live poster suggestions, set `GEMINI_API_KEY` in Render. The editor works with manual entry while the key is absent. See [the UI checklist](docs/UI.md) for the automated evidence.

Run `npm test` and `npm run coverage`. Set `TEST_DATABASE_URL` to a disposable database when running the PostgreSQL migration test. For the browser suite, make Playwright and `@axe-core/playwright` available, optionally via `BROWSER_TOOLS_PATH`, and run `node --test browser-tests/ui.test.browser.mjs`. Set `CHROME_PATH` to use an existing Chrome installation, and `UI_EVIDENCE_DIR` to choose where captures are stored.

## Exercises 1–4 checklist

| Exercise | Checked in the repository | Remaining course evidence |
|---|---|---|
| 1 · MCP | Handshake, both lecture tools, error handling, recovery, start command, protocol transcript, self-check and real Codex CLI description experiment. | Demonstrate MCP tool discovery and the experiment to the course assistant. |
| 2 · Spec and first slice | Project scope, spec, environment template, database-backed sign-in and protected event list, and spec-versus-result note. | Demonstrate the first slice in the Codespace and review the criteria with the course assistant. |
| 3 · Complete feature | Reservation rules, PostgreSQL migrations, owner checks, shared services for HTTP and MCP, model fallback and validation, UI states, test coverage and traceability. | Walk through your plan, two-account check, diff, and architecture in your own words for the course assistant. |
| 4 · Deployment and readiness | Public deployment, Dockerfile, CI gates, UI evidence, live GitHub and Google sign-in, and a live poster draft. The [readiness report](READINESS.md) records the release evidence and the remaining authenticated waterfall gap. | Show the course assistant. |

For Exercise 5, use the [peer review checklist](docs/lab-5-checklist.md) and the [defence practice sheet](docs/defence-practice.md). The [project audit](docs/project-audit.md) maps the course requirements to the existing evidence.

[Detailed Labs 1–4 audit](docs/LABS_1_4_AUDIT.md)

This repository is your workspace for the whole course: Exercise 1 in `mcp-server/`, and your project (Exercises 2–5) in the rest of it. Everything runs in your browser through GitHub Codespaces, so nothing needs to be installed on your laptop.

By the end you hand in one working application: a backend and a frontend over a real database, sign-in with a password **and** with a provider, a feature that uses a model, your own MCP server over the same data, a UI that holds up on a phone and a keyboard, and tests that trace to the criteria in your spec. The full target is on the course site under **Resources → The course project**, and the questions you will be asked about it are under **Resources → The defence**. Read both before you start Exercise 2.

## Start

1. On the course template page, click **Use this template → Create a new repository**. Make it **public** and name it `webdev-<your faculty number>`.
2. Your repository is public, so the lecturer and your Exercise 5 review partner can read it without an invitation. That also means **no keys, passwords or client secrets ever go into it**: put them in **Settings → Secrets and variables → Codespaces** instead, where the workspace picks them up as environment variables.
3. Click **Code → Codespaces → Create codespace on main**. The first start takes a few minutes while the tools are installed.
4. When the terminal shows `Workspace ready`, type `gemini` and follow the sign-in steps on the course setup page.
5. Fill in `AGENTS.md` as you go, and add one entry to `AGENT_LOG.md` and `USAGE.md` after every agent session.

The course setup page explains accounts, sign-in, free limits and what to do if something goes wrong.

## What is already here

| Path | What it is for |
|---|---|
| `.devcontainer/` | The workspace definition: Node 22, Python 3.12, SQLite, Docker, GitHub CLI, Gemini CLI |
| `.gemini/settings.json` | Tells Gemini CLI to read `AGENTS.md`, and where it finds your MCP servers (Exercise 1) |
| `.vscode/mcp.json` | The same for Copilot, if you use it (the key is `servers`) |
| `.github/workflows/ci.yml` | Runs your tests, the coverage gate, the MCP conformance check and the spec check on every push |
| `AGENTS.md` | Instructions your agent reads every session |
| `SPEC.md` | Your project specification (Exercise 2) |
| `AGENT_LOG.md`, `USAGE.md` | The logs you keep from Exercise 1 on |
| `mcp-server/` | Exercise 1, with `lectures.json`, `messages.jsonl` and the self-check `check.mjs` |
| `checks/` | One self-check per exercise: `node checks/ex2.mjs`, `ex3`, `ex4`, `ex5`, plus `project.mjs` before the defence |
| `docs/UI.md` | The UI checklist your project is graded against (Exercise 4) |
| `DEFENSE.md` | Your notes for the defence (Exercise 5) |
| `.env.example` | Every environment variable your app needs, with placeholder values |
| `course.json` | How to start your MCP server, and where your deployment answers |

## Fill in `course.json` first

Two facts about your copy that nobody can work out by reading the code:

```json
{
  "mcp": "npm run mcp",
  "liveUrl": "https://webdev-121220001.onrender.com"
}
```

`mcp` is the command that starts your MCP server, which the Exercise 1 check runs, so
add an `mcp` script to `package.json` and leave the default alone. `liveUrl` is filled
in at Exercise 4. The self-checks read both.

## Check yourself before you hand in

Each exercise ships a self-check you run from the repository root:

```bash
node mcp-server/check.mjs -- node mcp-server/server.js   # exercise 1
node checks/ex2.mjs                                       # exercise 2
node checks/ex3.mjs                                       # exercise 3
node checks/ex4.mjs https://your-app.onrender.com         # exercise 4, URL optional
node checks/ex5.mjs                                       # exercise 5
node checks/project.mjs                                   # the night before the defence
```

They check **structure**, not quality: they catch a missing section, an unwritten acceptance criterion or a fix committed without its test. Every check must pass before you hand in: an exercise that fails one comes back to you as incomplete. Passing them all is the minimum, not the point. What the work is worth is decided by the evidence you wrote down and by the defence at the end of the course, where you explain your own code.

## Showing your work

When an exercise is done, commit and push, so your work is on GitHub and CI has run on it. Then ask the assistant to check your work in the room. They go through the exercise page's **What the assistant checks** list with you, at your codespace, and either accept the exercise or tell you exactly what is still missing.

## Save your free quota

Stop the codespace when you finish (**Code → Codespaces → … → Stop codespace**) and delete codespaces you no longer need.

## Exercise 3 local implementation

See [implementation and verification](docs/exercise-3-evidence.md) for run commands, checks and the remaining student-review steps.
