// The way of a visitor, in Google Chrome or the browser at CHROME_PATH, on a phone and on a computer:
//   npm test                                     the page of `npm run dev`, with the API beside it
//   npm test -- https://find.kasidit-wans.com    the page online
// It only reads, but its searches count for the trending list. SHOTS=folder keeps pictures.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const url = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '')
const LADPRAO = { latitude: 13.805, longitude: 100.569 } // where the sample shop shop-005 is
const RAMA_9 = { latitude: 13.757, longitude: 100.565 } // shop-004
const SAMPLE = 'ข้อมูลตัวอย่าง'

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' })
try {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const size = `${viewport.width}px`
    const open = async (options) => {
      const context = await browser.newContext({ viewport, locale: 'th-TH', ...options })
      const page = await context.newPage()
      page.setDefaultTimeout(15_000)
      const problems = []
      page.on('console', m => { if (['error', 'warning'].includes(m.type())) problems.push(m.text()) })
      page.on('pageerror', e => problems.push(String(e)))
      page.on('response', r => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`) })
      return { context, page, problems }
    }
    const { context, page, problems } = await open({ geolocation: LADPRAO, permissions: ['geolocation'] })
    const shops = page.locator('main a[href^="/shop/"]')
    const shopIds = () => shops.evaluateAll(links => links.map(a => a.getAttribute('href').slice(6)))
    const check = async (name) => {
      assert(await page.getByRole('note').filter({ hasText: 'sample data' }).isVisible(), `${size} ${name}: sample data is announced`)
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      assert(wide <= 0, `${size} ${name}: ${wide}px too wide`)
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}-${viewport.width}.png`, fullPage: true })
      console.log(`ok ${size} ${name}`)
    }

    await page.goto(url)
    await page.locator('main a[href^="/search?category="]').nth(7).waitFor()
    await check('start')

    // A suggestion leads to the results, the nearest shop first
    await page.getByRole('textbox').pressSequentially('LED', { delay: 60 })
    await page.getByRole('button', { name: 'LED Bulb 12W' }).click()
    await page.waitForURL('**/search?q=LED*')
    await shops.nth(1).waitFor()
    assert.deepEqual(await shopIds(), ['shop-005', 'shop-004'])
    assert.equal(await shops.getByText(SAMPLE).count(), 2)
    await check('search')

    await page.getByRole('combobox').selectOption('price')
    await page.waitForFunction(() => document.querySelector('main a[href^="/shop/"]')?.getAttribute('href') === '/shop/shop-004')
    assert.deepEqual(await shopIds(), ['shop-004', 'shop-005']) // 89 and 95 baht

    await shops.first().click()
    await page.getByRole('heading', { level: 1, name: 'โฮมสโตร์ตัวอย่าง พระราม 9' }).waitFor()
    assert(await page.locator('main').getByText(SAMPLE).isVisible())
    assert(await page.getByText('ปิดรับคำขอยืนยันเจ้าของร้าน').isVisible())
    assert.equal(await page.locator('main h3').count(), 3)
    await check('shop')

    await page.getByRole('link', { name: 'หมวดหมู่' }).click()
    await page.getByRole('link', { name: /อะไหล่รถ/ }).click()
    await shops.nth(1).waitFor()
    assert.deepEqual(await shopIds(), ['shop-003', 'shop-003'])
    await check('category')

    // Typed words, more than 16 Thai letters
    await page.getByRole('textbox').fill('กระเบื้องปูพื้น 60x60 ซม.')
    await page.keyboard.press('Enter')
    await page.getByText('Floor Tile 60x60cm').first().waitFor()
    assert.equal(await shops.count(), 2)

    await page.getByRole('textbox').fill('ไม่มีของแบบนี้')
    await page.keyboard.press('Enter')
    await page.getByText('ไม่พบผลลัพธ์').waitFor()
    await check('empty')

    // From another place the other shop is nearer
    await context.setGeolocation(RAMA_9)
    await page.goto(`${url}/search?q=LED`)
    await shops.nth(1).waitFor()
    assert.deepEqual(await shopIds(), ['shop-004', 'shop-005'])

    assert.deepEqual(problems, [], `${size}: errors in the console`)
    await context.close()

    // Without a place there is no search, but a reason
    const denied = await open({})
    await denied.page.goto(`${url}/search?q=LED`)
    await denied.page.getByText('ไม่สามารถระบุตำแหน่งได้').first().waitFor()
    assert.deepEqual(denied.problems, [])
    await denied.context.close()
    console.log(`ok ${size} without location`)

    // As long as the browser's question is not answered, the page says what it waits for
    const waiting = await open({})
    await waiting.page.addInitScript(() => { Geolocation.prototype.getCurrentPosition = () => {} })
    await waiting.page.goto(`${url}/search?q=LED`)
    await waiting.page.getByText('กรุณาอนุญาตตำแหน่ง').waitFor()
    assert.equal(await waiting.page.getByText('กำลังค้นหา').count(), 0)
    assert.deepEqual(waiting.problems, [])
    await waiting.context.close()
    console.log(`ok ${size} question for the location not answered`)
  }
} finally {
  await browser.close()
}
