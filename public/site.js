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

for (const button of document.querySelectorAll('[data-open]')) {
  const dialog = document.getElementById(button.dataset.open)
  button.addEventListener('click', () => {
    const status = dialog.querySelector('[role=status]')
    if (status) status.textContent = ''
    dialog.showModal()
  })
}

for (const button of document.querySelectorAll('[data-copy]')) {
  const type = button.dataset.copy
  const container = button.closest('dialog, details, article')
  const status = container.querySelector('[role=status]')
  const field = container.querySelector('textarea')
  const prompt = container.querySelector('summary span')
  button.addEventListener('click', async () => {
    const text = field?.value ?? prompt?.textContent ?? location.href
    try {
      await navigator.clipboard.writeText(text)
      status.textContent = type[0].toUpperCase() + type.slice(1) + ' copied'
    } catch {
      if (field) {
        field.focus()
        field.select()
      } else if (prompt) {
        window.getSelection().selectAllChildren(prompt)
      }
      status.textContent = type === 'link' ? 'Copy the URL in your address bar.' : 'Use your browser’s Copy command on the selected text.'
    }
  })
}
