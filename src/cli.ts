import { buildWorkspaceReport, formatReport, loadWorkspaceSeed } from "./planner";

function main(): void {
  const args = process.argv.slice(2);
  const seedFlagIndex = args.indexOf("--seed");
  const seedPath = seedFlagIndex >= 0 ? args[seedFlagIndex + 1] : undefined;
  const json = args.includes("--json");

  if (seedFlagIndex >= 0 && !seedPath) {
    throw new Error("--seed requires a path to a workspace seed JSON file");
  }

  const seed = loadWorkspaceSeed(seedPath);
  const report = buildWorkspaceReport(seed);

  console.log(json ? JSON.stringify(report, null, 2) : formatReport(report));
}

main();
