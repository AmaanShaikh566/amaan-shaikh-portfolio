// One full turn of the room, one full day. Chapter numbers match the <section>s in index.html.
export type Shot = {
  at: number
  pos: [number, number, number]
  look: [number, number, number]
  fov: number
  side: number // how far the subject sits right (+) or left (-) of centre, as a share of width
}

export const shots: Shot[] = [
  { at: 0, pos: [0, 1.6, 0.35], look: [0, 1.36, -10], fov: 52, side: 0 },
  { at: 0.4, pos: [0, 1.78, -1.9], look: [-4, -1.5, -40], fov: 48, side: 0 },
  { at: 1, pos: [-23, -7, -15], look: [-29.5, -7.2, -58], fov: 42, side: 0.1 },
  { at: 2, pos: [9, -6, -14], look: [3, -7.4, -58], fov: 42, side: 0.1 },
  { at: 2.3, pos: [0.1, 1.78, -1.9], look: [1, -0.5, -40], fov: 48, side: 0.02 },
  { at: 2.42, pos: [0.05, 1.74, 1.3], look: [-0.25, 0.95, -1.6], fov: 58, side: 0 },
  { at: 2.68, pos: [-0.75, 1.62, 2.2], look: [1.6, 1.15, 0.0], fov: 52, side: 0.04 },
  { at: 3, pos: [-1.45, 1.36, 1.87], look: [0.68, 1.0, 1.87], fov: 24, side: 0.29 },
  { at: 3.5, pos: [-0.9, 1.6, 1.7], look: [1.0, 1.0, 4.0], fov: 52, side: 0 },
  { at: 4, pos: [-0.55, 1.5, 1.75], look: [-0.92, 0.98, 4.4], fov: 46, side: 0.17 },
  { at: 5, pos: [-0.72, 1.2, 3.08], look: [-0.72, 1.04, 4.2], fov: 40, side: 0.2 },
  { at: 6, pos: [-0.42, 1.24, 3.12], look: [-0.74, 1.04, 4.2], fov: 40, side: 0.2 },
  { at: 7, pos: [-0.98, 1.17, 3.12], look: [-0.7, 1.04, 4.2], fov: 40, side: 0.2 },
  { at: 8, pos: [-0.72, 1.42, 3.5], look: [-0.76, 0.77, 3.99], fov: 40, side: 0.29 },
  { at: 9, pos: [-0.62, 1.12, 3.2], look: [-0.26, 0.94, 4.1], fov: 36, side: -0.18 },
  { at: 9.36, pos: [-0.1, 1.5, 2.6], look: [-1.8, 1.1, 2.0], fov: 52, side: 0 },
  { at: 9.6, pos: [0.0, 1.55, 1.7], look: [-0.1, 1.45, -8], fov: 50, side: 0 },
  { at: 10, pos: [0, 1.6, 0.35], look: [0, 1.36, -10], fov: 52, side: 0 },
]

export type Light = {
  at: number
  top: string; low: string
  sun: string; sunI: number
  hemi: number
  room: number // ceiling light
  glow: number // screens, light bar, city windows
  shade: number // scrim behind the copy
  clock: number // minutes past midnight
}

export const lights: Light[] = [
  { at: 0, top: '#86a5bf', low: '#ddd3c2', sun: '#ffe2b8', sunI: 3.4, hemi: 1.5, room: 0, glow: 0, shade: 0, clock: 430 },
  { at: 1, top: '#86adca', low: '#dcd8cc', sun: '#ffeccb', sunI: 3.6, hemi: 1.7, room: 0, glow: 0, shade: 0, clock: 510 },
  { at: 2, top: '#86adca', low: '#dcd8cc', sun: '#ffeccb', sunI: 3.6, hemi: 1.7, room: 0, glow: 0, shade: 0, clock: 550 },
  { at: 3, top: '#7fa9cc', low: '#d8dcd8', sun: '#fff0d8', sunI: 3.4, hemi: 1.3, room: 4, glow: 0.4, shade: 1, clock: 585 },
  { at: 4, top: '#7fa0c4', low: '#e0c9a6', sun: '#ffe0b4', sunI: 2.6, hemi: 0.95, room: 5, glow: 0.5, shade: 0.92, clock: 600 },
  { at: 5, top: '#6f86ad', low: '#e0b98a', sun: '#ffc487', sunI: 1.8, hemi: 0.6, room: 4, glow: 0.8, shade: 0.94, clock: 750 },
  { at: 6, top: '#5668a0', low: '#e09a68', sun: '#ffa868', sunI: 1.2, hemi: 0.42, room: 3, glow: 1, shade: 0.94, clock: 965 },
  { at: 7, top: '#3d4a80', low: '#d58a5c', sun: '#ff9a5a', sunI: 0.8, hemi: 0.32, room: 2.4, glow: 1, shade: 0.94, clock: 1080 },
  { at: 8, top: '#2a3266', low: '#a86358', sun: '#ff8a5a', sunI: 0.4, hemi: 0.26, room: 2.4, glow: 1, shade: 0.94, clock: 1150 },
  { at: 9, top: '#10143a', low: '#33305c', sun: '#7f93d8', sunI: 0.3, hemi: 0.18, room: 1.8, glow: 1, shade: 0.96, clock: 1305 },
  { at: 10, top: '#070a20', low: '#302c54', sun: '#7f93d8', sunI: 0.35, hemi: 0.3, room: 0.7, glow: 1, shade: 0, clock: 1425 },
]

/** Monotone cubic through (xs, ys): smooth, and never overshoots a shot. */
export function curve(xs: number[], ys: number[]) {
  const n = xs.length
  const d = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]))
  const m = ys.map((_, i) => {
    if (i === 0 || i === n - 1) return 0
    const a = d[i - 1], b = d[i]
    if (a * b <= 0) return 0
    const h0 = xs[i] - xs[i - 1], h1 = xs[i + 1] - xs[i]
    const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0
    return (w1 + w2) / (w1 / a + w2 / b)
  })
  return (x: number) => {
    if (x <= xs[0]) return ys[0]
    if (x >= xs[n - 1]) return ys[n - 1]
    let i = 0
    while (x > xs[i + 1]) i++
    const h = xs[i + 1] - xs[i], s = (x - xs[i]) / h, s2 = s * s, s3 = s2 * s
    return (2 * s3 - 3 * s2 + 1) * ys[i] + (s3 - 2 * s2 + s) * h * m[i] + (3 * s2 - 2 * s3) * ys[i + 1] + (s3 - s2) * h * m[i + 1]
  }
}

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))

export function buildCamera() {
  const xs = shots.map((s) => s.at)
  let prev = 0
  const yaw = shots.map((s) => {
    let a = Math.atan2(s.look[0] - s.pos[0], -(s.look[2] - s.pos[2]))
    while (a < prev - Math.PI) a += Math.PI * 2
    while (a > prev + Math.PI) a -= Math.PI * 2
    return (prev = a)
  })
  const pitch = shots.map((s) => Math.atan2(s.look[1] - s.pos[1], Math.hypot(s.look[0] - s.pos[0], s.look[2] - s.pos[2])))
  const c = [0, 1, 2].map((k) => curve(xs, shots.map((s) => s.pos[k])))
  const cy = curve(xs, yaw), cp = curve(xs, pitch), cf = curve(xs, shots.map((s) => s.fov)), cs = curve(xs, shots.map((s) => s.side))
  return (t: number) => ({ x: c[0](t), y: c[1](t), z: c[2](t), yaw: cy(t), pitch: cp(t), fov: cf(t), side: cs(t) })
}

export function buildLight() {
  const xs = lights.map((l) => l.at)
  const num = (k: 'sunI' | 'hemi' | 'room' | 'glow' | 'shade' | 'clock') => curve(xs, lights.map((l) => l[k]))
  const col = (k: 'top' | 'low' | 'sun') => {
    const ch = [0, 1, 2].map((i) => curve(xs, lights.map((l) => hex(l[k])[i])))
    return (t: number) => ch.map((f) => Math.round(f(t))) as [number, number, number]
  }
  const top = col('top'), low = col('low'), sun = col('sun')
  const sunI = num('sunI'), hemi = num('hemi'), room = num('room'), glow = num('glow'), shade = num('shade'), clock = num('clock')
  return (t: number) => ({ top: top(t), low: low(t), sun: sun(t), sunI: sunI(t), hemi: hemi(t), room: room(t), glow: glow(t), shade: shade(t), clock: clock(t) })
}
export type Now = ReturnType<ReturnType<typeof buildLight>>
