import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), "build-from-site.mjs");

const SLUGS = [
  "account-brief", "meeting-prep-brief", "tech-stack-snapshot", "buying-committee-mapper",
  "account-expansion-mapper", "account-expansion-signals", "account-job-change-check",
  "account-research", "build-prospecting-list", "find-lookalike-accounts", "hiring-based-sales-motion",
  "low-hanging-fruit-finder", "recommend-contacts", "persona-coverage-audit", "personalised-outreach",
  "crm-gap-finder", "list-to-crm-readiness", "crm-push-prep",
  "tam-market-sizer", "territory-white-space", "icp-drift-detector", "signal-agent-explainer",
];

function makeFixture(overrideSlug, overrideDef) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "firmable-gen-"));
  const itemsDir = path.join(root, "items");
  const outDir = path.join(root, "out");
  fs.mkdirSync(itemsDir);
  fs.mkdirSync(outDir);
  for (const slug of SLUGS) {
    const definition = slug === overrideSlug
      ? overrideDef
      : `---\nname: ${slug}\ndescription: Synthetic ${slug}\n---\n\nBody for ${slug}.\n`;
    fs.writeFileSync(
      path.join(itemsDir, `${slug}.json`),
      JSON.stringify({ type: "Skill", slug, name: slug, summary: `Summary for ${slug}`, definition }),
    );
  }
  return { root, itemsDir, outDir };
}

test("generator succeeds on valid synthetic items", () => {
  const { root, itemsDir, outDir } = makeFixture();
  try {
    const out = execFileSync(process.execPath, [SCRIPT, itemsDir, outDir], { encoding: "utf8" });
    assert.match(out, /wrote 22 skills in 4 plugins/);
    assert.ok(fs.existsSync(path.join(outDir, "README.md")));
    assert.ok(fs.existsSync(path.join(outDir, ".claude-plugin", "marketplace.json")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

for (const [label, def, pattern] of [
  ["missing name", "---\ndescription: Only desc\n---\n\nBody\n", /bad name/],
  ["missing description", "---\nname: account-brief\n---\n\nBody\n", /missing description/],
  ["empty description", "---\nname: account-brief\ndescription:   \n---\n\nBody\n", /missing description/],
  ["malformed line without colon", "---\nname: account-brief\nbadline\ndescription: ok\n---\n\nBody\n", /bad frontmatter line/],
]) {
  test(`generator rejects ${label}`, () => {
    const { root, itemsDir, outDir } = makeFixture("account-brief", def);
    try {
      assert.throws(
        () => execFileSync(process.execPath, [SCRIPT, itemsDir, outDir], { encoding: "utf8", stdio: "pipe" }),
        (err) => pattern.test(String(err.stderr)),
      );
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
}
