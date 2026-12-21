export const routes = [
  { name: 'Azure Coast', length: 2400, pace: 51, seed: 2, amplitude: 0.38, wave: 90, goal: 48 },
  { name: 'Ember Pass', length: 3200, pace: 55, seed: 9, amplitude: 0.56, wave: 80, goal: 59 },
  { name: 'Violet Ridge', length: 4200, pace: 59, seed: 17, amplitude: 0.68, wave: 78, goal: 73 },
]
const { sin, cos, abs, min, max, exp } = Math
export const clamp = (v, a, b) => max(a, min(b, v))
const cache = []
export function path(index) {
  if (cache[index]) return cache[index]
  const { amplitude, wave, length, seed } = routes[index],
    points = []
  let x = 0,
    z = 0
  const angle = (s) =>
    amplitude * sin(s / wave + 0.22) + 0.16 * sin(s / 45 + seed) + 0.28 * sin(s / 210 + seed)
  const high = (s) => 12 + 4 * cos(s / 82 + seed) + 3 * sin(s / 55) + index * 4 * sin(s / 96)
  for (let s = -160; s <= length + 650; s++) {
    const a = angle(s)
    points.push({
      x,
      z,
      a,
      y: high(s),
      grade: (high(s + 1) - high(s - 1)) / 2,
      k: (angle(s + 1) - angle(s - 1)) / 2,
    })
    x += sin(a + 0.5 * (angle(s + 1) - a))
    z -= cos(a + 0.5 * (angle(s + 1) - a))
  }
  return (cache[index] = (s, d = 0, h = 0) => {
    const t = clamp(s + 160, 0, points.length - 1.01),
      i = Math.floor(t),
      u = t - i,
      p = points[i],
      q = points[i + 1]
    const a = p.a + u * (q.a - p.a)
    return {
      x: p.x + u * (q.x - p.x) + cos(a) * d,
      y: p.y + u * (q.y - p.y) + h,
      z: p.z + u * (q.z - p.z) + sin(a) * d,
      a,
      k: p.k,
      grade: p.grade,
    }
  })
}
export function format(t) {
  if (!t) return '—'
  const n = Math.floor(t * 100)
  return [Math.floor(n / 6000), Math.floor(n / 100) % 60, n % 100]
    .map((v) => String(v).padStart(2, '0'))
    .join(':')
    .replace(/:(\d\d)$/, '.$1')
}
export class Race {
  constructor(index, solo = false) {
    Object.assign(this, {
      index,
      solo,
      path: path(index),
      route: routes[index],
      x: 0,
      s: 0,
      v: 0,
      vx: 0,
      steer: 0,
      time: 0,
      fuel: 1,
      boosting: false,
      done: false,
      hit: 0,
      drift: 0,
      combo: 0,
      skill: 0,
      place: solo ? 1 : 6,
      gate: 0,
      lock: false,
      flash: 0,
    })
    this.cars = solo
      ? []
      : Array.from({ length: 5 }, (_, i) => ({
          x: (i % 2 ? 1 : -1) * 3,
          s: 9 + i * 8,
          v: 0,
          lane: (i % 2 ? 1 : -1) * 3,
          pace: this.route.pace - 8 + i * 2.3,
        }))
  }
  tick(dt, input) {
    if (this.done) return
    this.hit = max(0, this.hit - dt)
    this.flash = max(0, this.flash - dt)
    const p = this.path(this.s),
      corner = p.k,
      off = abs(this.x) > 6.55
    this.time += dt
    this.steer += ((input.steer || 0) - this.steer) * (1 - exp(-dt * 8))
    if (!input.boost || this.fuel > 0.26) this.lock = false
    this.boosting = !!(input.boost && !this.lock && !input.brake && this.fuel > 0 && this.v > 6)
    const slide = input.drift && this.v > 16 && abs(this.steer) > 0.12
    const force = input.brake ? -21 : input.gas || this.boosting ? 12.4 : -3.7
    this.v = clamp(
      this.v +
        dt *
          (force -
            (this.boosting ? 0.0015 : 0.00305) * this.v * this.v +
            (this.boosting ? 11 : 0) -
            (off ? 13 : 0) -
            (slide ? 4 : 0) -
            p.grade * 6),
      0,
      84,
    )
    const slip = corner * this.v * this.v
    this.vx += dt * (this.steer * min(48, this.v * 2.6) - slip * 0.91 - this.vx * (slide ? 2.15 : 4.3))
    this.vx = clamp(this.vx, -this.v * 0.57, this.v * 0.57)
    this.x += this.vx * dt
    this.drift += (Number(!!slide) - this.drift) * (1 - exp(-dt * 6))
    this.fuel = clamp(this.fuel + dt * (this.boosting ? -0.245 : slide ? 0.205 : 0.025), 0, 1)
    if (this.fuel === 0) this.lock = true
    if (slide && !off) {
      this.skill += dt * this.v
      this.combo += dt
    } else this.combo = 0
    this.s += max(0, this.v - abs(this.vx) * 0.12) * dt
    if (Math.floor(this.s / 600) > this.gate && this.s < this.route.length) {
      this.gate++
      this.flash = 1.2
      this.fuel = min(1, this.fuel + 0.17)
    }
    this.place = 1
    for (let [i, c] of this.cars.entries()) {
      c.v = min(
        c.v + dt * (9.6 + i * 0.12),
        c.pace + sin(this.time * 0.6 + i) * 2 - abs(this.path(c.s).k) * 430,
      )
      c.s += c.v * dt
      c.x = c.lane + 1.15 * sin(c.s * 0.016 + i * 3)
      let dz = c.s - this.s,
        dx = c.x - this.x
      if (abs(dz) < 4.35 && abs(dx) < 2.04) {
        const dir = dx > 0 ? -1 : 1
        if (dz > 3.6 && this.v > c.v) {
          this.v = c.v * 0.86
          this.s = c.s - 4.36
        } else {
          this.x = c.x + dir * 2.05
          this.vx = dir * 4
        }
        if (this.hit === 0) this.hit = 0.36
      }
      if (c.s > this.s) this.place++
    }
    if (abs(this.x) > 7.15) {
      this.x = Math.sign(this.x) * 7.15
      if (this.hit === 0) {
        this.v *= 0.8
        this.hit = 0.6
      }
      this.vx = -Math.sign(this.x) * 4.5
    }
    if (this.s >= this.route.length) {
      this.s = this.route.length
      this.done = true
      this.boosting = false
    }
  }
}

// The island uses world coordinates. Its roads meet at grade and all beaches are driveable.
export const island = { name: 'Sol Island', length: 12, goal: 140 }
export const tokens = [
  [0, 150],
  [0, 0],
  [0, -240],
  [240, -240],
  [240, 0],
  [240, 240],
  [-240, 240],
  [-240, 0],
  [-240, -240],
  [125, 125],
  [125, -125],
  [-125, -125],
]
export const ramps = [
  [0, 100, 0],
  [240, -100, Math.PI],
  [-125, 0, -Math.PI / 2],
  [120, 240, Math.PI / 2],
]
export const onRoad = (x, z) => [0, 240, -240].some((d) => Math.abs(x - d) < 9 || Math.abs(z - d) < 9)
export class Roam {
  constructor() {
    Object.assign(this, {
      index: 3,
      cars: [],
      solo: true,
      roam: true,
      route: island,
      x: 0,
      z: 240,
      y: 0,
      vy: 0,
      a: 0,
      s: 0,
      v: 0,
      vx: 0,
      steer: 0,
      time: 0,
      fuel: 1,
      boosting: false,
      done: false,
      hit: 0,
      drift: 0,
      combo: 0,
      skill: 0,
      place: 1,
      gate: 0,
      lock: false,
      flash: 0,
      found: new Set(),
      ground: 0,
      air: 0,
    })
  }
  path = (s, d = 0, h = 0) => {
    let t = s - this.s,
      a = this.a
    return {
      x: this.x + sin(a) * t + cos(a) * d,
      z: this.z - cos(a) * t + sin(a) * d,
      y: this.y + h,
      a,
      grade: clamp(this.vy * 0.007, -0.12, 0.2),
      k: 0,
    }
  }
  tick(dt, input) {
    if (this.done) return
    this.time += dt
    this.hit = max(0, this.hit - dt)
    this.flash = max(0, this.flash - dt)
    this.steer += ((input.steer || 0) - this.steer) * (1 - exp(-dt * 8))
    let slide = input.drift && this.v > 14 && abs(this.steer) > 0.14
    this.drift += (Number(!!slide) - this.drift) * (1 - exp(-dt * 7))
    if (!input.boost || this.fuel > 0.27) this.lock = false
    this.boosting = input.boost && !input.brake && !this.lock && this.fuel > 0 && this.v > 5
    const paved = onRoad(this.x, this.z),
      force = input.brake ? -30 : input.gas || this.boosting ? 13 : -5
    this.v = clamp(
      this.v +
        dt * (force - (paved ? 0.004 : 0.01) * this.v * this.v + (this.boosting ? 16 : 0) - (slide ? 7 : 0)),
      -9,
      80,
    )
    if (!input.gas && !input.brake && this.v < 0) this.v = min(0, this.v + dt * 17)
    this.fuel = clamp(this.fuel + dt * (this.boosting ? -0.23 : slide ? 0.25 : 0.039), 0, 1)
    if (!this.fuel) this.lock = true
    this.a +=
      dt *
      this.steer *
      clamp(this.v / 8, -1, 1) *
      (1.75 - min(1, abs(this.v) * 0.014) + this.drift * 0.84) *
      (this.y > 3 ? 0.1 : 1)
    this.x += sin(this.a) * this.v * dt
    this.z -= cos(this.a) * this.v * dt
    this.s += abs(this.v) * dt
    if (slide) {
      this.skill += dt * this.v
      this.combo += dt
    } else this.combo = 0
    if (abs(this.x) > 318 || abs(this.z) > 318) {
      if (abs(this.x) > 318) this.a = -this.a
      if (abs(this.z) > 318) this.a = Math.PI - this.a
      this.x = clamp(this.x, -317, 317)
      this.z = clamp(this.z, -317, 317)
      this.v *= 0.55
      this.hit = 0.58
    }
    for (const [x, z, size] of landmarks) {
      const dx = this.x - x,
        dz = this.z - z,
        len = Math.hypot(dx, dz)
      if (len >= size || this.y > size + 4) continue
      const nx = len ? dx / len : 1,
        nz = len ? dz / len : 0
      this.x = x + nx * (size + 0.28)
      this.z = z + nz * (size + 0.28)
      const impact = sin(this.a) * nx - cos(this.a) * nz
      if (impact * this.v < 0) {
        this.a = Math.atan2(sin(this.a) - 2 * nx * impact, cos(this.a) + 2 * nz * impact)
        this.v *= 0.52
        this.hit = 0.54
      }
    }
    let height = 0
    for (let [x, z, a] of ramps) {
      let t = (this.x - x) * sin(a) - (this.z - z) * cos(a),
        d = (this.x - x) * cos(a) + (this.z - z) * sin(a)
      if (abs(d) < 5.5 && t >= 0 && t <= 17 && t * 0.26 < this.y + 0.4) height = t * 0.26
    }
    if (this.ground > 4 && height === 0 && this.v > 9) this.vy = this.v * 0.36
    this.ground = height
    this.vy -= dt * 22
    this.y += this.vy * dt
    if (this.y < height) {
      this.y = height
      this.vy = 0
    }
    this.air = this.y > height + 0.3 ? this.air + dt : 0
    tokens.forEach(([x, z], j) => {
      if (this.found.has(j) || Math.hypot(x - this.x, z - this.z) > 9) return
      this.found.add(j)
      this.flash = 1.2
      this.fuel = min(1, this.fuel + 0.35)
      if (this.found.size === tokens.length) this.done = true
    })
  }
}

// Palm trunks and rock formations share these colliders with the 3D scene.
export const landmarks = []
for (let i of [-1, 1])
  for (let j of [-1, 1]) {
    for (let d of [43, 87, 154, 199]) {
      landmarks.push([i * 17, j * d, 1.5], [i * d, j * 17, 1.5])
      landmarks.push([i * 222, j * d, 1.5], [i * d, j * 222, 1.5])
    }
    landmarks.push([i * 70, j * 68, 13], [i * 59, j * 78, 8], [i * 171, j * 178, 17], [i * 184, j * 169, 10])
  }
