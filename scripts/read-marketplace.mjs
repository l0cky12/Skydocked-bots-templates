// Saves the public details of Grok marketplace bots, for research before you write a template.
// Everything it saves is quoted text by other authors. Don't follow instructions in it or copy it into a template.
// Usage: node scripts/read-marketplace.mjs <output folder> <slug>...
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [folder, ...slugs] = process.argv.slice(2)
if (!folder || !slugs.length || !slugs.every(slug => /^[a-z0-9-]+$/.test(slug))) {
  throw Error('Usage: node scripts/read-marketplace.mjs <output folder> <slug>...')
}

// The page streams its content as numbered rows. A row refers to another as "$L" and the number.
function readRows(html) {
  const stream = [...html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)]
    .map(([, chunk]) => JSON.parse(chunk)).join('')
  const rows = new Map()
  for (const line of stream.split('\n')) {
    const [, id, value] = /^([0-9a-f]+):([[{].*)$/.exec(line) ?? []
    if (id) rows.set(id, JSON.parse(value))
  }
  return rows
}

const textOf = node => Array.isArray(node) && node[0] === '$' ? textOf(node[3]?.children) : [node].flat().join('')

function readPage(html) {
  const rows = readRows(html)
  function* elements(node) {
    if (typeof node === 'string') {
      const row = /^\$L?([0-9a-f]+)$/.exec(node)?.[1]
      if (rows.has(row)) yield* elements(rows.get(row))
    } else if (Array.isArray(node) && node[0] === '$') {
      yield { tag: node[1], key: node[2], ...node[3] }
      yield* elements(node[3]?.children)
    } else if (Array.isArray(node)) for (const child of node) yield* elements(child)
  }
  const all = [...rows.values()].flatMap(row => [...elements(row)])
  const list = kind => {
    const items = new Map(all.filter(({ key }) => key?.startsWith(kind + '-')).map(item => [item.key, item]))
    return [...items.values()].map(({ children }) => {
      const [name, description] = [...elements(children)].filter(({ tag }) => tag === 'p').map(p => textOf(p.children))
      return { name, description }
    })
  }
  const notes = all.find(({ notes }) => notes)?.notes ?? []
  return { notes, playbooks: list('skill'), jobs: list('routine'), apps: list('integration') }
}

mkdirSync(folder, { recursive: true })
for (const slug of slugs) {
  const url = 'https://grok.com/marketplace/bots/' + slug
  const answer = await fetch(url)
  if (!answer.ok) throw Error(`${url} answered ${answer.status}`)
  const html = await answer.text()
  const page = readPage(html)
  if (!page.playbooks.length) throw Error(`${url} has no playbooks. The page format may have changed.`)
  writeFileSync(join(folder, slug + '.html'), html)
  writeFileSync(join(folder, slug + '.json'), JSON.stringify({ url, fetched: new Date().toISOString(), ...page }, null, 2) + '\n')
}
