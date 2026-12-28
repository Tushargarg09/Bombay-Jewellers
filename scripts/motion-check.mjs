import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'

const url = process.env.SITE_URL || pathToFileURL(resolve('dist/index.html')).href
const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge'})
const errors = []
async function newPage(options={}) {
  const page = await browser.newPage(options)
  page.setDefaultTimeout(10000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()) })
  return page
}
try {
  const page = await newPage({viewport:{width:1280,height:720}})
  await page.goto(url, {waitUntil:'domcontentloaded'})
  const intro = page.locator('#opening')
  assert.ok(await intro.isVisible())
  await intro.waitFor({state:'hidden',timeout:5000})
  const clock = page.locator('.timer')
  const finishSlide = () => clock.evaluate(el => el.getAnimations()[0].finish())
  await finishSlide()
  await page.waitForSelector('.scene.active[data-scene="1"]')
  await page.click('#autoplay')
  assert.equal(await page.getAttribute('#autoplay','aria-label'),'Play slideshow')
  await page.click('[data-step="1"]')
  assert.equal(await page.getAttribute('#home','data-index'),'2')
  assert.equal(await clock.evaluate(el=>el.getAnimations().length),0)
  await page.click('#autoplay')
  await page.click('.shop-look')
  assert.equal(await clock.evaluate(el=>el.getAnimations()[0].playState),'paused')
  await page.click('#close')
  await page.mouse.move(600,360)
  await page.waitForFunction(()=>document.querySelector('.timer').getAnimations()[0]?.playState==='running')
  await finishSlide()
  await page.waitForSelector('.scene.active[data-scene="0"]')
  await page.click('#replay')
  await intro.waitFor({state:'visible'})
  await page.keyboard.press('Escape')
  await intro.waitFor({state:'hidden', timeout:1000})
  console.log('Intro, replay, skip, slide advance and pause passed')

  await page.click('.studio-link')
  await page.waitForFunction(()=>document.querySelector('#ring').getAttribute('aria-label').includes('Emerald'))
  await page.waitForFunction(()=>document.querySelector('#ring').getAttribute('aria-valuenow')==='0')
  assert.ok(await page.isVisible('#ring'))
  const ring = page.locator('#ring')
  await ring.focus()
  await page.keyboard.press('ArrowRight')
  await page.waitForFunction(()=>document.querySelector('#ring').getAttribute('aria-valuenow')==='15')
  await page.click('[data-turn="1"]')
  await page.waitForFunction(()=>document.querySelector('#ring').getAttribute('aria-valuenow')==='60')
  const box = await ring.boundingBox()
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width*.67,box.y+box.height/2,{steps:5})
  await page.mouse.up()
  await page.waitForFunction(()=>Number(document.querySelector('#ring').getAttribute('aria-valuenow'))>100)
  await page.click('[data-gem=ruby]')
  await page.click('[data-metal=rose]')
  assert.equal(await page.getAttribute('[data-gem=ruby]','aria-pressed'),'true')
  assert.equal(await page.getAttribute('[data-metal=rose]','aria-pressed'),'true')
  await page.click('#ring-enquiry')
  assert.equal(await page.inputValue('#compose select'),'Ring')
  await page.click('button[type=submit]')
  assert.match(await page.inputValue('#enquiry-text'), /ruby halo ring in rose gold/i)
  await page.click('#close')
  console.log('3D rendering, drag, keyboard, turn controls and design enquiry passed')

  const mobile = await newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
  await mobile.goto(url)
  assert.ok(await mobile.isHidden('#opening'))
  await mobile.tap('.mobile-menu')
  await mobile.tap('.menu-links [href="#studio"]')
  await mobile.waitForFunction(()=>document.querySelector('#ring').getAttribute('aria-label').includes('Emerald'))
  const rect = await mobile.locator('#ring').boundingBox()
  const touch=await mobile.context().newCDPSession(mobile)
  for (const [type,offset] of [['touchStart',.3],['touchMove',.65],['touchEnd',0]]) {
    const touchPoints = offset ? [{x:rect.x+rect.width*offset,y:rect.y+rect.height/2}] : []
    await touch.send('Input.dispatchTouchEvent',{type,touchPoints})
  }
  await mobile.waitForFunction(()=>Number(document.querySelector('#ring').getAttribute('aria-valuenow'))>60)
  await mobile.tap('[data-gem=diamond]')
  await mobile.tap('[data-metal=white]')
  await mobile.tap('#ring-enquiry')
  assert.match(await mobile.inputValue('#compose textarea'),/diamond halo ring in white gold/i)
  console.log('Mobile gesture, menu and reduced-motion controls passed')

  const fallback = await newPage({reducedMotion:'reduce'})
  await fallback.addInitScript(()=>{ HTMLCanvasElement.prototype.getContext = () => null })
  await fallback.goto(url+'#studio')
  await fallback.waitForSelector('#ring[hidden]',{state:'attached'})
  for (const stone of ['emerald','ruby','diamond']) for (const metal of ['yellow','white','rose']) {
    await fallback.click('[data-gem='+stone+']')
    await fallback.click('[data-metal='+metal+']')
    const src = await fallback.locator('.still').evaluate(async el=>{ await el.decode();return el.src })
    assert.ok(src.endsWith(stone+'-'+metal+'.webp'))
  }
  assert.deepEqual(errors,[])
  console.log('All nine non-WebGL previews passed')
} finally {
  await browser.close()
}
