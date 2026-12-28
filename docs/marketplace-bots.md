# How the Grok marketplace bots were adapted

Five templates in this catalog are adapted from public [Grok marketplace](https://grok.com/marketplace) listings. This page says what each original does and what the Skydocked version does instead. The listings were read on December 28, 2026.

The authors haven't published the text of their playbooks, so no template here claims to match one. The listings show each playbook's name and when to use it, the scheduled jobs, the apps and, for four of the five bots, "What it already knows". Every template is written from scratch from those facts. To read the listings again, run `node scripts/read-marketplace.mjs <output folder> <slug>...`.

## What carries over

| Bot | Original | In Skydocked | Difference |
|---|---|---|---|
| Email Inbox Manager | Sorts mail into four groups | Works after you connect Gmail | Skydocked's Gmail tools can search, read, draft and send. They can't archive or label, so the bot gives you a Gmail search to archive from. |
| | Sends "only on a yes" | Draft card | You press Send. The bot never sends. |
| | Outlook | Not possible | Skydocked has no Outlook connection. |
| | Three jobs, each "Disabled by default" | You add a routine | The bot writes the routine text. |
| Researchy | Runs the Grok CLI with "live web search on" | Works now, on any model | Commands in Skydocked can't reach programs in your home folder, so it uses Skydocked's web search and opens pages itself. |
| Projects Manager | Keeps "one row per project" in Notion | Works now, in workspace files | Skydocked has no built-in Notion connection. |
| | "a channel per project" | Not possible | A bot can't create rooms or other bots. |
| | Tasks your bots claim | The bot assigns them after you approve | It messages each bot with the task and its limits. |
| Overheard | Reddit, Hacker News, news and X | Hacker News and news work | Reddit often blocks it, and X needs a tool you add yourself. |
| | One paused weekday job | You add a routine | The bot fills in your watch list for you. |
| Tradbot | Watches Gmail and Google Calendar | Works after you connect them, or with pasted text | None |
| | A printable PDF newspaper with locked fonts | A Page | Pages don't let a bot choose fonts or make a PDF. |
| | Five jobs. The listing doesn't say if they start on | You add a routine | The bot writes the routine text. |

## Choices settled by a test

Each bot ran in a throwaway copy of Skydocked on Claude Opus 5.6 and GPT-6.3 Astra, with made-up mail and calendar data.

- **One block of instructions, no skills.** Email Inbox Manager and Tradbot were also tried as a short core plus three skills. Both versions kept every limit across the same 12 prompts on both models. Skills added a loading step, and a template can't carry them.
- **The bot writes routines. The template doesn't include any.** A Skydocked routine gets neither the bot's instructions nor its memory. A ready-made one would lack your watch list and rules. Routine text written by a bot was run on its own and worked. A run can wait for your approval, for example to save a file.
- **Overheard reads each site's own search.** Skydocked's web search found no mentions in a test sweep. With the Hacker News and Bing News feeds, sweeps found two to seven.

Sonnet 5.6 through the Claude CLI sometimes said Skydocked's tools were unavailable when they weren't. The other two models didn't. If a bot says that, try another model.
