// Lints SKILL.md content across plugins/*/skills/*/SKILL.md (standard library only).
// Prints GitHub Actions annotations (::error / ::warning) and exits 1 only on errors.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ALLOWED_KEYS = new Set([
  "name",
  "description",
  "license",
  "compatibility",
  "metadata",
  "allowed-tools",
]);

const SKIP_TOOL_LIKE = new Set(["best_rank", "overlap_count"]);
const TOOL_NAME_RE = /\b(bulk_get|get|find|filter|list|make|ai)_[a-z_]+\b/g;
const XML_TAG_RE = /<\/?[A-Za-z][A-Za-z0-9-]*(?:\s[^>]*)?\/?>/;

function parseArgs(argv) {
  let root = process.cwd();
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--root" && argv[i + 1]) {
      root = path.resolve(argv[++i]);
    }
  }
  return { root };
}

function loadKnownTools(root) {
  const localPath = path.join(root, "scripts", "known-tools.json");
  const fallbackPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "known-tools.json");
  const filePath = fs.existsSync(localPath) ? localPath : fallbackPath;
  const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
  return parsed.tools || {};
}

function findSkillFiles(root) {
  const pluginsDir = path.join(root, "plugins");
  if (!fs.existsSync(pluginsDir)) return [];
  const results = [];
  for (const pluginEntry of fs.readdirSync(pluginsDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!pluginEntry.isDirectory()) continue;
    const skillsDir = path.join(pluginsDir, pluginEntry.name, "skills");
    if (!fs.existsSync(skillsDir)) continue;
    for (const skillEntry of fs.readdirSync(skillsDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (!skillEntry.isDirectory()) continue;
      const skillPath = path.join(skillsDir, skillEntry.name, "SKILL.md");
      if (fs.existsSync(skillPath)) {
        results.push({ plugin: pluginEntry.name, skillDir: path.join(skillsDir, skillEntry.name), skillPath });
      }
    }
  }
  return results;
}

function unquoteYamlScalar(value) {
  const trimmed = value.trim();
  if (trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"')) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return trimmed.slice(1, -1);
    }
  }
  if (trimmed.length >= 2 && trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function findSectionLines(bodyLines, headingText) {
  const start = bodyLines.findIndex((line) => line.trim() === `## ${headingText}`);
  if (start === -1) return null;
  let end = bodyLines.length;
  for (let i = start + 1; i < bodyLines.length; i++) {
    if (/^##\s+/.test(bodyLines[i])) {
      end = i;
      break;
    }
  }
  return { start, lines: bodyLines.slice(start + 1, end) };
}

function hasFollowUpsDefinition(bodyLines) {
  for (let i = 0; i < bodyLines.length; i++) {
    if (/^#{2,6}\s+.*follow-?ups?/i.test(bodyLines[i])) {
      return true;
    }
    if (/^\s*suggested follow-?ups?\s*:\s*$/i.test(bodyLines[i])) {
      for (let j = i + 1; j < bodyLines.length; j++) {
        const next = bodyLines[j].trim();
        if (!next) continue;
        if (/^([-*]|\d+\.)\s+/.test(next)) return true;
        break;
      }
    }
  }
  return false;
}

export function lintSkills(root) {
  const knownTools = loadKnownTools(root);
  const files = findSkillFiles(root);
  const findings = [];
  const headingsByPlugin = new Map();

  for (const { plugin, skillDir, skillPath } of files) {
    const rel = path.relative(root, skillPath).replace(/\\/g, "/");
    const raw = fs.readFileSync(skillPath, "utf8").replace(/\r\n/g, "\n");
    const allLines = raw.split("\n");

    let bodyStartLine = 0;
    const fmEntries = [];

    if (allLines[0] === "---") {
      const endIdx = allLines.indexOf("---", 1);
      if (endIdx !== -1) {
        bodyStartLine = endIdx + 1;
        for (let i = 1; i < endIdx; i++) {
          const line = allLines[i];
          if (!line.trim()) continue;
          const colon = line.indexOf(":");
          if (colon <= 0) continue;
          const key = line.slice(0, colon).trim();
          const value = unquoteYamlScalar(line.slice(colon + 1));
          fmEntries.push({ key, value, lineNo: i + 1 });
        }
      }
    }

    // Rule 1 & 2: frontmatter keys and description constraints
    for (const { key, value, lineNo } of fmEntries) {
      if (!ALLOWED_KEYS.has(key)) {
        findings.push({
          level: "error",
          file: rel,
          line: lineNo,
          message: `Unexpected key(s) in SKILL.md frontmatter: ${key}`,
        });
      }
      if (key === "description" && typeof value === "string") {
        if (value.length > 1024) {
          findings.push({
            level: "error",
            file: rel,
            line: lineNo,
            message: `Description is ${value.length} characters (limit is 1,024).`,
          });
        }
        if (XML_TAG_RE.test(value)) {
          findings.push({
            level: "error",
            file: rel,
            line: lineNo,
            message: "Description cannot contain HTML or XML tags.",
          });
        }
      }
    }

    // Rule 3: ## Workflow / ## Procedure heading and numbered list
    const bodyLines = allLines.slice(bodyStartLine);
    const workflow = findSectionLines(bodyLines, "Workflow");
    const procedure = findSectionLines(bodyLines, "Procedure");

    if (workflow && procedure) {
      findings.push({
        level: "error",
        file: rel,
        line: bodyStartLine + procedure.start + 1,
        message: "Skill body has both '## Workflow' and '## Procedure' headings; use only one.",
      });
    } else if (!workflow && !procedure) {
      findings.push({
        level: "error",
        file: rel,
        line: 1,
        message: "Skill body is missing a '## Workflow' or '## Procedure' heading.",
      });
    } else {
      const active = workflow || procedure;
      const headingName = workflow ? "Workflow" : "Procedure";
      if (!headingsByPlugin.has(plugin)) headingsByPlugin.set(plugin, new Set());
      headingsByPlugin.get(plugin).add(headingName);
      const hasNumbered = active.lines.some((line) => /^\s*\d+\.\s+/.test(line));
      if (!hasNumbered) {
        findings.push({
          level: "error",
          file: rel,
          line: bodyStartLine + active.start + 1,
          message: `'## ${headingName}' section must contain a numbered list.`,
        });
      }
    }

    // Rule 4: tool-like names not confirmed in scripts/known-tools.json
    const warnedTools = new Set();
    for (let i = 0; i < bodyLines.length; i++) {
      const line = bodyLines[i];
      TOOL_NAME_RE.lastIndex = 0;
      let match;
      while ((match = TOOL_NAME_RE.exec(line)) !== null) {
        const name = match[0];
        if (SKIP_TOOL_LIKE.has(name) || warnedTools.has(name)) continue;
        const entry = knownTools[name];
        if (entry && entry.status === "confirmed") continue;
        warnedTools.add(name);
        const reason = entry && entry.status === "unconfirmed"
          ? `Unconfirmed tool name '${name}' (not yet on published MCP tool list).`
          : `Unknown tool-like name '${name}' (not listed in scripts/known-tools.json).`;
        findings.push({
          level: "warning",
          file: rel,
          line: bodyStartLine + i + 1,
          message: reason,
        });
      }
    }

    // Rule 5: mentions "reference file" with no extra file in the skill folder
    const extraFiles = fs.readdirSync(skillDir).filter((name) => name !== "SKILL.md");
    if (extraFiles.length === 0) {
      const refLineIdx = bodyLines.findIndex((line) => /reference file/i.test(line));
      if (refLineIdx !== -1) {
        findings.push({
          level: "warning",
          file: rel,
          line: bodyStartLine + refLineIdx + 1,
          message: "Skill mentions a reference file, but the skill folder contains only SKILL.md.",
        });
      }
    }

    // Rule 6: mentions "suggested follow-ups" without defining them
    const followLineIdx = bodyLines.findIndex((line) => /suggested follow-ups/i.test(line));
    if (followLineIdx !== -1 && !hasFollowUpsDefinition(bodyLines)) {
      findings.push({
        level: "warning",
        file: rel,
        line: bodyStartLine + followLineIdx + 1,
        message: "Skill mentions 'suggested follow-ups', but does not define them in a heading or list.",
      });
    }
  }

  // Rule 7: single summary warning for plugins mixing Workflow and Procedure headings
  const mixedPlugins = [];
  for (const [plugin, used] of headingsByPlugin.entries()) {
    if (used.size > 1) mixedPlugins.push(plugin);
  }
  if (mixedPlugins.length > 0) {
    findings.push({
      level: "warning",
      file: "plugins",
      line: 1,
      message: `Plugins mixing '## Workflow' and '## Procedure' headings: ${mixedPlugins.sort().join(", ")}.`,
    });
  }

  return findings;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { root } = parseArgs(process.argv.slice(2));
  const findings = lintSkills(root);
  let errors = 0;
  let warnings = 0;
  for (const f of findings) {
    if (f.level === "error") errors++;
    else warnings++;
    console.log(`::${f.level} file=${f.file},line=${f.line}::${f.message}`);
  }
  console.log(`${errors} error(s), ${warnings} warning(s).`);
  process.exit(errors > 0 ? 1 : 0);
}
