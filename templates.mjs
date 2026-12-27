import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'

const text = z.string().trim().min(1)
const template = z.strictObject({
  schemaVersion: z.literal(1),
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  version: z.int().positive(),
  name: text.max(40),
  about: text.max(400),
  instructions: text.max(4000),
  shape: z.enum(['pebble', 'clover', 'trefoil', 'petal', 'ripple', 'tile', 'gem',
    'drop', 'bean', 'crest', 'nova', 'drift', 'kite']),
  color: z.enum(['white', 'brown', 'red', 'orange', 'amber', 'green', 'teal',
    'blue', 'purple', 'pink', 'grey']),
  suggestions: z.array(z.strictObject({ icon: z.enum(['clock', 'mail', 'page']), label: text.max(60) })).nonempty(),
  examples: z.array(z.strictObject({ prompt: text, reply: text })).nonempty(),
  capabilities: z.array(z.strictObject({ title: text, description: text })).nonempty(),
  source: z.strictObject({ author: text, url: z.url({ protocol: /^https$/ }) })
})

export function parseTemplate(file, data) {
  const bot = template.parse(data)
  if (file !== bot.id + '.json') throw Error('Template ID must match ' + file)
  return bot
}

export function readTemplates(directory) {
  const files = readdirSync(directory).filter(file => file.endsWith('.json')).sort()
  if (!files.length) throw Error('No templates found')
  return files.map(file => parseTemplate(file, JSON.parse(readFileSync(join(directory, file), 'utf8'))))
}
