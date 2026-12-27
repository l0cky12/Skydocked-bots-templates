# Orbital Bot Templates

Browse templates for the [Orbit desktop app](https://github.com/l0cky12/grok-bot-clone). The catalog starts with [Dr. Eggbot](bots/dr-eggbot.json), a bot that helps you design another bot.

## Use Dr. Eggbot

Choose **Get bot** and let the browser open Orbit. If Orbit asks, confirm **Add bot**. Older versions and unregistered desktop installs can use the manual instructions instead.

For manual setup, copy the instructions. In Orbit, press Ctrl+N to create a bot named Dr. Eggbot. Open its details, choose the gear, paste the instructions into **Instructions** and save. Use a connected model to start a chat.

Try "Make me a bot that drafts replies to customer emails." Check that Dr. Eggbot asks what the replies should sound like and keeps sending out of scope. For a more specific request, provide the input, output and limits up front. Check that the result includes a test for an action the new bot must decline.

This is an independent adaptation of [Lauren Tan's public description](https://grok.com/marketplace/bots/dr-eggbot-v2). The examples illustrate the intended behavior. In a compatible Orbit build, choose Review bot on a finished design, edit the settings and choose Create. The template can help you draft settings, review routine descriptions and examine chat excerpts you provide. It cannot call Grok's CreateAgent, install pstack, host a webhook or read other bots' transcripts. It creates no background jobs. The original schedules a weekday transcript review at 8:44 a.m. and a Monday routine review at 8:49 a.m. local time.

## Run the site

Use Node.js 24. Run `npm ci`, then `npx playwright install chromium` and `npm test`. Run `npm start` to serve the build at http://127.0.0.1:4177. After edits run `npm run build` to refresh the static files.

Vercel builds the main branch with `npm run build` and serves only `dist`. To test a deployment, set `SITE_URL` to its origin and run `npx playwright test`.

## Add a bot

1. Copy the example in `bots/` to a new file named after its lowercase, hyphenated ID. Start at version 1. Increment the version when you change an existing template.
2. Write the instructions, example conversations and capabilities. Credit the source. Keep all fields public. Leave credentials and personal data out.
3. Optionally add a reviewed, self-contained SVG in `public/art/` with the same ID. The site uses the Orbit icon when no illustration exists.
4. Run `npm test`. Check the new detail page and sample prompts with a disposable Orbit profile.

The build checks every record against [the template schema](templates.mjs). It creates one page at `/bots/<id>` and a downloadable JSON file at `/v1/bots/<id>.json`. The Get bot link uses `orbit-bot://install/<id>/<version>`. Orbit bundles a reviewed copy of each supported template, and `node scripts/sync-bot-templates.mjs` in the desktop repository refreshes it from the published JSON. Suggestions appear in the bot's details in Orbit. New IDs and versions require a matching desktop release for automatic setup. Readers can copy the instructions immediately. A template contains text and avatar settings. It grants no permissions.

## Assets

The Orbit icon comes from the [desktop project](https://github.com/l0cky12/grok-bot-clone/blob/main/src-tauri/icons/icon.svg). The build packages Inter with its SIL Open Font License. The Dr. Eggbot illustration is original to this catalog.
