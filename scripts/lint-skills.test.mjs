import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { lintSkills } from "./lint-skills.mjs";

function makeTempRepo(skills, tools) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "lint-skills-"));
  for (const s of skills) {
    const dir = path.join(root, "plugins", s.plugin || "sample-plugin", "skills", s.name);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "SKILL.md"), s.content, "utf8");
    for (const [extraName, extraBody] of Object.entries(s.extras || {})) {
      fs.writeFileSync(path.join(dir, extraName), extraBody, "utf8");
    }
  }
  if (tools) {
    fs.mkdirSync(path.join(root, "scripts"), { recursive: true });
    fs.writeFileSync(path.join(root, "scripts", "known-tools.json"), JSON.stringify({ tools }), "utf8");
  }
  return root;
}

const GOOD_SKILL = `---
name: sample-skill
description: "Short clean description with no tags."
---

## Workflow

1. Call \`get_company\` for the target account.
`;

test("valid skill produces zero findings", () => {
  const root = makeTempRepo([{ name: "sample-skill", content: GOOD_SKILL }]);
  try {
    assert.deepEqual(lintSkills(root), []);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("unexpected frontmatter key produces an error", () => {
  const bad = GOOD_SKILL.replace("description:", "argument-hint: x\ndescription:");
  const root = makeTempRepo([{ name: "sample-skill", content: bad }]);
  try {
    const findings = lintSkills(root);
    assert.ok(findings.some((f) => f.level === "error" && f.message.includes("argument-hint")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("description over 1024 chars and XML tags produce errors", () => {
  const longDesc = "a".repeat(1025);
  const root = makeTempRepo([
    {
      name: "too-long",
      content: `---\nname: too-long\ndescription: "${longDesc}"\n---\n\n## Workflow\n\n1. Step one.\n`,
    },
    {
      name: "has-xml",
      content: `---\nname: has-xml\ndescription: "Uses <tag>here</tag>"\n---\n\n## Workflow\n\n1. Step one.\n`,
    },
  ]);
  try {
    const findings = lintSkills(root);
    assert.ok(findings.some((f) => f.level === "error" && f.file.includes("too-long") && f.message.includes("1,024")));
    assert.ok(findings.some((f) => f.level === "error" && f.file.includes("has-xml") && f.message.includes("XML")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("missing, duplicate, or unnumbered Workflow/Procedure headings produce errors", () => {
  const root = makeTempRepo([
    { name: "missing", content: `---\nname: missing\ndescription: "ok"\n---\n\nJust text.\n` },
    {
      name: "both",
      content: `---\nname: both\ndescription: "ok"\n---\n\n## Workflow\n\n1. A\n\n## Procedure\n\n1. B\n`,
    },
    {
      name: "unnumbered",
      content: `---\nname: unnumbered\ndescription: "ok"\n---\n\n## Workflow\n\n- Bullet only.\n`,
    },
  ]);
  try {
    const findings = lintSkills(root);
    assert.ok(findings.some((f) => f.level === "error" && f.file.includes("missing")));
    assert.ok(findings.some((f) => f.level === "error" && f.file.includes("both")));
    assert.ok(findings.some((f) => f.level === "error" && f.file.includes("unnumbered")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("unconfirmed/unknown tool names warn while confirmed tools and skipped fields pass", () => {
  const root = makeTempRepo([
    {
      name: "bad-tool",
      content: `---\nname: bad-tool\ndescription: "ok"\n---\n\n## Workflow\n\n1. Call \`bulk_get_companies\` and \`find_magic_thing\`.\n`,
    },
    {
      name: "ok-tool",
      content: `---\nname: ok-tool\ndescription: "ok"\n---\n\n## Workflow\n\n1. Call \`get_company\` and sort by \`best_rank\` and \`overlap_count\`.\n`,
    },
  ]);
  try {
    const findings = lintSkills(root);
    assert.ok(findings.some((f) => f.level === "warning" && f.message.includes("bulk_get_companies")));
    assert.ok(findings.some((f) => f.level === "warning" && f.message.includes("find_magic_thing")));
    assert.ok(!findings.some((f) => f.file.includes("ok-tool")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("reference file warning fires only when no companion file exists", () => {
  const content = `---\nname: ref-skill\ndescription: "ok"\n---\n\n## Workflow\n\n1. See the reference file.\n`;
  const root = makeTempRepo([
    { name: "ref-missing", content },
    { name: "ref-present", content, extras: { "reference.md": "# Ref\n" } },
  ]);
  try {
    const findings = lintSkills(root);
    assert.ok(findings.some((f) => f.level === "warning" && f.file.includes("ref-missing")));
    assert.ok(!findings.some((f) => f.file.includes("ref-present")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("suggested follow-ups warning fires unless defined under a heading or list", () => {
  const root = makeTempRepo([
    {
      name: "follow-missing",
      content: `---\nname: follow-missing\ndescription: "ok"\n---\n\n## Workflow\n\n1. Offer the suggested follow-ups.\n`,
    },
    {
      name: "follow-defined",
      content: `---\nname: follow-defined\ndescription: "ok"\n---\n\n## Workflow\n\n1. Offer the suggested follow-ups.\n\n## Suggested Follow-Ups\n\n- Check CRM readiness.\n`,
    },
  ]);
  try {
    const findings = lintSkills(root);
    assert.ok(findings.some((f) => f.level === "warning" && f.file.includes("follow-missing")));
    assert.ok(!findings.some((f) => f.file.includes("follow-defined")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("mixed Workflow and Procedure headings emit one plugin summary warning", () => {
  const root = makeTempRepo([
    { name: "a", content: `---\nname: a\ndescription: "ok"\n---\n\n## Workflow\n\n1. A\n` },
    { name: "b", content: `---\nname: b\ndescription: "ok"\n---\n\n## Procedure\n\n1. B\n` },
  ]);
  try {
    const findings = lintSkills(root);
    const mixed = findings.filter((f) => f.level === "warning" && f.message.includes("mixing"));
    assert.equal(mixed.length, 1);
    assert.ok(mixed[0].message.includes("sample-plugin"));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
