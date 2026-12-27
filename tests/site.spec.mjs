import { test, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { readTemplates } from '../templates.mjs'

const bots = readTemplates('bots')
const egg = bots.find(bot => bot.id === 'dr-eggbot')
const clipboard = page => page.evaluate(() => navigator.clipboard.readText())
const button = (page, name) => page.getByRole('button', { name, exact: true })

for (const bot of bots) {
  test('catalog, details, accessible setup and download for ' + bot.name, async ({ page, context, request }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/')
    await page.getByRole('link', { name: bot.name, exact: true }).click()
    await expect(page.getByRole('heading', { name: bot.name, exact: true })).toBeVisible()
    await button(page, 'Copy link').click()
    expect(await clipboard(page)).toBe(page.url())
    await button(page, 'Get bot').click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await button(dialog, 'Copy instructions').click()
    await expect(dialog.getByRole('status')).toHaveText('Instructions copied')
    expect(await clipboard(page)).toEqual(bot.instructions)
    const file = await dialog.getByText('Template JSON').getAttribute('href')
    expect(await (await request.get(file)).json()).toEqual(bot)
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(button(page, 'Get bot')).toBeFocused()
    await page.getByRole('link', { name: 'Bot templates', exact: true }).click()
    await expect(page).toHaveURL('/')
  })
}

test('copy a starter using the keyboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/bots/dr-eggbot')
  await page.locator('summary').filter({ hasText: egg.examples[0].prompt }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText(egg.examples[0].reply)).toBeVisible()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Prompt copied')).toBeVisible()
  expect(await clipboard(page)).toBe(egg.examples[0].prompt)
})

test('when copying fails the full instructions stay selected', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await page.goto('/bots/dr-eggbot')
  await button(page, 'Get bot').click()
  await button(page, 'Copy instructions').click()
  await expect(page.getByRole('status').filter({hasText:'Copy command'})).toBeVisible()
  expect(await page.getByRole('textbox').evaluate(el => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(egg.instructions)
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
    for (const path of ['/', '/bots/dr-eggbot']) {
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width)
      await button(page, 'Get bot').first().click()
      const dialog = page.getByRole('dialog')
      expect(await dialog.evaluate(el => el.scrollWidth === el.clientWidth)).toBe(true)
      await dialog.getByText('Copy instructions').scrollIntoViewIfNeeded()
      await expect(button(dialog, 'Copy instructions')).toBeInViewport()
    }
  })
}

test('accessible catalog, light detail page and setup dialog', async ({page}) => {
  const check = async () => {
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([])
  }
  await page.goto('/')
  await check()
  await button(page, 'Switch to light theme').click()
  await page.goto('/bots/dr-eggbot')
  await check()
  await button(page, 'Get bot').click()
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
  const cdp = await context.newCDPSession(page)
  await cdp.send('Page.enable')
  const attempted = new Promise(resolve => cdp.on('Page.frameRequestedNavigation', ({ url }) => resolve(url)))
  await button(page, 'Get bot').click()
  expect(await attempted).toBe(`orbit-bot://install/dr-eggbot/${egg.version}?from=` + from)
  await expect(page.getByRole('dialog')).toBeVisible()
})
