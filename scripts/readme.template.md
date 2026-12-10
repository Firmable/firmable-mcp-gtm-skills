<p align="center">
  <img src="assets/banner.png" alt="Firmable GTM Skills" width="100%">
</p>

# Firmable GTM Skills

The {{SKILL_COUNT}} GTM skills published on the [Firmable developer marketplace](https://developer.firmable.ai/marketplace), packaged as a Claude Code plugin marketplace. Each skill is a short workflow that tells your AI tool which Firmable MCP tools to call and how to present the result: account briefs, lookalike lists, CRM readiness checks, market sizing and more. They also work in Claude.ai, Cowork and other MCP clients. See [Use the skills in other tools](#use-the-skills-in-other-tools).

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
{{INSTALL_COMMANDS}}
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
{{PLUGIN_ROWS}}

## Skills

{{SKILL_SECTIONS}}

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
