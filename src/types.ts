export type Role = "founder" | "product" | "design" | "engineering" | "research" | "growth";

export type OnboardingStatus = "done" | "active" | "pending";

export type RequirementStatus = "idea" | "ready" | "planned" | "in_progress" | "launched";

export type TaskStatus = "todo" | "doing" | "review" | "done" | "blocked";

export type FeedbackSentiment = "positive" | "neutral" | "risk";

export type IntegrationKind = "ticketing" | "repository" | "docs" | "chat";

export interface TeamMember {
  id: string;
  name: string;
  role: Role;
  capacity: number;
}

export interface OnboardingStep {
  id: string;
  title: string;
  ownerRole: Role;
  status: OnboardingStatus;
}

export interface ProjectSetupItem {
  label: string;
  complete: boolean;
}

export interface Project {
  id: string;
  name: string;
  stage: string;
  goal: string;
  setupChecklist: ProjectSetupItem[];
}

export interface WorkItem {
  id: string;
  title: string;
  role: Role;
  effort: number;
  status: TaskStatus;
  blockedBy?: string[];
}

export interface Requirement {
  id: string;
  projectId: string;
  title: string;
  problem: string;
  persona: string;
  value: number;
  effort: number;
  confidence: number;
  status: RequirementStatus;
  ownerRole: Role;
  acceptanceCriteria: string[];
  tags: string[];
  workItems: WorkItem[];
}

export interface FeedbackEntry {
  id: string;
  projectId: string;
  source: "research" | "design" | "customer" | "team";
  summary: string;
  sentiment: FeedbackSentiment;
  linkedRequirementIds: string[];
}

export interface MockIntegration {
  id: string;
  name: string;
  kind: IntegrationKind;
  mocked: boolean;
  target: string;
  status: "connected" | "simulated" | "paused";
  exampleArtifacts: string[];
}

export interface SprintWindow {
  name: string;
  startsOn: string;
  endsOn: string;
  launchTarget: string;
}

export interface WorkspaceSeed {
  generatedAt: string;
  workspace: {
    name: string;
    description: string;
    disclaimer: string;
  };
  onboarding: OnboardingStep[];
  team: TeamMember[];
  projects: Project[];
  requirements: Requirement[];
  feedback: FeedbackEntry[];
  integrations: MockIntegration[];
  sprint: SprintWindow;
}

export interface RoadmapItem {
  lane: "Now" | "Next" | "Later";
  requirementId: string;
  title: string;
  score: number;
  ownerRole: Role;
  rationale: string;
}

export interface SprintTask {
  taskId: string;
  requirementId: string;
  requirementTitle: string;
  title: string;
  role: Role;
  owner: string;
  effort: number;
  status: TaskStatus;
  blockerSummaries: string[];
}

export interface SprintPlan {
  name: string;
  startsOn: string;
  endsOn: string;
  launchTarget: string;
  tasks: SprintTask[];
  backlog: SprintTask[];
  capacityByRole: Record<Role, { capacity: number; scheduled: number; remaining: number }>;
}

export interface FeedbackLoopSummary {
  requirementId: string;
  title: string;
  totalSignals: number;
  positive: number;
  neutral: number;
  risk: number;
  summaries: string[];
}

export interface IntegrationSummary {
  name: string;
  kind: IntegrationKind;
  mode: "mocked";
  status: MockIntegration["status"];
  target: string;
  artifactCount: number;
  safeAction: string;
}

export interface WorkspaceReport {
  generatedAt: string;
  workspaceName: string;
  description: string;
  disclaimer: string;
  onboarding: {
    complete: number;
    total: number;
    nextStep: string;
  };
  projectSetup: Array<{
    projectId: string;
    name: string;
    stage: string;
    readiness: number;
    openItems: string[];
  }>;
  roadmap: RoadmapItem[];
  sprintPlan: SprintPlan;
  feedbackLoops: FeedbackLoopSummary[];
  integrations: IntegrationSummary[];
  launchReadiness: {
    status: "ready" | "watch" | "blocked";
    doneTasks: number;
    openTasks: number;
    blockedTasks: number;
    note: string;
  };
}
