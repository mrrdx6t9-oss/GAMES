import { save, platform } from './platform.js'
import { routes, format, tokens } from './race.js'
import { paints } from './car.js'
export const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0
document.body.classList.toggle('touch', touch)
const app = document.getElementById('app')
const icons = {
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  arrow: 'M3 12h18m-7-7 7 7-7 7',
  pause: 'M8 5v14M16 5v14',
  close: 'M6 6l12 12M6 18L18 6',
  mute: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0 6-6',
  sound: 'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 5q7 7 0 14',
  options: 'M3 6h9m4 0h5M3 12h3m4 0h11M3 18h11m4 0h3M12 4v4m-6 2v4m8 2v4',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  boost: 'M14 2 4 14h7l-1 8 10-13h-7z',
  clock: 'M9 2h6M12 10v4l3 1M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  flag: 'M5 22V4q3-3 7-1t8 0v11q-4 2-8 0t-7 0',
  paint: 'M12 2Q4 11 4 14a8 8 0 0 0 16 0Q20 11 12 2zM8 14q0 3 3 4',
  restart: 'M4 7v6h6M5 12a8 8 0 1 1 2 6',
  trophy: 'M7 3h10v5q0 7-5 7T7 8zM7 5H3q0 6 5 6m9-6h4q0 6-5 6M12 15v5m-4 1h8',
  info: 'M12 11v6m0-10v.2M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
}
const icon = (id) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[id] + '"/></svg>'
const btn = (id, label, ico = id) =>
  '<button class="square" data-act="' +
  id +
  '" aria-label="' +
  label +
  '" title="' +
  label +
  '">' +
  icon(ico) +
  '</button>'
const soundBtn = () => btn('sound', save.muted ? 'Unmute' : 'Mute', save.muted ? 'mute' : 'sound')
const best = (t) => (t ? format(t) : '—')
const bars = '<span class="mark"><i></i><i></i><i></i></span>'
const names = ['Solar flare', 'Lagoon', 'Volt', 'Pearl', 'Iris', 'Cherry']
const cameras = ['Chase', 'Wide', 'Bumper']
const hints = () =>
  touch
    ? 'Auto throttle · Hold the arrows to turn'
    : '<kbd>W</kbd> Gas <kbd>S</kbd> Brake <kbd>A</kbd><kbd>D</kbd> Steer <kbd>Shift</kbd> Boost <kbd>Space</kbd> Drift'
export function menu(mode, challenge) {
  const i = save.route,
    r = routes[i],
    solo = mode === 'trial',
    roam = mode === 'roam',
    record = roam ? save.island[3] : (solo ? save.times : save.best)[i]
  app.className = 'menu'
  app.innerHTML = `<div class="wash"></div>
 <div class="tools">${soundBtn()}${btn('options', 'Settings')}</div>
 <div class="identity"><div class="kicker">${bars} COASTAL SERIES</div><h1>Sunbreak</h1></div>
 <section class="selector">
 <div class="tabs"><button data-act="sprint" class="${!solo && !roam ? 'active' : ''}">${icon('flag')}Sprint</button><button data-act="trial" class="${solo ? 'active' : ''}">${icon('clock')}Time trial</button><button data-act="roam" class="${roam ? 'active' : ''}">${icon('boost')}Roam</button></div>
 <div class="route"><div><small>${roam ? 'FREE DRIVE' : 'ROUTE 0' + (i + 1) + ' &nbsp; / &nbsp; 03'}</small><h2>${roam ? 'Sol Island' : r.name}</h2></div><div class="pair" style="display:${roam ? 'none' : 'flex'}">${btn('prev', 'Previous route', 'left')}${btn('next', 'Next route', 'right')}</div></div>
 <div class="meta">${roam ? 'FIND 12 BOLTS' : (r.length / 1000).toFixed(2) + ' KM'} <b>•</b> ${roam ? 'JUMPS' : solo ? 'SOLO' : '5 RIVALS'} <b>•</b> ${roam ? 'SOLO' : ['EASY', 'SPORT', 'EXPERT'][i]}</div>
 <div class="record">${icon('trophy')} Best &nbsp;${best(record)} ${solo || roam ? '' : '<span>' + save.wins[i] + ' wins</span>'}</div>
 <button class="primary" data-act="start">${roam ? 'Explore' : solo ? 'Start trial' : 'Race now'} ${icon('arrow')}</button>
 </section>
 <div class="livery"><div><span>${icon('paint')} ${names[save.paint]}</span><small>GT – 01</small></div><div class="swatches">${paints.map((c, j) => '<button data-act="color' + j + '" title="' + names[j] + '" aria-label="' + names[j] + '" aria-pressed="' + (j === save.paint) + '" style="--paint:' + c + '"></button>').join('')}</div></div>
 <div class="hint">${hints()}</div>
 <button class="challenge" data-act="daily">${icon('clock')}<span><small>DAILY TRIAL</small>${routes[challenge.course].name} &nbsp; ${format(challenge.target_ms / 1000)}</span>${icon('right')}</button>`
}
export function modal(kind, phase) {
  const options = kind === 'options'
  const toggle = (a, b, c) =>
    `<button data-act="${a}" class="row">${b}<strong>${c} ${icon('right')}</strong></button>`
  let body = options
    ? `
 ${toggle('quality', 'Graphics', { auto: 'Auto', eco: 'Eco', '4k': '4K' }[save.quality])}
 ${toggle('view', 'Camera', cameras[save.view])}
 ${toggle('music', 'Music', save.music ? 'On' : 'Off')}
 ${toggle('sound', 'Sound', save.muted ? 'Off' : 'On')}
 ${touch ? '' : toggle('assist', 'Auto throttle', save.assisted ? 'On' : 'Off')}
 ${toggle('guide', 'How to play', 'Controls')}
 ${toggle('credits', 'Credits', 'Audio & art')}`
    : kind === 'credits'
      ? `
 <p>Sunbreak · Coastal Series</p><p>Music by Bogart VGM<br>Retroracing Beach and Retroracing Results, CC BY 4.0</p>
 <p>Engine by qubodup and tire squeal by audible-edge (Tom Haigh), CC BY 3.0. Audio via OpenGameArt, edited for play.</p><p>Sky made with Magnific. Built with Three.js and Barlow.</p>
 <button class="row" data-act="options">Back to settings</button>`
      : kind === 'guide'
        ? `
 <p>Beat five rivals in a sprint or race the clock in a time trial. Charge gates refill boost. In Roam, find all 12 bolts in any order. Follow the green dots on the island map.</p>
 <p>${touch ? 'The car accelerates automatically. Hold left or right to steer. Use Brake for tight turns.' : 'W or ↑ accelerates. S or ↓ brakes. Steer with A and D or the arrow keys. Press P to pause and C to switch cameras.'}</p>
 <p>${touch ? 'Hold Drift while turning' : 'Hold Space while turning'} above 58 km/h to recharge. ${touch ? 'Hold the lightning button' : 'Hold Shift'} on a straight to boost.</p>
 <button class="row" data-act="options">Back to settings</button>`
        : `
 <button class="primary" data-act="resume">Resume ${icon('arrow')}</button>
 ${toggle('restart', 'Restart', '')}${toggle('options', 'Settings', '')}${toggle('home', 'Leave race', '')}`
  document.getElementById('overlay')?.remove()
  app.insertAdjacentHTML(
    'beforeend',
    `<div id="overlay"><section class="panel"><div class="paneltop"><h2>${{ guide: 'How to play', pause: 'Paused', options: 'Settings', credits: 'Credits' }[kind]}</h2>${btn('close', 'Close')}</div>${body}</section></div>`,
  )
}
export function results(r, target, newBest, daily) {
  let won = r.solo ? r.time <= target : r.place === 1
  app.className = 'results'
  app.innerHTML = `<div class="wash"></div><div class="tools">${soundBtn()}</div><section class="summary">
 <div class="kicker">${bars} ${r.route.name} • ${r.roam ? 'Roam' : daily ? 'Daily trial' : r.solo ? 'Time trial' : 'Sprint'}</div>
 <h1>${r.roam ? 'All clear' : r.solo ? (won ? 'Target beat' : 'Finished') : won ? 'Victory' : r.place + ['', '', 'nd', 'rd', 'th', 'th', 'th'][r.place] + ' place'}</h1>
 <div class="row">Finish time <strong>${format(r.time)}</strong></div>
 <div class="row">${newBest ? 'New personal best' : 'Best time'} <strong>${format((r.roam ? save.island : r.solo ? save.times : save.best)[r.index])}</strong></div>
 <div class="row">${r.roam ? 'Bolts found' : r.solo ? 'Target time' : 'Drift distance'} <strong>${r.roam ? '12 / 12' : r.solo ? format(target) : Math.round(r.skill) + ' m'}</strong></div>
 <div class="actions"><button data-act="restart" class="primary">Retry ${icon('restart')}</button><button data-act="home" class="secondary">Routes</button></div></section>`
}
let ui = {},
  mapCtx
export function hud(r, target) {
  app.className = 'race'
  app.innerHTML = `<div class="edges"></div><div class="tools">${btn('view', 'Switch camera', 'camera')}${btn('pause', 'Pause')}</div>
 <div class="raceinfo"><div><small>${r.roam ? 'BOLTS' : r.solo ? 'TARGET' : 'POSITION'}</small><em id="place"></em></div><div><small>TIME</small><em id="timer"></em></div></div>
 <div class="progress"><div id="track"></div><span id="percent"></span></div>
 <div id="count"></div><div id="note"></div><div id="coach"></div>
 <canvas id="map" width="320" height="360"></canvas>
 <div class="gauge"><div><b id="gear">1</b><em id="speed">0</em><small>KM/H</small></div><div class="boost">${icon('boost')}<div><div id="fuel"></div></div></div></div>
 <div class="pads"><div><button data-pad="left" aria-label="Left">${icon('left')}</button><button data-pad="right" aria-label="Right">${icon('right')}</button></div>
 <div><button data-pad="brake">Brake</button><button data-pad="drift">Drift</button><button data-pad="boost" aria-label="Boost">${icon('boost')}</button></div></div>`
  ui = {}
  app.querySelectorAll('[id]').forEach((o) => (ui[o.id] = o))
  mapCtx = ui.map.getContext('2d')
  ui.place.textContent = r.roam ? '12 / 12' : r.solo ? format(target) : '6 / 6'
  updateHud(r, 3)
}
export function updateHud(r, count) {
  const val = (id, t) => {
    if (ui[id].textContent !== t) ui[id].textContent = t
  }
  if (r.roam) val('place', r.found.size + ' / 12')
  else if (!r.solo) val('place', r.place + ' / 6')
  val('timer', r.time ? format(r.time) : '00:00.00')
  val('speed', String(Math.round(Math.abs(r.v) * 3.6)))
  val('gear', r.v < 0 ? 'R' : String(Math.min(7, 1 + Math.floor(r.v / 13))))
  let pct = ((r.roam ? r.found.size : r.s) / r.route.length) * 100
  val('percent', Math.floor(pct) + '%')
  ui.track.style.width = pct + '%'
  ui.fuel.style.width = r.fuel * 100 + '%'
  val('count', count > 0 ? String(Math.ceil(count)) : r.time < 0.77 ? 'GO' : '')
  val(
    'note',
    r.hit > 0.21
      ? 'CONTACT'
      : r.flash > 0
        ? r.roam
          ? 'BOLT +35%'
          : 'CHARGE +17%'
        : r.air > 0.15
          ? 'AIR  ' + r.air.toFixed(1) + ' S'
          : r.drift > 0.5
            ? 'DRIFT  +' + Math.round(r.combo * 20) + '%'
            : r.boosting
              ? 'BOOST'
              : '',
  )
  val(
    'coach',
    count > 0
      ? r.roam
        ? 'Find all 12 bolts'
        : r.solo
          ? 'Beat the target time'
          : 'Finish first'
      : Math.abs(r.v) < 1 && r.time < 10 && !save.assisted
        ? 'Hold W or ↑ to accelerate'
        : r.s < 185 && r.time < 9
          ? touch
            ? 'Steer with the arrows'
            : 'A / D to steer  •  Shift to boost'
          : r.s > 310 && r.s < 510
            ? touch
              ? 'Hold Drift while turning to charge'
              : 'Space + turn to charge boost'
            : '',
  )
  if (touch && r.v < 1 && count <= 0) val('coach', '')
  const c = mapCtx
  c.clearRect(0, 0, 320, 360)
  if (r.roam) {
    c.save()
    c.translate(160, 190)
    c.scale(0.43, 0.43)
    c.fillStyle = '#0a1529a8'
    c.fillRect(-330, -330, 660, 660)
    c.fillStyle = '#a1b2bd'
    for (let x of [-240, 0, 240]) {
      c.fillRect(x - 7, -305, 14, 610)
      c.fillRect(-305, x - 7, 610, 14)
    }
    c.fillStyle = '#daff3f'
    tokens.forEach(([x, z], j) => {
      if (!r.found.has(j)) {
        c.beginPath()
        c.arc(x, z, 14, 0, Math.PI * 2)
        c.fill()
      }
    })
    c.translate(r.x, r.z)
    c.rotate(r.a)
    c.beginPath()
    c.moveTo(0, -40)
    c.lineTo(-25, 26)
    c.lineTo(0, 18)
    c.lineTo(25, 26)
    c.closePath()
    c.lineWidth = 8
    c.strokeStyle = '#172030'
    c.stroke()
    c.fillStyle = 'white'
    c.fill()
    c.restore()
    return
  }
  const a = r.path(r.s),
    to = (s, d = 0) => {
      let p = r.path(s, d),
        dx = p.x - a.x,
        dz = p.z - a.z
      return [
        160 + (dx * Math.cos(a.a) + dz * Math.sin(a.a)) * 1.18,
        278 + (-dx * Math.sin(a.a) + dz * Math.cos(a.a)) * 1.18,
      ]
    }
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.beginPath()
  for (let t = -45; t < 250 && r.s + t < r.route.length; t += 3) c.lineTo(...to(r.s + t))
  for (let [w, color] of [
    [26, '#101827b5'],
    [12, '#f9f6e4'],
  ]) {
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  }
  for (let b of r.cars) {
    if (b.s - r.s > 230) continue
    c.beginPath()
    c.arc(...to(b.s, b.x), 7, 0, Math.PI * 2)
    c.fillStyle = '#ff552c'
    c.fill()
  }
  c.save()
  c.translate(...to(r.s, r.x))
  c.beginPath()
  c.moveTo(0, -22)
  c.lineTo(16, 15)
  c.lineTo(0, 9)
  c.lineTo(-16, 15)
  c.closePath()
  c.strokeStyle = '#0c1420'
  c.lineWidth = 5
  c.stroke()
  c.fillStyle = '#daff3f'
  c.fill()
  c.restore()
}
