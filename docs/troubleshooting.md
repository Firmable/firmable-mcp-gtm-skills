# Troubleshooting

Common problems when connecting the Firmable MCP and running these skills, with the check that fixes each one. Start at the top: most connection problems are the first three rows.

| Symptom | Likely cause | Fix | Source |
| --- | --- | --- | --- |
| The connector will not connect, or the tools do not appear | Wrong MCP URL, or the connector was added to a different workspace | Use `https://developer.firmable.ai/mcp` exactly, then check you are signed in to the workspace that holds your Firmable account | [Developer MCP](https://docs.firmable.com/developer/mcp) |
| Authentication fails or loops back to sign in | The sign in did not finish, or a different account was used | Sign in again and finish the flow in the browser window it opens, using the same account as your Firmable workspace | [Developer MCP](https://docs.firmable.com/developer/mcp) |
| Tools appear but calls return no data or an access error | Your account has no active plan or no credits left | Check your plan and remaining credits, then retry a small call | [Credits and pricing](https://docs.firmable.com/developer/credits) |
| A call fails part way through a long list | Credits ran out during the run | Top up credits, then rerun only the part that did not finish. Check what already completed first so you do not pay twice | [Credits and pricing](https://docs.firmable.com/developer/credits) |
| Results are empty for a company you know exists | The search was too narrow, or the name differs from the record | Broaden the search, try the domain, and confirm the company is in scope before widening further | [Agents guide](https://developer.firmable.ai/agents.md) |
| A skill stops and asks a question instead of finishing | The skill needs a decision only you can make, such as which segment or how many records | Answer the question and let it continue. This is expected behaviour, not an error | [README](../README.md) |
| The agent answers from memory instead of calling Firmable | The MCP is not connected in this session, or the skill was not loaded | Confirm the Firmable tools are listed in this session, then ask again and name the skill | [Developer MCP](https://docs.firmable.com/developer/mcp) |
| Output is missing fields you expected | Those fields are not available for that record, or need a different call | Check the field list for the tool you called, and treat a missing field as unknown rather than filling it in | [Agents guide](https://developer.firmable.ai/agents.md) |

## Before you report a problem

Note the skill you ran, the exact error text, whether the Firmable tools were listed in the session, and roughly how many records were involved. Do not paste API keys, tokens, or customer data into an issue.

## Still stuck

Open an issue in this repository with the notes above. For account, plan, or credit problems, contact Firmable support, as those cannot be fixed from this repository.
