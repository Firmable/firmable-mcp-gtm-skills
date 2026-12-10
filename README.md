<p align="center">
  <img src="assets/banner.png" alt="Firmable GTM Skills" width="100%">
</p>

# Firmable GTM Skills

The 22 GTM skills published on the [Firmable developer marketplace](https://developer.firmable.ai/marketplace), packaged as a Claude Code plugin marketplace. Each skill is a short workflow that tells your AI tool which Firmable MCP tools to call and how to present the result: account briefs, lookalike lists, CRM readiness checks, market sizing and more. They also work in Claude.ai, Cowork and other MCP clients. See [Use the skills in other tools](#use-the-skills-in-other-tools).

> Every skill runs on the [Firmable MCP](https://developer.firmable.ai/products/mcp), so connect it first. Four skills also need a CRM connected to your AI tool. See [What each skill touches](#what-each-skill-touches).

## Table of contents

- [Get started in three steps](#get-started-in-three-steps)
- [How it works](#how-it-works)
- [Plugins](#plugins)
- [Skills](#skills)
- [What each skill touches](#what-each-skill-touches)
- [Use the skills in other tools](#use-the-skills-in-other-tools)
- [Repository layout](#repository-layout)
- [Keeping the repo in sync](#keeping-the-repo-in-sync)
- [Contributing](#contributing)
- [Links](#links)
- [License](#license)

## Get started in three steps

1. **Connect the Firmable MCP.** In Claude, open Settings, then Connectors, and add a custom connector named Firmable with the URL `https://agents.firmable.com/developer/mcp`. Sign in with OAuth, or send a developer key as the header `Authorization: Bearer <your key>`. Keys are free at [platform.firmable.com](https://platform.firmable.com/sign-up). Other tools, such as ChatGPT and Cursor, are covered on the [Firmable MCP page](https://developer.firmable.ai/products/mcp#setup).

   The skills do nothing useful until the MCP is connected. Claude and developer tools need an MCP URL and Client ID. Setup guides:

   - [Claude](https://docs.firmable.com/mcp/claude)
   - [Developer tools](https://docs.firmable.com/mcp/developer-tools) (Cursor, Claude Code, Windsurf, Codex)
   - [Where to find the MCP URL and Client ID](https://docs.firmable.com/mcp/credentials)

2. **Add the marketplace in Claude Code.** For any other tool, skip to [Use the skills in other tools](#use-the-skills-in-other-tools).

   ```
   /plugin marketplace add Firmable/gtm-skills
   ```

3. **Install a plugin and ask.**

   ```
   /plugin install firmable-account-intel@firmable-gtm-skills
   ```

   Then ask in plain language, for example "Build an account brief for atlassian.com". Your AI tool matches the request to the skill.

Install whichever plugins you need:

```
/plugin install firmable-account-intel@firmable-gtm-skills
/plugin install firmable-prospecting@firmable-gtm-skills
/plugin install firmable-crm-hygiene@firmable-gtm-skills
/plugin install firmable-market-planning@firmable-gtm-skills
```

## How it works

```mermaid
sequenceDiagram
    autonumber
    actor You
    participant AI as Your AI tool
    participant MCP as Firmable MCP
    participant CRM as Your CRM

    You->>AI: Ask in plain language
    Note over You,AI: The AI tool matches your request<br/>and loads the SKILL.md
    AI->>MCP: Call the tools the skill names
    Note over AI,MCP: filter_search, find_similar_companies,<br/>bulk_get_companies, get_person and more
    MCP-->>AI: Firmable data
    opt Four CRM skills only
        AI->>CRM: Read records, or write after you confirm
        CRM-->>AI: CRM records
    end
    AI-->>You: Result in chat, following the workflow
```

A skill holds no data and no code. `SKILL.md` has a name, a description that tells the AI tool when to use it, and a numbered workflow. The skills name Firmable MCP tools such as `filter_search`, `find_similar_companies`, `bulk_get_companies` and `get_person`.

## Plugins

Four plugins group the skills by job. Install one, several or all.

| Plugin | Skills | What it covers |
| --- | --- | --- |
| `firmable-account-intel` | 7 | Research, brief and expand accounts with Firmable data: briefs, meeting prep, tech stacks, buying committees, expansion signals and job changes. |
| `firmable-prospecting` | 8 | Find and reach the right accounts and people: lookalikes, ABM lists, hiring signals, contact recommendations and personalised outreach. |
| `firmable-crm-hygiene` | 3 | Get Firmable lists CRM-ready: find gaps, check readiness and prepare a clean push. |
| `firmable-market-planning` | 4 | Size markets, map territory white space, track ICP drift and understand Firmable signal agents. |

## Skills

### `firmable-account-intel`

Research, brief and expand accounts with Firmable data: briefs, meeting prep, tech stacks, buying committees, expansion signals and job changes.

| Skill | What it does | Marketplace page |
| --- | --- | --- |
| [Account Brief](plugins/firmable-account-intel/skills/account-brief/SKILL.md) | A full structured overview of an account: description, size, tech footprint, org registers, and ICP fit, in one call. | [View](https://developer.firmable.ai/marketplace/account-brief) |
| [Meeting Prep Brief](plugins/firmable-account-intel/skills/meeting-prep-brief/SKILL.md) | Give it a named contact and their company, and it builds a structured pre-call brief: role, career highlights, company profile, tech stack, and conversation hooks tied to real data points. | [View](https://developer.firmable.ai/marketplace/meeting-prep-brief) |
| [Tech Stack Snapshot](plugins/firmable-account-intel/skills/tech-stack-snapshot/SKILL.md) | See the full technology stack a company runs, by category, with grounded conversation hooks. | [View](https://developer.firmable.ai/marketplace/tech-stack-snapshot) |
| [Buying Committee Mapper](plugins/firmable-account-intel/skills/buying-committee-mapper/SKILL.md) | Maps a target account's likely decision-maker, economic buyer, champion, technical evaluator, and blockers, grounded in real Firmable contacts and weighted by what you're selling. | [View](https://developer.firmable.ai/marketplace/buying-committee-mapper) |
| [Account Expansion Mapper](plugins/firmable-account-intel/skills/account-expansion-mapper/SKILL.md) | Maps an existing account's org structure to show which departments and personas you've already engaged, which you haven't, and where the next expansion angle actually is. | [View](https://developer.firmable.ai/marketplace/account-expansion-mapper) |
| [Account Expansion Signals](plugins/firmable-account-intel/skills/account-expansion-signals/SKILL.md) | Checks your managed CRM accounts against Firmable's signal data for headcount growth, new office openings, and funding raised this quarter, the leading indicators of who's ready for more seats or a higher plan. | [View](https://developer.firmable.ai/marketplace/account-expansion-signals) |
| [Account Job Change Check](plugins/firmable-account-intel/skills/annual-account-job-change-check/SKILL.md) | Checks every active contact on your closed-won annual accounts against Firmable's current employment data, and flags anyone who's changed companies or gone quiet in the last 90 days. | [View](https://developer.firmable.ai/marketplace/account-job-change-check) |

### `firmable-prospecting`

Find and reach the right accounts and people: lookalikes, ABM lists, hiring signals, contact recommendations and personalised outreach.

| Skill | What it does | Marketplace page |
| --- | --- | --- |
| [ABM Lookalike Targeting](plugins/firmable-prospecting/skills/abm-lookalike-targeting/SKILL.md) | Build a tiered ABM target list from your best customers. Takes the top closed-won accounts and expands each into lookalike companies. | [View](https://developer.firmable.ai/marketplace/abm-lookalike-targeting) |
| [Build Prospecting List](plugins/firmable-prospecting/skills/build-prospecting-list/SKILL.md) | Build and save a targeted account list from Firmable's database by industry, size, location and more. | [View](https://developer.firmable.ai/marketplace/build-prospecting-list) |
| [Find Lookalike Accounts](plugins/firmable-prospecting/skills/find-lookalike-accounts/SKILL.md) | Find more companies like a strong customer or recent win, using Firmable's similarity engine. | [View](https://developer.firmable.ai/marketplace/find-lookalike-accounts) |
| [Hiring-Based Sales Motion](plugins/firmable-prospecting/skills/hiring-based-sales-motion/SKILL.md) | Find companies hiring for roles that signal they need what you sell, an active buying motion without waiting for signal agents. | [View](https://developer.firmable.ai/marketplace/hiring-based-sales-motion) |
| [Low-Hanging Fruit Finder](plugins/firmable-prospecting/skills/low-hanging-fruit-finder/SKILL.md) | Pick the easiest, highest-fit wins to work first, from a list or a segment. | [View](https://developer.firmable.ai/marketplace/low-hanging-fruit-finder) |
| [Recommend Contacts](plugins/firmable-prospecting/skills/recommend-contacts/SKILL.md) | Get a shortlist of the right people to contact at an account, by seniority and department, matched to what you sell. | [View](https://developer.firmable.ai/marketplace/recommend-contacts) |
| [Persona Coverage Audit](plugins/firmable-prospecting/skills/persona-coverage-audit/SKILL.md) | Builds an accounts-by-personas coverage matrix so gaps are obvious at a glance instead of buried in a spreadsheet. | [View](https://developer.firmable.ai/marketplace/persona-coverage-audit) |
| [Personalized Outreach Draft](plugins/firmable-prospecting/skills/personalized-outreach/SKILL.md) | Draft a personalized first-touch message grounded in real company and contact context. | [View](https://developer.firmable.ai/marketplace/personalized-outreach) |

### `firmable-crm-hygiene`

Get Firmable lists CRM-ready: find gaps, check readiness and prepare a clean push.

| Skill | What it does | Marketplace page |
| --- | --- | --- |
| [CRM Gap Finder](plugins/firmable-crm-hygiene/skills/crm-gap-finder/SKILL.md) | Find records in a Firmable list that are missing key data like email or phone before you push to CRM. | [View](https://developer.firmable.ai/marketplace/crm-gap-finder) |
| [List-to-CRM Readiness Check](plugins/firmable-crm-hygiene/skills/list-to-crm-readiness/SKILL.md) | Check which records in a Firmable list have email or phone, and which are missing critical fields, before a CRM push or bulk outreach. | [View](https://developer.firmable.ai/marketplace/list-to-crm-readiness) |
| [CRM Push Prep](plugins/firmable-crm-hygiene/skills/crm-push-prep/SKILL.md) | Previews exactly what will be created versus updated, how duplicates are handled, and the estimated cost, then requires you to confirm the list by name before anything gets written. | [View](https://developer.firmable.ai/marketplace/crm-push-prep) |

### `firmable-market-planning`

Size markets, map territory white space, track ICP drift and understand Firmable signal agents.

| Skill | What it does | Marketplace page |
| --- | --- | --- |
| [TAM / Market Sizer](plugins/firmable-market-planning/skills/tam-market-sizer/SKILL.md) | Get a defensible market-size number for a territory plan or business case: a real count from Firmable's database, not an AI estimate. | [View](https://developer.firmable.ai/marketplace/tam-market-sizer) |
| [Territory White Space Finder](plugins/firmable-market-planning/skills/territory-white-space/SKILL.md) | See the ICP-fit accounts in your territory that are not already in any of your Firmable lists: your uncovered market. | [View](https://developer.firmable.ai/marketplace/territory-white-space) |
| [ICP Drift Detector](plugins/firmable-market-planning/skills/icp-drift-detector/SKILL.md) | See how many accounts in a list still fit your ICP and which have drifted out. | [View](https://developer.firmable.ai/marketplace/icp-drift-detector) |
| [Signal Agent Explainer](plugins/firmable-market-planning/skills/signal-agent-explainer/SKILL.md) | Understand which Firmable signal agents are configured, what each monitors, and what action a hit calls for. | [View](https://developer.firmable.ai/marketplace/signal-agent-explainer) |

## What each skill touches

Most skills only read Firmable data and answer in chat. These are the ones that need more, taken from each `SKILL.md`.

| Behaviour | Skills |
| --- | --- |
| Needs a CRM connected to your AI tool | ABM Lookalike Targeting, Account Expansion Signals, Account Job Change Check, CRM Push Prep |
| Uses credit-charged Firmable lookups, with a free name-based fallback | ABM Lookalike Targeting, Account Expansion Signals, Account Job Change Check |
| Asks for a yes before revealing contact data, which may spend credits | Meeting Prep Brief, Personalized Outreach Draft |
| Saves a Firmable list | Build Prospecting List (after you confirm the name), ABM Lookalike Targeting. Find Lookalike Accounts and Hiring-Based Sales Motion offer to save. |
| Writes to your CRM | CRM Push Prep, only after you confirm the list name and the action. It previews first and never charges on a preview. |

Credit prices are on the [Firmable credits page](https://docs.firmable.com/developer/credits.md).

## Use the skills in other tools

- **Claude.ai or Cowork:** download a skill's `SKILL.md` folder and upload it under Settings, Capabilities, Skills.
- **Any MCP client** (ChatGPT, Cursor or your own agent): connect the Firmable MCP, then copy the skill from its marketplace page, linked in the tables above.

## Repository layout

```text
gtm-skills/
├── .github/
│   └── workflows/
│       └── validate.yml           CI: runs scripts/validate.mjs on pull requests and pushes to main
├── .claude-plugin/
│   └── marketplace.json           marketplace manifest: firmable-gtm-skills and its four plugins
├── plugins/
│   └── <plugin>/
│       ├── .claude-plugin/
│       │   └── plugin.json        plugin name, version, description, homepage, repository and license
│       └── skills/<skill>/
│           └── SKILL.md           frontmatter (name, description) and the workflow
├── scripts/
│   ├── build-from-site.mjs        regenerates plugins, marketplace.json and this README
│   ├── readme.template.md         the README text, with placeholders for the generated tables
│   └── validate.mjs               checks that layout, manifests, skills and the README table agree
├── assets/banner.png              README banner
├── CONTRIBUTING.md                what is generated and where to change it
├── LICENSE                        MIT license
└── README.md                      generated, do not edit by hand
```

## Keeping the repo in sync

The skill text is generated from `content/marketplace/items` in [Firmable/firmable-developer](https://github.com/Firmable/firmable-developer). Change a skill there first, then regenerate here, so the site and this repo stay the same.

```bash
node scripts/build-from-site.mjs <firmable-developer>/content/marketplace/items .
```

The script rewrites `plugins/`, `.claude-plugin/marketplace.json` and `README.md`. It stops if a skill is missing from a plugin group or a group names a skill that is not in the items directory. To change the README wording, edit `scripts/readme.template.md`, not `README.md`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for which files are generated, where to propose a change to a skill, and what belongs in this repo.

## Links

- [Firmable developer marketplace](https://developer.firmable.ai/marketplace)
- [Firmable MCP](https://developer.firmable.ai/products/mcp)
- [Firmable credits](https://docs.firmable.com/developer/credits.md)

## License

Released under the [MIT License](LICENSE).
