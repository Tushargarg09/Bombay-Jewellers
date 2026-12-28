const edits = [
  { id: 'polki', title: 'The Polki Edit', metal: '22k yellow gold', gems: 'Uncut polki, emerald and pearl' },
  { id: 'crimson', title: 'The Gulab Edit', metal: '18k yellow gold', gems: 'Burmese ruby and pavé diamond' },
  { id: 'moonlight', title: 'The Chandni Edit', metal: '18k white gold', gems: 'Pear and marquise diamonds' },
  { id: 'sona', title: 'The Sona Edit', metal: '22k yellow gold', gems: 'Hand-granulated gold' },
  { id: 'mogra', title: 'The Mogra Edit', metal: '22k yellow gold', gems: 'Freshwater and baroque pearls' },
  { id: 'leher', title: 'The Leher Edit', metal: '18k yellow gold', gems: 'Sculpted gold' }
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

const params = new URLSearchParams(window.location.search)
const requestedId = params.get('id')
const piece = pieces.find(item => item.id === requestedId) || pieces[0]

document.title = `${piece.name} — Bombay Jewellers`
document.getElementById('year').textContent = new Date().getFullYear()

function readSet(key) {
  try {
    const saved = JSON.parse(localStorage.getItem('bombay-' + key))
    return Array.isArray(saved) ? new Set(saved) : new Set()
  } catch {
    return new Set()
  }
}

function saveSet(key, set) {
  try {
    localStorage.setItem('bombay-' + key, JSON.stringify([...set]))
  } catch {
    /* Optional when storage is disabled */
  }
}

const bag = readSet('bag')
const wishlist = readSet('wishlist')

function syncBadges() {
  const bagBadge = document.getElementById('nav-bag-badge')
  const wishBadge = document.getElementById('nav-wish-badge')
  if (bagBadge) {
    bagBadge.textContent = bag.size ? String(bag.size) : ''
    bagBadge.hidden = bag.size === 0
  }
  if (wishBadge) {
    wishBadge.textContent = wishlist.size ? String(wishlist.size) : ''
    wishBadge.hidden = wishlist.size === 0
  }
}

syncBadges()

document.addEventListener('click', event => {
  const trigger = event.target.closest('.dropdown > .nav-item')
  document.querySelectorAll('.dropdown > .nav-item').forEach(btn => {
    const open = btn === trigger && btn.getAttribute('aria-expanded') !== 'true'
    btn.setAttribute('aria-expanded', String(open))
  })
})

const related = pieces.filter(item => item.group === piece.group && item.id !== piece.id)

const root = document.getElementById('piece-root')
root.innerHTML = `
  <section class="piece-hero" aria-labelledby="piece-title">
    <div class="piece-media">
      <button class="zoom" id="piece-zoom" aria-pressed="false" aria-label="Zoom in on ${piece.name}">
        <img src="${piece.image}" alt="${piece.name}" width="623" height="623">
      </button>
      <span class="piece-zoom-hint">Click to zoom</span>
    </div>

    <div class="piece-info">
      <p class="eyebrow"><span class="filigree"></span>${piece.edit.title}</p>
      <h1 class="piece-title" id="piece-title">${piece.name}</h1>
      <p class="piece-desc">${piece.description}</p>

      <div class="piece-specs">
        <div>
          <span class="piece-spec-label">Metal</span>
          <span class="piece-spec-value">${piece.edit.metal}</span>
        </div>
        <div>
          <span class="piece-spec-label">Gemstones</span>
          <span class="piece-spec-value">${piece.edit.gems}</span>
        </div>
        <div>
          <span class="piece-spec-label">Category</span>
          <span class="piece-spec-value">${piece.type.charAt(0).toUpperCase() + piece.type.slice(1)}</span>
        </div>
        <div>
          <span class="piece-spec-label">Availability</span>
          <span class="piece-spec-value">Price on request</span>
        </div>
      </div>

      <div class="piece-actions">
        <button class="primary" id="piece-bag">${bag.has(piece.id) ? 'Added to bag' : 'Add to bag'}</button>
        <button class="secondary" id="piece-wish">${wishlist.has(piece.id) ? 'Saved in wishlist' : 'Save to wishlist'}</button>
        <a class="secondary" href="./index.html#charms">Design a charm bracelet</a>
      </div>
    </div>
  </section>

  <section class="piece-related" aria-labelledby="related-title">
    <h2 id="related-title">More from <em>${piece.edit.title}</em></h2>
    <div class="piece-related-grid">
      ${related.map(item => `
        <a class="related-card" href="./piece.html?id=${item.id}">
          <img src="${item.image}" alt="${item.name}" width="623" height="623" loading="lazy">
          <span class="related-card-title">${item.name}</span>
          <span class="related-card-type">${item.type}</span>
        </a>
      `).join('')}
    </div>
  </section>
`

const zoomBtn = document.getElementById('piece-zoom')
const zoomImg = zoomBtn.querySelector('img')
zoomBtn.addEventListener('click', event => {
  const zoomed = zoomBtn.getAttribute('aria-pressed') === 'true'
  if (!zoomed) {
    const rect = zoomBtn.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    zoomImg.style.transformOrigin = `${x}% ${y}%`
  }
  zoomBtn.setAttribute('aria-pressed', String(!zoomed))
})

const bagBtn = document.getElementById('piece-bag')
bagBtn.addEventListener('click', () => {
  if (bag.has(piece.id)) {
    bag.delete(piece.id)
    bagBtn.textContent = 'Add to bag'
  } else {
    bag.add(piece.id)
    bagBtn.textContent = 'Added to bag'
  }
  saveSet('bag', bag)
  syncBadges()
})

const wishBtn = document.getElementById('piece-wish')
wishBtn.addEventListener('click', () => {
  if (wishlist.has(piece.id)) {
    wishlist.delete(piece.id)
    wishBtn.textContent = 'Save to wishlist'
  } else {
    wishlist.add(piece.id)
    wishBtn.textContent = 'Saved in wishlist'
  }
  saveSet('wishlist', wishlist)
  syncBadges()
})
