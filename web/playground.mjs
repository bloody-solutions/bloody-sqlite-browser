// Exercise the real generated site at a project subpath with no external network.
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
const base = 'https://docs.test/bloody-sqlite-browser/'
const browser = await chromium.launch({executablePath:process.env.CHROME || '/usr/bin/google-chrome'})
try {
  const page = await browser.newPage()
  const errors = [], outside = []
  let loads = 0
  page.on('pageerror', e => errors.push(e.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.protocol === 'blob:' || url.protocol === 'data:') return route.continue()
    if (!url.href.startsWith(base)) { outside.push(url.origin); return route.abort() }
    let file = url.pathname.slice(new URL(base).pathname.length)
    if (file === 'play/') loads++
    if (!file || file.endsWith('/')) file += 'index.html'
    if (!/^[a-zA-Z0-9._/-]+$/.test(file) || file.includes('..')) return route.abort()
    return route.fulfill({path:fileURLToPath(new URL('../_site/'+file,import.meta.url))})
  })
  await page.goto(base)
  const open = page.getByRole('button',{name:'Try SQL here'})
  const app = page.frameLocator('#live-sql')
  const ready = view => view.getByText('Dubliners',{exact:true}).waitFor()
  const run = view => view.getByRole('button',{name:'Run read-only'}).click()
  assert.equal(loads,0)
  await open.click()
  await ready(app)
  await app.getByLabel('Load SQL example').selectOption('recent')
  await run(app)
  await app.getByText('2 rows',{exact:true}).waitFor()
  assert.deepEqual(await app.locator('tbody td:first-of-type').allTextContents(),['Milkman','Small Things Like These'])
  await page.getByRole('button',{name:'Hide playground'}).click()
  await open.click()
  await app.getByText('2 rows',{exact:true}).waitFor()
  assert.equal(loads,1)
  await app.locator('#sql').fill('SELECT 9 * 9 AS result;')
  await run(app)
  await app.getByText('81',{exact:true}).waitFor()
  const path = await page.locator('#try-sql a').getAttribute('href')
  await page.goto(new URL(path,base).href+'?example=answer')
  await ready(page)
  assert.equal(await page.locator('#sql').inputValue(),'SELECT 6 * 7;')
  await run(page)
  await page.getByText('42',{exact:true}).waitFor()
  await page.getByLabel('Load SQL example').selectOption('count')
  await run(page)
  await page.getByText('total',{exact:true}).waitFor()
  assert.equal(await page.locator('tbody td').innerText(),'4')
  await page.goto(base+'play/?example=DELETE%20FROM%20books')
  await ready(page)
  assert.equal(await page.locator('#sql').inputValue(),'SELECT * FROM books ORDER BY year;')
  await page.getByLabel('Load SQL example').selectOption('notes')
  assert.match(await page.locator('#sql').inputValue(),/^CREATE TABLE notes/)
  await page.getByRole('link',{name:'Docs',exact:true}).click()
  await open.waitFor()
  assert.equal(page.url(),base)
  assert.deepEqual(errors,[])
  assert.deepEqual(outside,[])
  console.log('Lazy embed, five SQL examples, custom query, saved session and docs navigation passed')
} finally { await browser.close() }
