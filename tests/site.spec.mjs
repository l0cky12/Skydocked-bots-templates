import { test, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { readTemplates } from '../templates.mjs'

const bots = readTemplates('bots')
const egg = bots.find(bot => bot.id === 'dr-eggbot')
const clipboard = page => page.evaluate(() => navigator.clipboard.readText())
const button = (page, name) => page.getByRole('button', { name, exact: true })

const getBot = page => page.getByRole('link', { name: 'Get bot', exact: true })

async function launch(page, context, expected) {
  const cdp = await context.newCDPSession(page)
  await cdp.send('Page.enable')
  const attempted = new Promise(resolve => cdp.once('Page.frameRequestedNavigation', ({ url }) => resolve(url)))
  await getBot(page).first().click()
  expect(await attempted).toBe(expected)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Install or update Skydocked' })).toBeVisible()
  await cdp.detach()
}

for (const bot of bots) {
  test('Get bot opens Skydocked without a setup dialog for ' + bot.name, async ({ page, context, request }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/')
    await page.getByRole('link', { name: bot.name, exact: true }).click()
    await expect(page.getByRole('heading', { name: bot.name, exact: true })).toBeVisible()
    await button(page, 'Copy link').click()
    await expect(page.getByRole('status')).toHaveText('Link copied')
    await launch(page, context, `orbit-bot://install/${bot.id}/${bot.version}`)
    expect(await clipboard(page)).toBe(page.url())
    const file = await page.getByText('Template JSON').getAttribute('href')
    expect(await (await request.get(file)).json()).toEqual(bot)
    await page.getByRole('link', { name: 'Bot templates', exact: true }).click()
    await expect(page).toHaveURL('/')
  })
}

test('examples are readable without copy controls', async ({ page }) => {
  for (const bot of bots) {
    await page.goto('/bots/' + bot.id)
    for (const { prompt, reply } of bot.examples) {
      await page.locator('summary').filter({ hasText: prompt }).focus()
      await page.keyboard.press('Enter')
      await expect(page.locator('details[open] p').filter({ hasText: reply.split('\n')[0] })).toBeVisible()
    }
    await expect(page.getByText(/Copy (prompt|instructions)/i)).toHaveCount(0)
  }
})

test('the catalog list that Skydocked bundles matches every template', async ({ request }) => {
  expect(await (await request.get('/v1/bots.json')).json()).toEqual(bots)
})

test('Get bot still links to Skydocked without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  await page.goto('/')
  await expect(getBot(page).first()).toHaveAttribute('href', `orbit-bot://install/${bots[0].id}/${bots[0].version}`)
  await page.close()
})

test('sharing without clipboard access never exposes the return code', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await page.goto('/bots/dr-eggbot#from=bbd10ad3-f2d3-42ec-a76b-b9e38263faa6')
  await button(page, 'Copy link').click()
  await expect(page.getByRole('status')).toHaveText(new URL('/bots/dr-eggbot', page.url()).href)
})

test('theme survives navigation and help works', async ({ page }) => {
  await page.goto('/')
  await button(page, 'Switch to light theme').click()
  await page.reload()
  await expect(button(page, 'Switch to dark theme')).toBeVisible()
  await button(page, 'How it works').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await button(page, 'Close').click()
  await expect(button(page, 'How it works')).toBeFocused()
})

for (const width of [320, 390, 671, 1024, 1550]) {
  test('no clipped content at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    for (const path of ['/', ...bots.map(bot => '/bots/' + bot.id)]) {
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width)
      await getBot(page).first().click()
      await expect(page.getByRole('link', { name: 'Install or update Skydocked' })).toBeInViewport()
      expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width)
    }
  })
}

test('accessible catalog, light detail page and launch help', async ({page}) => {
  const check = async () => {
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([])
  }
  await page.goto('/')
  await check()
  await button(page, 'Switch to light theme').click()
  await page.goto('/bots/dr-eggbot')
  await check()
  await getBot(page).click()
  await check()
})

test('the desktop return link survives browsing and stays out of shared URLs', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const from = 'bbd10ad3-f2d3-42ec-a76b-b9e38263faa6'
  await page.goto('/#from=' + from)
  await page.getByRole('link', {name: 'Dr. Eggbot', exact: true}).click()
  await expect(page).toHaveURL('/bots/dr-eggbot#from=' + from)
  await button(page, 'Copy link').click()
  await expect(page.getByText('Link copied')).toBeVisible()
  expect(await clipboard(page)).toBe(new URL('/bots/dr-eggbot', page.url()).href)
  await launch(page, context, `orbit-bot://install/dr-eggbot/${egg.version}?from=` + from)
})

test('catalog opens the bundled version and ignores malformed return codes', async ({ page, context }) => {
  await page.goto('/#from=invalid&instructions=ignored')
  await launch(page, context, `orbit-bot://install/${bots[0].id}/${bots[0].version}`)
})
