# Orbital Bot Templates

Browse templates for [Skydocked](https://github.com/l0cky12/Orbit), the desktop app that used to be called Orbit.

| Bot | What it does | Needs |
|---|---|---|
| [Dr. Eggbot](bots/dr-eggbot.json) | Helps you design another bot | |
| [Email Inbox Manager](bots/email-inbox-manager.json) | Sorts mail, drafts replies and tracks follow-ups | Gmail, or pasted emails |
| [Overheard](bots/overheard.json) | Finds mentions of your name or brand | |
| [Projects Manager](bots/projects-manager.json) | Keeps project boards and hands tasks to your other bots | Other bots to do the work |
| [Researchy](bots/researchy.json) | Checks claims and answers questions with sources | |
| [Tradbot](bots/tradbot.json) | Keeps school forms, bills, RSVPs and pickups from slipping | Gmail and Google Calendar, or pasted plans |

[How the marketplace bots were adapted](docs/marketplace-bots.md) lists what differs from the originals.

## Add a bot to Skydocked

Choose **Get bot** and allow the browser to open Skydocked, which loads the bundled settings. If you arrive directly, confirm **Add bot** in Skydocked. Choosing an installed template opens your existing bot and preserves your changes. If you archived that bot, Skydocked asks you to unarchive it.

If Skydocked doesn’t open, install or update the [Linux desktop app](https://github.com/l0cky12/Orbit#install), launch it once, then try **Get bot** again. Use a connected model to start a chat.

## Try Dr. Eggbot

Try "Make me a bot that drafts replies to customer emails." Check that Dr. Eggbot asks what the replies should sound like and keeps sending out of scope. For a more specific request, provide the input, output and limits up front. Check that the result includes a test for an action the new bot must decline.

This is an independent adaptation of [Lauren Tan's public description](https://grok.com/marketplace/bots/dr-eggbot-v2). The examples illustrate the intended behavior. In a compatible Skydocked build, choose Review bot on a finished design, edit the settings and choose Create. The template can help you draft settings, review routine descriptions and examine chat excerpts you provide. It cannot call Grok's CreateAgent, install pstack or host a webhook. It creates no background jobs. The original schedules a weekday transcript review at 8:44 a.m. and a Monday routine review at 8:49 a.m. local time.

## Run the site

Use Node.js 24. Run `npm ci`, then `npx playwright install chromium` and `npm test`. Run `npm start` to serve the build at http://127.0.0.1:4177. After edits run `npm run build` to refresh the static files.

Vercel builds the main branch with `npm run build` and serves only `dist`. To test a deployment, set `SITE_URL` to its origin and run `npx playwright test`.

## Write a template

1. Copy the example in `bots/` to a new file named after its lowercase, hyphenated ID. Start at version 1. Increment the version when you change an existing template.
2. Write the instructions, example conversations and capabilities. Credit the source. Keep all fields public. Leave credentials and personal data out.
3. Optionally add a reviewed, self-contained SVG in `public/art/` with the same ID. The site uses the Skydocked icon when no illustration exists.
4. Run `npm test`. Check the new detail page and sample prompts with a disposable Skydocked profile.

The build checks every record against [the template schema](templates.mjs). It creates one page at `/bots/<id>` and a downloadable JSON file at `/v1/bots/<id>.json`. `/v1/bots.json` lists every template. The Get bot link uses `orbit-bot://install/<id>/<version>`. Skydocked bundles a reviewed copy of that list, and `node scripts/sync-bot-templates.mjs <site origin>` in the desktop repository refreshes it. Suggestions appear in the bot's details in Skydocked. An app that lacks the ID or version asks the user to update, so release the desktop app before you deploy a new template here. A template contains text and avatar settings. It grants no permissions.

## Assets

The Skydocked icon comes from the [desktop project](https://github.com/l0cky12/Orbit/blob/main/src-tauri/icons/icon.svg). The build packages Inter with its SIL Open Font License. The Dr. Eggbot illustration is original to this catalog.
