import { asset } from './asset.js'
// Software path for devices without WebGL2. Reuse the exact simulation, HUD and car liveries.
import { tokens, landmarks, ramps } from './race.js'
const { sin, cos, min, max, abs } = Math
async function load(src) {
  let image = new Image()
  image.src = asset(src)
  await image.decode()
  return image
}
export async function canvasWorld(canvas) {
  const c = canvas.getContext('2d', { alpha: false })
  const [sky, ...cars] = await Promise.all(
    ['sky.jpg', ...Array.from({ length: 12 }, (_, i) => 'gt' + i + '.webp')].map(load),
  )
  let color = 0,
    index = 0
  const poly = (points, fill) => {
    c.beginPath()
    for (let [x, y] of points) c.lineTo(x, y)
    c.closePath()
    c.fillStyle = fill
    c.fill()
  }
  const rect = (x, y, w, h, col) => {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  function draw(r, menu, dt, view) {
    const w = canvas.width,
      h = canvas.height,
      cx = w / 2,
      hy = h * 0.415,
      zoom = min(h * 0.91, w * 1.21)
    const s = menu ? 100 : r.s,
      x = r.roam || menu ? 0 : r.x
    const eye = r.path(s, x),
      a = eye.a,
      back = menu ? 7 : view === 2 ? 1 : view ? 11 : 7
    const project = (p, y = 0) => {
      const dx = p.x - eye.x,
        dz = p.z - eye.z,
        t = back + dx * sin(a) - dz * cos(a),
        k = zoom / max(0.25, t)
      return [
        cx + k * (dx * cos(a) + dz * sin(a)),
        hy + k * ((view === 2 ? 1.48 : view ? 4.42 : 3.25) + (r.roam ? r.y : 0) - y),
        k,
        t,
      ]
    }
    c.drawImage(sky, 0, 0, w, hy + 2)
    c.fillStyle = '#ffeab5'
    c.beginPath()
    c.arc(w * (0.72 - 0.25 * sin(a)), hy * 0.62, h * 0.052, 0, Math.PI * 2)
    c.fill()
    for (let i = -2; i <= 14; i++) {
      let x = w * (i / 10 + 0.07 * sin(a)),
        y = h * (0.245 + sin(i * 24 + index) * 0.06)
      poly(
        [
          [x - w * 0.22, hy],
          [x, y],
          [x + w * 0.17, hy],
        ],
        ['#c79066', '#a35640', '#735f82', '#a48678'][index],
      )
      poly(
        [
          [x - w * 0.22, hy],
          [x, y],
          [x - w * 0.04, hy],
        ],
        '#ffffff36',
      )
    }
    rect(0, hy, w, h - hy, r.roam ? '#839147' : index === 2 ? '#587345' : '#db9c58')
    let objects = []
    const strip = (p, q, l, b, col) => {
      poly(
        [
          [p[0] + p[2] * l, p[1] + 1],
          [p[0] + p[2] * b, p[1] + 1],
          [q[0] + q[2] * b, q[1] - 1],
          [q[0] + q[2] * l, q[1] - 1],
        ],
        col,
      )
    }
    if (!r.roam) {
      for (let j = 240; j > -back; j -= 2) {
        const t = Math.floor(s / 2) * 2 + j
        let p = project(r.path(t - 2)),
          q = project(r.path(t))
        if (q[3] <= 0) continue
        strip(p, q, -8, 8, t % 4 ? '#454950' : '#47494f')
        for (let d of [-1, 1]) {
          strip(p, q, 7.55 * d, 8 * d, t % 8 < 4 ? '#e95432' : '#f4ecdd')
          strip(p, q, 7.08 * d, 7.22 * d, '#eee9db')
          if (t % 18 === 0) objects.push([project(r.path(t, 10 * d)), index === 1 ? 'rock' : 'palm'])
        }
        if (t % 14 < 6) strip(p, q, -0.07, 0.07, '#eee9db')
        if (t === r.route.length) strip(p, q, -8, 8, '#e5ff35')
      }
      if (!menu) r.cars.forEach((b, j) => objects.push([project(r.path(b.s, b.x)), j + 1]))
    } else {
      const point = (x, z) => project({ x, z })
      for (let t = -320; t < 320; t += 8)
        for (let d of [-240, 0, 240]) {
          for (let flip of [true, false]) {
            const pts = [
              [t, d - 8],
              [t, d + 8],
              [t + 8, d + 8],
              [t + 8, d - 8],
            ].map(([x, z]) => (flip ? point(z, x) : point(x, z)))
            if (pts.every((p) => p[3] < 0.1)) continue
            poly(pts, '#414550')
          }
        }
      for (let [x, z, size] of landmarks) objects.push([point(x, z), size > 2 ? 'rock' : 'palm'])
      tokens.forEach(([x, z], i) => {
        if (!r.found.has(i)) objects.push([point(x, z), 'bolt'])
      })
      for (let [x, z] of ramps) objects.push([point(x, z), 'jump'])
    }
    objects.sort((a, b) => b[0][3] - a[0][3])
    for (let [[x, y, k, t], kind] of objects) {
      if (t < 1 || t > 245 || x < -10 * k || x > w + 10 * k) continue
      c.save()
      c.translate(x, y)
      c.scale(k, k)
      if (kind === 'palm') {
        rect(-0.21, -7, 0.42, 7, '#674635')
        for (let l = -3; l <= 3; l++) {
          c.save()
          c.translate(0, -7)
          c.rotate(l * 0.72)
          poly(
            [
              [0, 0],
              [0.49, -1.3],
              [0, -3],
              [-0.55, -1.4],
            ],
            l % 2 ? '#36583c' : '#588147',
          )
          c.restore()
        }
      } else if (kind === 'rock')
        poly(
          [
            [-8, 0],
            [-6, -8],
            [0, -11],
            [7, -5],
            [9, 0],
          ],
          '#9c6244',
        )
      else if (kind === 'bolt') {
        c.lineWidth = 0.34
        c.strokeStyle = '#daff3f'
        c.beginPath()
        c.arc(0, -4, 4, 0, Math.PI * 2)
        c.stroke()
        poly(
          [
            [-1, -4],
            [1, -7],
            [0.3, -4],
            [1, -4],
            [-0.7, -1],
            [-0.3, -4],
          ],
          '#daff3f',
        )
      } else if (kind === 'jump')
        poly(
          [
            [-5, 0],
            [5, 0],
            [4, -2.5],
            [-4, -2.5],
          ],
          '#4addde',
        )
      else c.drawImage(cars[kind * 2], -2, -2.05, 4, 2.25)
      c.restore()
    }
    if (menu) {
      const portrait = w / h < 1.1,
        width = portrait ? w * 0.88 : min(w * 0.51, h * 1.12)
      c.drawImage(
        cars[color * 2 + 1],
        (portrait ? 0.5 : 0.66) * w - width / 2,
        h * (portrait ? 0.51 : 0.62) - width * 0.29,
        width,
        width * 0.5625,
      )
    } else if (view !== 2) {
      let width = min(w * 1.05, h * (view ? 0.61 : 0.81))
      c.save()
      c.translate(cx, h * 0.81)
      c.rotate(r.steer * 0.038)
      c.drawImage(cars[color * 2], -width / 2, -width * 0.3, width, width * 0.5625)
      c.restore()
    }
  }
  return {
    draw,
    select: (i) => (index = i),
    paint: (n) => (color = n),
    resize(quality) {
      const k =
        quality === '4k'
          ? min(3840 / innerWidth, 2160 / innerHeight)
          : min(devicePixelRatio, (quality === 'eco' ? 960 : 1920) / max(innerWidth, innerHeight))
      canvas.width = Math.round(innerWidth * k)
      canvas.height = Math.round(innerHeight * k)
    },
  }
}
