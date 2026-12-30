// Builds the Firmable/gtm-skills marketplace from the developer site's marketplace items.
// Usage, from this repo: node scripts/build-from-site.mjs <firmable-developer>/content/marketplace/items .
import fs from "node:fs";
import path from "node:path";

const [itemsDir, repoDir] = process.argv.slice(2);

const groups = {
  "firmable-account-intel": {
    description: "Research, brief and expand accounts with Firmable data: briefs, meeting prep, tech stacks, buying committees, expansion signals and job changes.",
    slugs: ["account-brief", "meeting-prep-brief", "tech-stack-snapshot", "buying-committee-mapper", "account-expansion-mapper", "account-expansion-signals", "account-job-change-check"],
  },
  "firmable-prospecting": {
    description: "Find and reach the right accounts and people: lookalikes, ABM lists, hiring signals, contact recommendations and personalised outreach.",
    slugs: ["account-research", "build-prospecting-list", "find-lookalike-accounts", "hiring-based-sales-motion", "low-hanging-fruit-finder", "recommend-contacts", "persona-coverage-audit", "personalised-outreach"],
  },
  "firmable-crm-hygiene": {
    description: "Get Firmable lists CRM-ready: find gaps, check readiness and prepare a clean push.",
    slugs: ["crm-gap-finder", "list-to-crm-readiness", "crm-push-prep"],
  },
  "firmable-market-planning": {
    description: "Size markets, map territory white space, track ICP drift and understand Firmable signal agents.",
    slugs: ["tam-market-sizer", "territory-white-space", "icp-drift-detector", "signal-agent-explainer"],
  },
};

const yamlQuote = (s) => JSON.stringify(s); // a JSON string is a valid double-quoted YAML scalar

const items = Object.fromEntries(
  fs.readdirSync(itemsDir)
    .map((f) => JSON.parse(fs.readFileSync(path.join(itemsDir, f), "utf8")))
    .filter((j) => j.type === "Skill")
    .map((j) => [j.slug, j]),
);

const grouped = Object.values(groups).flatMap((g) => g.slugs);
const missing = Object.keys(items).filter((s) => !grouped.includes(s));
const unknown = grouped.filter((s) => !items[s]);
if (missing.length || unknown.length || grouped.length !== 22) {
  throw new Error(`grouping mismatch: missing=${missing} unknown=${unknown} count=${grouped.length}`);
}

const marketplace = {
  name: "firmable-gtm-skills",
  owner: { name: "Firmable" },
  metadata: {
    description: "Firmable's GTM skills for Claude, as published at https://developer.firmable.ai/marketplace. Each skill runs on the Firmable MCP.",
  },
  plugins: [],
};

const readmeSections = [];

for (const [plugin, g] of Object.entries(groups)) {
  const pdir = path.join(repoDir, "plugins", plugin);
  fs.mkdirSync(path.join(pdir, ".claude-plugin"), { recursive: true });
  fs.writeFileSync(
    path.join(pdir, ".claude-plugin", "plugin.json"),
    JSON.stringify({ name: plugin, version: "1.0.0", description: g.description, author: { name: "Firmable" } }, null, 2) + "\n",
  );
  marketplace.plugins.push({ name: plugin, source: `./plugins/${plugin}`, description: g.description });

  const pluginRows = [];
  const skillNames = new Set();
  const skillDirectories = new Set();
  let directoryIdentityAvailable = true;
  const directoryIdentity = (dir) => {
    const { dev, ino } = fs.statSync(dir, { bigint: true });
    return ino === 0n ? null : `${dev}:${ino}`;
  };
  for (const slug of g.slugs) {
    const item = items[slug];
    const m = item.definition.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) throw new Error(`no frontmatter: ${slug}`);
    const fm = Object.fromEntries(
      m[1].split("\n").map((l) => {
        const i = l.indexOf(":");
        return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
      }),
    );
    const name = fm.name;
    if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`bad name ${name}`);
    const body = m[2].replace(/^\n+/, "");
    const skill = `---\nname: ${name}\ndescription: ${yamlQuote(fm.description)}\n---\n\n${body.trimEnd()}\n`;
    const sdir = path.join(pdir, "skills", name);
    fs.mkdirSync(sdir, { recursive: true });
    fs.writeFileSync(path.join(sdir, "SKILL.md"), skill);
    skillNames.add(name);
    const identity = directoryIdentity(sdir);
    if (identity === null) directoryIdentityAvailable = false;
    else skillDirectories.add(identity);
    pluginRows.push(`| [${item.name}](plugins/${plugin}/skills/${name}/SKILL.md) | ${item.summary} | [View](https://developer.firmable.ai/marketplace/${slug}) |`);
  }
  const skillsDir = path.join(pdir, "skills");
  // Do not follow directory symlinks when pruning generated output.
  if (directoryIdentityAvailable &&
      [path.join(repoDir, "plugins"), pdir, skillsDir].every((dir) => fs.lstatSync(dir).isDirectory())) {
    for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
      if (entry.isDirectory() && !skillNames.has(entry.name)) {
        const dir = path.join(skillsDir, entry.name);
        // The generated name can differ in case from the actual directory
        // entry on case-insensitive file systems. Never prune that directory.
        const identity = directoryIdentity(dir);
        if (identity === null || skillDirectories.has(identity)) continue;
        fs.rmSync(dir, { recursive: true });
        console.log(`removed stale skill plugins/${plugin}/skills/${entry.name}`);
      }
    }
  }
  readmeSections.push(
    `### \`${plugin}\`\n\n${g.description}\n\n| Skill | What it does | Marketplace page |\n| --- | --- | --- |\n${pluginRows.join("\n")}`,
  );
}

fs.mkdirSync(path.join(repoDir, ".claude-plugin"), { recursive: true });
fs.writeFileSync(path.join(repoDir, ".claude-plugin", "marketplace.json"), JSON.stringify(marketplace, null, 2) + "\n");

const template = fs.readFileSync(new URL("./readme.template.md", import.meta.url), "utf8");
const readme = template
  .replaceAll("{{SKILL_COUNT}}", String(grouped.length))
  .replace("{{INSTALL_COMMANDS}}", () => Object.keys(groups).map((p) => `/plugin install ${p}@firmable-gtm-skills`).join("\n"))
  .replace("{{PLUGIN_ROWS}}", () => Object.entries(groups).map(([p, g]) => `| \`${p}\` | ${g.slugs.length} | ${g.description} |`).join("\n"))
  .replace("{{SKILL_SECTIONS}}", () => readmeSections.join("\n\n"));
if (/\{\{[A-Z_]+\}\}/.test(readme)) throw new Error("unfilled README placeholder");
fs.writeFileSync(path.join(repoDir, "README.md"), readme);
console.log("wrote", grouped.length, "skills in", Object.keys(groups).length, "plugins");
