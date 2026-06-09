import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  FeedbackLoopSummary,
  IntegrationSummary,
  Requirement,
  RoadmapItem,
  Role,
  SprintPlan,
  SprintTask,
  TeamMember,
  WorkItem,
  WorkspaceReport,
  WorkspaceSeed,
} from "./types";

const ALL_ROLES: Role[] = ["founder", "product", "design", "engineering", "research", "growth"];

export function loadWorkspaceSeed(seedPath = resolve(process.cwd(), "data", "workspace.seed.json")): WorkspaceSeed {
  return JSON.parse(readFileSync(seedPath, "utf8")) as WorkspaceSeed;
}

export function scoreRequirement(requirement: Requirement): number {
  const score = (requirement.value * requirement.confidence * 10) / Math.max(requirement.effort, 1);
  return Number(score.toFixed(2));
}

export function buildWorkspaceReport(seed: WorkspaceSeed): WorkspaceReport {
  const roadmap = buildRoadmap(seed.requirements);
  const sprintPlan = buildSprintPlan(seed, roadmap);
  const sprintTasks = [...sprintPlan.tasks, ...sprintPlan.backlog];
  const blockedTasks = sprintTasks.filter((task) => task.status === "blocked").length;
  const openTasks = sprintTasks.filter((task) => task.status !== "done").length;
  const doneTasks = sprintTasks.length - openTasks;

  return {
    generatedAt: seed.generatedAt,
    workspaceName: seed.workspace.name,
    description: seed.workspace.description,
    disclaimer: seed.workspace.disclaimer,
    onboarding: summarizeOnboarding(seed),
    projectSetup: seed.projects.map((project) => {
      const completed = project.setupChecklist.filter((item) => item.complete).length;
      return {
        projectId: project.id,
        name: project.name,
        stage: project.stage,
        readiness: Math.round((completed / project.setupChecklist.length) * 100),
        openItems: project.setupChecklist.filter((item) => !item.complete).map((item) => item.label),
      };
    }),
    roadmap,
    sprintPlan,
    feedbackLoops: buildFeedbackLoops(seed.requirements, seed.feedback),
    integrations: seed.integrations.map<IntegrationSummary>((integration) => ({
      name: integration.name,
      kind: integration.kind,
      mode: "mocked",
      status: integration.status,
      target: integration.target,
      artifactCount: integration.exampleArtifacts.length,
      safeAction: "simulation only; no live third-party calls",
    })),
    launchReadiness: {
      status: blockedTasks > 0 ? "blocked" : openTasks > doneTasks ? "watch" : "ready",
      doneTasks,
      openTasks,
      blockedTasks,
      note:
        blockedTasks > 0
          ? "Resolve blocked sprint work before launch rehearsal."
          : "Continue validating with synthetic feedback before any real deployment.",
    },
  };
}

export function formatReport(report: WorkspaceReport): string {
  const lines = [
    `${report.workspaceName}`,
    `${report.description}`,
    "",
    `Disclaimer: ${report.disclaimer}`,
    "",
    `Onboarding: ${report.onboarding.complete}/${report.onboarding.total} complete; next: ${report.onboarding.nextStep}`,
    "",
    "Workspace Setup:",
    ...report.projectSetup.map(
      (project) =>
        `- ${project.name} (${project.stage}): ${project.readiness}% ready; open: ${
          project.openItems.length === 0 ? "none" : project.openItems.join(", ")
        }`,
    ),
    "",
    "Roadmap:",
    ...report.roadmap.map(
      (item) => `- ${item.lane}: ${item.title} [${item.requirementId}] score ${item.score} (${item.rationale})`,
    ),
    "",
    `Sprint: ${report.sprintPlan.name} (${report.sprintPlan.startsOn} to ${report.sprintPlan.endsOn})`,
    `Launch target: ${report.sprintPlan.launchTarget}`,
    ...report.sprintPlan.tasks.map(
      (task) =>
        `- ${task.owner} / ${task.role}: ${task.title} (${task.status}, ${task.effort} pts) for ${task.requirementTitle}${
          task.blockerSummaries.length > 0 ? `; blocked by ${task.blockerSummaries.join(", ")}` : ""
        }`,
    ),
    "",
    "Role Capacity:",
    ...ALL_ROLES.map((role) => {
      const capacity = report.sprintPlan.capacityByRole[role];
      return `- ${role}: ${capacity.scheduled}/${capacity.capacity} scheduled, ${capacity.remaining} remaining`;
    }),
    "",
    "Feedback Loops:",
    ...report.feedbackLoops.map(
      (loop) =>
        `- ${loop.title}: ${loop.totalSignals} signals (${loop.positive} positive, ${loop.neutral} neutral, ${loop.risk} risk)`,
    ),
    "",
    "Mocked Integrations:",
    ...report.integrations.map(
      (integration) =>
        `- ${integration.name} (${integration.kind}): ${integration.status}, ${integration.artifactCount} sample artifacts, ${integration.safeAction}`,
    ),
    "",
    `Launch Readiness: ${report.launchReadiness.status} - ${report.launchReadiness.note}`,
  ];

  return lines.join("\n");
}

function summarizeOnboarding(seed: WorkspaceSeed): WorkspaceReport["onboarding"] {
  const complete = seed.onboarding.filter((step) => step.status === "done").length;
  const next = seed.onboarding.find((step) => step.status !== "done");

  return {
    complete,
    total: seed.onboarding.length,
    nextStep: next ? `${next.title} (${next.ownerRole})` : "All onboarding steps complete",
  };
}

function buildRoadmap(requirements: Requirement[]): RoadmapItem[] {
  return [...requirements]
    .sort((left, right) => scoreRequirement(right) - scoreRequirement(left) || left.id.localeCompare(right.id))
    .map((requirement, index) => ({
      lane: index < 2 ? "Now" : index < 4 ? "Next" : "Later",
      requirementId: requirement.id,
      title: requirement.title,
      score: scoreRequirement(requirement),
      ownerRole: requirement.ownerRole,
      rationale: `${requirement.value}/10 value, ${requirement.confidence.toFixed(2)} confidence, ${requirement.effort} effort`,
    }));
}

function buildSprintPlan(seed: WorkspaceSeed, roadmap: RoadmapItem[]): SprintPlan {
  const teamByRole = groupTeamByRole(seed.team);
  const capacityByRole = Object.fromEntries(
    ALL_ROLES.map((role) => {
      const capacity = teamByRole[role].reduce((sum, member) => sum + member.capacity, 0);
      return [role, { capacity, scheduled: 0, remaining: capacity }];
    }),
  ) as SprintPlan["capacityByRole"];
  const requirementById = new Map(seed.requirements.map((requirement) => [requirement.id, requirement]));
  const tasks: SprintTask[] = [];
  const backlog: SprintTask[] = [];

  for (const roadmapItem of roadmap) {
    const requirement = requirementById.get(roadmapItem.requirementId);
    if (!requirement || roadmapItem.lane === "Later") {
      continue;
    }

    for (const workItem of requirement.workItems) {
      if (workItem.status === "done") {
        continue;
      }

      const sprintTask = toSprintTask(requirement, workItem, teamByRole);
      const capacity = capacityByRole[workItem.role];
      if (workItem.effort <= capacity.remaining && roadmapItem.lane === "Now") {
        capacity.scheduled += workItem.effort;
        capacity.remaining -= workItem.effort;
        tasks.push(sprintTask);
      } else {
        backlog.push(sprintTask);
      }
    }
  }

  return {
    name: seed.sprint.name,
    startsOn: seed.sprint.startsOn,
    endsOn: seed.sprint.endsOn,
    launchTarget: seed.sprint.launchTarget,
    tasks,
    backlog,
    capacityByRole,
  };
}

function groupTeamByRole(team: TeamMember[]): Record<Role, TeamMember[]> {
  return Object.fromEntries(ALL_ROLES.map((role) => [role, team.filter((member) => member.role === role)])) as Record<
    Role,
    TeamMember[]
  >;
}

function toSprintTask(requirement: Requirement, workItem: WorkItem, teamByRole: Record<Role, TeamMember[]>): SprintTask {
  const owner = teamByRole[workItem.role][0]?.name ?? `Unassigned ${workItem.role}`;
  const blockerSummaries = (workItem.blockedBy ?? []).map((blockedById) => {
    const blocker = requirement.workItems.find((candidate) => candidate.id === blockedById);
    return blocker ? `${blocker.title} (${blocker.status})` : blockedById;
  });

  return {
    taskId: workItem.id,
    requirementId: requirement.id,
    requirementTitle: requirement.title,
    title: workItem.title,
    role: workItem.role,
    owner,
    effort: workItem.effort,
    status: workItem.status,
    blockerSummaries,
  };
}

function buildFeedbackLoops(
  requirements: Requirement[],
  feedback: WorkspaceSeed["feedback"],
): FeedbackLoopSummary[] {
  return requirements.map((requirement) => {
    const entries = feedback.filter((entry) => entry.linkedRequirementIds.includes(requirement.id));
    return {
      requirementId: requirement.id,
      title: requirement.title,
      totalSignals: entries.length,
      positive: entries.filter((entry) => entry.sentiment === "positive").length,
      neutral: entries.filter((entry) => entry.sentiment === "neutral").length,
      risk: entries.filter((entry) => entry.sentiment === "risk").length,
      summaries: entries.map((entry) => entry.summary),
    };
  });
}
