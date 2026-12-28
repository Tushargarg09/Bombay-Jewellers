import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'

const url = process.env.SITE_URL || pathToFileURL(resolve('dist/index.html')).href
const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge'})
const errors = []
const edits = ['sona','polki','crimson','moonlight','mogra','leher']
async function open(options) {
  const page = await browser.newPage({reducedMotion:'reduce', ...options})
  page.setDefaultTimeout(6000)
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type()==='error') errors.push(message.text()) })
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  return page
}
async function selected(page, i) {
  await page.waitForFunction(index => Number(document.querySelector('#neck-index').textContent) === index+1, i)
  assert.equal(await page.getAttribute('#view-neck','data-piece'),edits[i]+'-necklace')
  const image = await page.locator('#designs img.current').evaluate(async el => { await el.decode(); return el.src })
  assert.ok(image.endsWith('worn-'+edits[i]+'.webp'))
  assert.equal(await page.locator('#neck-choices button').nth(i).getAttribute('aria-pressed'),'true')
}
try {
  const page = await open({viewport:{width:1440,height:900}})
  await page.click('.necklace-link')
  const portrait = page.locator('.base-portrait')
  const first = await portrait.boundingBox()
  const stride = await page.locator('#necklaces').evaluate(section =>
    (section.clientHeight-section.querySelector('.gallery-frame').clientHeight)/6)
  for (let i=0; i<edits.length; i++) {
    if (i) await page.mouse.wheel(0,stride)
    await selected(page,i)
    const current = await portrait.boundingBox()
    assert.ok(Math.abs(current.y-first.y) <= 1, 'Necklace '+i+' moved from '+first.y+' to '+current.y)
  }
  await page.click('[data-neck-step="1"]')
  await selected(page,0)
  await page.keyboard.press('ArrowLeft')
  await selected(page,5)
  await page.locator('#neck-choices button').nth(1).click()
  await page.keyboard.press('ArrowRight')
  await selected(page,2)
  await page.mouse.wheel(0,-stride)
  await selected(page,1)
  const box = await page.locator('.portrait').boundingBox()
  const drag = async (from,to) => {
    await page.mouse.move(box.x+box.width*from,box.y+box.height*.5)
    await page.mouse.down()
    await page.mouse.move(box.x+box.width*to,box.y+box.height*.5,{steps:5})
    await page.mouse.up()
  }
  await drag(.3,.7)
  await selected(page,0)
  await page.click('.compare')
  await selected(page,1)
  assert.equal(await page.textContent('#left-name'),'Kasu Collar')
  await drag(.5,.75)
  assert.ok(await page.locator('.portrait').evaluate(el => parseFloat(el.style.getPropertyValue('--split'))>70))
  await page.locator('#neck-choices button').nth(4).click()
  assert.equal(await page.textContent('#left-name'),'Kasu Collar')
  assert.equal(await page.textContent('#right-name'),'Mogra Pearls')
  await page.keyboard.press('Escape')
  assert.ok(await page.isHidden('#split'))
  console.log('Pinned scrolling, thumbnails, keyboard, drag and comparison passed')

  await page.click('#save-neck')
  await page.click('#style-set')
  const pairing = () => page.locator('#pairings .row-title').evaluateAll(rows => rows.map(r=>r.dataset.piece))
  const original = ['mogra-necklace','mogra-earrings','mogra-bangle']
  assert.deepEqual(await pairing(),original)
  await page.click('[data-swap="1"]')
  await page.click('[data-swap="2"]')
  const custom = await pairing()
  assert.notEqual(custom[1],original[1])
  assert.equal(custom[2],'mogra-bracelet')
  await page.locator('#pairings .row-title').last().click()
  await page.click('#back')
  assert.deepEqual(await pairing(),custom)
  await page.click('#reset-pairing')
  assert.deepEqual(await pairing(),original)
  await page.click('[data-swap="2"]')
  const chosen = await page.locator('#pairings .row-title').allTextContents()
  await page.click('[data-add="pairing"]')
  await page.click('[data-panel="enquiry"]')
  await page.click('button[type=submit]')
  const message = await page.inputValue('#enquiry-text')
  for (const name of chosen) assert.ok(message.includes(name),name)
  await page.click('#close')
  await page.reload()
  await page.click('.tools [data-panel="bag"]')
  assert.deepEqual(await page.locator('dialog .row-title').allTextContents(),chosen)
  await page.click('#close')
  await page.click('.tools [data-panel="wishlist"]')
  assert.equal(await page.textContent('dialog .row-title'),'Mogra Pearls')
  await page.click('#close')
  for (const [type, count] of Object.entries({bangle:6,bracelet:2,earrings:6,necklace:6})) {
    await page.click('#filters [data-catalogue="'+type+'"]')
    assert.equal(await page.locator('.product-card').count(),count)
  }
  await page.click('#pieces [data-piece="crimson-necklace"]')
  await page.click('[data-wear="crimson-necklace"]')
  await selected(page,2)
  assert.ok(Math.abs((await portrait.boundingBox()).y-first.y)<=1)
  await page.click('.gallery-guide button')
  assert.equal(await page.getAttribute('#filters [data-catalogue="all"]','aria-pressed'),'true')
  console.log('Set changes, matching pieces, enquiry, saved items, filters and See on model passed')

  const phone = await open({isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
  await phone.tap('.mobile-menu')
  await phone.tap('.menu-links [href="#necklaces"]')
  await selected(phone,0)
  const photo = phone.locator('.portrait')
  const frame = await photo.boundingBox()
  const cdp = await phone.context().newCDPSession(phone)
  async function swipe(start,end) {
    for (const [type,x] of [['touchStart',start],['touchMove',end],['touchEnd',null]]) {
      const touchPoints = x ? [{x,y:frame.y+frame.height/2}] : []
      await cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
    }
  }
  await swipe(290,80)
  await selected(phone,1)
  for (let i=0; i<edits.length; i++) {
    await phone.locator('#neck-choices button').nth(i).tap()
    await selected(phone,i)
    const current = await photo.boundingBox()
    assert.equal(current.height,frame.height)
    assert.ok(Math.abs(current.y-frame.y)<=1)
  }
  await phone.tap('.compare')
  await swipe(195,85)
  await phone.waitForFunction(()=>Number(document.querySelector('#split input').value)<30)
  await phone.tap('.compare')
  await phone.tap('#style-set')
  await phone.tap('[data-swap="2"]')
  await phone.tap('[data-add="pairing"]')
  assert.equal(await phone.locator('dialog .row').count(),3)
  assert.deepEqual(errors,[])
  console.log('Touch swipe, stationary mobile portrait, comparison and mobile set builder passed')
} finally {
  await browser.close()
}
