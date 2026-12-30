import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const builder = fileURLToPath(new URL("./build-from-site.mjs", import.meta.url));

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "firmable-build-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const items = path.join(root, "items");
  const out = path.join(root, "out");
  fs.mkdirSync(items);
  // The private source repository is unavailable; supply synthetic inputs for
  // every slug required by the generator, as in the issue's reproducer.
  const slugs = [...fs.readFileSync(builder, "utf8").matchAll(/slugs: \[(.*?)\]/g)]
    .flatMap((m) => [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]));
  for (const slug of slugs) {
    fs.writeFileSync(path.join(items, `${slug}.json`), JSON.stringify({
      type: "Skill", slug, name: slug, summary: `Synthetic ${slug}`,
      definition: `---\nname: ${slug}\ndescription: Test skill\n---\n\nTest body.\n`,
    }));
  }
  const run = (dest = out) => execFileSync(process.execPath, [builder, items, dest], { encoding: "utf8" });
  return { root, items, out, run };
}

function tree(dir) {
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const file = path.join(entry.parentPath, entry.name);
      return [path.relative(dir, file), fs.readFileSync(file, "utf8")];
    })
    .sort(([a], [b]) => a.localeCompare(b));
}

test("regeneration removes renamed and stale skill folders only", (t) => {
  const { root, items, out, run } = fixture(t);
  const skills = path.join(out, "plugins", "firmable-crm-hygiene", "skills");
  const initial = run();
  const before = tree(out);
  assert.equal(run(), initial);
  assert.deepEqual(tree(out), before);

  const input = path.join(items, "crm-gap-finder.json");
  const item = JSON.parse(fs.readFileSync(input, "utf8"));
  item.definition = item.definition.replace("name: crm-gap-finder", "name: crm-gaps");
  fs.writeFileSync(input, JSON.stringify(item));
  fs.mkdirSync(path.join(skills, "removed-skill", "nested"), { recursive: true });
  fs.writeFileSync(path.join(skills, "removed-skill", "nested", "old.txt"), "old");
  const output = run();
  assert.match(output, /removed stale skill plugins\/firmable-crm-hygiene\/skills\/crm-gap-finder/);
  assert.match(output, /removed stale skill plugins\/firmable-crm-hygiene\/skills\/removed-skill/);
  assert.deepEqual(fs.readdirSync(skills).sort(), ["crm-gaps", "crm-push-prep", "list-to-crm-readiness"]);
  const fresh = path.join(root, "fresh");
  assert.doesNotMatch(run(fresh), /removed stale skill/);
  assert.deepEqual(tree(out), tree(fresh));
  assert.doesNotMatch(run(), /removed stale skill/);
  assert.deepEqual(tree(out), tree(fresh));
});

test("pruning leaves files, symlinks and unrelated plugin directories alone", (t) => {
  const { root, out, run } = fixture(t);
  run();
  const skills = path.join(out, "plugins", "firmable-crm-hygiene", "skills");
  const outside = path.join(root, "outside");
  const unrelated = path.join(out, "plugins", "unrelated", "skills", "old-skill");
  fs.mkdirSync(outside);
  fs.mkdirSync(unrelated, { recursive: true });
  fs.writeFileSync(path.join(outside, "sentinel"), "keep");
  fs.writeFileSync(path.join(skills, "keep.txt"), "keep");
  fs.symlinkSync(outside, path.join(skills, "linked-folder"), "junction");
  assert.doesNotMatch(run(), /removed stale skill/);
  assert.equal(fs.readFileSync(path.join(skills, "keep.txt"), "utf8"), "keep");
  assert.ok(fs.lstatSync(path.join(skills, "linked-folder")).isSymbolicLink());
  assert.equal(fs.readFileSync(path.join(outside, "sentinel"), "utf8"), "keep");
  assert.ok(fs.existsSync(unrelated));
});

test("pruning does not traverse a symlinked skills directory", (t) => {
  const { root, out, run } = fixture(t);
  run();
  const skills = path.join(out, "plugins", "firmable-crm-hygiene", "skills");
  const outside = path.join(root, "outside");
  fs.renameSync(skills, outside);
  fs.mkdirSync(path.join(outside, "keep-me"));
  fs.symlinkSync(outside, skills, "junction");
  assert.doesNotMatch(run(), /removed stale skill/);
  assert.ok(fs.existsSync(path.join(outside, "keep-me")));
});

test("pruning handles case differences according to the file system", (t) => {
  const { items, out, run } = fixture(t);
  run();
  const skills = path.join(out, "plugins", "firmable-crm-hygiene", "skills");
  const upper = path.join(skills, "CRM-GAPS");
  fs.mkdirSync(upper);
  fs.writeFileSync(path.join(upper, "SKILL.md"), "old");
  const lower = path.join(skills, "crm-gaps");
  const caseInsensitive = fs.existsSync(lower);
  const input = path.join(items, "crm-gap-finder.json");
  const item = JSON.parse(fs.readFileSync(input, "utf8"));
  item.definition = item.definition.replace("name: crm-gap-finder", "name: crm-gaps");
  fs.writeFileSync(input, JSON.stringify(item));

  const output = run();
  assert.match(output, /removed stale skill plugins\/firmable-crm-hygiene\/skills\/crm-gap-finder/);
  assert.match(fs.readFileSync(path.join(lower, "SKILL.md"), "utf8"), /name: crm-gaps/);
  if (caseInsensitive) {
    assert.doesNotMatch(output, /removed stale skill .*\/CRM-GAPS/);
  } else {
    assert.match(output, /removed stale skill .*\/CRM-GAPS/);
    assert.ok(!fs.existsSync(upper));
  }
});
