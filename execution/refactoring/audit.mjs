import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

const open = process.argv[2] === "--in-progress";
assert(process.argv.length === (open ? 3 : 2), "Unexpected audit arguments");
const read = (name) =>
  JSON.parse(readFileSync("execution/refactoring/" + name + ".json", "utf8"));
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const specifications = [
  ["RF-00", 5],
  ["RF-01", 5],
  ["RF-02", 5],
  ["RF-07", 4],
  ["RF-03", 6],
  ["RF-06", 4],
  ["RF-05", 5],
  ["RF-04", 4],
  ["RF-08", 4],
  ["RF-09", 3],
  ["RF-99", 6],
];
const terminal = new Set(["DONE", "NO_CHANGE_VERIFIED"]);
const acceptanceStatuses = [
  "PASS",
  "FAIL",
  "NOT_RUN",
  "BLOCKED",
  "NOT_APPLICABLE",
];
const { tasks, baselineCommit, planId, planSha256 } = read("tasks");
const checkpoint = read("checkpoint");
const { acceptance, groups } = read("verification-matrix");
const { evidence } = read("evidence-index");
const byEvidence = new Map(evidence.map((item) => [item.evidenceId, item]));

assert.equal(planId, "FS-RF-001");
assert.match(planSha256, /^[a-f0-9]{64}$/);
const localPlan = "docs/exclusion/FIRSTSCENE_CODEX_REFACTORING_MASTER_PLAN.md";
if (existsSync(localPlan))
  assert.equal(
    createHash("sha256").update(readFileSync(localPlan)).digest("hex"),
    planSha256,
    "Local execution plan differs from the approved digest",
  );
assert.equal(checkpoint.planId, planId);
assert.equal(checkpoint.baselineCommit, baselineCommit);
assert.deepEqual(
  tasks.map((task) => task.id),
  specifications.map(([id]) => id),
);
assert.equal(
  new Set(tasks.flatMap((task) => task.acceptanceIds)).size,
  Object.keys(acceptance).length,
);
assert.equal(byEvidence.size, evidence.length, "Repeated evidence ID");
assert.deepEqual(
  Object.keys(groups),
  Array.from(
    { length: 12 },
    (_, index) => "V" + String(index + 1).padStart(2, "0"),
  ),
);
assert.deepEqual(
  checkpoint.remainingTasks,
  tasks.filter((task) => !terminal.has(task.status)).map((task) => task.id),
);

for (const [id, count] of specifications) {
  const task = tasks.find((item) => item.id === id);
  const allowedOpen = open && ["RF-09", "RF-99"].includes(id);
  assert(
    terminal.has(task.status) ||
      (allowedOpen && ["PENDING", "IN_PROGRESS"].includes(task.status)),
    id + " unresolved",
  );
  assert(!task.blockers.length, id + " has blockers");
  assert.deepEqual(
    task.acceptanceIds,
    Array.from(
      { length: count },
      (_, index) => id.replace("-", "") + "-" + String.fromCharCode(65 + index),
    ),
  );
  for (const criterion of task.acceptanceIds) {
    const result = acceptance[criterion];
    assert(
      result?.taskId === id && acceptanceStatuses.includes(result.status),
      criterion,
    );
    if (allowedOpen && result.status === "NOT_RUN") continue;
    assert(
      ["PASS", "NOT_APPLICABLE"].includes(result.status),
      criterion + " unresolved",
    );
    assert(result.evidenceIds.length > 0, criterion + " missing evidence");
    for (const proof of result.evidenceIds)
      assert(
        byEvidence.get(proof)?.status === "PASS",
        criterion + " invalid evidence " + proof,
      );
  }
  for (const source of task.sourceEvidence)
    assert(existsSync(source.split("#")[0]), id + " source missing " + source);
  for (const sha of task.codeCommits) {
    assert.match(sha, /^[a-f0-9]{40}$/);
    git("merge-base", "--is-ancestor", sha, "HEAD");
  }
  for (const url of task.prUrls)
    assert.match(url, /^https:\/\/github\.com\/.+\/pull\/\d+$/);
  for (const proof of task.testEvidenceIds)
    assert.equal(
      byEvidence.get(proof)?.taskId,
      id,
      id + " invalid evidence " + proof,
    );
}

for (const proof of evidence) {
  assert(
    tasks
      .find((task) => task.id === proof.taskId)
      ?.testEvidenceIds.includes(proof.evidenceId),
    "Unattached evidence " + proof.evidenceId,
  );
  assert.match(proof.sourceCommit, /^[a-f0-9]{40}$/);
  const tree = spawnSync(
    "git",
    ["rev-parse", "--verify", "--quiet", proof.sourceCommit + "^{tree}"],
    { encoding: "utf8" },
  );
  if (tree.status === 0) {
    assert.equal(
      tree.stdout.trim(),
      proof.sourceTreeFingerprint,
      "Evidence tree mismatch " + proof.evidenceId,
    );
  } else {
    // A branch clone need not have the previous CI-generated merge object.
    const { github, testedTree } = read("integration-verification");
    assert.equal(
      proof.kind,
      "CI_VERIFIED",
      "Unavailable evidence commit " + proof.evidenceId,
    );
    assert.equal(proof.sourceCommit, github.commit);
    assert.equal(proof.ciRunUrl, github.runUrl);
    assert.equal(proof.sourceTreeFingerprint, testedTree);
    assert.equal(git("rev-parse", github.head + "^{tree}"), testedTree);
  }
  if (proof.status === "FAIL")
    assert(
      proof.exitCode > 0 && proof.limitations.length,
      "Unexplained failure " + proof.evidenceId,
    );
  if (proof.status === "PASS" && proof.exitCode !== null)
    assert.equal(proof.exitCode, 0, proof.evidenceId);
  const artifact = proof.artifactPathOrUrl;
  if (!artifact || artifact.startsWith("https://")) continue;
  if (!existsSync(artifact)) {
    assert(
      artifact.startsWith("artifacts/private/") &&
        /^[a-f0-9]{64}$/.test(proof.artifactSha256 ?? ""),
      "Missing evidence " + artifact,
    );
    continue;
  }
  if (proof.artifactSha256)
    assert.equal(
      createHash("sha256").update(readFileSync(artifact)).digest("hex"),
      proof.artifactSha256,
      "Evidence changed " + artifact,
    );
}
for (const [id, group] of Object.entries(groups)) {
  if (open && group.status === "NOT_RUN") continue;
  assert.equal(group.status, "PASS", id + " unresolved");
  assert(
    group.evidenceIds.length > 0 &&
      group.evidenceIds.every(
        (proof) => byEvidence.get(proof)?.status === "PASS",
      ),
    id + " missing evidence",
  );
}

const controlledFiles = new Set(tasks.flatMap((task) => task.changedFiles));
const changed = git("diff", "--name-only", baselineCommit, "HEAD")
  .split("\n")
  .filter(Boolean);
for (const file of changed) {
  assert(
    !/^(database\/|content\/|packages\/server-data\/|contracts\/api\.openapi\.yaml$|pnpm-lock\.yaml$)/.test(
      file,
    ),
    "Out-of-scope contract change " + file,
  );
  assert(
    controlledFiles.has(file) ||
      file.startsWith("docs/refactoring/") ||
      file.startsWith("execution/refactoring/"),
    "Missing RF owner for " + file,
  );
}
const testChanges = git(
  "diff",
  "--unified=0",
  baselineCommit,
  "HEAD",
  "--",
  "tests",
);
assert(
  !/^\+.*\b(?:test|it|describe)\.(?:skip|only|fixme)\b/m.test(testChanges),
  "Test exclusion added",
);

if (!open) {
  assert.equal(checkpoint.currentTask, null);
  assert.equal(checkpoint.remainingTasks.length, 0);
  const report = readFileSync("docs/refactoring/FINAL_REPORT.md", "utf8");
  for (const task of tasks) {
    const passed = task.acceptanceIds.filter(
      (id) => acceptance[id].status === "PASS",
    ).length;
    const cells = report
      .split("\n")
      .find((line) => line.startsWith("| " + task.id + " |"))
      ?.split("|")
      .map((cell) => cell.trim());
    assert.deepEqual(
      cells?.slice(3, 7),
      [
        task.severity,
        task.priority,
        task.status,
        passed + "/" + task.acceptanceIds.length,
      ],
      task.id + " report row",
    );
  }
  for (const status of acceptanceStatuses)
    assert(
      report.includes(
        "| " +
          status +
          " | " +
          Object.values(acceptance).filter((item) => item.status === status)
            .length +
          " |",
      ),
      "Report totals " + status,
    );
  for (const [id, group] of Object.entries(groups))
    assert(
      report
        .split("\n")
        .some((line) =>
          line.startsWith("| " + id + " | " + group.status + " |"),
        ),
      "Report group " + id,
    );
}
console.log(
  JSON.stringify({
    status: open ? "OPEN_LEDGER_AUDITED" : "REFACTORING_LEDGER_VERIFIED",
    tasks: tasks.length,
    accepted: Object.values(acceptance).filter((item) => item.status === "PASS")
      .length,
    criteria: Object.keys(acceptance).length,
    groups: Object.keys(groups).length,
    evidence: evidence.length,
    changedFiles: changed.length,
  }),
);
