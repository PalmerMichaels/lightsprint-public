# lightsprint-public

Clean-room TypeScript demo for a collaborative product development workspace inspired only by public descriptions and observable product-development behavior from the supplied YC/company URLs. The app is original, local-only, and uses synthetic seed data.

## What It Demonstrates

- Onboarding and workspace setup progress.
- Product requirements capture with acceptance criteria, confidence, value, effort, and owner roles.
- Roadmap and backlog planning across Now, Next, and Later lanes.
- Sprint and launch collaboration with role-aware capacity planning.
- Design and research feedback loops linked to requirements.
- Mocked ticketing, repository, docs, and chat integrations.

## Clean-Room Limits

- No proprietary product documents, private team data, credentials, source code, platform automation, or live third-party service calls are used.
- No trademarks, logos, copied branding, marketing copy, visual design, or assets are included.
- All people, product requirements, customer signals, tickets, repository references, docs, chat threads, and launch artifacts are synthetic.
- This is a non-regulated demonstration and must not be used for production, compliance, medical, legal, financial, employment, housing, credit, or other regulated decisions.
- GitHub Project field synchronization is intentionally not implemented.

## Run Locally

```bash
npm install
npm start
```

Print a JSON report:

```bash
npm start -- --json
```

Validate the seed data and planning logic:

```bash
npm test
```

## Project Structure

- `PLAN.md`: clean-room implementation plan.
- `data/workspace.seed.json`: synthetic workspace, team, requirements, feedback, sprint, and mocked integration data.
- `src/types.ts`: TypeScript domain model.
- `src/planner.ts`: deterministic planning, scoring, sprint allocation, feedback, and integration summaries.
- `src/cli.ts`: local command-line runner.
- `tests/validate.ts`: validation assertions for clean-room constraints and planning consistency.

## Example Output

The default CLI prints a deterministic report including onboarding progress, setup readiness, roadmap lanes, scheduled sprint tasks, role capacity, feedback loop counts, mocked integration status, and launch readiness.

All integration targets use `mock://` URLs and are reported as simulation-only.
