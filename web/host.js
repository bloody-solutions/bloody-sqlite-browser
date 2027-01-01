const get = id => document.getElementById(id)
const url = URL.createObjectURL(new Blob([get('engine').textContent], {type:'text/javascript'}))
const worker = new Worker(url)
let pending, dirty = false
function busy(on) {
  document.querySelectorAll('button').forEach(button => button.disabled = on)
  get('status').textContent = on ? 'Working...' : dirty ? 'Changes in memory. Download a copy to keep them.' : 'Original files stay on your device.'
}
function showError(message) {
  get('error').textContent = message
  busy(false)
  pending = null
}
function send(op, value = '', name = '') {
  if (pending) return
  if (name && dirty && !confirm('Discard changes to the current copy?')) return
  pending = {op,name}
  get('error').textContent = ''
  busy(true)
  worker.postMessage({op, value})
}
worker.onerror = () => showError('The worker stopped. Reload this page to start again.')
worker.onmessage = ({data}) => {
  URL.revokeObjectURL(url)
  if (data.error) return showError(data.error)
  const {name,op} = pending
  if (op === 'save') {
    const link = document.createElement('a')
    link.download = 'sqlite-copy.db'
    link.href = URL.createObjectURL(new Blob([data.result], {type:'application/vnd.sqlite3'}))
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    dirty = false
  } else {
    if (name) {
      dirty = false
      get('name').textContent = name
      if (op !== 'demo') get('sql').value = op === 'new' ? 'CREATE TABLE notes(title TEXT);' : 'SELECT name, type FROM sqlite_schema;'
    }
    if (op === 'write') dirty = true
    const filter = !name && get('filter')?.value
    get('workspace').innerHTML = data.result
    if (filter) {
      get('filter').value = filter
      get('filter').dispatchEvent(new Event('input',{bubbles:true}))
    }
  }
  pending = null
  busy(false)
}
get('open').onclick = () => get('file').click()
get('file').onchange = async event => {
  const [file] = event.target.files
  event.target.value = ''
  if (!file || pending) return
  if (file.size > 33554432) return showError('Choose a database up to 32 MiB.')
  busy(true)
  try { send('open', new Uint8Array(await file.arrayBuffer()), file.name) }
  catch (error) { showError(error.message) }
  if (!pending) busy(false)
}
document.addEventListener('input', ({target}) => {
  if (target.id === 'filter') for (const button of document.querySelectorAll('[data-op=table]')) {
    button.hidden = !button.textContent.toLowerCase().includes(target.value.toLowerCase())
  }
})
document.addEventListener('click', ({target}) => {
  const op = target.dataset.op
  if (!op) return
  if (op === 'write' && !confirm('Run this statement with write access on the in-memory copy?')) return
  if (op === 'new') return send(op, '', 'untitled.db')
  send(op, op === 'table' ? target.textContent : ['read','write'].includes(op) ? get('sql').value : '')
})
get('sql').onkeydown = event => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault()
    if (!document.querySelector('[data-op=read]').disabled) send('read', get('sql').value)
  }
}
window.onbeforeunload = event => {
  if (dirty) { event.preventDefault(); event.returnValue = true }
}
send('demo', '', 'library.db · Example')
