import { asset } from './asset.js'
import { platform, save } from './platform.js'
const tracks = {}
let enabled = false
export function loadAudio() {
  for (let id of ['beach', 'motor', 'skid', 'results']) {
    const a = new Audio(asset(id + '.mp3'))
    a.loop = id !== 'results'
    a.preload = 'auto'
    a.preservesPitch = false
    tracks[id] = a
  }
}
export function unlock() {
  if (enabled) return
  enabled = true
  for (let a of Object.values(tracks)) {
    a.volume = 0
    a.play().catch(() => {})
    a.pause()
  }
}
export function sound(phase, r, stopped) {
  if (!enabled) return
  const silent = stopped || platform.ad || platform.pause || !platform.audio || save.muted || document.hidden
  const race = phase === 'race' || phase === 'count',
    moving = race && r.v > 2
  const rpm = Math.min(2.8, 0.73 + r.v * 0.015 + (r.v % 13) * 0.05 + (r.boosting ? 0.2 : 0))
  const set = (id, level, rate = 1) => {
    let a = tracks[id]
    if (silent || !level) {
      if (!a.paused) a.pause()
      return
    }
    a.volume = level
    if (Math.abs(a.playbackRate - rate) > 0.015) a.playbackRate = rate
    if (a.paused && !a.ended) a.play().catch(() => {})
  }
  set('motor', race ? (moving ? 0.44 : 0.25) : 0, rpm)
  set('skid', moving && (r.brake || r.hit > 0.25 || r.drift > 0.4) ? 0.31 : 0, r.hit > 0.25 ? 0.64 : 1)
  set('beach', phase !== 'result' && save.music ? (race ? 0.29 : 0.43) : 0)
  set('results', phase === 'result' && save.music ? 0.51 : 0)
}
export function resetResult() {
  tracks.results.currentTime = 0
}
