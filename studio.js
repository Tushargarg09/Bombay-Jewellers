// The halo ring is made of a contoured band, a pierced basket and faceted stones.
// All coordinates are in units of the band's centreline radius.
(() => {
  'use strict'
  const tau = Math.PI * 2
  const { cos, sin, PI } = Math
  const section = document.querySelector('#studio')
  const canvas = section.querySelector('#ring')
  const still = section.querySelector('.still')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const gold = { yellow: [1, .72, .32], rose: [1, .59, .45], white: [.94, .94, .97] }
  const gems = { emerald: [.002, .53, .235], ruby: [.94, .004, .052], diamond: [1, 1, 1] }
  let metal = 'yellow', gem = 'emerald'

  function model() {
    const data = []
    const rotate = ([x,y,z], a) => [x*cos(a) + y*sin(a), y*cos(a) - x*sin(a), z]
    const move = (p, offset) => p.map((v,i) => v + offset[i])
    function vertex(p, normal, material = 0, local = [0,0,0], angle = 0) {
      data.push(...p, ...normal, material, ...local, angle)
    }
    function surface(uCount, vCount, sample) {
      for (let i = 0; i < uCount; ++i) {
        for (let j = 0; j < vCount; ++j) {
          const a = sample(i/uCount, j/vCount)
          const b = sample((i+1)/uCount, j/vCount)
          const c = sample((i+1)/uCount, (j+1)/vCount)
          const d = sample(i/uCount, (j+1)/vCount)
          for (const point of [a,b,c,c,d,a]) vertex(...point)
        }
      }
    }
    function bead(center, w, h = w, d = w) {
      surface(10, 7, (u,v) => {
        const a = tau*u, b = PI*(v-.5)
        const normal = [cos(b)*sin(a), sin(b), cos(b)*cos(a)]
        return [move(center,[normal[0]*w,normal[1]*h,normal[2]*d]),normal]
      })
    }
    function rim(radius, depth, y, thickness, rise) {
      surface(80, 12, (u,v) => {
        const a = tau*u, b = tau*v
        return [[(radius+thickness*cos(b))*cos(a), y+rise*sin(b), (depth+thickness*cos(b))*sin(a)],
          [cos(a)*cos(b)/thickness, sin(b)/rise, sin(a)*cos(b)/thickness]]
      })
    }
    function stone(center, radius, depth, angle, material = 1) {
      function facet(a,b,c) {
        const p = b.map((x,i) => x-a[i])
        const q = c.map((x,i) => x-a[i])
        const n = [p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]
        const sign = n[1]<0 ? -1 : 1
        const normal = rotate([sign*n[0],sign*n[1],sign*n[2]*radius/depth],angle)
        for (const local of [a,b,c]) {
          const point = [radius*local[0], radius*local[1], depth*local[2]]
          vertex(move(center,rotate(point,angle)),normal,material,local,angle)
        }
      }
      const point = (i,r,y) => [r*cos(i*tau/16), y, r*sin(i*tau/16)]
      for (let i=0;i<16;i++) {
        const j = i+1
        const top = point(i,.54,.36), next = point(j,.54,.36)
        const star = point(i+.5,.81,.201)
        const a = point(i,1,0), b = point(j,1,0)
        facet([0,.36,0],top,next)
        facet(top,next,star)
        facet(a,top,star)
        facet(b,next,star)
        facet(a,star,b)
        facet(a,b,[0,-.78,0])
      }
    }

    // A rounded rectangular cross-section and stone-set shoulders.
    const signedPow = (v, exponent) => Math.sign(v)*Math.pow(Math.abs(v),exponent)
    surface(156,32,(u,v) => {
      const a = tau*u, b = tau*v
      const width = .126-.026*cos(a)
      const r = 1+.091*signedPow(cos(b), .62)
      const normal = [0, signedPow(cos(b),1.38)/.091, signedPow(sin(b),1.38)/width]
      return [rotate([0,r,width*signedPow(sin(b),.62)],a), rotate(normal,a)]
    })
    for (const sign of [-1,1]) {
      for (let k=0;k<8;k++) {
        const a = sign*(.54+k*.157)
        stone(rotate([0,1.094,0],a), .082,.082,a)
        for (const z of [-.073,.073]) bead(rotate([0,1.094,z],a+sign*.078),.022)
      }
    }
    rim(.41,.51,.977,.042,.032)
    rim(.654,.78,1.182,.09,.045)
    rim(.663,.79,1.261,.109,.065)
    rim(.545,.665,1.337,.031,.035)
    for (let i=0;i<24;i++) {
      const a = i*tau/24, b = a+PI/24
      const size = .093+.008*cos(2*a)
      stone([.661*cos(a),1.318,.79*sin(a)],size,size,0)
      for (const r of [.605,.728]) bead([r*cos(b),1.324,(r+.13)*sin(b)],.024)
      if (i%2===0) bead([.53*cos(a),1.095,.65*sin(a)],.039,.14,.039)
    }
    stone([0,1.39,0],.537,.652,0,2)
    for (let i=0;i<4;i++) {
      const a = (i+.5)*PI/2
      bead([.526*cos(a),1.382,.645*sin(a)],.044,.088,.045)
    }
    return new Float32Array(data)
  }

  const vertexShader = `#version 300 es
    precision highp float;
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 normal;
    layout(location=2) in float material;
    layout(location=3) in vec3 local;
    layout(location=4) in float axis;
    uniform mat3 rotation;
    out vec3 N, P, L;
    flat out float kind, angle;
    void main() {
      P = rotation * (position-vec3(0.,.075,0.));
      N = rotation * normalize(normal);
      L = local;
      kind = material;
      angle = axis;
      gl_Position = vec4(P.xy*.622 - vec2(0.,.184), -P.z*.3, 1.);
    }`

  const fragmentShader = `#version 300 es
    precision highp float;
    in vec3 N, P, L;
    flat in float kind, angle;
    uniform mat3 rotation;
    uniform vec3 metal, gem;
    out vec4 color;
    float strip(float x,float width,float edge) {
      return 1. - smoothstep(width,width+edge,abs(x));
    }
    // Long softboxes and dark flags reflected in the polished metal.
    vec3 room(vec3 d) {
      float h = d.y + .27*d.z + .12*d.x;
      float light = .046 + .21*smoothstep(-.4,.8,h);
      light += strip(h-.48,.12,.14)*1.2 + strip(h+.63,.13,.22)*.81;
      light += strip(h-.1,.012,.036)*1.4 + strip(h+.28,.031,.055)*.42;
      light += strip(d.x-.25*d.y+.64,.08,.05)*1.35;
      light += strip(d.x-.44*d.z-.7,.04,.1)*1.05;
      light += strip(h+.848,.014,.033)*.84 + strip(h-.887,.023,.045)*1.32;
      light *= 1.-.59*strip(h-.48,.028,.035);
      light += 1.8*pow(max(0.,dot(d,normalize(vec3(.58,.74,.19)))),26.);
      light += 2.1*pow(max(0.,dot(d,normalize(vec3(-.2,-.72,.58)))),58.);
      return vec3(light) + vec3(.015,.028,.022);
    }
    // Follow the refracted ray into the stone and off the pavilion facets.
    vec3 bounce(inout vec3 p,vec3 ray) {
      float t = 30.;
      vec3 hit = vec3(0.,-1.,0.);
      for (int i=0;i<16;++i) {
        float a = (float(i)+.5)*.3926990817;
        vec3 n = vec3(.795*cos(a),-1.,.795*sin(a));
        float facing = dot(n,ray);
        if (facing <= .0001) continue;
        float next = (.78-dot(n,p))/facing;
        if (next>.001 && next<t) { t=next; hit=n; }
      }
      p += (t-.00001)*ray;
      return reflect(ray,normalize(hit));
    }
    vec3 jewel(vec3 n, vec3 eye) {
      mat3 basis = rotation*mat3(cos(angle),-sin(angle),0.,sin(angle),cos(angle),0.,0.,0.,1.);
      vec3 p = L*.998;
      vec3 ray = transpose(basis)*refract(-eye,n,.46);
      ray = bounce(p,ray);
      ray = bounce(p,ray);
      vec3 outRay = basis*ray;
      float light = .014 + .84*pow(room(outRay).r,1.31);
      vec3 tint = kind>1.5 ? gem : vec3(1.);
      vec3 glow = pow(tint,vec3(.88+.21*length(p-L))) * light;
      if(tint.g > .98) {
        glow *= .54;
        glow += vec3(.063,.075,.09) + (.08+.07*cos(29.*outRay.z))*cos(37.*outRay.y+vec3(0.,2.,4.));
      }
      float surface = room(reflect(-eye,n)).x;
      float fresnel = .024+.5*pow(max(0.,1.-abs(dot(eye,n))),4.);
      return glow + vec3(fresnel*surface + .45*smoothstep(1.85,2.65,surface));
    }
    void main() {
      vec3 eye = normalize(vec3(0.,0.,6.)-P);
      vec3 n = normalize(N);
      if (dot(eye,n)<0.) n = -n;
      vec3 col;
      if (kind<.5) {
        vec3 reflection = room(reflect(-eye,n));
        float contrast = smoothstep(.03,1.9,reflection.x);
        col = .79*reflection*pow(metal,vec3(1.65-contrast))+.027*metal;
        col += .29*max(vec3(0.),reflection-1.46);
        col *= 1.-.35*smoothstep(.25,1.,-P.z);
      } else {
        col = jewel(n,eye);
      }
      color = vec4(pow(max(vec3(.005),col),vec3(.74)),1.);
    }`

  function ringRotation(degrees) {
    const a = .53 + degrees*PI/180, b = .74, c = -.42
    const transform = (x,y,z) => {
      const u = x*cos(a)+z*sin(a)
      const v = z*cos(a)-x*sin(a)
      const w = y*cos(b)-v*sin(b)
      return [u*cos(c)-w*sin(c),w*cos(c)+u*sin(c),v*cos(b)+y*sin(b)]
    }
    return [...transform(1,0,0),...transform(0,1,0),...transform(0,0,1)]
  }

  function renderer(gl) {
    const program = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER,vertexShader], [gl.FRAGMENT_SHADER,fragmentShader]]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    const vertices = model()
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
    let offset = 0
    const sizes = [3,3,1,3,1]
    sizes.forEach((size,i) => {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i,size,gl.FLOAT,false,44,offset)
      offset += 4*size
    })
    const uniform = name => gl.getUniformLocation(program,name)
    const rotation = uniform('rotation'), finish = uniform('metal'), centre = uniform('gem')
    gl.enable(gl.DEPTH_TEST)
    return degrees => {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniformMatrix3fv(rotation,false,ringRotation(degrees))
      gl.uniform3fv(finish,gold[metal])
      gl.uniform3fv(centre,gems[gem])
      gl.drawArrays(gl.TRIANGLES,0,vertices.length/11)
    }
  }

  let draw, angle = 0, frame = 0, drag
  function show(degrees) {
    angle = degrees
    draw?.(angle)
    canvas.setAttribute('aria-valuenow',Math.round((degrees%360+360)%360))
  }
  function turn(to, duration=540) {
    cancelAnimationFrame(frame)
    if (reduce.matches || !draw) return show(to)
    const start = performance.now(), from = angle
    const step = now => {
      const t = Math.max(0,Math.min(1,(now-start)/duration))
      show(from+(to-from)*(1-(1-t)**3))
      if (t<1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  }
  function preview() {
    still.alt = gem.charAt(0).toUpperCase()+gem.slice(1)+' halo ring in '+metal+' gold'
    canvas.setAttribute('aria-label',still.alt+' rotation')
    if (!draw) still.src = './assets/rings/'+gem+'-'+metal+'.webp'
    for (const button of section.querySelectorAll('.swatches button')) {
      const active = button.dataset.metal === metal || button.dataset.gem === gem
      button.setAttribute('aria-pressed',active)
    }
    show(angle)
  }
  function init() {
    try {
      const gl = canvas.getContext('webgl2', { alpha:true, antialias:true })
      if (gl) draw = renderer(gl)
    } catch (error) { console.warn('Using static ring preview', error) }
    canvas.hidden = !draw
    section.querySelector('.turn').hidden = !draw
    still.hidden = !!draw
    preview()
    if (draw && !reduce.matches) {
      show(-59)
      turn(0,1650)
    }
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    cancelAnimationFrame(frame)
    draw = null
    canvas.hidden = section.querySelector('.turn').hidden = true
    still.hidden = false
    preview()
  })
  canvas.addEventListener('webglcontextrestored',init)
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect()
        init()
      }
    }, { rootMargin:'350px' })
    observer.observe(section)
  } else init()

  reduce.addEventListener('change', () => {
    if (reduce.matches) cancelAnimationFrame(frame)
  })
  canvas.addEventListener('pointerdown',event => {
    if (!event.isPrimary || event.button!==0) return
    cancelAnimationFrame(frame)
    canvas.setPointerCapture(event.pointerId)
    drag = { x:event.clientX, from:angle, width:canvas.offsetWidth }
  })
  canvas.addEventListener('pointermove', event => {
    if (!drag || !event.isPrimary) return
    cancelAnimationFrame(frame)
    const target = drag.from + (event.clientX-drag.x)*330/drag.width
    frame = requestAnimationFrame(() => show(target))
  })
  canvas.addEventListener('lostpointercapture',() => { drag = null })
  canvas.addEventListener('keydown',event => {
    const keys = {ArrowRight:15,ArrowUp:15,ArrowDown:-15,ArrowLeft:-15,Home:-angle,End:360-angle}
    if (Object.hasOwn(keys,event.key)) {
      event.preventDefault()
      turn(angle + keys[event.key],200)
    }
  })
  function choose(button) {
    if (button.getAttribute('aria-pressed') === 'true') return
    if (button.dataset.metal) metal = button.dataset.metal
    if (button.dataset.gem) gem = button.dataset.gem
    preview()
    if (!reduce.matches) {
      if (draw) {
        const start = angle
        show(start-13)
        turn(start)
      }
      section.querySelector('.model').animate([
        {filter:'brightness(1)'},{filter:'brightness(1.45)'},{filter:'brightness(1)'}
      ],{duration:520})
    }
  }
  // Some mobile browsers suppress the first click after a horizontal fling.
  // Require the finger to finish on the same swatch, and ignore a duplicate click.
  section.addEventListener('pointerup',event => {
    const button = event.target.closest('.swatches button')
    if (event.pointerType !== 'touch' || !event.isPrimary || !button) return
    if (button.contains(document.elementFromPoint(event.clientX,event.clientY))) choose(button)
  })
  section.addEventListener('click',event => {
    const button = event.target.closest('button')
    if (!button) return
    if (button.dataset.turn) turn(angle + Number(button.dataset.turn)*45)
    else if (button.id === 'ring-enquiry') section.dispatchEvent(new CustomEvent('ring-request',{detail:still.alt}))
    else if (button.matches('.swatches button')) choose(button)
  })
})()
