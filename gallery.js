// The model stays pinned during normal page scroll. Scroll, swipe, keys and
// thumbnail taps all use the same position so the next scroll follows the choice.
function createNecklaceGallery({ designs, onChange }) {
  const section = document.getElementById('necklaces')
  const get = selector => section.querySelector(selector)
  const frame = get('.gallery-frame')
  const portrait = get('.portrait')
  const info = get('.neck-info')
  const compare = get('.compare')
  const split = get('#split')
  const divider = get('#split input')
  const pinned = get('.compare-layer')
  const inspect = get('.inspect')
  const lens = get('.lens')
  const magnified = get('.lens img')
  let focusX = .5, focusY = .63
  const count = designs.length
  const number = n => String(n).padStart(2, '0')
  const imageFor = piece => './assets/gallery/worn-' + piece.group + '.webp'
  let index = -1
  let reference = null
  let start, distance
  let swipe = null

  section.style.setProperty('--steps', count)
  get('#neck-total').textContent = number(count)
  const photos = designs.map((piece, i) => {
    const img = new Image()
    img.alt = ''
    img.decoding = 'async'
    img.loading = i ? 'lazy' : 'eager'
    img.fetchPriority = 'low'
    img.src = imageFor(piece)
    get('#designs').append(img)
    return img
  })
  const options = designs.map((piece,i) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.title = piece.name
    button.setAttribute('aria-label','Try ' + piece.name)
    button.innerHTML = `<img alt="" loading="lazy" width="76" height="76" src="${piece.image}">`
    // A fast swipe can suppress the browser's next synthetic click. Only act
    // on a touch released over its own thumbnail, never a cancelled pan.
    button.addEventListener('pointerup', event => {
      if (event.pointerType === 'touch' && event.isPrimary &&
          button.contains(document.elementFromPoint(event.clientX,event.clientY))) choose(i)
    })
    button.addEventListener('click', event => {
      if (event.pointerType !== 'touch' || index !== i) choose(i)
    })
    get('#neck-choices').append(button)
    return button
  })

  function display(next) {
    if (next === index) return
    if (reference === next) reference = index
    index = next
    const piece = designs[index]
    const [first, ...rest] = piece.name.split(' ')
    get('#neck-name').innerHTML = first + ' <em>' + rest.join(' ') + '</em>'
    get('#neck-description').textContent = piece.description
    get('#neck-index').textContent = number(index + 1)
    get('#view-neck').dataset.piece = piece.id
    get('#save-neck').dataset.save = piece.id
    for (const [i, button] of options.entries()) {
      photos[i].classList.toggle('current', i === index)
      button.setAttribute('aria-pressed', i === index)
    }
    if (reference !== null) updateSplit()
    if (!lens.hidden) centreLens()
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      info.getAnimations().forEach(animation => animation.cancel())
      info.animate([{opacity:.35,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:430, easing:'cubic-bezier(.2,.73,.25,1)'})
    }
    onChange()
  }

  function measure() {
    start = section.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(frame).top)
    distance = (section.clientHeight - frame.offsetHeight)/count
  }
  function followScroll() {
    const position = (window.scrollY - start)/distance
    if (!lens.hidden && (position < -1 || position > count + 1)) inspectMode(false)
    display(Math.min(count-1, Math.max(0,Math.floor(position))))
  }
  function choose(i) {
    measure()
    const next = (i + count) % count
    display(next)
    // All the stops share the same sticky frame. Jump directly between them
    // so choosing the sixth design doesn't flash the four intervening designs.
    window.scrollTo({ top:start + (next + .5) * distance, behavior:'instant' })
  }
  measure()
  followScroll()
  window.addEventListener('scroll',followScroll,{passive:true})
  const resize = () => {
    measure()
    followScroll()
    if (!lens.hidden) moveLens(focusX,focusY)
  }
  window.addEventListener('resize',resize)
  const observer = new ResizeObserver(resize)
  observer.observe(section)
  observer.observe(document.getElementById('home'))
  observer.observe(document.getElementById('masthead'))

  // Store the focal point relative to the uncropped photograph. The lens
  // stays aligned with the necklace in both wide and portrait layouts.
  function moveLens(x,y) {
    const base = get('.base-portrait').getBoundingClientRect()
    const area = portrait.getBoundingClientRect()
    const side = base.width
    const left = base.left-area.left
    const top = base.top-area.top
    const clamp = (value,max) => Math.min(Math.max(value,0),max)
    const px = clamp(left+x*side,area.width)
    const py = clamp(top+y*side,area.height)
    focusX = (px-left)/side
    focusY = (py-top)/side
    lens.style.transform = 'translate(' + px + 'px,' + py + 'px)'
    magnified.style.translate = (-focusX*100) + '% ' + (-focusY*100) + '%'
  }
  function centreLens() {
    magnified.src = imageFor(designs[index])
    const heights = {sona:.655, polki:.61, crimson:.68, moonlight:.735, mogra:.735, leher:.69}
    moveLens(.5,heights[designs[index].group] || .66)
  }
  function inspectMode(enabled) {
    lens.hidden = !enabled
    portrait.classList.toggle('inspecting',enabled)
    inspect.setAttribute('aria-pressed',enabled)
    inspect.title = enabled ? 'Close magnifier' : 'Magnify necklace'
    inspect.setAttribute('aria-label',inspect.title)
    get('#guide').lastChild.textContent = enabled ? 'Drag or use arrow keys' : 'Scroll or swipe to change'
    if (enabled) {
      centreLens()
      inspect.focus({preventScroll:true})
    }
  }
  inspect.addEventListener('click',()=>inspectMode(lens.hidden))
  function followLens(event) {
    if (lens.hidden || !event.isPrimary || event.target.closest('button')) return
    const base = get('.base-portrait').getBoundingClientRect()
    moveLens((event.clientX-base.left)/base.width,(event.clientY-base.top)/base.height)
  }
  portrait.addEventListener('pointermove',followLens)
  inspect.addEventListener('keydown',event=>{
    if (lens.hidden) return
    const offset = {ArrowLeft:[-.04,0],ArrowRight:[.04,0],ArrowUp:[0,-.04],ArrowDown:[0,.04]}[event.key]
    if (!offset) return
    event.preventDefault()
    moveLens(focusX+offset[0],focusY+offset[1])
  })

  function updateSplit() {
    const left = designs[reference]
    const right = designs[index]
    get('#compare-photo').src = imageFor(left)
    get('#left-name').textContent = left.name
    get('#right-name').textContent = right.name
    divider.setAttribute('aria-label', 'Compare ' + left.name + ' on the left with ' + right.name + ' on the right')
    options.forEach((option,i) => option.classList.toggle('held-reference', i === reference))
  }
  function compareMode(enabled) {
    if (!lens.hidden) inspectMode(false)
    reference = enabled ? index : null
    compare.setAttribute('aria-pressed', enabled)
    get('.compare span').textContent = enabled ? 'Done' : 'Compare'
    get('#guide').lastChild.textContent = enabled ? 'Drag the divider to compare' : 'Scroll or swipe to change'
    split.hidden = pinned.hidden = !enabled
    portrait.classList.toggle('comparing', enabled)
    if (enabled) {
      divider.value = 50
      portrait.style.setProperty('--split','50%')
      choose(index + 1)
    } else {
      options.forEach(option => option.classList.remove('held-reference'))
    }
  }
  compare.addEventListener('click', () => compareMode(reference === null))
  divider.addEventListener('input', () => portrait.style.setProperty('--split',divider.value + '%'))
  section.querySelectorAll('[data-neck-step]').forEach(button => {
    button.addEventListener('click', () => choose(index+Number(button.dataset.neckStep)))
  })

  portrait.addEventListener('pointerdown', event => {
    if (reference !== null || event.target.closest('button') || !event.isPrimary || event.button!==0) return
    portrait.setPointerCapture(event.pointerId)
    if (!lens.hidden) return followLens(event)
    swipe = { x:event.clientX, y:event.clientY }
  })
  portrait.addEventListener('pointerup',event => {
    if (!swipe || !event.isPrimary) return
    const dx = event.clientX - swipe.x
    const dy = event.clientY - swipe.y
    if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy)*1.25) choose(index + (dx<0 ? 1 : -1))
    swipe = null
  })
  portrait.addEventListener('lostpointercapture',() => { swipe = null })
  document.addEventListener('keydown',event => {
    if (document.querySelector('dialog[open], .dropdown.open') || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.defaultPrevented) return
    if (event.key === 'Escape' && !lens.hidden) {
      inspectMode(false)
      inspect.focus({preventScroll:true})
      return
    }
    if (window.scrollY < start-3 || window.scrollY > start+distance*count+3) return
    if (event.key === 'Escape' && reference !== null) {
      compareMode(false)
      compare.focus({preventScroll:true})
    }
    if (event.target === divider || !['ArrowLeft','ArrowRight'].includes(event.key)) return
    event.preventDefault()
    choose(index + (event.key === 'ArrowRight' ? 1 : -1))
    if (options.includes(event.target)) options[index].focus({preventScroll:true})
  })
  return {
    wear(id) {
      compareMode(false)
      choose(designs.findIndex(piece => piece.id === id))
      get('#view-neck').focus({preventScroll:true})
    }
  }
}
