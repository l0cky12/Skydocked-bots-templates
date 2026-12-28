const root = document.documentElement
const theme = document.querySelector('#theme')
function updateThemeLabel() {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light'
  theme.setAttribute('aria-label', 'Switch to ' + next + ' theme')
}
updateThemeLabel()
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'
  updateThemeLabel()
  try { localStorage.setItem('theme', root.dataset.theme) } catch {}
})

const launch = location.hash.match(/^#from=([a-f0-9-]{36})$/)?.[1]
if (launch) {
  for (const link of document.querySelectorAll('a[href^="/"]')) link.hash = location.hash
}

for (const link of document.querySelectorAll('a[href^="orbit-bot:"]')) {
  if (launch) link.search = '?from=' + launch
  const help = link.closest('article').querySelector('.launch-help')
  link.addEventListener('click', () => {
    help.hidden = false
  })
}

document.querySelector('[data-open="help"]').addEventListener('click', () => {
  document.getElementById('help').showModal()
})

const share = document.querySelector('[data-copy="link"]')
share?.addEventListener('click', async () => {
  const status = share.closest('article').querySelector('[role=status]')
  const url = location.origin + location.pathname
  try {
    await navigator.clipboard.writeText(url)
    status.textContent = 'Link copied'
  } catch {
    status.textContent = url
  }
})
