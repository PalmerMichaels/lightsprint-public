import assert from "node:assert/strict";
import { buildWorkspaceReport, formatReport, loadWorkspaceSeed } from "../src/planner";
import { IntegrationKind, Role, WorkspaceSeed } from "../src/types";

const seed = loadWorkspaceSeed();
const report = buildWorkspaceReport(seed);

assert.ok(seed.workspace.disclaimer.toLowerCase().includes("clean-room"), "workspace disclaimer must be explicit");
assert.ok(
  seed.workspace.disclaimer.toLowerCase().includes("non-regulated"),
  "workspace disclaimer must state non-regulated use",
);
assert.ok(report.disclaimer.includes("mocked integrations only"), "report should carry the mocked integration disclaimer");

assertUnique(seed.requirements.map((requirement) => requirement.id), "requirement IDs must be unique");
assertUnique(
  seed.requirements.flatMap((requirement) => requirement.workItems.map((workItem) => workItem.id)),
  "work item IDs must be unique",
);

const teamRoles = new Set(seed.team.map((member) => member.role));
for (const role of ["founder", "product", "design", "engineering", "research", "growth"] satisfies Role[]) {
  assert.ok(teamRoles.has(role), `team must include role ${role}`);
}

for (const requirement of seed.requirements) {
  assert.ok(requirement.acceptanceCriteria.length >= 2, `${requirement.id} needs acceptance criteria`);
  for (const workItem of requirement.workItems) {
    assert.ok(teamRoles.has(workItem.role), `${workItem.id} must map to a seeded team role`);
    for (const blockerId of workItem.blockedBy ?? []) {
      assert.ok(
        requirement.workItems.some((candidate) => candidate.id === blockerId),
        `${workItem.id} blocker ${blockerId} must exist in the same requirement`,
      );
    }
  }
}

const requirementIds = new Set(seed.requirements.map((requirement) => requirement.id));
for (const feedback of seed.feedback) {
  assert.ok(feedback.linkedRequirementIds.length > 0, `${feedback.id} must link to a requirement`);
  for (const requirementId of feedback.linkedRequirementIds) {
    assert.ok(requirementIds.has(requirementId), `${feedback.id} references missing ${requirementId}`);
  }
}

assert.deepEqual(
  new Set(report.roadmap.map((item) => item.lane)),
  new Set(["Now", "Next", "Later"]),
  "roadmap must include Now, Next, and Later lanes",
);
assert.ok(report.roadmap[0].score >= report.roadmap[1].score, "roadmap should be sorted by priority score");
assert.ok(report.sprintPlan.tasks.length > 0, "sprint plan should schedule runnable work");
assert.ok(report.sprintPlan.backlog.length > 0, "sprint plan should keep lower priority work in backlog");

for (const [role, capacity] of Object.entries(report.sprintPlan.capacityByRole)) {
  assert.ok(capacity.scheduled <= capacity.capacity, `${role} scheduled effort cannot exceed capacity`);
  assert.equal(capacity.capacity - capacity.scheduled, capacity.remaining, `${role} remaining capacity must balance`);
}

const integrationKinds = new Set(seed.integrations.map((integration) => integration.kind));
for (const kind of ["ticketing", "repository", "docs", "chat"] satisfies IntegrationKind[]) {
  assert.ok(integrationKinds.has(kind), `missing mocked ${kind} integration`);
}

for (const integration of seed.integrations) {
  assert.equal(integration.mocked, true, `${integration.name} must be mocked`);
  assert.ok(integration.target.startsWith("mock://"), `${integration.name} must use a mock target`);
}

assert.ok(report.feedbackLoops.some((loop) => loop.risk > 0), "feedback loop should surface risk signals");
assert.ok(report.launchReadiness.note.includes("synthetic") || report.launchReadiness.note.includes("blocked"));

const formatted = formatReport(report);
assert.ok(formatted.includes("Clean-room"), "formatted output should include clean-room disclaimer");
assert.ok(formatted.includes("Mocked Integrations"), "formatted output should include mocked integration panel");

console.log(
  `Validation passed: ${seed.requirements.length} requirements, ${report.sprintPlan.tasks.length} scheduled sprint tasks, ${seed.integrations.length} mocked integrations.`,
);

function assertUnique(values: string[], message: string): void {
  assert.equal(new Set(values).size, values.length, message);
}
