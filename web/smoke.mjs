// Check the browser boundary with a real file and all network access disabled.
import { chromium } from 'playwright-core'
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
const sql = (path, statement) => execFileSync('sqlite3', [path, statement], {encoding:'utf8'}).trim()
sql('fixture.db', 'DROP TABLE IF EXISTS t; CREATE TABLE t(id INTEGER PRIMARY KEY); WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<55) INSERT INTO t SELECT i FROM n;')
const browser = await chromium.launch({executablePath:process.env.CHROME || '/usr/bin/google-chrome'})
try {
  const page = await browser.newPage({offline:true})
  page.on('pageerror', err => console.error(err))
  page.on('console', message => console.log(message.text()))
  page.on('dialog', dialog => dialog.accept())
  const button = name => page.getByRole('button', {name, exact:true})
  const visible = text => page.getByText(text, {exact:true}).first().waitFor()
  await page.goto(new URL('../.build/Bloody-SQLite.html', import.meta.url).href)
  await visible('Dubliners')
  const docs = (await page.locator('#mode').count()) === 1
  const menu = page.locator('#theme')
  const radio = name => page.getByRole('radio',{name,exact:true})
  const choose = name => docs ? radio(name).check() : menu.selectOption(name)
  if (docs) assert.equal(await menu.count(), 0)
  async function checkTheme(selected, active) {
    await page.locator('html[data-theme=' + active + ']').waitFor()
    if (docs) assert.ok(await radio(selected).isChecked())
    else assert.equal(await menu.inputValue(), selected)
    if (docs) {
      const ratios = await page.locator('nav').evaluate(nav => {
        const luminance = rgb => rgb.match(/\d+/g).slice(0,3).reduce((sum,byte,i) => {
          const c = byte / 255
          const linear = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
          return sum + [0.2126,0.7152,0.0722][i] * linear
        }, 0)
        const bg = luminance(getComputedStyle(nav).backgroundColor) + 0.05
        return ['strong','#name'].map(s => (luminance(getComputedStyle(nav.querySelector(s)).color) + 0.05) / bg)
      })
      assert.ok(ratios.every(ratio => ratio >= 4.5), active + ' masthead contrast ' + ratios)
    }
    const icon = decodeURIComponent(await page.locator('#icon').getAttribute('href'))
    const colours = docs ? ['#ff4b57','#a00019'] : ['#ff737b','#a10c2f']
    assert.ok(icon.includes(colours[active === 'dark' ? 0 : 1]))
  }
  await page.emulateMedia({colorScheme:'dark'})
  await checkTheme('System','dark')
  await page.emulateMedia({colorScheme:'light'})
  await checkTheme('System','light')
  for (const [mode,opposite] of [['Dark','light'],['Light','dark']]) {
    await choose(mode)
    await page.emulateMedia({colorScheme:mode.toLowerCase()})
    await page.emulateMedia({colorScheme:opposite})
    await checkTheme(mode,mode.toLowerCase())
    await page.reload()
    await visible('Dubliners')
    await checkTheme(mode,mode.toLowerCase())
  }
  await choose('System')
  await page.reload()
  await visible('Dubliners')
  await checkTheme('System','dark')
  console.log('System, Light and Dark themes, favicons and reloads passed')
  if (docs) {
    const original = page.viewportSize()
    const box = selector => page.locator(selector).boundingBox()
    for (const width of [320,390,768,1024]) {
      await page.setViewportSize({width,height:800})
      const [list,books,results,tools,mode] = await Promise.all(
        ['aside','button[data-op=table]','section','.bar','#mode'].map(box))
      assert.ok(books.y + books.height <= list.y + list.height + 1, 'First table clipped at ' + width)
      assert.ok(results.y + results.height <= tools.y + 1, 'Results overlap editor at ' + width)
      assert.ok(mode.x >= 0 && mode.x + mode.width <= width, 'Picker clipped at ' + width)
    }
    await page.setViewportSize(original)
    console.log('Table list, results and picker fit from 320px to 1024px')
  }
  await page.locator('#file').setInputFiles('fixture.db')
  await page.locator('button[data-op=table]').filter({hasText:/^t$/}).click()
  await visible('Rows 1 to 50')
  await button('Next').click()
  await visible('Rows 51 to 55')
  await button('Previous').click()
  await button('Schema').click()
  await visible('CREATE TABLE t(id INTEGER PRIMARY KEY)')
  await page.locator('#sql').fill('DELETE FROM t WHERE id=2')
  await button('Run read-only').click()
  await page.locator('#error:not(:empty)').waitFor()
  await button('Run on copy').click()
  await visible('Statement completed. Rows changed: 1')
  const download = page.waitForEvent('download')
  await button('Download copy').click()
  await (await download).saveAs('edited.db')
  assert.equal(sql('edited.db','PRAGMA integrity_check'), 'ok')
  assert.equal(sql('edited.db','SELECT count(*) FROM t'), '54')
  assert.equal(sql('fixture.db','SELECT count(*) FROM t'), '55')
  await button('New database').click()
  await visible('untitled.db')
  await button('Run on copy').click()
  await page.locator('button[data-op=table]').filter({hasText:/^notes$/}).waitFor()
  console.log('Offline Chromium smoke test passed')
} finally { await browser.close() }
