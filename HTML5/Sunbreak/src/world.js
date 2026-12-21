import { asset } from './asset.js'
import * as T from 'three'
import { routes, path, clamp, tokens, ramps, landmarks } from './race.js'
import { texture, mesh, surface, basic, combine, makeCar, paints } from './car.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const PI = Math.PI,
  { sin, cos, abs, max, min } = Math
function rng(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
function asphalt() {
  let rand = rng(444)
  let map = texture(1024, 2048, (c, w, h) => {
    let img = c.createImageData(w, h)
    for (let x = 0; x < w; x++) {
      let base =
        74 + rand() * 3 + sin(x * 0.3) * 1.5 + 6 * cos(x * 0.037) + 15 * (Math.abs(x - 512) / 512) ** 6
      for (let y = 0; y < h; y++) {
        let p = (y * w + x) * 4,
          v = base + rand() * 27 - 15 + sin(0.06 * y + x * 0.013) * 1.8
        img.data.set([v - 5, v - 1, v + 5, 255], p)
      }
    }
    c.putImageData(img, 0, 0)
    for (let i = 0; i < 3600; i++) {
      let x = rand() * w,
        y = rand() * h
      c.fillStyle = 'rgba(18,16,20,' + rand() * 0.19 + ')'
      c.fillRect(x, y, rand() * 2, rand() * 47)
    }
    c.fillStyle = '#eee9ce'
    for (let x of [67, 945]) c.fillRect(x, 0, 12, h)
    for (let y = 0; y < h; y += 512) {
      c.fillRect(506, y, 12, 242)
    }
    for (let x of [0, 992])
      for (let y = 0; y < h; y += 128) {
        c.fillStyle = y % 256 ? '#f55034' : '#e9e7d4'
        c.fillRect(x, y, 32, 128)
      }
    for (let y = 0; y < h; y += 64)
      for (let x of [35, 970]) {
        c.fillStyle = '#292c34'
        c.fillRect(x, y, 18, 6)
      }
  })
  map.wrapT = T.RepeatWrapping
  map.anisotropy = 8
  return new T.MeshPhongMaterial({
    map,
    side: T.DoubleSide,
    color: 0xe7e4ea,
    specular: 0x101016,
    shininess: 8,
  })
}
function banner(word, background, fg) {
  const map = texture(1024, 128, (c, w, h) => {
    c.fillStyle = background
    c.fillRect(0, 0, w, h)
    c.fillStyle = fg
    c.font = 'italic 900 106px Display, sans-serif'
    c.textAlign = 'center'
    c.fillText(word, w * 0.5, 104)
    for (let x of [0, 805])
      for (let i = 0; i < 6; i++) {
        c.fillStyle = fg
        c.beginPath()
        let l = x + 36 * i
        c.moveTo(l, 0)
        c.lineTo(l + 20, 0)
        c.lineTo(l + 57, 64)
        c.lineTo(l + 20, 128)
        c.lineTo(l, 128)
        c.lineTo(l + 37, 64)
        c.fill()
      }
  })
  return new T.MeshBasicMaterial({ map, side: T.DoubleSide })
}
function palmGeo() {
  const parts = []
  function add(g, color) {
    if (g.index) g = g.toNonIndexed()
    g.deleteAttribute('uv')
    let a = [],
      c = new T.Color(color)
    for (let j = 0; j < g.attributes.position.count; j++) a.push(c.r, c.g, c.b)
    g.setAttribute('color', new T.Float32BufferAttribute(a, 3))
    parts.push(g)
  }
  for (let i = 0; i < 6; i++) {
    const g = new T.CylinderGeometry(0.125 + 0.018 * (5 - i), 0.15 + 0.018 * (5 - i), 1.06, 7)
    g.rotateZ(-0.036 * i)
    g.translate(0.018 * i * i + 0.018 * i, i + 0.5, 0)
    add(g, i % 2 ? 0x896045 : 0x755044)
  }
  const random = rng(42)
  for (let i = 0; i < 14; i++) {
    let a = i * 2.399,
      up = i / 14,
      l = 3.5 - up * 1.35
    const pt = (t, d) => [
      0.65 + cos(a) * t * l + sin(a) * d,
      6 + sin(t * 2.65) * (0.76 + up) + t * (2.9 * up - 1.67) - abs(d) * 0.69,
      sin(a) * t * l - cos(a) * d,
    ]
    const rows = []
    for (let j = 0; j <= 14; j++) {
      let t = j / 14,
        w = (j % 2 ? 0.45 : 0.32) * sin(PI * t) ** 0.63
      rows.push([pt(t + 0.06, w), pt(t, 0), pt(t + 0.09, -w)])
    }
    add(surface(rows), new T.Color().setHSL(0.24 + random() * 0.06, 0.48, 0.197 + up * 0.17))
  }
  return mergeGeometries(parts)
}
function roadStrip(parent, fn, from, to, left, right, mat, step = 2) {
  let rows = [],
    uv = []
  for (let s = from; s <= to; s += step) {
    rows.push(
      [left, right].map((off, j) => {
        let [d, h] = typeof off === 'function' ? off(s) : off
        let p = fn(s, d, h)
        uv.push(j, s / 32)
        return [p.x, p.y, p.z]
      }),
    )
  }
  let g = surface(rows)
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  return mesh(parent, g, mat)
}
function inst(group, g, m, items) {
  if (!items.length) return
  const o = new T.InstancedMesh(g, m, items.length),
    d = new T.Object3D()
  for (let [i, [p, w, h, l, a = 0, color, rx = 0, rz = 0]] of items.entries()) {
    d.position.set(p.x, p.y, p.z)
    d.scale.set(w, h, l)
    d.rotation.set(rx, a, rz, 'YXZ')
    d.updateMatrix()
    o.setMatrixAt(i, d.matrix)
    if (color) o.setColorAt(i, new T.Color(color))
  }
  o.computeBoundingSphere()
  group.add(o)
}
function environment(i, scene) {
  const fn = path(i),
    route = routes[i],
    rand = rng(378 + i * 123)
  const group = new T.Group()
  scene.add(group)
  const road = asphalt(),
    white = basic('#f1eee1'),
    dark = basic('#202634'),
    lime = basic('#d8ff32')
  const sand = new T.MeshLambertMaterial({ color: [0xd4a764, 0xc87644, 0x64754c][i], side: T.DoubleSide })
  const rock = new T.MeshLambertMaterial({ flatShading: true }),
    leaf = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const box = new T.BoxGeometry(),
    stone = new T.DodecahedronGeometry(1, 0),
    palm = palmGeo()
  const bushes = new T.IcosahedronGeometry(1, 0),
    postMat = new T.MeshLambertMaterial()
  const banners = [
    banner('SUNBREAK', '#d8ff32', '#131828'),
    banner('FINISH', '#ffffff', '#101926'),
    banner('CHARGE', '#101926', '#6fffe1'),
  ]
  const rail = new T.MeshLambertMaterial({ color: 0xc6ced1, side: T.DoubleSide })
  const chevron = new T.MeshBasicMaterial({
    map: texture(128, 128, (c) => {
      c.fillStyle = '#111629'
      c.fillRect(0, 0, 128, 128)
      c.fillStyle = '#daff37'
      c.beginPath()
      c.moveTo(8, 0)
      c.lineTo(65, 0)
      c.lineTo(122, 64)
      c.lineTo(65, 128)
      c.lineTo(8, 128)
      c.lineTo(65, 64)
      c.fill()
    }),
    side: T.DoubleSide,
  })
  let chunks = [],
    spinners = []
  const palette = [
    [0xc78a60, 0xe2ad78, 0xad7653, 0xde9765],
    [0xbc6241, 0xeb975f, 0xc06744, 0x9b4732],
    [0x6e6471, 0x867278, 0x525564, 0xa98c78],
  ][i]
  for (let start = -120; start < route.length + 360; start += 160) {
    const chunk = new T.Group()
    chunks.push({ start, chunk })
    group.add(chunk)
    let end = start + 160,
      rocks = [],
      trees = [],
      shrubs = [],
      posts = [],
      signs = [],
      shadows = []
    roadStrip(chunk, fn, start, end, [-8, 0], [8, 0], road)
    for (let side of [-1, 1]) {
      const coast = side === -1 && i !== 1
      roadStrip(chunk, fn, start, end, [8 * side, -0.015], [side * 12, -0.08], sand)
      roadStrip(
        chunk,
        fn,
        start,
        end,
        [12 * side, -0.08],
        (s) => [side * 24, coast ? -21 : 4 + 2 * sin(s * 0.06)],
        sand,
      )
      roadStrip(chunk, fn, start, end, [side * 8.45, 0.52], [side * 8.45, 0.78], rail)
      roadStrip(chunk, fn, start, end, [side * 8.45, 0.78], [side * 8.65, 0.78], white)
      for (let s = start; s < end; s += 4) {
        let p = fn(s, side * 8.56, 0.38)
        posts.push([p, 0.14, 0.85, 0.18, -p.a, s % 16 === 0 ? 0xfaf4ec : 0x485263])
        if (s % 16 === 0) posts.push([fn(s, side * 8.53, 0.95), 0.17, 0.4, 0.18, -p.a, 0xff6138])
        if (s % 12 === 0 && p.k * side < -0.0048) {
          signs.push([
            fn(s, side * 8.53, 1.67),
            1.44,
            1.44,
            0.08,
            -p.a - side * 0.51,
            undefined,
            0,
            side === 1 ? PI : 0,
          ])
        }
        if (!coast && s % 8 === 0) {
          let h = 4 + rand() * 5 + 5 * cos(s * 0.031) + i * 1.8
          rocks.push([
            fn(s, side * (18 + rand() * 4), 0.5),
            5 + rand() * 3,
            max(3, h),
            6 + rand() * 4,
            -p.a,
            palette[(s / 8) & 3],
            0.08,
            side * 0.1,
          ])
          if (s % 24 === 0)
            rocks.push([fn(s, side * (38 + rand() * 14), -3), 16, 14 + rand() * 29, 21, rand(), palette[1]])
        }
        if (rand() < 0.57) {
          const b = rand() + 0.38
          shrubs.push([
            fn(s, side * (9.6 + rand() * 2), 0.33),
            1.4 * b,
            0.85 * b,
            b,
            rand(),
            rand() < 0.5 ? 0x6f8838 : 0x465a2a,
          ])
        }
        if (((s % 16 === 0 && rand() < 0.64) || s === 16 || s === -16) && i !== 1) {
          const size = 0.76 + rand() * 0.93,
            loc = fn(s, side * (9.9 + rand() * 1.5), -0.18)
          if (i === 0) trees.push([loc, size, size, size, s * 0.37, undefined, 0, side * 0.07])
          else
            for (let j = 0; j < 3; j++)
              shrubs.push([
                fn(s, side * 10.6, size * (2 + j * 1.4)),
                size * (1.86 - 0.37 * j),
                size * 2.58,
                size * (1.86 - 0.37 * j),
                rand(),
                [0x123f3a, 0x21574b, 0x367459][j],
              ])
        }
        if (coast && s % 40 === 0 && rand() < 0.6)
          rocks.push([
            fn(s, -47 - rand() * 38, -12),
            10 + rand() * 8,
            9 + rand() * 14,
            13,
            rand(),
            palette[2],
          ])
      }
    }
    inst(chunk, stone, rock, rocks)
    inst(chunk, palm, leaf, trees)
    inst(chunk, bushes, rock, shrubs)
    inst(chunk, box, postMat, posts)
    inst(chunk, box, chevron, signs)
  }
  const local = (s, d = 0, h = 0) => {
    const obj = new T.Group(),
      p = fn(s, d, h)
    obj.position.set(p.x, p.y, p.z)
    obj.rotation.order = 'YXZ'
    obj.rotation.y = -p.a
    obj.rotation.x = Math.atan(p.grade)
    group.add(obj)
    return obj
  }
  const cube = (o, m, x, y, z, w, h, d) => {
    const b = mesh(o, box, m, x, y, z)
    b.scale.set(w, h, d)
    return b
  }
  for (let s = 0; s <= route.length; s += 600) {
    let o = local(s === 0 ? -12 : s),
      finish = s === route.length
    for (let k of [-1, 1]) {
      cube(o, dark, k * 8.66, 3.5, 0, 0.88, 7, 1.1)
      cube(o, lime, k * 8.66, 3, 0.575, 0.49, 5, 0.08)
      for (let j = 0; j < 5; j++) {
        const flag = local((s || 4) + (finish ? -1 : 1) * (j * 10 + 6), k * 8.92)
        cube(flag, dark, 0, 2.7, 0, 0.085, 5.4, 0.085)
        cube(flag, j % 2 ? lime : dark, k * 0.465, 3.6, 0, 0.9, 3.66, 0.06)
        cube(flag, j % 2 ? dark : lime, k * 0.465, 4.4, 0.042, 0.9, 0.36, 0.02).rotation.z = 0.24 * k
      }
    }
    cube(o, dark, 0, 6.8, 0, 18.2, 2.24, 0.8)
    mesh(o, new T.PlaneGeometry(17.99, 2.18), banners[finish ? 1 : s ? 2 : 0], 0, 6.82, 0.42)
    if (finish)
      for (let j = 0; j < 32; j++)
        cube(o, j % 2 ? white : dark, (j % 16) - 7.5, 0.032, Math.floor(j / 16), 1, 0.018, 1)
  }
  for (let s = 260; s < route.length; s += i === 1 ? 360 : 900) {
    const o = local(s),
      mat = new T.MeshLambertMaterial({ color: palette[0], flatShading: true })
    for (let k of [-1, 1])
      for (let j = 0; j < 5; j++) {
        let b = mesh(o, stone, mat, k * (14.4 - j * 0.5), j * 3.2 - 1, 0)
        b.scale.set(5.3, 5.8, 7 + rand() * 2)
        b.rotation.z = k * 0.21
      }
    let b = mesh(o, stone, mat, 0, 15, 0)
    b.scale.set(15, 4.9, 6)
  }
  for (let s = 92; s < route.length + 120; s += 270) {
    const o = local(s, i === 1 ? -32 : 32, -8)
    o.rotation.y += 0.6
    mesh(o, new T.CylinderGeometry(0.45, 1.36, 33, 9), white, 0, 16.5, 0)
    const blades = new T.Group()
    o.add(blades)
    blades.position.set(0, 33, 1.4)
    spinners.push(blades)
    mesh(blades, new T.SphereGeometry(1.25, 10, 6), white)
    for (let n = 0; n < 3; n++) {
      let angle = (n * PI * 2) / 3
      let b = mesh(
        blades,
        new T.CylinderGeometry(0.115, 0.83, 15, 5),
        white,
        -sin(angle) * 7.8,
        cos(angle) * 7.8,
        0,
      )
      b.rotation.z = angle
    }
    combine(blades)
  }
  // Distant coast silhouettes beyond the driveable ribbon.
  let hills = []
  for (let s = -160; s <= route.length + 600; s += 70)
    for (let k of [-1, 1]) {
      hills.push([
        fn(s, k * (170 + rand() * 135), -45),
        104,
        52 + rand() * (k === -1 ? 50 : 128),
        115,
        rand(),
        i === 2 ? 0x736782 : 0x907e79,
      ])
    }
  inst(group, stone, rock, hills)
  const seaMap = texture(256, 256, (c, w, h) => {
    c.fillStyle = '#208e9c'
    c.fillRect(0, 0, w, h)
    for (let n = 0; n < 740; n++) {
      c.fillStyle = 'rgba(184,255,245,' + rand() * 0.39 + ')'
      c.fillRect(rand() * w, rand() * h, rand() * 22, rand() * 1.2)
    }
  })
  seaMap.wrapS = seaMap.wrapT = T.RepeatWrapping
  seaMap.repeat.set(120, 300)
  const sea = mesh(
    group,
    new T.PlaneGeometry(12000, 12000),
    new T.MeshBasicMaterial({ map: seaMap }),
    0,
    0,
    -2000,
  )
  sea.rotation.x = -PI / 2
  return {
    group,
    update(s, t) {
      for (const o of spinners) o.rotation.z = t * 0.44
      for (let { start, chunk } of chunks) chunk.visible = start + 160 > s - 58 && start < s + 470
      seaMap.offset.x = t * 0.009
    },
  }
}
export async function createWorld(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(57, 1, 0.075, 770)
  const skyTex = await new T.TextureLoader().loadAsync(asset('sky.jpg'))
  skyTex.colorSpace = T.SRGBColorSpace
  skyTex.wrapS = T.MirroredRepeatWrapping
  const sky = mesh(
    scene,
    new T.SphereGeometry(680, 64, 32),
    new T.ShaderMaterial({
      uniforms: {
        sky: { value: skyTex },
        tint: { value: new T.Color(0xffffff) },
        sun: { value: new T.Vector3(-0.36, 0.2, -1).normalize() },
      },
      vertexShader:
        'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D sky;uniform vec3 tint,sun;varying vec3 v;
  void main(){
   vec3 d=normalize(v);float u=atan(d.x,-d.z)/3.141593+.61;
   vec3 c=texture2D(sky,vec2(u,clamp(.036+d.y*1.37,.016,.99))).rgb;
   c=mix(vec3(.99,.755,.56),c*1.36,smoothstep(-.035,.16,d.y))*tint;
   float r=length(d-sun);
   c+=vec3(1.,.62,.22)*(.026/(r+.015)+.33*exp(-r*7.)+1.4*(1.-smoothstep(.041,.043,r)));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`,
      side: T.BackSide,
      depthWrite: false,
    }),
  )
  sky.renderOrder = -5
  const env = texture(1024, 512, (c, w, h) => {
    c.drawImage(skyTex.image, 0, 0, w, h * 0.54)
    c.fillStyle = '#1b2530'
    c.fillRect(0, h * 0.54, w, h * 0.46)
    c.fillStyle = '#ffeecb'
    c.fillRect(0, 232, w, 20)
    for (let j = 0; j < 5; j++) {
      c.fillStyle = '#caf1ff66'
      c.filter = 'blur(24px)'
      c.fillRect(180 * j, 105, 65, 106)
    }
  })
  env.mapping = T.EquirectangularReflectionMapping
  const hemi = new T.HemisphereLight(0xfffaff, 0xd5beae, 1.65),
    sun = new T.DirectionalLight(0xffe4ba, 2.19)
  sun.position.set(-54, 72, -30)
  scene.add(hemi, sun, sun.target)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  Object.assign(sun.shadow.camera, { left: -35, right: 35, top: 35, bottom: -35, near: 2, far: 180 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.00022
  sun.shadow.normalBias = 0.023
  const hero = makeCar(env, paints[0]),
    bots = paints.slice(1).map((c) => makeCar(env, c, false))
  scene.add(hero.root, ...bots.map((b) => b.root))
  hero.root.traverse((o) => {
    if (o.isMesh && !o.material.transparent) o.castShadow = true
  })
  const jetMat = new T.MeshBasicMaterial({
    color: 0x8effff,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const jets = [-1, 1].map((k) => {
    const j = mesh(hero.body, new T.ConeGeometry(0.126, 1, 9), jetMat, k * 0.685, 0.28, 2.74)
    j.rotation.x = PI / 2
    return j
  })
  const fxTex = texture(64, 64, (c) => {
    let g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'white')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  })
  const smoke = Array.from({ length: 30 }, () => {
    let p = new T.Sprite(new T.SpriteMaterial({ map: fxTex, transparent: true, depthWrite: false }))
    p.visible = false
    scene.add(p)
    return p
  })
  let current = -1,
    terrain,
    scale = 1,
    focus = new T.Vector3(),
    clock = 0,
    nextSmoke = 0
  let preset = 'auto',
    autoLimit = 1920,
    slowFrames = 0,
    boostFov = 0
  function resize(quality = 'auto') {
    let w = innerWidth,
      h = innerHeight
    preset = quality
    renderer.shadowMap.enabled = quality !== 'eco' && (quality !== 'auto' || autoLimit > 960)
    camera.aspect = w / h
    const cap = quality === '4k' ? 3840 : quality === 'eco' ? 960 : autoLimit
    scale = quality === '4k' ? min(3840 / w, 2160 / h) : min(devicePixelRatio, cap / max(w, h))
    renderer.setSize(Math.round(w * scale), Math.round(h * scale), false)
    camera.updateProjectionMatrix()
  }
  function select(i) {
    if (current === i) return
    if (terrain) {
      scene.remove(terrain.group)
      const seen = new Set()
      terrain.group.traverse((o) => {
        for (let res of [o.isInstancedMesh ? o : null, o.geometry, o.material?.map, o.material])
          if (res && !seen.has(res)) {
            seen.add(res)
            res.dispose()
          }
      })
    }
    current = i
    terrain = i === 3 ? createIsland(scene) : environment(i, scene)
    terrain.group.traverse((o) => {
      if (o.isMesh) {
        o.receiveShadow = !!o.material.isMeshPhongMaterial || !!o.material.isMeshLambertMaterial
        o.castShadow =
          !o.material.isMeshPhongMaterial && !o.material.map && o.geometry.type !== 'BufferGeometry'
        if (o.isInstancedMesh) o.castShadow = true
      }
    })
    scene.fog = new T.FogExp2([0xffdebd, 0xffcd97, 0xe9bde2, 0xffdfb6][i], 0.0044)
    sky.material.uniforms.tint.value.set([0xffffff, 0xffcfac, 0xd3acff, 0xffffff][i])
    sun.color.set([0xffe4ba, 0xffd09a, 0xffb5a8, 0xffe6bd][i])
    hemi.color.set([0xfffaff, 0xfff9f2, 0xd0bbee, 0xfffaff][i])
    for (let p of smoke) p.visible = false
  }
  function place(car, p, delta = 0) {
    car.root.position.set(p.x, p.y + 0.017, p.z)
    car.root.rotation.set(Math.atan(p.grade), -p.a - delta, 0, 'YXZ')
  }
  function draw(r, menu, dt, view = 0) {
    clock += dt
    if (preset === 'auto' && !menu && dt > 0) {
      slowFrames = dt > 0.043 ? slowFrames + 1 : max(0, slowFrames - 2)
      if (slowFrames > 18 && autoLimit > 800) {
        slowFrames = 0
        autoLimit = autoLimit === 1920 ? 1366 : autoLimit === 1366 ? 960 : 800
        resize()
      }
    }
    boostFov += ((r.boosting ? 5 : 0) - boostFov) * (1 - Math.exp(-dt * 9))
    const s = menu ? 138 : r.s,
      x = menu || r.roam ? 0 : r.x,
      f = r.path,
      p = f(s, x)
    terrain.update(s, clock, r)
    const center = f(s + (menu ? 3 : 16))
    sun.target.position.set(center.x, center.y, center.z)
    sun.position.set(center.x - 62, center.y + 50, center.z - 32)
    const yaw = menu ? 0 : r.steer * (0.075 + r.drift * 0.27) + r.vx * 0.006
    place(hero, p, yaw)
    hero.body.rotation.z = menu ? 0 : r.steer * r.v * 0.00072
    hero.red.color.set(!menu && r.brake ? 0xffa083 : 0xff1134)
    for (let j of jets) {
      j.visible = !menu && r.boosting
      j.scale.y = 0.89 + sin(clock * 58) * 0.25
    }
    for (let wheel of hero.wheels) wheel.rotation.x -= menu ? 0 : (r.v * dt) / 0.37
    for (let [i, bot] of bots.entries()) {
      let b = r.cars[i]
      bot.root.visible = !!(!menu && b && b.s - s > -8 && b.s - s < 300)
      if (bot.root.visible) place(bot, f(b.s, b.x))
    }
    const aspect = camera.aspect
    if (menu) {
      const portrait = aspect < 1.06
      const offset = 0.32 * sin(clock * 0.23)
      let q = f(
        s - (portrait ? 6.85 : 6.68) + offset,
        portrait ? 4.45 : 4.86,
        1.35 + 0.15 * cos(clock * 0.28),
      )
      camera.position.set(q.x, q.y, q.z)
      let target = f(s, portrait ? 0 : aspect > 1.95 ? -2.86 : -2.44, portrait ? 0.7 : 1.19)
      focus.set(target.x, target.y, target.z)
      camera.fov = portrait ? max(45, (2 * Math.atan(3.18 / (8 * aspect)) * 180) / PI) : max(27, 58 / aspect)
    } else {
      const far = view === 1,
        bumper = view === 2
      let behind = bumper ? -2.22 : (far ? 9.35 : 6.35) + max(0, 0.88 - aspect) * 4
      let q = f(s - behind, x * (bumper ? 1 : 0.965), bumper ? 0.93 : far ? 3.95 : 2.58)
      if (r.roam && r.ground > 0) q.y -= min(1.25, r.ground * 0.29)
      const shake = r.hit > 0 ? sin(clock * 131) * r.hit * 0.105 : 0
      camera.position.set(q.x + shake, q.y + shake, q.z)
      let target = f(
        s + (bumper ? 22 : far ? 10 : 8),
        x * 0.84 + (bumper ? yaw * 4 : yaw * 1.6),
        bumper ? 0.84 : far ? 1.06 : 0.82,
      )
      focus.set(target.x, target.y, target.z)
      camera.fov =
        (bumper ? 69 : far ? 60 : 54) + min(17, max(0, (1.27 - aspect) * 20)) + r.v * 0.09 + boostFov
      if (
        dt > 0 &&
        (!r.roam || r.y < 0.2) &&
        (r.drift > 0.35 || r.hit > 0.29 || (abs(x) > 6.55 && r.v > 8))
      ) {
        let puff = smoke[nextSmoke++ % smoke.length],
          a = f(s - 1.49, x + (nextSmoke % 2 ? 0.94 : -0.94), 0.28)
        puff.position.set(a.x, a.y, a.z)
        puff.visible = true
        puff.material.opacity = 0.65
        puff.scale.setScalar(0.85)
      }
    }
    for (let o of smoke)
      if (o.visible) {
        o.material.opacity -= dt * 0.82
        o.position.y += dt * 0.91
        o.scale.addScalar(dt * 2.8)
        if (o.material.opacity <= 0 || menu) o.visible = false
      }
    sky.position.copy(camera.position)
    camera.lookAt(focus)
    camera.rotateZ(menu ? -0.018 : -yaw * 0.078)
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  return { draw, resize, select, paint: (n) => hero.paint.color.set(paints[n]), renderer }
}
function createIsland(scene) {
  const group = new T.Group()
  scene.add(group)
  const sand = new T.MeshLambertMaterial({ color: 0xe9ba78 }),
    rock = new T.MeshLambertMaterial({ flatShading: true }),
    road = asphalt(),
    random = rng(711)
  const flat = (mat, x, y, z, w, d) => {
    let o = mesh(group, new T.PlaneGeometry(w, d), mat, x, y, z)
    o.rotation.x = -PI / 2
    return o
  }
  flat(basic(0x1ba5b8), 0, -0.7, 0, 3000, 3000)
  flat(sand, 0, -0.036, 0, 652, 652)
  const grass = texture(256, 256, (c, w, h) => {
    c.fillStyle = '#8aa34b'
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 7200; j++) {
      c.fillStyle = random() < 0.5 ? '#58743444' : '#efdc6433'
      c.fillRect(random() * w, random() * h, 2, 2)
    }
  })
  grass.wrapS = grass.wrapT = T.RepeatWrapping
  grass.repeat.set(18, 18)
  flat(new T.MeshLambertMaterial({ map: grass }), 0, -0.018, 0, 544, 544)
  const asphaltAt = (t, d, h) => ({ x: t, y: h, z: d })
  const cross = (t, d, h) => ({ x: d, y: h, z: t })
  for (let d of [-240, 0, 240]) {
    roadStrip(group, asphaltAt, -310, 310, [d - 8, 0.003], [d + 8, 0.003], road, 10)
    for (let [lo, hi] of [
      [-310, -248],
      [-232, -8],
      [8, 232],
      [248, 310],
    ])
      roadStrip(group, cross, lo, hi, [d - 8, 0.003], [d + 8, 0.003], road, 2)
  }
  let trees = [],
    hills = [],
    beach = []
  for (let j = 0; j < 160; j++) {
    let a = random() * PI * 2,
      r = 420 + random() * 130
    hills.push([{ x: r * cos(a), z: r * sin(a), y: -22 }, 65, 25 + random() * 76, 58, a, 0xb67858])
  }
  for (let k of [-1, 1])
    for (let j = -315; j < 320; j += 17) {
      for (let side of [0, 1]) {
        const x = side ? j : k * 324,
          z = side ? k * 324 : j,
          v = 0.68 + random()
        trees.push([{ x, z, y: -0.15 }, v, v, v, random() * 6])
        beach.push([{ x, z, y: 0 }, 4, 2 + random() * 3, 4, j, 0xc6865c])
      }
    }
  for (let [x, z, size] of landmarks) {
    const v = 0.9 + random() * 0.68
    if (size < 2) trees.push([{ x, y: 0, z }, v, v, v, random() * 6])
    else
      beach.push([
        { x, z, y: -1.5 },
        size,
        size * 1.35,
        size,
        random() * 6,
        random() < 0.5 ? 0xb67456 : 0xcf8153,
      ])
  }
  const flowerGeo = new T.ConeGeometry(0.21, 0.81, 4)
  const tufts = []
  for (let i = 0; i < 1400; i++) {
    const x = random() * 536 - 268,
      z = random() * 536 - 268
    if ([0, 240, -240].some((d) => abs(d - x) < 9 || abs(d - z) < 9)) continue
    let v = random() * 0.64 + 0.54
    for (let j = 0; j < 3; j++)
      tufts.push([
        { x: x + j * 0.33, y: 0.18, z: z + j * 0.15 },
        v,
        v,
        v,
        random() * 6,
        random() > 0.6 ? 0xefbe49 : 0x628637,
        random() * 0.5,
        (1 - j) * 0.5,
      ])
  }
  inst(group, flowerGeo, rock, tufts)
  inst(group, palmGeo(), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), trees)
  inst(group, new T.DodecahedronGeometry(), rock, hills.concat(beach))
  const yellow = basic(0xdaff3f),
    black = basic(0x161929),
    aqua = basic(0x45fede)
  for (let x of [-240, 0, 240])
    for (let z of [-240, 0, 240]) {
      for (let k of [-1, 1])
        for (let j of [-1, 1]) {
          const v = x * k + z * j
          mesh(group, new T.CylinderGeometry(0.095, 0.095, 8.6, 5), black, x + 10 * k, 4.3, z + 10 * j)
          mesh(
            group,
            new T.BoxGeometry(1.54, 5.6, 0.14),
            v > 0 ? yellow : aqua,
            x + 10 * k + 0.8 * k,
            5.7,
            z + 10 * j,
          )
          mesh(
            group,
            new T.BoxGeometry(1.56, 0.42, 0.17),
            black,
            x + 10 * k + 0.8 * k,
            7.39,
            z + 10 * j,
          ).rotation.z = 0.28 * k
        }
    }
  const ring = new T.TorusGeometry(5, 0.32, 7, 36)
  const collectibles = tokens.map(([x, z]) => {
    const o = new T.Group()
    group.add(o)
    o.position.set(x, 4, z)
    mesh(o, ring, yellow)
    const shape = new T.Shape()
    shape.moveTo(0.85, 3)
    for (let [a, b] of [
      [-1.93, -0.15],
      [-0.4, -0.15],
      [-0.85, -3],
      [1.93, 0.2],
      [0.4, 0.2],
      [0.85, 3],
    ])
      shape.lineTo(a, b)
    mesh(o, new T.ExtrudeGeometry(shape, { depth: 0.35, bevelEnabled: false }), yellow)
    mesh(o, new T.CylinderGeometry(0.12, 0.12, 37, 6), aqua, 0, 23, 0)
    return o
  })
  for (let [x, z, a] of ramps) {
    let holder = new T.Group()
    group.add(holder)
    holder.position.set(x, 0, z)
    holder.rotation.y = -a
    mesh(holder, new T.BoxGeometry(11, 0.3, 17.57), black, 0, 2.05, -8.5).rotation.x = 0.254
    for (let d of [-1, 1]) {
      mesh(holder, new T.BoxGeometry(0.36, 0.38, 17.57), yellow, 5.35 * d, 2.05, -8.5).rotation.x = 0.254
      for (let j = 0; j < 4; j++) {
        let stripe = mesh(
          holder,
          new T.BoxGeometry(5.1, 0.04, 1.28),
          aqua,
          2.27 * d,
          1.01 + j * 0.91,
          -3.5 - j * 3.5,
        )
        stripe.rotation.set(0.254, -d * 0.46, 0)
      }
    }
  }
  return {
    group,
    update(s, t, r) {
      collectibles.forEach((o, j) => {
        o.visible = !r.found.has(j)
        o.rotation.y = -r.a
        o.position.y = 4.1 + sin(t * 2 + j) * 0.36
      })
    },
  }
}
