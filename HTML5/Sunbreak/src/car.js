import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export const paints = ['#ff5414', '#05d7e6', '#e9ff45', '#eeeef7', '#a879ff', '#f52459']
export const basic = (color) => new T.MeshBasicMaterial({ color, side: T.DoubleSide })
export function mesh(p, g, m, x = 0, y = 0, z = 0) {
  const a = new T.Mesh(g, m)
  a.position.set(x, y, z)
  p.add(a)
  return a
}
export function surface(rows) {
  const pos = [],
    idx = [],
    w = rows[0].length
  for (let i = 0; i < rows.length; i++)
    for (let j = 0; j < w; j++) {
      pos.push(...rows[i][j])
      let a = i * w + j
      if (i && j) idx.push(a - w - 1, a - 1, a, a - w - 1, a, a - w)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
export function combine(group) {
  const m = new Map()
  for (let o of [...group.children]) {
    if (!o.isMesh || o.material.map || o.userData.keep) continue
    o.updateMatrix()
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    g.deleteAttribute('uv')
    g.applyMatrix4(o.matrix)
    if (!m.has(o.material)) m.set(o.material, [])
    m.get(o.material).push(g)
    group.remove(o)
  }
  for (let [mat, gs] of m) mesh(group, mergeGeometries(gs), mat)
}
export function texture(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function makeCar(env, color, hero = true) {
  const root = new T.Group(),
    body = new T.Group()
  root.add(body)
  const shiny = (color, reflectivity) =>
    new T.MeshPhongMaterial({
      color,
      envMap: env,
      reflectivity,
      combine: T.MixOperation,
      shininess: 95,
      specular: 0x666666,
      side: T.DoubleSide,
    })
  const paint = shiny(color, 0.23),
    glass = shiny(0x061425, 0.31),
    black = shiny(0x10121b, 0.062),
    chrome = shiny(0xa9aab0, 0.58),
    rubber = new T.MeshLambertMaterial({ color: 0x101117, side: T.DoubleSide }),
    red = basic(0xff1535),
    light = basic(0xffead8),
    accent = basic(0xffa389)
  const box = (m, x, y, z, w, h, d, r = 0, rx = 0, ry = 0, rz = 0) => {
    const o = mesh(
      body,
      r ? new RoundedBoxGeometry(w, h, d, hero ? 2 : 1, r) : new T.BoxGeometry(w, h, d),
      m,
      x,
      y,
      z,
    )
    o.rotation.set(rx, ry, rz)
    return o
  }
  // Cross sections run nose to tail. Lower shell follows the four tire openings.
  const sections = [
    [-2.33, 0.73, 0.46, 0.5],
    [-2.2, 0.94, 0.55, 0.59],
    [-1.94, 1, 0.61, 0.7],
    [-1.65, 1.035, 0.65, 0.8],
    [-1.39, 1.045, 0.67, 0.82],
    [-1.13, 1.02, 0.69, 0.81],
    [-0.92, 0.995, 0.71, 0.766],
    [-0.65, 0.974, 0.73, 0.75],
    [0, 0.958, 0.74, 0.74],
    [0.43, 0.983, 0.76, 0.8],
    [0.9, 1.055, 0.79, 0.89],
    [1.21, 1.085, 0.82, 0.95],
    [1.49, 1.087, 0.82, 0.954],
    [1.74, 1.073, 0.84, 0.925],
    [2.03, 1.04, 0.85, 0.91],
    [2.22, 0.963, 0.87, 0.894],
    [2.26, 0.91, 0.85, 0.855],
  ]
  const sideRows = []
  for (let j = 0; j < sections.length - 1; j++) {
    const a = sections[j],
      b = sections[j + 1]
    for (let n = 0; n < 5; n++) {
      const [z, w, h, f] = a.map((v, i) => v + ((b[i] - v) * n) / 5)
      const d = Math.abs(Math.abs(z) - 1.42)
      const low = d < 0.416 ? 0.36 + Math.sqrt(0.416 ** 2 - d * d) : 0.175
      const y = Math.max(f, low + 0.035)
      sideRows.push([
        [w * 0.92, low, z],
        [w * 0.98, low + (y - low) * 0.31, z],
        [w, low + (y - low) * 0.74, z],
        [w * 0.984, y - 0.028, z],
        [w * 0.925, y, z],
        [w * 0.79, y + 0.008, z],
        [w * 0.66, h + 0.014, z],
        [w * 0.47, h, z],
        [0, h + 0.008, z],
      ])
    }
  }
  for (const k of [-1, 1]) {
    const flip = (rows) => rows.map((row) => row.map(([x, y, z]) => [k * x, y, z]))
    mesh(body, surface(flip(sideRows)), paint)
    const cabin = [
      [-1.03, 0.77, 0.71, 0.72],
      [-0.89, 0.845, 0.73, 0.735],
      [-0.25, 1.25, 0.62, 0.756],
      [-0.13, 1.3, 0.615, 0.757],
      [0.18, 1.323, 0.617, 0.768],
      [0.64, 1.31, 0.608, 0.781],
      [0.83, 1.274, 0.602, 0.795],
      [1.52, 0.94, 0.674, 0.834],
      [1.8, 0.82, 0.7, 0.84],
    ]
    const canopy = cabin.map(([z, y, w, b]) => [
      [0.836, b - 0.03, z],
      [0.817, b + 0.053, z],
      [w + 0.048, y - 0.06, z],
      [w, y - 0.022, z],
      [w * 0.82, y, z],
      [0, y + 0.022, z],
    ])
    mesh(body, surface(flip(canopy)), glass)
    mesh(
      body,
      surface(flip(canopy.slice(2, 7).map((row) => row.slice(2).map(([x, y, z]) => [x, y + 0.012, z])))),
      paint,
    )
    for (let [start, end] of [
      [1, 3],
      [5, 8],
    ]) {
      mesh(
        body,
        surface(
          flip(
            canopy.slice(start, end + 1).map((row) => [
              [row[2][0] + 0.01, row[2][1] + 0.003, row[2][2]],
              [row[4][0] + 0.014, row[4][1] + 0.012, row[4][2]],
            ]),
          ),
        ),
        paint,
      )
    }
    box(paint, k * 0.944, 0.187, 0, 0.118, 0.145, 2.02, 0.042)
    box(black, k * 0.968, 0.12, 0, 0.145, 0.054, 2.12, 0.02)
    box(black, k * 0.928, 0.879, -0.528, 0.286, 0.047, 0.062, 0.016, 0, k * 0.14, k * 0.19)
    box(paint, k * 1.07, 0.914, -0.57, 0.24, 0.112, 0.17, 0.052, 0, -k * 0.24)
    box(black, k * 1.074, 0.914, -0.487, 0.18, 0.078, 0.021, 0.01, 0, -k * 0.24)
    box(black, k * 0.96, 0.693, 0.225, 0.019, 0.035, 0.18, 0.008)
    box(black, k * 0.975, 0.485, 0.71, 0.054, 0.28, 0.37, 0.024, -0.32, k * 0.2)
    box(paint, k * 1.014, 0.475, 0.84, 0.048, 0.36, 0.092, 0.02, -0.39, k * 0.17)
    box(black, k * 0.756, 0.58, -2.157, 0.428, 0.125, 0.103, 0.04, -0.18, -k * 0.37, k * 0.07)
    for (let j = 0; j < 2; j++)
      box(light, k * 0.756, 0.57 + j * 0.048, -2.206, 0.355, 0.02, 0.02, 0.008, 0, -k * 0.37, k * 0.07)
    box(black, k * 0.715, 0.335, -2.252, 0.28, 0.185, 0.058, 0.024, 0, -k * 0.21)
    box(red, k * 0.735, 0.689, 2.244, 0.448, 0.058, 0.054, 0.022, 0, k * 0.12, k * 0.06)
    box(accent, k * 0.74, 0.699, 2.274, 0.4, 0.014, 0.014, 0, 0, k * 0.12, k * 0.06)
    box(red, k * 0.935, 0.637, 2.212, 0.038, 0.118, 0.054, 0.015, 0.14, k * 0.1, -k * 0.12)
    box(black, k * 0.62, 0.921, 2.033, 0.064, 0.183, 0.07, 0.012, -0.25)
    for (let i = 0; i < 2; i++) {
      let x = k * (0.593 + i * 0.21)
      for (let [rad, m, z] of [
        [0.096, chrome, 2.242],
        [0.077, rubber, 2.259],
      ]) {
        mesh(body, new T.CylinderGeometry(rad, rad, 0.15, 16), m, x, 0.283, z).rotation.x = Math.PI / 2
      }
    }
  }
  box(paint, 0, 0.386, -2.216, 1.862, 0.315, 0.237, 0.103)
  box(black, 0, 0.262, -2.3, 1.03, 0.208, 0.134, 0.051)
  box(black, 0, 0.14, -2.17, 1.952, 0.061, 0.397, 0.029)
  box(black, 0, 0.22, 0, 1.72, 0.24, 4.24, 0.08)
  box(paint, 0, 0.54, 2.096, 1.986, 0.648, 0.334, 0.115)
  box(black, 0, 0.64, 2.219, 1.933, 0.27, 0.131, 0.055)
  box(black, 0, 0.279, 2.106, 1.875, 0.253, 0.346, 0.069)
  box(black, 0, 0.148, 2.101, 2.008, 0.072, 0.375, 0.032)
  for (let n = -2; n <= 2; n++) box(black, n * 0.186, 0.209, 2.257, 0.027, 0.188, 0.182, 0.009, -0.39)
  box(red, 0, 0.695, 2.29, 1.22, 0.024, 0.016, 0.007)
  box(black, 0, 1.016, 2.064, 2.114, 0.052, 0.254, 0.02, -0.05)
  box(paint, 0, 1.031, 2.178, 2.114, 0.035, 0.034, 0.014)
  for (let k of [-1, 1]) box(black, k * 1.043, 1.012, 2.076, 0.038, 0.112, 0.293, 0.018, -0.13)
  for (let i = 0; i < 5; i++)
    box(black, 0, 0.858 + i * 0.045, 1.746 - i * 0.074, 1.19 - i * 0.032, 0.026, 0.094, 0.01, 0.29)
  if (hero) {
    const plate = texture(384, 96, (c, w, h) => {
      c.fillStyle = '#151922'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#f2f5dd'
      c.textAlign = 'center'
      c.font = 'bold 64px sans-serif'
      c.fillText('S U N  •  0 1', w / 2, 72)
    })
    mesh(body, new T.PlaneGeometry(0.468, 0.117), new T.MeshBasicMaterial({ map: plate }), 0, 0.465, 2.271)
  }
  const wheels = []
  for (let k of [-1, 1])
    for (let z of [-1.42, 1.42]) {
      const wh = new T.Group()
      root.add(wh)
      wh.position.set(k * (z > 0 ? 0.938 : 0.901), 0.369, z)
      const tire = (r, width, offset, m) => {
        mesh(wh, new T.CylinderGeometry(r, r, width, hero ? 36 : 16), m, k * offset, 0, 0).rotation.z =
          Math.PI / 2
      }
      tire(0.37, 0.292, 0, rubber)
      tire(0.291, 0.022, 0.142, black)
      tire(0.216, 0.013, 0.158, chrome)
      tire(0.196, 0.015, 0.16, black)
      tire(0.071, 0.033, 0.176, chrome)
      if (hero)
        for (let j = 0; j < 10; j++) {
          let a = (j * Math.PI) / 5
          let o = mesh(
            wh,
            new T.BoxGeometry(0.033, 0.248, 0.024),
            chrome,
            k * 0.17,
            0.161 * Math.cos(a),
            0.161 * Math.sin(a),
          )
          o.rotation.x = a + 0.21
        }
      combine(wh)
      wheels.push(wh)
    }
  const shadow = texture(128, 256, (c, w, h) => {
    c.filter = 'blur(6px)'
    c.fillRect(12, 18, w - 24, h - 36)
  })
  mesh(
    root,
    new T.PlaneGeometry(2.85, 5.8),
    new T.MeshBasicMaterial({ map: shadow, transparent: true, opacity: 0.88, depthWrite: false }),
    0,
    0.036,
    0,
  ).rotation.x = -Math.PI / 2
  combine(body)
  return { root, body, wheels, paint, red }
}
