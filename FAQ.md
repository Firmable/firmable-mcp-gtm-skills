# Frequently asked questions

This repository contains GTM skills for Claude Code and other MCP clients, built on the Firmable MCP. The skills cover account briefs, lookalikes, CRM checks and market sizing.

## Do I need a Firmable account?

Yes. The skills call the Firmable MCP, so you need access to a Firmable account and the MCP server configured in your client. Follow the README for the current install steps.

## Which clients are supported?

The skills are written for Claude Code and other MCP clients that can load skills and connect to the Firmable MCP. Check the README for client specific setup notes.

## Can I use one skill without installing all of them?

Yes, where your client supports selecting individual skills. Start with the skill that matches your task, such as an account brief or a CRM check, then add more as needed.

## What data should I avoid sharing in support requests?

Do not post API keys, CRM exports, customer lists, contact details or private account notes. Use a fictional company or a redacted example when you report a problem.

## How do I get support?

Search existing issues first. Include your MCP client and version, the skill name, the prompt you used with private details removed, the Firmable tools that were called, and the exact error text.

## Troubleshooting

### The client cannot find the skills

Confirm the plugin or skills directory is installed where your client expects it, restart the client, and check that the skill files still have their expected names.

### The Firmable MCP does not connect

Check the server configuration in your client, confirm you are signed in to the correct Firmable account, and test a simple read only request before running a full skill.

### A skill returns no companies or contacts

Broaden the filters, check spelling and region settings, and confirm the account has access to the data you requested. Note the filters used, with private names removed.

### CRM checks disagree with our CRM

Export a small redacted sample, note the matching fields used, and check for duplicate domains, subsidiaries and recently changed company names.

### Output is too long or misses a section

State the sections you need in the prompt, ask for a shorter brief, and include the skill name in your report so maintainers can check its instructions.
