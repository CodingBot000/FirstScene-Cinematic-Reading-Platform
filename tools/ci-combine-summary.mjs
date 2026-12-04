import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ciSuiteGroups, ciSuiteIds } from "./ci-suite-groups.mjs";

const [coreFile, renderFile, output] = process.argv.slice(2);
const commit = process.env.GITHUB_SHA;
assert.match(commit ?? "", /^[a-f0-9]{40}$/);

function readGroup(file, group) {
  const value = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.equal(value.commit, commit);
  assert.equal(value.group, group);
  assert.equal(value.status, "CI_GROUP_PASSED");
  assert.deepEqual(
    value.suites.map((suite) => suite.id).sort(),
    [...ciSuiteGroups[group]].sort(),
  );
  for (const suite of value.suites) {
    assert.equal(suite.exitCode, 0, suite.id);
    assert.equal(suite.executed, true, suite.id);
    assert.equal(suite.reportVerified, true, suite.id);
  }
  return value;
}

const core = readGroup(coreFile, "core");
const render = readGroup(renderFile, "rendering");
assert((core.containerSmoke?.passedChecks ?? 0) >= 13);
assert.equal(render.performance?.budgetPassed, true);
assert.equal(render.visual, "CAPTURES_COLLECTED_REVIEW_REQUIRED");

const suites = new Map(
  [...core.suites, ...render.suites].map((suite) => [suite.id, suite]),
);
const summary = {
  ...core,
  group: null,
  observedAt: new Date().toISOString(),
  status: "CI_CHECKS_PASSED",
  suites: ciSuiteIds.map((id) => suites.get(id)),
  performance: render.performance,
  visual: render.visual,
};
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(summary, null, 2) + "\n");
console.log(
  JSON.stringify({ commit, status: summary.status, suites: suites.size }),
);
