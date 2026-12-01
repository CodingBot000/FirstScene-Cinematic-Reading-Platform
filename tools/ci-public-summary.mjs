import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { ciSuiteGroups, ciSuiteIds } from "./ci-suite-groups.mjs";

const commit = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
const read = (file) =>
  fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
const latest = read("evidence/qa/ci-run/latest.json");
const report = /^evidence\/qa\/ci-run\/[a-f0-9TZ-]+\/index\.json$/.test(
  latest?.path ?? "",
)
  ? read(latest.path)
  : null;
const current =
  report?.commit === commit && report.mode === "ci" ? report : null;
const count = (value) => (Number.isInteger(value) && value >= 0 ? value : null);
const version = (value) =>
  typeof value === "string" && /^v?\d+(?:\.\d+){1,4}$/.test(value)
    ? value
    : null;
const suiteIds = new Set(ciSuiteIds);
const group = Object.hasOwn(ciSuiteGroups, current?.group)
  ? current.group
  : null;
const expectedSuiteCount = group ? ciSuiteGroups[group].length : suiteIds.size;
const suiteRows = (current?.suites ?? [])
  .filter((row) => suiteIds.has(row.id))
  .map((row) => ({
    id: row.id,
    exitCode: count(row.exitCode),
    executed: row.executed === true,
    reportVerified: row.reportVerified === true,
    durationSeconds: count(
      Math.round(
        (Date.parse(row.finishedAt) - Date.parse(row.startedAt)) / 1000,
      ),
    ),
    passedTests: count(row.tests?.passed ?? row.tests?.expected),
    failedTests: count(row.tests?.failed ?? row.tests?.unexpected),
    skippedTests: count(row.tests?.pending ?? row.tests?.skipped),
  }));
const chromium = read("evidence/ci/host-chromium.json");
const webkit = read("evidence/ci/linux-webkit-input.json");
const image = read("evidence/ci/browser-runtime-image.json");
const smoke = read("evidence/container/smoke.json");
const security = read("evidence/security/current/result.json");
const db = read("evidence/database/test-results.json");
const api = read("evidence/api/environment.json");
const perf = read("evidence/performance/current/result.json");
const navigation = read("evidence/performance/current/navigation.json");
const perfBrowser = read("evidence/performance/current/browser-results.json");
const performanceCodes = new Set([
  "LIGHTHOUSE_PROCESS_FAILED",
  "LIGHTHOUSE_CDP_NOT_LOOPBACK",
  "LIGHTHOUSE_RUNTIME_ERROR",
  "LIGHTHOUSE_METRIC_MISSING",
  "PERFORMANCE_COLLECTION_ERROR",
  "PERF_SERVER_EXITED",
  "PERF_SERVER_NOT_READY",
  "PERF_SERVER_STOP_TIMEOUT",
  "NAVIGATION_GATE_FAILED",
  "NAVIGATION_HASH_MISMATCH",
  "BROWSER_PERFORMANCE_GATE_FAILED",
  "RENDERER_LIFECYCLE_GATE_FAILED",
  "INTERACTION_GATE_FAILED",
  "INITIAL_RESOURCE_GATE_FAILED",
  "FIRST_IMAGE_VARIANT_MISSING",
  "FIRST_IMAGE_BUDGET_FAILED",
  "STALE_PERFORMANCE_REPORT",
  "PERFORMANCE_EVIDENCE_INVALID",
  "PERFORMANCE_COMMAND_FAILED",
  "UNEXPECTED_SCRIPT_RESOURCE",
]);
const summary = {
  commit,
  group,
  observedAt: new Date().toISOString(),
  status:
    current?.automatedPassed === true && suiteRows.length === expectedSuiteCount
      ? group
        ? "CI_GROUP_PASSED"
        : "CI_CHECKS_PASSED"
      : current
        ? "CI_CHECKS_INCOMPLETE_OR_FAILED"
        : "CI_NOT_RECORDED",
  suites: suiteRows,
  runtime: {
    chromium: version(chromium?.browser),
    webkit: current?.suites.some((s) => s.id === "webkit" && s.reportVerified)
      ? version(webkit?.browserVersion)
      : null,
    playwright: version(chromium?.playwright),
    node: version(chromium?.node),
    pnpm: version(chromium?.pnpm),
    imageId: /^sha256:[a-f0-9]{64}$/.test(image?.imageId ?? "")
      ? image.imageId
      : null,
  },
  database:
    current?.suites.some((s) => s.id === "database" && s.reportVerified) &&
    api?.realDatabase === true
      ? {
          isolatedPostgres: true,
          version: version(api.postgresVersion?.match(/^\d+(?:\.\d+)+/)?.[0]),
          testsPassed: count(db?.numPassedTests),
        }
      : null,
  performance:
    perf?.sourceCommit === commit
      ? {
          navigationRuns:
            navigation?.sourceCommit === commit
              ? count(navigation.runs?.length)
              : null,
          browserChecksPassed: count(perfBrowser?.stats?.expected),
          budgetPassed: perf.status === "PERFORMANCE_GATES_PASSED",
          diagnostics: [
            ...new Set([
              ...(perf.errors ?? []),
              navigation?.sourceCommit === commit ? navigation.error : null,
            ]),
          ].filter((code) => performanceCodes.has(code)),
        }
      : null,
  privateSourceReview:
    security?.sourceCommit === commit &&
    security.checks?.some(
      (c) =>
        c.name === "PUBLIC_PRIVATE_SOURCE_NAME_SCAN" && c.status === "PASS",
    )
      ? "PASS"
      : security?.sourceCommit === commit &&
          security.checks?.some((c) => c.status === "DEFERRED_TO_RELEASE")
        ? "DEFERRED_TO_RELEASE"
        : "UNVERIFIED",
  visual:
    current?.visualReview === "CAPTURES_COLLECTED_REVIEW_REQUIRED"
      ? "CAPTURES_COLLECTED_REVIEW_REQUIRED"
      : "UNVERIFIED",
  containerSmoke:
    smoke?.sourceCommit === commit &&
    smoke.status === "PASS" &&
    smoke.checks?.every((check) => check.passed === true)
      ? { passedChecks: smoke.checks.length }
      : null,
  releaseReady: false,
};
fs.mkdirSync("artifacts/private", { recursive: true });
fs.writeFileSync(
  "artifacts/private/ci-public-summary.json",
  JSON.stringify(summary, null, 2) + "\n",
);
console.log(
  JSON.stringify({ status: summary.status, suites: suiteRows.length, commit }),
);
