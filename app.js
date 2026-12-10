const source = document.querySelector('#source')
const rows = document.querySelector('#rows')
const summary = document.querySelector('#summary')
const filter = document.querySelector('#filter')
const example = document.querySelector('#example')
const copyButton = document.querySelector('#copy')
const downloadButton = document.querySelector('#download')
const message = document.querySelector('#message')
let results = []

const testEnv = `# Основные настройки сервера
NODE_ENV=production
PORT=3000
appName=MyService
BACKUP_PORT=70000

# Сеть и контакты
API_URL=https://api.myapp.ru
WRONG_URL=ftp://files.local
ADMIN_EMAIL=dev@company.ru
SUPPORT_EMAIL=broken-mail@site

# Секреты и ключи
JWT_SECRET=Str0ng!Pass99
DB_PASSWORD=qwerty
STRIPE_API_KEY="Sk_Live_987654321"
NODE_ENV=staging
BROKEN LINE WITHOUT EQUALS`

const patterns = {
  pair: /^[ \t]*(?<key>[^=\s]+)[ \t]*=[ \t]*(?<value>"[^"]*"|'[^']*'|[^"']*)[ \t]*$/,
  key: /^[A-Z][A-Z0-9_]*$/,
  port: /^\d+$/,
  url: /^https?:\/\/(?:localhost|(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,})(?::\d{1,5})?(?:[/?#][^\s]*)?$/i,
  email: /^[a-z0-9_%+-]+(?:\.[a-z0-9_%+-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i,
  secret: /^(?=.{10,}$)(?=.*[a-z])(?=.*[A-Z])(?=.*\d)\S+$/
}

function validatePair(key, value) {
  const errors = []
  if (!patterns.key.test(key)) errors.push('Ключ должен состоять из A-Z, цифр и _, начинаться с буквы A-Z')
  if (!value) errors.push('Пустое значение')
  if (/PORT$/.test(key) && (!patterns.port.test(value) || Number(value) < 1 || Number(value) > 65535)) {
    errors.push('Порт должен быть числом от 1 до 65535')
  }
  if (/URL$/.test(key) && !patterns.url.test(value)) errors.push('Нужен адрес http:// или https:// с доменом или localhost')
  if (/EMAIL/i.test(key) && !patterns.email.test(value)) errors.push('Неверный email')
  if (/(SECRET|PASSWORD|TOKEN|KEY)$/i.test(key) && !patterns.secret.test(value)) {
    errors.push('Секрет: от 10 символов, строчная и заглавная латинские буквы, цифра, без пробелов')
  }
  return errors
}

function parseConfig(text) {
  const parsed = []
  const keys = new Set()

  text.split(/\r\n|\n|\r/).forEach((line, index) => {
    if (/^[ \t]*(?:#.*)?$/.test(line)) return
    const match = line.match(patterns.pair)
    if (!match) {
      parsed.push({ line: index + 1, key: '—', value: line, errors: ['Синтаксическая ошибка'], syntax: true })
      return
    }

    const key = match.groups.key
    const value = match.groups.value.trim().replace(/^["']|["']$/g, '').trim()
    const errors = validatePair(key, value)
    if (keys.has(key)) errors.push('Дубликат ключа')
    keys.add(key)
    parsed.push({ line: index + 1, key, value, errors, syntax: false })
  })
  return parsed
}

function renderResults() {
  rows.replaceChildren()
  const visible = filter.value === 'errors' ? results.filter(item => item.errors.length) : results
  for (const item of visible) {
    const row = document.createElement('tr')
    row.className = item.errors.length ? 'error' : 'valid'
    const values = [item.line, item.key, item.value, item.errors.join('; ') || 'Валидно']
    for (const value of values) {
      const cell = document.createElement('td')
      cell.textContent = value
      row.append(cell)
    }
    rows.append(row)
  }
}

function checkConfig() {
  results = parseConfig(source.value)
  const errors = results.filter(item => item.errors.length).length
  const syntax = results.filter(item => item.syntax).length
  summary.textContent = `Всего строк с настройками: ${results.length}. Валидных: ${results.length - errors}. С ошибками: ${errors}. Синтаксических ошибок: ${syntax}.`
  renderResults()
}

function generateExample(text) {
  return text
    .replace(/^(?![ \t]*#)([ \t]*[^=\r\n]*EMAIL[^=\r\n]*=)[^\r\n]*/gmi, '$1admin@example.com')
    .replace(/^(?![ \t]*#)([ \t]*[^=\r\n]*(?:SECRET|PASSWORD|TOKEN|KEY)[ \t]*=)[^\r\n]*/gmi, '$1CHANGE_ME')
}

function showExample() {
  example.textContent = generateExample(source.value)
  copyButton.disabled = !example.textContent
  downloadButton.disabled = !example.textContent
  message.textContent = ''
}

function resetResults() {
  results = []
  rows.replaceChildren()
  summary.textContent = 'Конфиг ещё не проверен'
  example.textContent = ''
  copyButton.disabled = true
  downloadButton.disabled = true
  message.textContent = ''
}

document.querySelector('#sample').addEventListener('click', () => {
  source.value = testEnv
  resetResults()
})
document.querySelector('#check').addEventListener('click', checkConfig)
document.querySelector('#generate').addEventListener('click', showExample)
source.addEventListener('input', resetResults)
filter.addEventListener('change', renderResults)

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(example.textContent)
    message.textContent = 'Скопировано'
  } catch {
    message.textContent = 'Не удалось скопировать. Можно выделить текст и скопировать вручную.'
  }
})

downloadButton.addEventListener('click', () => {
  const blob = new Blob([example.textContent], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = '.env.example'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  message.textContent = 'Файл .env.example скачан'
})
