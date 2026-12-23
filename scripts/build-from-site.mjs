// Builds the Firmable/gtm-skills marketplace from the developer site's marketplace items.
// Usage, from this repo: node scripts/build-from-site.mjs <firmable-developer>/content/marketplace/items .
import fs from "node:fs";
import path from "node:path";

const [itemsDir, repoDir] = process.argv.slice(2);

const groups = {
  "firmable-account-intel": {
    description: "Research, brief and expand accounts with Firmable data: briefs, meeting prep, tech stacks, buying committees, expansion signals and job changes.",
    category: "account-intelligence",
    tags: ["account brief", "meeting prep", "tech stack", "buying committee", "expansion signals", "job changes"],
    slugs: ["account-brief", "meeting-prep-brief", "tech-stack-snapshot", "buying-committee-mapper", "account-expansion-mapper", "account-expansion-signals", "account-job-change-check"],
  },
  "firmable-prospecting": {
    description: "Find and reach the right accounts and people: lookalikes, ABM lists, hiring signals, contact recommendations and personalised outreach.",
    category: "prospecting",
    tags: ["prospecting list", "lookalike accounts", "ABM", "hiring signals", "contact recommendations", "personalized outreach"],
    slugs: ["account-research", "build-prospecting-list", "find-lookalike-accounts", "hiring-based-sales-motion", "low-hanging-fruit-finder", "recommend-contacts", "persona-coverage-audit", "personalised-outreach"],
  },
  "firmable-crm-hygiene": {
    description: "Get Firmable lists CRM-ready: find gaps, check readiness and prepare a clean push.",
    category: "crm-hygiene",
    tags: ["CRM readiness", "CRM push", "data gaps", "email and phone"],
    slugs: ["crm-gap-finder", "list-to-crm-readiness", "crm-push-prep"],
  },
  "firmable-market-planning": {
    description: "Size markets, map territory white space, track ICP drift and understand Firmable signal agents.",
    category: "market-planning",
    tags: ["market sizing", "territory white space", "ICP drift", "signal agents"],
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
    JSON.stringify({ name: plugin, version: "1.0.0", description: g.description, author: { name: "Firmable" }, keywords: g.tags }, null, 2) + "\n",
  );
  marketplace.plugins.push({ name: plugin, source: `./plugins/${plugin}`, description: g.description, category: g.category, tags: g.tags });

  const pluginRows = [];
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
    pluginRows.push(`| [${item.name}](plugins/${plugin}/skills/${name}/SKILL.md) | ${item.summary} | [View](https://developer.firmable.ai/marketplace/${slug}) |`);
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
