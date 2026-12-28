(() => {
  'use strict'
  const section = document.querySelector('#charms')
  const byId = id => document.getElementById(id)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const positions = ['Left', 'Centre', 'Right']
  // Suspension points on the 1254px chain photograph. The loop is 50px
  // below the top edge of each 480px charm tile before compression.
  const links = [[250,500],[628,585],[986,496]]
  const size = 295
  const pivot = 50 / 480
  const charms = {
    lotus: ['Lotus', 'A new beginning'],
    heart: ['Ruby heart', 'A love to keep close'],
    moon: ['Moon', 'A wish for the future'],
    pearl: ['Pearl', 'A moment of calm'],
    emerald: ['Emerald', 'A little luck'],
    initial: ['Initial', 'Your own mark']
  }
  const keys = Object.keys(charms)
  const defaults = ['moon','heart','pearl']
  const slots = [...section.querySelectorAll('.pendant')]
  const tabs = [...section.querySelectorAll('#positions button')]
  const letter = byId('initial')
  const card = document.querySelector('.gift-note')
  const store = 'bombay-bracelet'
  let design = [...defaults]
  let selected = 1
  let initials = ['A','A','A']

  try {
    const saved = JSON.parse(localStorage.getItem(store))
    if (Array.isArray(saved?.design) && saved.design.length === 3 &&
        saved.design.every(key => keys.includes(key)) && Array.isArray(saved.initials) &&
        saved.initials.length===3 && saved.initials.every(c=>/^[A-Z]$/.test(c))) {
      design = saved.design
      initials = saved.initials
    }
  } catch { /* Personalisation also works without storage. */ }

  const chain = byId('chain')
  chain.src = atelierArt.chain
  const images = {}
  // Some touch browsers suppress a click immediately after a drag. Only
  // commit a tap released over the control and ignore its follow-up click.
  function onPick(button,pick) {
    let tapped = false
    button.addEventListener('pointerdown',()=>{ tapped = false })
    button.addEventListener('pointerup',event=>{
      if (event.pointerType!=='touch' || !event.isPrimary ||
          !button.contains(document.elementFromPoint(event.clientX,event.clientY))) return
      tapped = true
      pick()
    })
    button.addEventListener('click',event=>{
      if (!tapped || !event.detail) pick()
    })
  }
  const choices = keys.map(key => {
    const button = document.createElement('button')
    button.innerHTML = '<span><img alt="" draggable="false"></span>' + charms[key][0]
    button.dataset.charm = key
    const image = button.querySelector('img')
    image.src = atelierArt[key]
    images[key] = image
    onPick(button, () => {
      design[selected] = key
      render()
      swing(selected)
      if (key === 'initial') {
        letter.focus({preventScroll:true})
        letter.select()
      }
    })
    byId('charm-options').append(button)
    return button
  })
  const name = (key,i) => charms[key][0] + (key === 'initial' ? ' ' + initials[i] : '')
  function render() {
    const key = design[selected]
    slots.forEach((slot,i) => {
      const charm = design[i]
      const img = slot.querySelector('img')
      if (slot.dataset.charm !== charm) {
        img.src = atelierArt[charm]
        slot.dataset.charm = charm
        if (!reduced.matches) img.animate([{opacity:.25},{opacity:1}],{duration:240})
      }
      slot.querySelector('.letter').textContent = charm === 'initial' ? initials[i] : ''
      slot.setAttribute('aria-label', positions[i] + ' charm, ' + name(charm,i))
      slot.setAttribute('aria-pressed', selected === i)
      tabs[i].setAttribute('aria-pressed', selected === i)
    })
    byId('positions').style.setProperty('--slot', selected)
    choices.forEach((option,i) => option.setAttribute('aria-pressed', keys[i] === key))
    byId('letter-field').hidden = key !== 'initial'
    byId('charm-meaning').textContent = charms[key][1]
    letter.value = initials[selected]
    try { localStorage.setItem(store, JSON.stringify({design,initials})) } catch { /* Optional */ }
  }

  // A short damped oscillation around the suspension loop. The compositor
  // handles the transforms and stops entirely once a charm comes to rest.
  function swing(i, amplitude=16, delay=0) {
    const hanger = slots[i].firstElementChild
    hanger.getAnimations().forEach(animation => animation.cancel())
    if (reduced.matches) return
    const frames = Array.from({length:41},(_,j) => {
      const angle = amplitude * Math.exp(-j/10) * Math.sin(j*Math.PI/8)
      return {transform:'rotate(' + angle + 'deg)'}
    })
    hanger.animate(frames,{duration:1550,delay})
  }
  function ripple() {
    slots.forEach((_,i) => swing(i,i===1 ? -19 : 16, i*105))
  }
  function select(i) {
    selected = i
    render()
    swing(i,10)
  }

  // Move a charm with the pointer. Only commit a swap on release over
  // another position. The position buttons are the tap and keyboard alternative.
  let drag
  function clearDrag() {
    if (!drag) return
    drag.slot.classList.remove('dragging')
    drag.slot.style.removeProperty('transform')
    slots.forEach(slot => slot.classList.remove('target'))
    drag = null
  }
  slots.forEach((slot,i) => {
    slot.innerHTML = '<span class="hanger"><img alt="" draggable="false"><span class="letter"></span><svg aria-hidden="true"><use href="#i-star"/></svg></span>'
    slot.style.left = links[i][0]/1254*100 + '%'
    slot.style.top = (links[i][1]-size*pivot)/1254*100 + '%'
    slot.style.width = size/1254*100 + '%'
    slot.style.setProperty('--pivot', (pivot*100)+'%')
    slot.style.setProperty('--delay', (i*1.2)+'s')
    onPick(tabs[i], () => select(i))
    slot.addEventListener('click',event => {
      if (slot.suppressClick && event.detail) return
      select(i)
    })
    slot.addEventListener('pointerenter',event => {
      if (!drag && event.pointerType === 'mouse') swing(i,9)
    })
    slot.addEventListener('pointerdown',event => {
      if (drag || !event.isPrimary || event.button !== 0) return
      slot.suppressClick = false
      slot.setPointerCapture(event.pointerId)
      drag = {slot, id:event.pointerId, x:event.clientX, y:event.clientY, to:i,
        rects:slots.map(button=>button.getBoundingClientRect())}
    })
    slot.addEventListener('pointermove',event => {
      if (drag?.id !== event.pointerId) return
      const dx = event.clientX-drag.x
      const dy = event.clientY-drag.y
      if (!slot.suppressClick && Math.hypot(dx,dy)<7) return
      slot.suppressClick = true
      slot.classList.add('dragging')
      slot.style.transform = 'translate('+dx+'px,'+dy+'px)'
      const x = drag.rects[i].left + drag.rects[i].width/2 + dx
      const y = drag.rects[i].top + drag.rects[i].height/2 + dy
      drag.to = drag.rects.findIndex(b => x>b.left && x<b.right && y>b.top-b.height*.4 && y<b.bottom+b.height*.4)
      slots.forEach((item,n)=>item.classList.toggle('target',drag.to===n && n!==i))
    })
    slot.addEventListener('pointerup',event => {
      if (drag?.id !== event.pointerId) return
      const to = drag.to
      clearDrag()
      if (to >= 0 && to !== i) {
        for (const values of [design,initials]) {
          const saved = values[to]
          values[to] = values[i]
          values[i] = saved
        }
        select(to)
        swing(i,-14)
      } else if (slot.suppressClick) swing(i)
    })
    slot.addEventListener('lostpointercapture',event => {
      if (drag?.id === event.pointerId) clearDrag()
    })
  })
  letter.addEventListener('focus',()=>letter.select())
  letter.addEventListener('input',()=>{
    letter.value = letter.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,1)
    if (!letter.value) return
    initials[selected] = letter.value
    render()
    swing(selected,7)
  })
  letter.addEventListener('blur',()=>{letter.value=initials[selected]})
  byId('surprise').addEventListener('click',()=>{
    const pool = keys.filter(key=>key!=='initial')
    let next
    do {
      const options = [...pool]
      next = slots.map(()=>options.splice(Math.floor(Math.random()*options.length),1)[0])
    } while (next.join()===design.join())
    design = next
    render()
    ripple()
  })
  byId('undo-design').addEventListener('click',()=>{
    design = [...defaults]
    selected = 1
    initials = ['A','A','A']
    render()
    ripple()
  })
  byId('ask-bracelet').addEventListener('click',()=>{
    const detail = 'I designed a gold bracelet in the Charm Atelier. From left to right I chose ' +
      design.map(name).join(', ') + '. Could you share sizing options and a quote for this design?'
    section.dispatchEvent(new CustomEvent('bracelet-request',{detail}))
  })
  render()
  const entrance = new IntersectionObserver(entries=>{
    if (!entries.some(entry=>entry.isIntersecting)) return
    ripple()
    section.classList.add('in-view')
    entrance.disconnect()
  },{threshold:.25})
  entrance.observe(section)

  // Print at portrait 4:5 resolution. The same coordinates and source art
  // are used on the page and the downloadable card, including offline.
  const print = byId('gift-print')
  const ctx = print.getContext('2d')
  const save = byId('save-note')
  const share = byId('share-note')
  const status = byId('note-status')
  const note = byId('gift-message')
  const gold = '#f5d797'
  const ivory = '#fff5e0'
  const privacy = status.textContent
  function drawText(text,x,y,font,colour,width) {
    ctx.font = font
    ctx.fillStyle = colour
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text,x,y,width)
  }
  function messageLines(text) {
    ctx.font = '400 36px "DM Sans", sans-serif'
    const lines = []
    let line = ''
    for (const word of text.split(/\s+/)) {
      const joined = line ? line + ' ' + word : word
      if (line && ctx.measureText(joined).width>870) {
        lines.push(line)
        line = word
      } else line = joined
    }
    lines.push(line)
    return lines
  }
  function paintNote() {
    const to = byId('gift-to').value.trim()
    const from = byId('gift-from').value.trim()
    const message = note.value.trim() || note.placeholder
    const scale = print.width / 1254
    ctx.save()
    ctx.fillStyle = '#031a13'
    ctx.fillRect(0,0,1080,1350)
    ctx.drawImage(chain,0,0,1080,1080)
    const fade = ctx.createLinearGradient(0,710,0,1070)
    fade.addColorStop(0,'#031a1300')
    fade.addColorStop(1,'#031a13')
    ctx.fillStyle = fade
    ctx.fillRect(0,710,1080,370)
    ctx.save()
    ctx.scale(scale,scale)
    design.forEach((key,i)=>{
      const [x,y] = links[i]
      const top = y-size*pivot
      ctx.shadowColor = '#0009'
      ctx.shadowBlur = 22
      ctx.shadowOffsetY = 14
      ctx.drawImage(images[key],x-size/2,top,size,size)
      ctx.shadowColor = 'transparent'
      if (key === 'initial') drawText(initials[i],x,top+size*.565,'italic 600 116px Cormorant,serif','#794317',142)
    })
    ctx.restore()
    ctx.strokeStyle = '#edcf9299'
    ctx.lineWidth = 2
    ctx.strokeRect(26,26,1028,1298)
    ctx.save()
    ctx.translate(489,59)
    ctx.scale(1.6,1.6)
    ctx.strokeStyle = gold
    ctx.lineWidth = 1.25
    document.querySelectorAll('.bloom path').forEach(el=>ctx.stroke(new Path2D(el.getAttribute('d'))))
    ctx.restore()
    ctx.letterSpacing = '6px'
    drawText('BOMBAY JEWELLERS',540,195,'500 23px "DM Sans",sans-serif',gold,800)
    ctx.letterSpacing = '0px'
    drawText(to ? 'For ' + to : 'Just for you',540,850,'italic 500 94px Cormorant,serif',gold,900)
    const lines = messageLines(message)
    lines.forEach((line,i)=>drawText(line,540,1030+(i-(lines.length-1)/2)*46,
      '400 36px "DM Sans",sans-serif',ivory,885))
    drawText(from ? 'With love, ' + from : 'With love',540,1219,'italic 500 59px Cormorant,serif',gold,865)
    ctx.restore()
    print.setAttribute('aria-label',[design.map(name).join(', '), to, message, from].filter(Boolean).join('. '))
  }
  let frame
  for (const field of card.querySelectorAll('input,textarea')) {
    field.addEventListener('input',()=>{
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(paintNote)
    })
  }
  byId('make-card').addEventListener('click',async()=>{
    try {
      await Promise.all([chain,...design.map(key=>images[key])].map(img=>img.decode()))
      await document.fonts.ready
      paintNote()
      status.textContent = privacy
      save.href = '#charms'
      share.hidden = !navigator.canShare?.({files:[new File([''],'card.png',{type:'image/png'})]})
      card.showModal()
    } catch {
      byId('charm-meaning').textContent = 'The image could not load. Try opening the note again.'
    }
  })
  byId('close-note').addEventListener('click',()=>card.close())
  card.addEventListener('click',event=>{
    if (event.target !== card) return
    const box = card.getBoundingClientRect()
    if (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) card.close()
  })
  save.addEventListener('click',event=>{
    try {
      paintNote()
      save.href = print.toDataURL('image/png')
    } catch {
      event.preventDefault()
      status.textContent = 'Could not save the image. You can take a screenshot of the card.'
    }
  })
  share.addEventListener('click',async()=>{
    try {
      paintNote()
      const blob = await new Promise(resolve=>print.toBlob(resolve,'image/png'))
      const file = new File([blob],save.download,{type:'image/png'})
      await navigator.share({files:[file],title:'A little keepsake'})
    } catch (error) {
      if (error.name!=='AbortError') status.textContent = 'Use Save as image to share the note from your device.'
    }
  })
})()
