# Clean-Room Implementation Plan

## Scope

Build an original, runnable TypeScript command-line app that demonstrates a public product-development collaboration concept for the YC 2026 company Lightsprint, using only public descriptions and observable behavior from the URLs supplied in the issue context.

## Clean-Room Rules

- Do not copy proprietary product documents, internal workflows, private team data, source code, visual design, logos, trademarks, assets, or marketing copy.
- Use only synthetic product, team, customer, roadmap, sprint, and launch data.
- Mock all ticketing, repository, documentation, and chat integrations; never call real third-party services or use credentials.
- Avoid regulated-domain assumptions and provide clear non-regulated demonstration disclaimers.
- Do not perform GitHub Project field synchronization or external platform automation.

## Implementation Steps

1. Create a small TypeScript CLI app that loads synthetic workspace seed data.
2. Model onboarding, workspace setup, product requirements capture, roadmap/backlog planning, sprint and launch collaboration, design/research feedback loops, role-aware task ownership, and mocked integrations.
3. Generate deterministic console output so the demo can be validated without network access.
4. Add tests or validation scripts that assert the seeded workspace, prioritization, sprint plan, feedback summaries, role-aware tasks, and mocked integrations are internally consistent.
5. Document setup, usage, clean-room limits, and disclaimers in `README.md`.
6. Commit on `main`, push to `origin`, and verify the worktree is clean with local `HEAD` equal to `origin/main`.

## Deliverables

- `package.json` with build, start, and validation scripts.
- TypeScript source under `src/`.
- Synthetic seed data under `data/`.
- Validation script under `tests/`.
- `README.md` with runnable instructions and clean-room/non-regulated disclaimers.
