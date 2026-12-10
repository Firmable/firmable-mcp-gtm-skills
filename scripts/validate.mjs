// Checks that the plugin layout, manifests, skills and README table agree.
// Usage, from the repo root: node scripts/validate.mjs
// Prints one line per problem and exits 1 if there are any. No dependencies.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const problems = [];
const bad = (msg) => problems.push(msg);
const rel = (p) => path.relative(root, p) || ".";
const isFile = (p) => fs.existsSync(p) && fs.statSync(p).isFile();
const isDir = (p) => fs.existsSync(p) && fs.statSync(p).isDirectory();

function readJson(file, label) {
  if (!isFile(file)) {
    bad(`${label}: missing file ${rel(file)}`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    bad(`${label}: invalid JSON in ${rel(file)} (${e.message})`);
    return null;
  }
}

// 1. Marketplace entries and their plugin manifests.
const marketplace = readJson(path.join(root, ".claude-plugin", "marketplace.json"), "marketplace");
const pluginDirs = [];
for (const entry of marketplace?.plugins ?? []) {
  const pdir = path.resolve(root, entry.source ?? "");
  if (!entry.source || !isDir(pdir)) {
    bad(`marketplace: source "${entry.source}" for plugin "${entry.name}" does not exist`);
    continue;
  }
  pluginDirs.push(pdir);
  const manifest = readJson(path.join(pdir, ".claude-plugin", "plugin.json"), `plugin "${entry.name}"`);
  if (manifest && manifest.name !== entry.name) {
    bad(`plugin "${entry.name}": plugin.json name is "${manifest.name}", marketplace.json says "${entry.name}"`);
  }
}

// Plugin folders on disk that no marketplace entry points at.
const pluginsRoot = path.join(root, "plugins");
if (isDir(pluginsRoot)) {
  const listed = new Set(pluginDirs);
  for (const dir of fs.readdirSync(pluginsRoot).sort()) {
    const full = path.join(pluginsRoot, dir);
    if (isDir(full) && !listed.has(full)) {
      bad(`${rel(full)}: plugin folder has no entry in marketplace.json`);
    }
  }
}

// 2. Every SKILL.md on disk.
const skillFiles = [];
for (const pdir of pluginDirs) {
  const skillsDir = path.join(pdir, "skills");
  if (!isDir(skillsDir)) continue;
  for (const dir of fs.readdirSync(skillsDir).sort()) {
    const file = path.join(skillsDir, dir, "SKILL.md");
    if (!isDir(path.join(skillsDir, dir))) continue;
    if (!isFile(file)) {
      bad(`${rel(path.join(skillsDir, dir))}: no SKILL.md in skill folder`);
      continue;
    }
    skillFiles.push(file);
    const m = fs.readFileSync(file, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!m) {
      bad(`${rel(file)}: no frontmatter`);
      continue;
    }
    const fm = {};
    for (const line of m[1].split(/\r?\n/)) {
      const i = line.indexOf(":");
      if (i > 0) fm[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
    const unquote = (v = "") => {
      try { return v.startsWith('"') ? JSON.parse(v) : v; } catch { return v; }
    };
    if (unquote(fm.name) !== dir) bad(`${rel(file)}: name "${unquote(fm.name)}" differs from folder "${dir}"`);
    if (!unquote(fm.description).trim()) bad(`${rel(file)}: description is empty`);
  }
}

// 3. README skills table against disk.
const readmeFile = path.join(root, "README.md");
if (!isFile(readmeFile)) {
  bad("README.md: missing file");
} else {
  const linked = new Set();
  for (const m of fs.readFileSync(readmeFile, "utf8").matchAll(/\]\((plugins\/[^)\s]+\/SKILL\.md)\)/g)) {
    linked.add(m[1]);
    if (!isFile(path.join(root, m[1]))) bad(`README.md: row links to ${m[1]}, which does not exist`);
  }
  for (const file of skillFiles) {
    const r = rel(file).split(path.sep).join("/");
    if (!linked.has(r)) bad(`README.md: no skills table row for ${r}`);
  }
}

if (problems.length) {
  for (const p of problems) console.error(p);
  console.error(`${problems.length} problem(s) found`);
  process.exit(1);
}
console.log(`ok: ${pluginDirs.length} plugins, ${skillFiles.length} skills`);
