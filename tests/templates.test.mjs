import test from 'node:test'
import assert from 'node:assert/strict'
import { parseTemplate, readTemplates } from '../templates.mjs'

const bots = readTemplates('bots')
const egg = bots.find(bot => bot.id === 'dr-eggbot')

test('Dr. Eggbot names the source and fits Skydocked’s configuration fields', () => {
  assert.equal(egg.source.url, 'https://grok.com/marketplace/bots/dr-eggbot-v2')
  assert.equal(egg.name, 'Dr. Eggbot')
  assert.ok(egg.instructions.length <= 4000)
})

for (const [key, value] of Object.entries({
  name: 'x'.repeat(41), about: 'x'.repeat(401), instructions: 'x'.repeat(4001),
  id: '../bad', schemaVersion: 2, version: 0, shape: 'unknown', color: 'transparent',
  examples: [], capabilities: [], source: { author: 'unknown', url: 'file:///home' }, unexpected: true
})) {
  test('reject invalid ' + key, () => {
    assert.throws(() => parseTemplate('dr-eggbot.json', { ...egg, [key]: value }))
  })
}

test('a template cannot replace a different listing', () => {
  assert.throws(() => parseTemplate('other.json', egg), /must match/)
})
