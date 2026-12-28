import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { readTemplates } from './templates.mjs'
import { icon } from './icons.mjs'

const bots = readTemplates('bots')
const github = 'https://github.com/l0cky12/orbital-bot-templates'
const app = "https://github.com/l0cky12/Orbit#install"
const esc = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const route = bot => '/bots/' + bot.id
const manifest = bot => '/v1/bots/' + bot.id + '.json'
const art = bot => existsSync('public/art/' + bot.id + '.svg') ? '/art/' + bot.id + '.svg' : '/orbit.svg'

function dialog(id, title, body) {
  return `<dialog id="${id}" aria-labelledby="${id}-title">
    <div class="dialog-head"><h2 id="${id}-title">${title}</h2>
    <form method="dialog"><button class="round" aria-label="Close">${icon('close')}</button></form></div>
    ${body}
  </dialog>`
}

function examples(bot) {
  return `<section class="examples" aria-label="Example conversations">
    <h2>Try asking ${esc(bot.name)}</h2>
    ${bot.examples.map(example => `<details name="chat-${bot.id}">
      <summary>${icon('chat')}<span>${esc(example.prompt)}</span>${icon('down')}</summary>
      <div class="response">
        <div class="answer"><strong>Example reply</strong><p>${esc(example.reply)}</p></div>
      </div></details>`).join('')}
  </section>`
}

function feature(bot, detail) {
  const name = esc(bot.name)
  const heading = detail ? 'h1' : 'h2'
  return `<article class="feature">
    <div class="copy">
      <${heading}>${detail ? name : `<a class="cover" href="${route(bot)}">${name}</a>`}</${heading}>
      <p>${esc(bot.about)}</p>
      <div class="actions">
        <a class="pill" href="orbit-bot://install/${bot.id}/${bot.version}">${icon('plus')}Get bot</a>
        ${detail ? `<button class="plain" data-copy="link">${icon('link')}Copy link</button>` :
        `<a class="plain" href="${route(bot)}">View details ${icon('arrow')}</a>`}
      </div>
      <div role="status"></div>
      <div class="launch-help" hidden>Didn’t open? <a href="${app}">Install or update Skydocked</a>, launch it once, then try again.</div>
    </div>
    <img class="portrait" src="${art(bot)}" alt="" width="500" height="330">
  </article>`
}

function details(bot) {
  return `<a class="back" href="/">${icon('back')}Bot templates</a>
    ${feature(bot, true)}
    <section class="abilities"><h2>What it does</h2>
      <dl>${bot.capabilities.map(c => `<div><dt>${esc(c.title)}</dt><dd>${esc(c.description)}</dd></div>`).join('')}</dl>
    </section>
    ${examples(bot)}
    <section class="about"><h2>About this template</h2>
      <p>This version uses the model you choose in Skydocked. Adding it connects no apps and starts no scheduled jobs.</p>
      <p>Adapted for Skydocked from <a href="${esc(bot.source.url)}">${esc(bot.source.author)}’s Grok template ${icon('up')}</a>.</p>
      <details><summary>Read the instructions ${icon('down')}</summary><p class="instructions">${esc(bot.instructions)}</p></details>
      <a class="download" href="${manifest(bot)}" download>${icon('download')}Template JSON</a>
    </section>`
}

function layout(title, description, content) {
  return `<!doctype html>
<html lang="en"><head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)} · Skydocked</title>
  <meta name="description" content="${esc(description)}">
  <link rel="icon" href="/orbit.svg">
  <link rel="preload" href="/inter.woff2" as="font" type="font/woff2" crossorigin>
  <script src="/theme.js"></script>
  <link rel="stylesheet" href="/site.css">
  <script defer src="/site.js"></script>
</head><body>
  <header><nav class="wrap" aria-label="Main">
    <a href="/" class="brand"><img src="/orbit.svg" width="40" height="40" alt="">Skydocked</a>
    <button class="help" data-open="help">How it works</button>
    <a class="round" href="${github}" aria-label="GitHub repository">${icon('github')}</a>
    <button class="round" id="theme" aria-label="Switch theme">${icon('sun')}${icon('moon')}</button>
  </nav></header>
  <main class="wrap">${content}</main>
  <footer class="wrap"><span>Skydocked bot templates</span><a href="${app}">Get Skydocked ${icon('up')}</a></footer>
  ${dialog('help','How it works', `<ol>
    <li><strong>Choose a bot.</strong> Open its details to read the instructions and sample conversations.</li>
    <li><strong>Select Get bot.</strong> Allow your browser to open Skydocked, which loads the bot’s settings for you. If you came here directly, confirm Add bot in Skydocked.</li>
    <li><strong>Start a chat.</strong> Try one of the example prompts. Edit the instructions in Skydocked whenever you like.</li>
    </ol><p>Skydocked runs on Linux and needs a connected model provider.</p>
    <a class="pill primary" href="${app}">Install Skydocked ${icon('up')}</a>`)}
</body></html>`
}

const intro = 'Pick a starting point for your next Skydocked bot.'
rmSync('dist', { recursive: true, force: true })
cpSync('public', 'dist', { recursive: true })
const font = 'node_modules/@fontsource-variable/inter'
cpSync(font + '/files/inter-latin-wght-normal.woff2', 'dist/inter.woff2')
cpSync(font + '/LICENSE', 'dist/inter-license.txt')
mkdirSync('dist/bots')
mkdirSync('dist/v1/bots', { recursive: true })
for (const bot of bots) {
  writeFileSync('dist' + route(bot) + '.html', layout(bot.name, bot.about, details(bot)))
  writeFileSync('dist' + manifest(bot), JSON.stringify(bot, null, 2) + '\n')
}
// Skydocked bundles its templates from this list.
writeFileSync('dist/v1/bots.json', JSON.stringify(bots, null, 2) + '\n')
writeFileSync('dist/index.html', layout('Bot templates', intro, `
  <div class="intro"><h1>Bot templates</h1><p>${intro}</p></div>
  ${bots.map(bot => feature(bot, false)).join('')}`))
