const bridge = window.sdk
const base = {
  route: 0,
  island: [0, 0, 0, 0],
  paint: 0,
  best: [0, 0, 0],
  wins: [0, 0, 0],
  times: [0, 0, 0],
  music: true,
  muted: false,
  view: 0,
  quality: 'auto',
  assisted: false,
}
export const save = { ...base }
const key = 'sunbreak_v1'
export const platform = { pause: false, audio: true, ad: false, language: 'en' }
let writes = Promise.resolve()
export function persist() {
  const data = JSON.stringify(save)
  if (PLAYGAMA) {
    if (bridge) writes = writes.then(() => bridge.storage.set([key], [data])).catch(() => {})
  } else {
    try {
      localStorage.setItem(key, data)
    } catch {}
  }
  return writes
}
export function event(name, data) {
  try {
    bridge?.analytics?.send(name, data)?.catch?.(() => {})
  } catch {}
}
export function signal(name) {
  try {
    bridge?.platform.sendMessage(name)?.catch?.(() => {})
  } catch {}
}
export function progress(n) {
  bridge?.setGameLoadingProgress(n)
}
export async function initPlatform(change) {
  let raw
  if (PLAYGAMA && bridge) {
    platform.language = { en: 'en' }[bridge.platform.language] || 'en'
    platform.audio = bridge.platform.isAudioEnabled !== false
    bridge.platform.on(bridge.EVENT_NAME.AUDIO_STATE_CHANGED, (v) => {
      platform.audio = !!v
      change()
    })
    bridge.platform.on(bridge.EVENT_NAME.PAUSE_STATE_CHANGED, (v) => {
      platform.pause = !!v
      change()
    })
    bridge.advertisement.on(bridge.EVENT_NAME.INTERSTITIAL_STATE_CHANGED, (v) => {
      platform.ad = v === 'loading' || v === 'opened'
      change()
    })
    try {
      ;[raw] = await bridge.storage.get([key])
    } catch {}
  } else if (!PLAYGAMA) {
    try {
      raw = localStorage.getItem(key)
    } catch {}
  }
  try {
    let data = typeof raw === 'string' ? JSON.parse(raw) : raw
    for (let k in base)
      if (
        data &&
        typeof data[k] === typeof base[k] &&
        (!Array.isArray(base[k]) ||
          (Array.isArray(data[k]) &&
            data[k].length === base[k].length &&
            data[k].every((n) => Number.isFinite(n) && n >= 0)))
      )
        save[k] = data[k]
  } catch {}
  for (let k of ['route', 'view', 'paint'])
    if (!Number.isInteger(save[k]) || save[k] < 0 || save[k] > (k === 'paint' ? 5 : 2)) save[k] = 0
  if (!['auto', 'eco', '4k'].includes(save.quality)) save.quality = 'auto'
  document.documentElement.lang = platform.language
}
export function interstitial(change) {
  if (!bridge?.advertisement.isInterstitialSupported) return
  const failed = () => {
    platform.ad = false
    change()
  }
  platform.ad = true
  change()
  try {
    bridge.advertisement.showInterstitial('race_end')?.catch?.(failed)
  } catch {
    failed()
  }
}
let frames = [],
  duration = 0
export function sample(ms) {
  if (ms <= 0 || ms > 60000) return
  frames.push(ms)
  duration += ms
  if (duration < 30000) return
  frames.sort((a, b) => a - b)
  const pct = (p) => Math.round(frames[Math.floor((frames.length - 1) * p)])
  let out = {
    game_version: '1.0.0',
    target_fps: 60,
    window_ms: Math.round(duration),
    active_ms: Math.round(duration),
    frame_count: frames.length,
    fps_avg: Math.round((1000 * frames.length) / duration),
    fps_p10: Math.round(1000 / Math.max(1, pct(0.9))),
    frame_time_p50_ms: pct(0.5),
    frame_time_p95_ms: pct(0.95),
    frame_time_p99_ms: pct(0.99),
    frame_time_max_ms: pct(1),
  }
  for (let m of [50, 100, 250, 500, 1000]) out['frames_over_' + m + 'ms'] = frames.filter((v) => v > m).length
  event('performance_sample', out)
  frames = []
  duration = 0
}
export async function daily() {
  const day = new Date().getUTCDay(),
    local = {
      course: [2, 0, 1, 2, 0, 1, 2][day],
      target_ms: [78000, 49000, 61000, 75000, 46000, 59000, 74000][day],
    }
  if (!PLAYGAMA) {
    try {
      const res = await fetch('https://aeceryramgzjhjsacukn.supabase.co/rest/v1/rpc/sunbreak_today', {
        method: 'POST',
        headers: {
          apikey: 'sb_publishable_aHCzOBmwCn8hdMpbNVHWVA_SknuAMrA',
          'Content-Type': 'application/json',
        },
        body: '{}',
      })
      const [item] = await res.json()
      if ([0, 1, 2].includes(item.course) && Number.isInteger(item.target_ms)) return item
    } catch {}
  }
  return local
}
