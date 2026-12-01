import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { ciSuiteGroups } from "../../tools/ci-suite-groups.mjs";

it("keeps the CI check closed unless both groups verify all suites for the same commit", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "firstscene-ci-summary-"));
  const commit = "a".repeat(40);
  const corePath = path.join(directory, "core.json");
  const renderPath = path.join(directory, "render.json");
  const output = path.join(directory, "summary.json");
  const run = () =>
    spawnSync(
      process.execPath,
      ["tools/ci-combine-summary.mjs", corePath, renderPath, output],
      { env: { ...process.env, GITHUB_SHA: commit }, encoding: "utf8" },
    ).status;
  const group = (name: keyof typeof ciSuiteGroups) => ({
    commit,
    group: name,
    status: "CI_GROUP_PASSED",
    suites: ciSuiteGroups[name].map((id: string) => ({
      id,
      exitCode: 0,
      executed: true,
      reportVerified: true,
    })),
  });
  try {
    const render = {
      ...group("rendering"),
      performance: { budgetPassed: true },
      visual: "CAPTURES_COLLECTED_REVIEW_REQUIRED",
    };
    writeFileSync(
      corePath,
      JSON.stringify({
        ...group("core"),
        containerSmoke: { passedChecks: 13 },
      }),
    );
    expect(run()).toBe(1);
    for (const invalid of [
      { ...render, commit: "b".repeat(40) },
      { ...render, suites: [render.suites[0], render.suites[0]] },
      {
        ...render,
        suites: [{ ...render.suites[0], exitCode: 1 }, render.suites[1]],
      },
    ]) {
      writeFileSync(renderPath, JSON.stringify(invalid));
      expect(run()).toBe(1);
    }
    writeFileSync(renderPath, JSON.stringify(render));
    expect(run()).toBe(0);
    const summary = JSON.parse(readFileSync(output, "utf8"));
    expect(summary.status).toBe("CI_CHECKS_PASSED");
    expect(summary.suites).toHaveLength(19);
    expect(summary.containerSmoke.passedChecks).toBe(13);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
