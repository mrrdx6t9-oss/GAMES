import test from 'node:test'
import assert from 'node:assert/strict'
import { Race, routes, path } from '../src/race.js'
for (let [i, route] of routes.entries()) {
  test(route.name + ' continuity and limits', () => {
    let p = path(i)
    for (let s = 0; s < route.length; s++) {
      let a = p(s),
        b = p(s + 1)
      assert.ok(Math.abs(Math.hypot(a.x - b.x, a.z - b.z) - 1) < 0.01)
      assert.ok(Math.abs(a.k) < 0.014 && Math.abs(a.grade) < 0.2)
    }
  })
  test(route.name + ' can finish and stop', () => {
    let r = new Race(i)
    for (let t = 0; t < 120 * 200 && !r.done; t++)
      r.tick(1 / 120, { gas: true, steer: Math.sign(-r.x - r.vx * 0.35), boost: r.fuel > 0.1 })
    assert.ok(r.done)
    let time = r.time
    r.tick(1 / 120, { gas: true })
    assert.equal(r.time, time)
    assert.ok(r.place >= 1 && r.place <= 6)
  })
}
test('boost drains, brake slows, wall contains', () => {
  let r = new Race(0)
  for (let j = 0; j < 600; j++) r.tick(1 / 120, { gas: true, boost: true, steer: 1 })
  assert.ok(r.fuel < 1 && r.x <= 7.2)
  let v = r.v
  for (let j = 0; j < 240; j++) r.tick(1 / 120, { brake: true })
  assert.ok(r.v < v)
})
import { Roam, tokens } from '../src/race.js'
test('island drive launches, lands, and collects only once per bolt', () => {
  let r = new Roam(),
    air = 0
  for (let t = 0; t < 960; t++) {
    r.tick(1 / 120, { gas: true })
    air = Math.max(air, r.y)
  }
  assert.ok(air > 5)
  assert.ok(r.found.size >= 2)
  assert.equal(r.y, 0)
  for (let at of [...tokens, ...tokens]) {
    ;[r.x, r.z] = at
    r.tick(1 / 120, { brake: true })
  }
  assert.equal(r.found.size, 12)
  assert.equal(r.done, true)
})
test('a playable line beats all rivals in each sprint', () => {
  for (let i = 0; i < 3; i++) {
    const r = new Race(i)
    for (let j = 0; j < 120 * 150 && !r.done; j++)
      r.tick(1 / 120, { gas: true, steer: Math.sign(-r.x - r.vx * 0.32), boost: true })
    assert.ok(r.done)
    assert.equal(r.place, 1)
  }
})
