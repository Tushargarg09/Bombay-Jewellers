import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const url = process.env.SITE_URL || pathToFileURL(resolve('dist/index.html')).href
const browser = await chromium.launch({ channel:process.env.BROWSER_CHANNEL || 'msedge' })
const errors = []
async function open(options) {
  const page = await browser.newPage({reducedMotion:'reduce',...options})
  page.setDefaultTimeout(7500)
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',message=>{ if(message.type()==='error') errors.push(message.text()) })
  await page.goto(url)
  await page.evaluate(()=>document.fonts.ready)
  return page
}
const selection = page => page.locator('.pendant').evaluateAll(buttons=>buttons.map(b=>b.dataset.charm))
const starter = ['moon','heart','pearl']
async function centre(page,selector) {
  const box = await page.locator(selector).boundingBox()
  return {x:box.x+box.width/2,y:box.y+box.height/2}
}
try {
  const page = await open({viewport:{width:1440,height:900}})
  await page.click('.atelier-link')
  assert.equal(new URL(page.url()).hash,'#charms')
  assert.deepEqual(await selection(page),starter)
  await page.click('#surprise')
  assert.notDeepEqual(await selection(page),starter)
  await page.click('#undo-design')
  assert.deepEqual(await selection(page),starter)
  await page.click('#charm-options [data-charm="initial"]')
  await page.fill('#initial','m')
  await page.click('#positions [data-slot="0"]')
  await page.click('#charm-options [data-charm="initial"]')
  await page.fill('#initial','k')
  assert.deepEqual(await page.locator('.letter').allTextContents(),['K','M',''])
  const left = await centre(page,'.pendant[data-slot="0"]')
  const right = await centre(page,'.pendant[data-slot="2"]')
  await page.mouse.move(left.x,left.y)
  await page.mouse.down()
  await page.mouse.move(right.x,right.y,{steps:6})
  await page.mouse.up()
  assert.deepEqual(await selection(page),['pearl','initial','initial'])
  assert.deepEqual(await page.locator('.letter').allTextContents(),['','M','K'])
  await page.reload()
  assert.deepEqual(await page.locator('.letter').allTextContents(),['','M','K'])
  await page.click('#ask-bracelet')
  assert.equal(await page.inputValue('select'),'Bracelet')
  await page.click('button[type=submit]')
  assert.match(await page.inputValue('#enquiry-text'),/Pearl, Initial M, Initial K/)
  await page.click('#close')
  console.log('Bracelet shuffle, reset, engraving, mouse drag, saved design and enquiry passed')

  await page.click('#make-card')
  await page.fill('#gift-to','Mira')
  await page.fill('#gift-from','Kavya')
  await page.fill('#gift-message','For all the good things to come.')
  const download = page.waitForEvent('download')
  await page.click('#save-note')
  const image = sharp(await (await download).path())
  const meta = await image.metadata()
  assert.deepEqual([meta.width,meta.height,meta.format],[1080,1350,'png'])
  assert.match(await page.getAttribute('#gift-print','aria-label'),/Mira.*all the good things.*Kavya/)
  assert.ok((await image.stats()).channels[0].max>230)
  await page.keyboard.press('Escape')
  assert.ok(await page.isHidden('.gift-note'))
  assert.ok(!await page.evaluate(()=>JSON.stringify(localStorage).includes('Mira')))
  console.log('Personal note, image download and local privacy checks passed')

  await page.click('.necklace-link')
  await page.click('.inspect')
  const start = await centre(page,'.lens')
  await page.keyboard.press('ArrowLeft')
  assert.ok((await centre(page,'.lens')).x < start.x)
  assert.equal(await page.textContent('#neck-index'),'01')
  await page.mouse.move(290,420)
  const moved = await centre(page,'.lens')
  assert.ok(Math.abs(moved.x-290)<1 && Math.abs(moved.y-420)<1)
  await page.locator('#neck-choices button').nth(4).click()
  assert.match(await page.getAttribute('.lens img','src'),/worn-mogra/)
  await page.click('.compare')
  assert.ok(await page.isHidden('.lens'))
  await page.keyboard.press('Escape')
  assert.ok(await page.isVisible('.inspect'))
  console.log('Loupe movement, design change and comparison passed')

  const phone = await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const session = await phone.context().newCDPSession(phone)
  const touch = async (a,b)=>{
    for (const [type,point] of [['touchStart',a],['touchMove',b],['touchEnd',null]]) {
      await session.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]})
    }
  }
  await phone.tap('.mobile-menu')
  await phone.tap('.menu-links [href="#charms"]')
  await touch(await centre(phone,'.pendant[data-slot="0"]'),await centre(phone,'.pendant[data-slot="2"]'))
  assert.deepEqual(await selection(phone),['pearl','heart','moon'])
  await phone.tap('#positions [data-slot="1"]')
  await phone.tap('#charm-options [data-charm="lotus"]')
  assert.deepEqual(await selection(phone),['pearl','lotus','moon'])
  await phone.tap('#make-card')
  await phone.waitForSelector('#gift-print')
  await phone.tap('#close-note')
  await phone.tap('.mobile-menu')
  await phone.tap('.menu-links [href="#necklaces"]')
  await phone.tap('.inspect')
  await touch({x:205,y:263},{x:116,y:217})
  assert.ok(Math.abs((await centre(phone,'.lens')).x-116)<2)
  await phone.tap('.inspect')
  assert.ok(await phone.isHidden('.lens'))
  assert.deepEqual(errors,[])
  console.log('Mobile design, touch swap, gift preview and touch loupe passed')
}finally {
  await browser.close()
}
