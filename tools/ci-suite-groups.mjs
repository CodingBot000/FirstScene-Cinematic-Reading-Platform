export const ciSuiteIds = [
  "lint",
  "type",
  "boundaries",
  "content",
  "unit",
  "database",
  "production-build",
  "api",
  "storybook",
  "chromium",
  "webkit",
  "accessibility",
  "assets",
  "security-negatives",
  "external-packages",
  "startup",
  "performance",
  "visual",
  "ledger",
];

const rendering = ["performance", "visual"];
export const ciSuiteGroups = {
  core: ciSuiteIds.filter((id) => !rendering.includes(id)),
  rendering,
};
