import { canvasWorld } from './canvas.js'
import { createWorld } from './world.js'
import { Race, Roam, routes } from './race.js'
import { loadAudio, unlock, sound, resetResult } from './audio.js'
import {
  save,
  platform,
  initPlatform,
  persist,
  signal,
  event,
  progress,
  interstitial,
  sample,
  daily,
} from './platform.js'
import { touch, menu, modal, hud, updateHud, results } from './ui.js'
const app = document.querySelector('#app')
let canvas = document.querySelector('#game')
let phase = 'loading',
  layer = '',
  world,
  race,
  count = 0,
  mode = 'sprint',
  today = { course: 0, target_ms: 49000 },
  target = 0,
  isDaily = false,
  record = false
let previous = 0,
  acc = 0,
  menuDelta = 0,
  dirty = true,
  pausedByOS = false
const keys = new Set(),
  pointers = new Map()
const driving = () => phase === 'count' || phase === 'race'
const blocked = () => document.hidden || platform.ad || platform.pause || pausedByOS
const busy = () => blocked() || !!layer
function audio() {
  if (race) sound(phase, race, busy())
}
function resetInput() {
  keys.clear()
  pointers.clear()
  document.querySelectorAll('.pressed').forEach((el) => el.classList.remove('pressed'))
}
function react() {
  app.inert = platform.ad || platform.pause
  if (blocked()) resetInput()
  previous = 0
  audio()
}
function open(kind) {
  resetInput()
  if (!layer && driving()) signal('level_paused')
  layer = kind
  modal(kind, phase)
  audio()
}
function close() {
  document.querySelector('#overlay')?.remove()
  if (layer && driving()) signal('level_resumed')
  layer = ''
  previous = 0
  audio()
}
function panel() {
  if (phase === 'menu') menu(mode, today)
  if (phase === 'result') results(race, target, record, isDaily)
  if (layer) modal(layer, phase)
}
function choose(i) {
  save.route = (i + 3) % 3
  race = new Race(save.route)
  world.select(save.route)
  world.paint(save.paint)
  dirty = true
  panel()
}
function stepData() {
  return { step_id: (isDaily ? 'daily' : mode) + '_' + (race.index + 1), step_index: race.index + 1 }
}
function leave() {
  if (driving()) {
    event('progression_failed', { ...stepData(), reason: 'abandon' })
    signal('level_failed')
  }
  layer = ''
  resetInput()
}
function home() {
  leave()
  phase = 'menu'
  isDaily = false
  choose(save.route)
  audio()
}
function start(d = false) {
  leave()
  isDaily = d
  if (d) {
    mode = 'trial'
    save.route = today.course
  }
  const i = save.route
  race = mode === 'roam' ? new Roam() : new Race(i, mode === 'trial')
  world.select(race.index)
  world.paint(save.paint)
  target = d ? today.target_ms / 1000 : race.route.goal
  phase = 'count'
  count = 3
  acc = 0
  previous = 0
  dirty = true
  hud(race, target)
  audio()
  persist()
  signal('level_started')
  event('progression_started', stepData())
}
function finish() {
  phase = 'result'
  resetInput()
  const i = race.index,
    winner = race.roam || (race.solo ? race.time <= target : race.place === 1)
  let times = race.roam ? save.island : race.solo ? save.times : save.best
  record = !times[i] || race.time < times[i]
  if (record) times[i] = race.time
  if (winner && !race.solo) save.wins[i]++
  persist()
  signal(winner ? 'level_completed' : 'level_failed')
  event(winner ? 'progression_completed' : 'progression_failed', { ...stepData(), place: race.place })
  resetResult()
  panel()
  dirty = true
  interstitial(react)
  audio()
}
function cycleView() {
  save.view = (save.view + 1) % 3
  persist()
  dirty = true
}
function act(id) {
  if (blocked() || phase === 'loading') return
  unlock()
  if (id === 'start') return start()
  if (id === 'daily') return start(true)
  if (id === 'restart') return start(isDaily)
  if (id === 'home') return home()
  if (id === 'options' || id === 'credits' || id === 'guide' || id === 'pause') return open(id)
  if (id === 'close' && driving() && layer !== 'pause') return open('pause')
  if (id === 'resume' || id === 'close') return close()
  if (id === 'next' || id === 'prev') {
    choose(save.route + (id === 'next' ? 1 : -1))
    persist()
    return
  }
  if (['trial', 'sprint', 'roam'].includes(id)) mode = id
  if (id === 'view') cycleView()
  if (id === 'sound') save.muted = !save.muted
  if (id === 'music') save.music = !save.music
  if (id === 'assist') save.assisted = !save.assisted
  if (id === 'quality') {
    save.quality = { auto: 'eco', eco: '4k', '4k': 'auto' }[save.quality]
    world.resize(save.quality)
    dirty = true
  }
  if (id.startsWith('color')) {
    save.paint = Number(id.slice(5))
    world.paint(save.paint)
    dirty = true
  }
  panel()
  audio()
  persist()
}
app.addEventListener('click', (e) => {
  let button = e.target.closest('button[data-act]')
  if (button) act(button.dataset.act)
})
app.addEventListener('pointerdown', (e) => {
  if (blocked()) return
  unlock()
  audio()
  let target = e.target.closest('[data-pad]')
  if (!target || !driving() || layer) return
  e.preventDefault()
  target.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId, target)
  target.classList.add('pressed')
})
for (let name of ['pointerup', 'pointercancel', 'lostpointercapture'])
  app.addEventListener(name, (e) => {
    let target = pointers.get(e.pointerId)
    pointers.delete(e.pointerId)
    if (target && ![...pointers.values()].includes(target)) target.classList.remove('pressed')
  })
window.addEventListener('keydown', (e) => {
  if (blocked() || phase === 'loading' || e.ctrlKey || e.metaKey || e.altKey) return
  let k = e.code
  if (!/^(Arrow(Up|Down|Left|Right)|Space|Shift(Left|Right)|Key[WASDPCM]|Enter)$/.test(k)) return
  if ((k === 'Enter' || k === 'Space') && document.activeElement?.matches('button') && !driving()) return
  e.preventDefault()
  if (e.repeat && !/^(Key[WASD]|Arrow|Shift|Space)/.test(k)) return
  unlock()
  audio()
  if (k === 'KeyP' && driving()) return act(layer ? 'resume' : 'pause')
  if (layer || (e.repeat && !driving())) return
  if (k === 'KeyM') return act('sound')
  if (k === 'Enter' && !driving()) return act(phase === 'result' ? 'restart' : 'start')
  if (phase === 'menu' && mode !== 'roam' && k.startsWith('Arrow'))
    return act(k === 'ArrowRight' || k === 'ArrowDown' ? 'next' : 'prev')
  if (k === 'KeyC' && driving()) return act('view')
  keys.add(k)
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
window.addEventListener('contextmenu', (e) => e.preventDefault())
window.addEventListener('blur', () => {
  pausedByOS = true
  react()
  if (driving() && !layer && !platform.ad && !platform.pause) open('pause')
})
window.addEventListener('focus', () => {
  pausedByOS = false
  react()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && driving() && !layer && !platform.ad && !platform.pause) open('pause')
  if (!document.hidden) pausedByOS = false
  react()
})
window.addEventListener('resize', () => {
  if (world) {
    world.resize(save.quality)
    dirty = true
  }
})
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  if (driving()) open('pause')
  pausedByOS = true
  react()
})
canvas.addEventListener('webglcontextrestored', () => {
  pausedByOS = false
  dirty = true
  react()
})
function input() {
  const pads = [...pointers.values()].map((el) => el.dataset.pad)
  const left = keys.has('KeyA') || keys.has('ArrowLeft') || pads.includes('left')
  const right = keys.has('KeyD') || keys.has('ArrowRight') || pads.includes('right')
  return {
    steer: Number(right) - Number(left),
    gas: touch || save.assisted || keys.has('KeyW') || keys.has('ArrowUp'),
    brake: keys.has('KeyS') || keys.has('ArrowDown') || pads.includes('brake'),
    boost: keys.has('ShiftLeft') || keys.has('ShiftRight') || pads.includes('boost'),
    drift: keys.has('Space') || pads.includes('drift'),
  }
}
function frame(now) {
  requestAnimationFrame(frame)
  const ms = previous ? Math.max(0, now - previous) : 0
  previous = now
  const dt = Math.min(ms * 0.001, 0.15)
  if (busy() && !dirty) return
  if (!busy() && phase === 'count') {
    count = Math.max(0, count - dt)
    if (!count) phase = 'race'
    updateHud(race, count)
  } else if (!busy() && phase === 'race') {
    sample(ms)
    acc += dt
    let controls = input()
    race.brake = controls.brake
    while (acc >= 1 / 120 && !race.done) {
      race.tick(1 / 120, controls)
      acc -= 1 / 120
    }
    updateHud(race, 0)
    if (race.done) finish()
  }
  if (phase === 'result' && !dirty) return
  menuDelta += dt
  if (phase === 'menu' && !dirty && menuDelta < 1 / 30) return
  world.draw(race, phase === 'menu', busy() ? 0 : menuDelta, save.view)
  dirty = false
  menuDelta = 0
  audio()
}
async function boot() {
  await initPlatform(react)
  progress(12)
  loadAudio()
  daily().then((data) => {
    today = data
    if (phase === 'menu' && !layer) panel()
  })
  await new Promise((resolve) => {
    let css = document.querySelector('link[rel=stylesheet]')
    if (!css || css.sheet) resolve()
    else css.onload = css.onerror = resolve
  })
  await Promise.all([document.fonts.load('italic 900 32px Display'), document.fonts.load('700 20px Barlow')])
  progress(34)
  try {
    if (!window.WebGL2RenderingContext) throw Error('No WebGL2')
    world = await createWorld(canvas)
  } catch {
    const copy = canvas.cloneNode(false)
    canvas.replaceWith(copy)
    canvas = copy
    world = await canvasWorld(canvas)
  }
  progress(65)
  world.resize(save.quality)
  phase = 'menu'
  choose(save.route)
  world.draw(race, true, 0)
  progress(98)
  document.querySelector('#load').remove()
  requestAnimationFrame(() => {
    progress(100)
    signal('game_ready')
    requestAnimationFrame(frame)
  })
}
boot().catch((e) => {
  console.error(e)
  document.querySelector('#load').innerHTML =
    '<span>3D view unavailable</span><button onclick="location.reload()">Retry</button>'
})
