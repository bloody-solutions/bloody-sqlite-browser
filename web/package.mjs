#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import { connect } from './runtime.mjs'
import { strict as assert } from 'node:assert'
const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
const bytes = readFileSync(new URL('./client.wasm', import.meta.url))
const client = connect(bytes)
if (process.argv[2] === '--bench') {
  client('open', readFileSync(process.argv[3]))
  process.stdout.write(client('bench', process.argv[4]))
} else {
  const version = process.argv[2]
  assert.match(version, /^\d+\.\d+\.\d+[-.a-z0-9]*$/)
  assert.match(client('demo'), /Dubliners/)
  assert.throws(() => client('read', 'DELETE FROM books'))
  assert.throws(() => client('open', Uint8Array.of(1,2)))
  assert.equal(client('bench', 'SELECT count(*) FROM books'), '4\n')
  client('write', "INSERT INTO books(title) VALUES('<img src=x>')")
  const copy = client('save')
  client('new')
  client('open', copy)
  assert.match(client('table', 'books'), /&lt;img src=x&gt;/)
  assert.equal(client('bench', 'SELECT count(*) FROM books'), '5\n')
  writeFileSync('copy.db', copy)
  const worker = [
    read('runtime.mjs').replace('export function connect', 'function connect'),
    'const engine = connect(Uint8Array.from(atob("' + bytes.toString('base64') + '"), x => x.charCodeAt(0)))',
    'onmessage = ({data}) => {',
    '  try { postMessage({result: engine(data.op, data.value)}) }',
    '  catch (error) { postMessage({error: error.message}) }',
    '}'
  ].join('\n')
  const page = read('index.html').replace('@ENGINE@', () => worker)
    .replace('@HOST@', () => read('host.js')).replace('@VERSION@', version)
  writeFileSync('Bloody-SQLite.html', page)
}
