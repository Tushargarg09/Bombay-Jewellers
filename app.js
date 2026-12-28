(() => {
  'use strict'

  // Set this to the shop's WhatsApp number with country code to route enquiries directly.
  const shopWhatsApp = ''
  const $ = (s, parent = document) => parent.querySelector(s)
  const $$ = (s, parent = document) => [...parent.querySelectorAll(s)]
  const icon = (name, klass = '') => `<svg class="${klass}" aria-hidden="true"><use href="#i-${name}"/></svg>`
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const types = { all: 'All Jewellery', necklace: 'Necklaces', earrings: 'Earrings', ring: 'Rings', bangle: 'Bangles', bracelet: 'Bracelets' }
  const collections = [
    {
      id: 'polki', title: 'The Heritage Edit', heading: ['Poetry', 'in Gold'],
      intro: 'Handcrafted polki, emeralds and pearls. A tribute to the timeless art of Indian jewellery.',
      metal: 'Yellow gold', gems: 'Emerald & polki',
      pins: [['earrings', 86.4, 39.7], ['necklace', 70, 76]],
      glints: [[78.4, 38.4], [88.8, 70], [76.4, 85.4]]
    },
    {
      id: 'crimson', title: 'The Ruby Edit', heading: ['Love', 'in Bloom'],
      intro: 'Petals of light around a heart of ruby. Discover the rich reds of our floral collection.',
      metal: 'Yellow gold', gems: 'Ruby & diamond',
      pins: [['ring', 71.5, 37], ['bangle', 83.6, 80]],
      glints: [[64.1, 23.3], [92, 74.1], [61.9, 36.8]]
    },
    {
      id: 'moonlight', title: 'The Diamond Edit', heading: ['Drops', 'of Light'],
      intro: 'Marquise leaves and pear-cut diamonds catch the light with every turn.',
      metal: 'White gold', gems: 'Diamond',
      pins: [['necklace', 64.1, 56], ['earrings', 85.5, 60]],
      glints: [[71.1, 36], [92, 64], [65.7, 82.8]]
    }
  ]
  const edits = [
    { id:'sona', title:'The Gold Edit', metal:'Yellow gold', gems:'Traditional goldwork' },
    ...collections,
    { id:'mogra', title:'The Pearl Edit', metal:'Yellow gold', gems:'Pearl' },
    { id:'leher', title:'Everyday Gold', metal:'Yellow gold', gems:'Polished finish' }
  ]
  const pieces = [
    ['sona', 'necklace', 'Kasu Collar', 'Overlapping gold coins form a scalloped collar. Two rows of tiny gold beads follow its inner curve.'],
    ['polki', 'earrings', 'Gulnaar Jhumkas', 'Polki petals open into golden domes fringed with pearls and emerald drops that sway as you move.'],
    ['sona', 'bangle', 'Kamal Gold Bangles', 'A pair of broad gold bangles with flowers and curling vines in relief, edged with rows of fine gold beads.'],
    ['crimson', 'ring', 'Gulab Ruby Ring', 'A cushion-cut ruby sits inside two rings of light, one of round diamonds and another of pointed petals.'],
    ['mogra', 'earrings', 'Mogra Pearl Drops', 'A fluted gold fan sits above each baroque pearl. The irregular shapes give the pair a gentle asymmetry.'],
    ['leher', 'bracelet', 'Leher Link Bracelet', 'Long open links curve around the wrist. Wear the bracelet on its own or alongside a slim gold bangle.'],
    ['moonlight', 'necklace', 'Chandni Necklace', 'A pear-cut diamond hangs from a trail of marquise leaves, framed by a delicate diamond halo.'],
    ['polki', 'bangle', 'Panna Bangle', 'A ribbon of square emeralds runs between two rows of polki in this broad gold bangle.'],
    ['mogra', 'necklace', 'Mogra Pearls', 'Two strands of pearls meet at a five-petal gold flower. A single pear-shaped pearl hangs just below.'],
    ['sona', 'earrings', 'Kamal Gold Jhumkas', 'A rosette stud, a patterned gold dome and a gently moving fringe of gold beads make up each jhumka.'],
    ['leher', 'bangle', 'Leher Twist Bangles', 'Three slender gold bangles catch the light along their twisted edges. Stack all three or wear one at a time.'],
    ['polki', 'necklace', 'Gulnaar Choker', 'The emerald at the heart of this crescent is framed in polki petals. A fringe of pearls and green drops traces the collarbone.'],
    ['crimson', 'earrings', 'Gulab Ruby Drops', 'Oval ruby drops catch the light beneath diamond flower studs. Each ruby has a fine diamond border.'],
    ['moonlight', 'ring', 'Dewdrop Solitaire', 'A pavé band narrows towards a single pear-shaped diamond, lifting the stone just above the finger.'],
    ['crimson', 'bangle', 'Meher Ruby Kada', 'Diamond flowers alternate with deep red oval rubies along a wide gold band with an openwork interior.'],
    ['moonlight', 'earrings', 'Chandni Drops', 'Three diamond leaves crown each pear-shaped drop. A tiny round diamond between them gives the pair movement.'],
    ['crimson', 'necklace', 'Meher Necklace', 'A garland of rubies and diamond flowers comes together in a single oval ruby pendant.'],
    ['polki', 'ring', 'Panna Bloom Ring', 'A round emerald nestles in a cluster of gently irregular polki petals on a split gold band.'],
    ['moonlight', 'bangle', 'Willow Bangle', 'Pairs of marquise diamonds follow the curve of the wrist in a slender band of white gold.'],
    ['leher', 'necklace', 'Leher Pendant', 'A fine gold chain holds a pleated fan. Each ridge reflects a sliver of light as the pendant turns.'],
    ['mogra', 'bangle', 'Mogra Pearl Cuff', 'Two pearls face one another across the opening of a slender, polished gold cuff.'],
    ['sona', 'ring', 'Kamal Filigree Ring', 'Openwork gold petals radiate from a beaded centre, with fine scrolls inside each petal.'],
    ['mogra', 'bracelet', 'Mogra Charm Bracelet', 'Five pearl charms move freely along wavy gold links, finished with a small clasp.'],
    ['leher', 'earrings', 'Leher Gold Hoops', 'These polished gold hoops broaden into rounded curves and taper back towards the ear.']
  ].map(([group, type, name, description]) => {
    const edit = edits.find(item => item.id === group)
    const id = group + '-' + type
    return { group, type, name, description, id, edit, image: './assets/' + id + '.webp' }
  })
  const findPiece = id => pieces.find(piece => piece.id === id)
  const bridal = ['polki-necklace', 'polki-earrings', 'crimson-bangle', 'moonlight-ring',
    'sona-necklace', 'sona-bangle', 'mogra-necklace', 'crimson-necklace']
  const hero = $('.hero')
  const header = $('#masthead')
  let slide = 0
  let category = 'all'
  let expanded = false
  $('#year').textContent = new Date().getFullYear()
  const photo = piece => `<img src="${piece.image}" alt="${piece.name}" width="623" height="623" loading="lazy">`
  const positioned = (x, y) => `left:${x}%;top:${y}%`

  $$('.scene').forEach((scene, index) => {
    const { id, pins, glints } = collections[index]
    const shine = glints.map(([x, y], i) =>
      `<svg aria-hidden="true" class="glint" style="${positioned(x,y)};--delay:${.9 + i*2}s"><use href="#i-star"/></svg>`).join('')
    const buttons = pins.map(([type,x,y]) => {
      const piece = findPiece(id + '-' + type)
      return `<button class="pin" data-piece="${piece.id}" aria-label="View ${piece.name}" style="--x:${x}%;--y:${y}%">
        ${icon('plus')}<span class="pin-desc">${piece.name}</span></button>`
    }).join('')
    scene.insertAdjacentHTML('beforeend', shine + buttons)
  })
  $('.dust').innerHTML = Array.from({ length: 34 }, (_, i) =>
    `<i style="${positioned((i*67)%100, (i*17)%97)};width:${1+i%3*.6}px;aspect-ratio:1;--duration:${7+i%8}s;--delay:-${i*1.31}s"></i>`).join('')

  function animateHeading() {
    const copy = $('.hero-copy')
    copy.classList.remove('enter')
    void copy.offsetWidth
    copy.classList.add('enter')
  }
  // Start the slide timer after the seal clears. Respect user pauses across slides.
  const play = $('#autoplay')
  const opening = $('#opening')
  let paused = reduce.matches
  let inView = true
  let hovering = false
  let focused = false
  function syncPlayback() {
    const label = paused ? 'Play slideshow' : 'Pause slideshow'
    play.classList.toggle('stopped', paused)
    play.title = label
    play.setAttribute('aria-label', label)
    const hold = !inView || hovering || focused || document.hidden || $('.drawer').open ||
      $('.dropdown.open') || !opening.hidden
    play.classList.toggle('held', !!hold)
    play.classList.toggle('playing', !paused)
    $('.hero-copy').setAttribute('aria-live', paused ? 'polite' : 'off')
  }
  function restartTimer() {
    play.classList.remove('playing')
    void play.offsetWidth
    syncPlayback()
  }
  play.addEventListener('click', () => {
    paused = !paused
    syncPlayback()
  })
  $('.timer').addEventListener('animationend', () => {
    if (!paused) changeSlide(1)
  })
  reduce.addEventListener('change', () => {
    paused = reduce.matches
    syncPlayback()
  })
  document.addEventListener('visibilitychange',syncPlayback)
  $('.drawer').addEventListener('close',syncPlayback)
  for (const el of $$('.pin, #explore, .atelier-link, .shop-look, .navigation, [data-step]')) {
    el.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return
      hovering = true
      syncPlayback()
    })
    el.addEventListener('pointerleave', () => { hovering = false; syncPlayback() })
    el.addEventListener('focus', () => { focused = el.matches(':focus-visible'); syncPlayback() })
    el.addEventListener('blur', () => { focused = false; syncPlayback() })
  }
  let introTimeout, introLimit
  function finishIntro(skip = false) {
    if (opening.hidden || (!skip && opening.classList.contains('leaving'))) return
    clearTimeout(introTimeout)
    clearTimeout(introLimit)
    opening.classList.add('leaving')
    const clear = () => { opening.hidden = true; restartTimer() }
    if (skip || reduce.matches) return clear()
    animateHeading()
    $('.hero-base').classList.add('welcome')
    header.classList.add('welcome')
    introTimeout = setTimeout(clear, 650)
  }
  function startIntro() {
    clearTimeout(introTimeout)
    opening.hidden = false
    opening.classList.remove('leaving')
    header.classList.remove('welcome')
    $('.hero-base').classList.remove('welcome')
    syncPlayback()
    const image = $('.scene.active img')
    const minimum = new Promise(resolve => { introTimeout = setTimeout(resolve,1280) })
    Promise.all([minimum, image.decode().catch(() => {}), document.fonts.ready]).then(() => finishIntro())
    introLimit = setTimeout(() => finishIntro(),2200)
  }
  opening.addEventListener('click', () => finishIntro(true))
  document.addEventListener('keydown', () => finishIntro(true))
  window.addEventListener('wheel', () => finishIntro(true), { passive:true })
  opening.addEventListener('touchmove', () => finishIntro(true), { passive:true })
  $('#replay').addEventListener('click', () => {
    window.scrollTo({ top:0, behavior:'instant' })
    startIntro()
  })
  if (reduce.matches) finishIntro(true)
  else startIntro()

  function changeSlide(step) {
    slide = (slide + step + collections.length) % collections.length
    const edit = collections[slide]
    hero.dataset.index = slide
    $$('.scene').forEach((scene, i) => {
      scene.classList.toggle('active', i === slide)
      scene.inert = i !== slide
    })
    $('#edit-name').textContent = edit.title
    $('#line-one').textContent = edit.heading[0]
    $('#line-two').textContent = edit.heading[1]
    $('#intro').textContent = edit.intro
    $('#explore').dataset.catalogue = edit.id
    $('#current').textContent = String(slide + 1).padStart(2, '0')
    $('.track i').style.transform = `translateX(${slide * 100}%)`
    animateHeading()
    restartTimer()
  }
  let startTouch
  hero.addEventListener('touchstart', event => {
    startTouch = event.touches.length === 1 ? event.touches[0] : null
  }, { passive: true })
  hero.addEventListener('touchend', event => {
    if (!startTouch) return
    const end = event.changedTouches[0]
    const dx = end.clientX - startTouch.clientX
    const dy = end.clientY - startTouch.clientY
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)*1.5) changeSlide(dx < 0 ? 1 : -1)
    startTouch = null
  }, { passive: true })
  // Keep the light and sparkle trail local to the campaign photography.
  const aura = $('.aura')
  let lastSpark = 0
  function spark(parent,x,y,size,dx,dy) {
    const star = document.createElementNS('http://www.w3.org/2000/svg','svg')
    star.innerHTML = '<use href="#i-star"/>'
    star.setAttribute('aria-hidden','true')
    star.classList.add('spark')
    star.style.cssText = `left:${x}px;top:${y}px;--size:${size}px;--dx:${dx}px;--dy:${dy}px`
    parent.append(star)
    setTimeout(() => star.remove(),800)
  }
  hero.addEventListener('pointermove', event => {
    if (reduce.matches || event.pointerType !== 'mouse') return
    const x = event.clientX, y = event.clientY+scrollY
    hero.style.setProperty('--pan-x', (x / innerWidth - .5) * -8 + 'px')
    hero.style.setProperty('--pan-y', (y / innerHeight - .5) * -5 + 'px')
    aura.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`
    aura.style.opacity = '1'
    if (performance.now()-lastSpark > 82 && !event.target.closest('button, a')) {
      spark(hero, x, y, 5+Math.random()*8, (Math.random()-.5)*26,-12-Math.random()*24)
      lastSpark = performance.now()
    }
  })
  hero.addEventListener('pointerleave', () => { aura.style.opacity = '0' })
  function updateHeader() {
    header.classList.toggle('solid', scrollY > 30)
    header.style.setProperty('--read', scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))
    const visible = scrollY < hero.offsetHeight*.35
    if (visible !== inView) {
      inView = visible
      syncPlayback()
    }
  }
  window.addEventListener('scroll', updateHeader, { passive: true })
  window.addEventListener('resize',updateHeader)
  updateHeader()
  function closeMenus() {
    $$('.dropdown.open').forEach(el => {
      el.classList.remove('open')
      $('button',el).setAttribute('aria-expanded', 'false')
    })
    syncPlayback()
  }
  $$('.dropdown').forEach(item => {
    const trigger = $('button',item)
    trigger.addEventListener('click', () => {
      const show = !item.classList.contains('open')
      closeMenus()
      if (show) {
        item.classList.add('open')
        trigger.setAttribute('aria-expanded','true')
        syncPlayback()
      }
    })
    item.addEventListener('focusout', event => {
      if (event.relatedTarget && !item.contains(event.relatedTarget)) closeMenus()
    })
  })

  function loadSelection(key) {
    try {
      const saved = JSON.parse(localStorage.getItem('bombay-' + key))
      return new Set(saved.filter(findPiece))
    } catch { return new Set() }
  }
  const selections = { wishlist: loadSelection('wishlist'), bag: loadSelection('bag') }
  function persist(key) {
    try { localStorage.setItem('bombay-' + key, JSON.stringify([...selections[key]])) } catch { /* Local state still works when storage is disabled. */ }
    syncCounts()
  }
  function syncCounts() {
    for (const [key, list] of Object.entries(selections)) {
      const badge = $(`[data-panel="${key}"] .badge`)
      badge.hidden = !list.size
      badge.textContent = list.size
    }
    $$('[data-save]').forEach(syncSave)
  }
  function syncSave(button) {
    const id = button.dataset.save
    const saved = selections.wishlist.has(id)
    button.setAttribute('aria-pressed', saved)
    button.setAttribute('aria-label', (saved ? 'Unsave ' : 'Save ') + findPiece(id).name)
  }
  const saveButton = piece => `<button class="icon save" data-save="${piece.id}">${icon('heart')}</button>`
  $('#pieces').addEventListener('pointermove',event => {
    if (reduce.matches || event.pointerType !== 'mouse') return
    const image = event.target.closest('.product-image')
    if (!image) return
    const box = image.getBoundingClientRect()
    image.style.setProperty('--glow-x', event.clientX - box.x + 'px')
    image.style.setProperty('--glow-y', event.clientY - box.y + 'px')
  })
  function productCard(piece,index) {
    return `<article class="product-card" style="--wait:${(index%4)*85}ms">
      <button data-piece="${piece.id}" class="product-link">
        <span class="product-image">${photo(piece)}</span>
        <span class="piece-name">${piece.name}${icon('up-right')}</span>
        <span class="materials">${piece.edit.gems} · ${piece.edit.metal}</span>
      </button>
      ${saveButton(piece)}
    </article>`
  }
  function catalogue() {
    const edit = edits.find(item => item.id === category)
    const special = edit || category === 'bridal'
    const title = edit ? edit.title : category === 'bridal' ? 'The Bridal Edit' : 'Fine Jewellery'
    const words = title.split(' ')
    const last = words.pop()
    $('#catalogue-title').innerHTML = words.join(' ') + ' <em>' + last + '</em>'
    const matches = category === 'bridal' ? bridal.map(findPiece) : pieces.filter(piece =>
      category === 'all' || category === piece.group || category === piece.type)
    $('#filters').innerHTML = special
      ? '<button class="clear-filter" data-catalogue="all">' + icon('arrow','reverse') + 'All Jewellery</button>'
      : Object.entries(types).map(([key, name]) => `<button data-catalogue="${key}" aria-pressed="${key === category}">${name}</button>`).join('')
    const limit = expanded ? matches.length : 8
    $('#pieces').innerHTML = matches.slice(0, limit).map(productCard).join('')
    $('#after-grid').innerHTML = matches.length > limit
      ? '<button id="view-all" class="text-link">View all ' + matches.length + ' pieces ' + icon('plus') + '</button>'
      : special ? '<button class="text-link" data-panel="bespoke">Request a custom design ' + icon('arrow') + '</button>' : ''
    syncCounts()
  }
  catalogue()

  // Keep the previous list, including a search term and scroll position, when inspecting a piece.
  const drawer = $('.drawer')
  const panel = $('#panel')
  const stack = []
  const current = () => stack.at(-1)
  const titles = {
    menu: 'Menu', search: 'Search', bag: 'Enquiry bag', wishlist: 'Wishlist',
    look: 'Shop the look', piece: 'Piece details', bespoke: 'Bespoke jewellery',
    enquiry: 'Your enquiry', share: 'Share your enquiry', pairing: 'Style a set'
  }
  function openPanel(view, props = {}) {
    if (drawer.open) current().offset = panel.scrollTop
    else stack.length = 0
    stack.push({ view, ...props })
    showPanel()
  }
  function goBack() {
    if (stack.length < 2) return drawer.close()
    stack.pop()
    showPanel()
  }
  function row(piece, mode) {
    const inside = selections.bag.has(piece.id)
    const action = mode === 'bag'
      ? `<button class="icon" data-remove="${piece.id}" aria-label="Remove ${piece.name}">${icon('close')}</button>`
      : saveButton(piece)
    const bagLink = mode === 'wishlist' || mode === 'look'
      ? `<button class="small-link" data-add="${piece.id}">${inside ? 'View bag' : 'Add to bag'}</button>` : ''
    return `<div class="row">
      <button data-piece="${piece.id}" class="row-pic">${photo(piece)}</button>
      <div class="row-body">
        <button data-piece="${piece.id}" class="row-title">${piece.name}</button>
        <span class="materials">${piece.edit.gems}</span>${bagLink}
      </div>${action}</div>`
  }
  function list(items, mode) { return items.map(piece => row(piece, mode)).join('') }
  function detail(piece) {
    $('#product-action').innerHTML = `<button class="primary" data-add="${piece.id}">${icon('bag')} ${selections.bag.has(piece.id) ? 'View in bag' : 'Add to bag'}</button>`
    return `<div class="detail-photo">
        <button class="zoom" aria-pressed="false" aria-label="Zoom in on ${piece.name}">
          ${photo(piece)}<span>${icon('search')}</span>
        </button>${saveButton(piece)}
      </div>
      <p class="label">${piece.edit.title}</p><h3>${piece.name}</h3><p>${piece.description}</p>
      <div class="detail-meta"><span>${piece.edit.metal} · ${piece.edit.gems}</span><span>Price on request</span></div>
      <a class="secondary" href="./piece.html?id=${piece.id}" target="_blank" rel="noopener">Open in new page ${icon('up-right')}</a>
      ${piece.type === 'necklace' ? `<button class="secondary" data-wear="${piece.id}">See on model ${icon('up-right')}</button>` : ''}
      ${piece.type === 'bracelet' ? `<a class="secondary" href="#charms">Design a charm bracelet ${icon('up-right')}</a>` : ''}
      <button class="secondary" data-catalogue="${piece.group}">Explore the edit</button>`
  }
  function selection(view) {
    const items = [...selections[view]].map(findPiece)
    const isBag = view === 'bag'
    if (!items.length) return `<div class="empty">${icon(isBag ? 'bag' : 'heart')}
      <h3>Your ${isBag ? 'bag' : 'wishlist'} is empty</h3>
      <p>${isBag ? 'Add pieces to request pricing and availability together.' : 'Tap the heart on a piece to save it here.'}</p>
      <button class="primary" data-catalogue="all">Discover jewellery ${icon('arrow')}</button></div>`
    const next = isBag
      ? '<button class="primary" data-panel="enquiry">Prepare enquiry ' + icon('arrow') + '</button>'
      : '<button class="primary" data-add="wishlist">Add all to bag ' + icon('bag') + '</button>'
    return `<p class="label">${items.length} ${items.length === 1 ? 'piece' : 'pieces'}</p>${list(items,view)}
      ${isBag ? '<p class="note">Pricing, sizes and availability are confirmed by the jeweller.</p>' : ''}${next}
      <button class="secondary" data-catalogue="all">Continue exploring</button>`
  }
  function look() {
    const edit = collections[slide]
    const items = edit.pins.map(([type]) => findPiece(edit.id + '-' + type))
    return `<p class="label">${edit.title}</p><h3>${edit.heading.join(' ')}</h3>
      ${list(items,'look')}<button class="primary" data-add="look">Add both to bag ${icon('bag')}</button>
      <button class="secondary" data-catalogue="${edit.id}">Explore the edit</button>`
  }
  function setBuilder(state) {
    if (!state.set) {
      const group = $('#view-neck').dataset.piece.split('-')[0]
      state.set = ['necklace','earrings','bangle'].map(type => findPiece(group + '-' + type))
    }
    const rows = state.set.map((piece, slot) => {
      const swap = slot ? `<button class="swap" data-swap="${slot}" aria-label="Change ${slot === 1 ? 'earrings' : 'wrist jewellery'}">Change ${icon('arrow')}</button>` : ''
      return `<div class="row set-item">
        <button class="row-pic" data-piece="${piece.id}">${photo(piece)}</button>
        <div class="row-body">
          <button class="row-title" data-piece="${piece.id}">${piece.name}</button>
          <span class="materials">${piece.edit.title}</span>${swap}
        </div>${saveButton(piece)}
      </div>`
    }).join('')
    return `<p>Start with the matching pieces, then change the earrings and wrist jewellery to make the set your own.</p>
      <div id="pairings" aria-live="polite">${rows}</div>
      <button class="primary" data-add="pairing">Add set to bag ${icon('bag')}</button>
      <button class="secondary" id="reset-pairing">Restore matching set</button>`
  }
  function updatePairing(slot) {
    const state = current()
    if (!slot) state.set = null
    else {
      const options = pieces.filter(item => slot === 1 ? item.type === 'earrings' : ['bangle','bracelet'].includes(item.type))
      state.set[slot] = options[(options.indexOf(state.set[slot])+1)%options.length]
    }
    const offset = panel.scrollTop
    panel.innerHTML = setBuilder(state)
    syncCounts()
    panel.scrollTop = offset
    $(slot ? `[data-swap="${slot}"]` : '#reset-pairing').focus({preventScroll:true})
  }
  function menu() {
    return `<nav class="menu-links" aria-label="Mobile">
      <button data-catalogue="all">All Jewellery ${icon('up-right')}</button>
      <a href="#necklaces">Necklace Edit ${icon('up-right')}</a>
      <button data-catalogue="bridal">Bridal ${icon('up-right')}</button>
      <a href="#charms">Charm Atelier ${icon('up-right')}</a>
      <a href="#studio">Ring Studio ${icon('up-right')}</a>
      <button data-panel="bespoke">Bespoke ${icon('up-right')}</button>
      <a href="#story">Our Story ${icon('up-right')}</a>
      <p class="label">Collections</p>
      ${edits.map(edit => `<button data-catalogue="${edit.id}">${edit.title} ${icon('arrow')}</button>`).join('')}
      </nav>`
  }
  function searchResults() {
    const term = $('#query').value.trim().toLowerCase()
    current().query = $('#query').value
    const matches = pieces.filter(piece => {
      const haystack = [piece.name, piece.edit.title, piece.edit.gems, piece.edit.metal, types[piece.type],
        piece.description, bridal.includes(piece.id) ? 'bridal wedding' : ''].join(' ').toLowerCase()
      const words = haystack.split(/[^a-z0-9]+/)
      return term.split(/\s+/).every(term => words.some(word => word.startsWith(term)))
    })
    $('#results').innerHTML = matches.length
      ? `<p class="label">${term ? matches.length + (matches.length === 1 ? ' match' : ' matches') : 'Explore all pieces'}</p>${list(matches,'search')}`
      : '<h3>No pieces found</h3><p>Try a stone or a style, like “ruby” or “jhumka”.</p><button id="reset" class="small-link">Clear search</button>'
    syncCounts()
  }
  function draft(bespoke) {
    const choices = ['Necklace', 'Earrings', 'Ring', 'Bangle', 'Bracelet', 'Bridal set', 'Another design']
    const type = bespoke ? `<label>Piece type<select name="type">${choices.map(item => '<option>' + item + '</option>').join('')}</select></label>` : ''
    const selected = [...selections.bag].map(id => findPiece(id).name).join(', ')
    return `<form class="draft" id="compose">
      <p class="label">${bespoke ? 'A one-of-a-kind piece' : 'Your selection'}</p>
      <p>${bespoke ? 'Tell us about your idea, from the shape of a stone to the occasion you have in mind.' : selected}</p>
      ${type}
      <label>${bespoke ? 'Design ideas' : 'A note for the jeweller'} (optional)
      <textarea maxlength="850" name="notes" placeholder="${bespoke ? 'I’m looking for…' : 'Occasion, sizing or a preferred date…'}"></textarea></label>
      <button class="primary" type="submit">Preview message ${icon('arrow')}</button>
      <p class="note">You can review and edit your message before sharing it.</p></form>`
  }
  function share() {
    return `<div class="draft"><label>Your message<textarea id="enquiry-text"></textarea></label>
      <p class="note">${shopWhatsApp ? 'Open WhatsApp to send this enquiry to Bombay Jewellers.' : 'Choose the jeweller’s contact in WhatsApp, or copy the message to share another way.'}</p>
      <a class="primary" id="wa" target="_blank" rel="noopener noreferrer">Open WhatsApp ${icon('up-right')}</a>
      <button class="secondary" id="copy">${icon('copy')} Copy message</button>
      <p role="status" id="copied"></p></div>`
  }
  function updateShare() {
    const text = $('#enquiry-text').value
    current().message = text
    $('#wa').href = 'https://wa.me/' + shopWhatsApp + '?text=' + encodeURIComponent(text)
    $('#copied').textContent = ''
  }
  function showPanel() {
    const state = current()
    const { view } = state
    $('#drawer-title').textContent = titles[view]
    $('#back').hidden = stack.length < 2
    $('#product-action').hidden = view !== 'piece'
    switch (view) {
      case 'piece': panel.innerHTML = detail(findPiece(state.id)); break
      case 'wishlist':
      case 'bag': panel.innerHTML = selection(view); break
      case 'look': panel.innerHTML = look(); break
      case 'pairing': panel.innerHTML = setBuilder(state); break
      case 'menu': panel.innerHTML = menu(); break
      case 'search':
        panel.innerHTML = `<label class="searchbox">${icon('search')}<input type="search" aria-label="Search jewellery" id="query" placeholder="Search by piece, stone or collection"></label><div id="results" aria-live="polite"></div>`
        $('#query').value = state.query || ''
        searchResults()
        $('#query').addEventListener('input', searchResults)
        break
      case 'enquiry':
      case 'bespoke':
        panel.innerHTML = draft(view === 'bespoke')
        $('#compose').elements.notes.value = state.notes || ''
        if (state.type) $('#compose').elements.type.value = state.type
        break
      case 'share':
        panel.innerHTML = share()
        $('#enquiry-text').value = state.message
        $('#enquiry-text').addEventListener('input', updateShare)
        updateShare()
        break
    }
    syncCounts()
    if (!drawer.open) drawer.showModal()
    syncPlayback()
    panel.scrollTop = state.offset || 0
    const focusTarget = view === 'search' ? $('#query') : $('#close')
    focusTarget.focus({ preventScroll: true })
  }
  $('#charms').addEventListener('bracelet-request',event => {
    openPanel('bespoke', { type:'Bracelet', notes:event.detail })
  })
  $('#studio').addEventListener('ring-request',event => {
    openPanel('bespoke', { type:'Ring', notes:`I like the ${event.detail.toLowerCase()} from the Ring Studio. Could you share pricing and sizing options?` })
  })
  function moveZoom(button, event) {
    const box = button.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    button.style.setProperty('--origin', event.type === 'click' && !event.detail
      ? 'center' : (x * 100) + '% ' + (y * 100) + '%')
  }
  panel.addEventListener('pointermove', event => {
    const button = event.target.closest('.zoom[aria-pressed="true"]')
    if (button) moveZoom(button, event)
  })
  drawer.addEventListener('submit', event => {
    event.preventDefault()
    const data = new FormData(event.target)
    const type = data.get('type')
    const notes = data.get('notes').trim()
    Object.assign(current(), { type, notes })
    const names = [...selections.bag].map(id => '• ' + findPiece(id).name).join('\n')
    const message = type
      ? 'Hello Bombay Jewellers, I would like to discuss a bespoke piece (' + type.toLowerCase() + '). Could you share your design process and lead time?'
      : 'Hello Bombay Jewellers, could you please share prices and availability for these pieces?\n\n' + names
    openPanel('share', { message: message + (notes ? '\n\n' + notes : '') })
  })
  async function copyMessage() {
    const text = $('#enquiry-text')
    try {
      await navigator.clipboard.writeText(text.value)
      if ($('#copied')) $('#copied').textContent = 'Message copied.'
    } catch {
      text.select()
      $('#copied').textContent = document.execCommand('copy') ? 'Message copied.' : 'The text is selected. Use your device’s copy command.'
    }
  }
  let noticeTimer
  function toggleSave(id,button) {
    const list = selections.wishlist
    if (list.has(id)) list.delete(id)
    else list.add(id)
    persist('wishlist')
    if (list.has(id) && !reduce.matches) {
      const half = button.offsetWidth/2
      for (let i=0;i<7;i++) {
        const a = i*2*Math.PI/7
        spark(button,half,button.offsetHeight/2,10,34*Math.sin(a),34*Math.cos(a))
      }
    }
    if (drawer.open) {
      if (current().view === 'wishlist') showPanel()
    } else {
      const notice = $('.notice')
      notice.textContent = list.has(id) ? 'Saved to wishlist' : 'Removed from wishlist'
      notice.classList.add('visible')
      clearTimeout(noticeTimer)
      noticeTimer = setTimeout(() => notice.classList.remove('visible'), 1650)
    }
  }
  function add(value) {
    let ids = [value]
    if (value === 'look') {
      const edit = collections[slide]
      ids = edit.pins.map(([type]) => edit.id + '-' + type)
    }
    if (value === 'wishlist') ids = [...selections.wishlist]
    if (value === 'pairing') ids = current().set.map(item => item.id)
    ids.forEach(id => selections.bag.add(id))
    persist('bag')
    const existing = stack.findIndex(item => item.view === 'bag')
    if (existing >= 0) {
      stack.splice(existing + 1)
      showPanel()
    } else openPanel('bag')
  }
  function browse(key) {
    if (drawer.open) drawer.close()
    category = key
    expanded = false
    catalogue()
    $('#jewellery').scrollIntoView()
  }
  document.addEventListener('click', event => {
    const el = event.target.closest('button, a')
    if (!el?.matches('.dropdown > .nav-item')) closeMenus()
    if (event.target === drawer && event.clientX < drawer.getBoundingClientRect().left) drawer.close()
    if (!el) return
    const { panel: view, piece, add: addId, save, remove, step, catalogue: key } = el.dataset
    if (el.id === 'style-set') openPanel('pairing')
    else if (el.dataset.swap || el.id === 'reset-pairing') updatePairing(Number(el.dataset.swap || 0))
    else if (el.dataset.wear) {
      drawer.close()
      neckGallery.wear(el.dataset.wear)
    }
    else if (step) changeSlide(Number(step))
    else if (key) browse(key)
    else if (view) openPanel(view)
    else if (piece) openPanel('piece', { id: piece })
    else if (save) toggleSave(save,el)
    else if (addId) add(addId)
    else if (remove) {
      selections.bag.delete(remove)
      persist('bag')
      showPanel()
    } else if (el.id === 'close' || el.matches('a[href="#story"], a[href="#studio"], a[href="#necklaces"], a[href="#charms"]')) drawer.close()
    else if (el.id === 'back') goBack()
    else if (el.matches('.zoom')) {
      const zoomed = el.getAttribute('aria-pressed') === 'true'
      if (!zoomed) moveZoom(el, event)
      el.setAttribute('aria-pressed', !zoomed)
    }
    else if (el.id === 'copy') copyMessage()
    else if (el.id === 'reset') {
      $('#query').value = ''
      searchResults()
      $('#query').focus()
    } else if (el.id === 'view-all') {
      expanded = true
      catalogue()
      $$('.product-link')[8].focus({preventScroll: true})
    }
  })
  const neckGallery = createNecklaceGallery({
    designs: edits.map(edit => findPiece(edit.id + '-necklace')),
    onChange: () => syncSave($('#save-neck'))
  })
  if (!reduce.matches && 'IntersectionObserver' in window) {
    const reveals = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('revealed')
        reveals.unobserve(entry.target)
      }
    }, {threshold: .08})
    for (const el of $$('.story-copy, .craft-photo, .catalogue, .grid, .studio')) reveals.observe(el)
  }
  document.addEventListener('keydown', event => {
    if (drawer.open || event.defaultPrevented) return
    if (event.key === 'Escape') {
      $('.dropdown.open > button')?.focus()
      closeMenus()
    } else if (scrollY < hero.clientHeight * .5 && !$('.dropdown.open') &&
      ['ArrowLeft', 'ArrowRight'].includes(event.key) && !event.altKey && !event.metaKey && !event.ctrlKey) {
      changeSlide(event.key === 'ArrowLeft' ? -1 : 1)
    }
  })
})()
