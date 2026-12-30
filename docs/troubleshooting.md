# Troubleshooting

Common problems when connecting the Firmable MCP and running these skills, with the check that fixes each one.

| Symptom | Likely cause | Fix | Source |
| --- | --- | --- | --- |
| The connector will not connect, or the tools do not appear | Wrong MCP URL | Use `https://agents.firmable.com/developer/mcp` exactly | [Developer MCP](https://docs.firmable.com/developer/mcp) |
| Authentication fails or loops back to sign in | The wrong client ID or callback port | Use the client ID from the developer portal Home page and port `53612` exactly as shown. As an alternative, authenticate with an API key using `Authorization: Bearer <YOUR_FIRMABLE_API_KEY>` | [Developer MCP](https://docs.firmable.com/developer/mcp) |
| Tools appear but calls return no data or an access error | You have run out of developer credits, which are separate from a Firmable subscription | Check your credit balance under **Usage** in the developer portal, then retry a small call | [Credits and pricing](https://docs.firmable.com/developer/credits) |
| A call fails part way through a long list | Credits ran out during the run | Top up credits and rerun. A company or person profile is charged once, so fetching it again is free, while decisions are charged per decision, so check which decisions already completed before rerunning those | [Credits and pricing](https://docs.firmable.com/developer/credits) |
| A CRM skill cannot find records | No CRM is connected to the AI tool | Connect your CRM to the AI tool you are running the skill in. Four skills need a CRM connected before they can find records | [Developer MCP](https://docs.firmable.com/developer/mcp) |
| Results are empty for a company you know exists | The search was too narrow, or the name differs from the record | Broaden the search, try the domain, and confirm the company is in scope before widening further | [Agents guide](https://developer.firmable.ai/agents.md) |
| The agent answers from memory instead of calling Firmable | The MCP is not connected in this session, or the skill was not loaded | Confirm the Firmable tools are listed in this session, then ask again and name the skill | [Developer MCP](https://docs.firmable.com/developer/mcp) |

## Before you report a problem

Note the skill you ran, the exact error text, whether the Firmable tools were listed in the session, and roughly how many records were involved. Do not paste API keys, tokens, or customer data into an issue.
