import { DoubleSide, ExtrudeGeometry, Group, LatheGeometry, MeshLambertMaterial, Path, Shape, TubeGeometry, CatmullRomCurve3, Vector2, Vector3 } from 'three'
import { Batch, box, cyl, paint, plane, rng } from './kit'

// Both buildings are modelled from photographs of the real ones.
const DEVA = '"Kohinoor Devanagari", "Nirmala UI", "Noto Sans Devanagari", sans-serif'
const flat = (color: string) => new MeshLambertMaterial({ color, toneMapped: false })

export function buildColleges(ground: number) {
  const lit: [MeshLambertMaterial, number][] = []
  /** A painted surface that also glows at night. */
  const glow = (map: ReturnType<typeof paint>, light: ReturnType<typeof paint>, power: number) => {
    const m = new MeshLambertMaterial({ map, emissiveMap: light, emissive: '#ffffff', emissiveIntensity: 0, toneMapped: false })
    lit.push([m, power])
    return m
  }
  const sign = (w: number, h: number, bg: string, lines: [string, string, string, number][]) => {
    const t = paint(w, h, (c) => {
      c.fillStyle = bg; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'
      for (const [text, font, color, y] of lines) { c.font = font; c.fillStyle = color; c.fillText(text, w / 2, h * y, w * 0.94) }
    })
    return glow(t, t, 0.6)
  }

  // --- Modern College, Shivajinagar: cream bands, ribbon windows, dark red pillars ---
  const a = new Batch([-29.5, ground, -58], 0.08)
  const cream = flat('#ead9a4'), sill = flat('#f3e9c8'), red = flat('#9e2f2f'), black = flat('#26272b'), plinth = flat('#8b8780'), roof = flat('#b9b1a0'), pale = flat('#e4dfd2')
  const bays = 9, bay = 2.9, W = bays * bay, floor = 3.3, floors = 4, H = floor * floors, D = 11
  const windows = (on: boolean) => paint(1024, 128, (c, w, h) => {
    const r = rng(41), n = bays * 4, s = w / n
    c.fillStyle = on ? '#000' : '#3a444e'; c.fillRect(0, 0, w, h)
    for (let i = 0; i < n; i++) {
      const v = r(), k = r()
      if (on) { if (Math.floor(i / 4) % 3 !== 1 && v < 0.75) { c.fillStyle = k > 0.4 ? '#ffd48a' : '#fff0cf'; c.fillRect(i * s + 2, 6, s - 4, h - 12) } continue }
      c.fillStyle = v > 0.7 ? '#22292f' : v > 0.35 ? '#56646f' : '#46525c'; c.fillRect(i * s + 2, 6, s - 4, h - 12)
      c.fillStyle = 'rgba(205,222,230,.28)'; c.fillRect(i * s + 3, 8, s - 6, 26)
      c.strokeStyle = '#e8e4d8'; c.lineWidth = 3; c.strokeRect(i * s + 1, 4, s - 2, h - 8); c.beginPath(); c.moveTo(i * s, 38); c.lineTo(i * s + s, 38); c.stroke()
    }
  })
  const glass = glow(windows(false), windows(true), 1.1)
  a.add(box(W, H, D), cream, [0, H / 2, -D / 2])
  a.add(box(W + 1.2, 0.35, D + 1.4), roof, [0, H + 0.15, -D / 2]); a.add(box(W + 1.3, 0.6, 0.25), red, [0, H + 0.35, 0.75])
  a.add(box(6, 2.6, 5), cream, [-W / 4, H + 1.5, -D / 2]); a.add(cyl(1.1, 1.1, 1.7, 16), black, [W / 4, H + 1.1, -D / 2])
  for (let f = 0; f < floors; f++) {
    a.add(plane(W, 1.75), glass, [0, f * floor + 2.15, 0.03])
    a.add(box(W, 1.3, 0.42), cream, [0, f * floor + 0.62, 0.2]); a.add(box(W, 0.12, 0.62), sill, [0, f * floor + 1.29, 0.26]); a.add(box(W, 0.14, 0.7), sill, [0, f * floor + 3.08, 0.3])
  }
  for (let i = 0; i <= bays; i++) a.add(box(0.82, H + 0.1, 0.95), red, [(i - bays / 2) * bay, H / 2, 0.35])
  // side wings of plain wall, and the block next door
  for (const s of [-1, 1]) for (let f = 0; f < floors; f++) for (let k = 0; k < 3; k++) a.add(box(0.1, 1.5, 1.6), black, [s * (W / 2 + 0.01), f * floor + 2.1, -2 - k * 3.4])
  // dark stone entrance
  const E = bay * 3
  a.add(box(E + 1, floor + 0.1, 1.5), black, [0, floor / 2, 0.75]); for (let i = 0; i < 3; i++) { a.add(plane(2.1, 2.5), glow(paint(8, 8, (c) => { c.fillStyle = '#5b6268'; c.fillRect(0, 0, 8, 8) }), paint(8, 8, (c) => { c.fillStyle = '#ffd9a0'; c.fillRect(0, 0, 8, 8) }), 0.9), [(i - 1) * bay, 1.3, 1.52]); a.add(box(0.08, 2.5, 0.06), pale, [(i - 1) * bay, 1.3, 1.55]) }
  for (let i = 0; i < 3; i++) a.add(box(E + 2 + i, 0.18, 1 + i * 0.5), plinth, [0, 0.4 - i * 0.16, 1.9 + i * 0.3])
  const F = (px: number) => `700 ${px}px Khand, "Arial Narrow", sans-serif`
  a.add(box(17.6, 1.45, 0.2), pale, [0, floor + 0.75, 1.55]); a.add(plane(17.4, 1.3), sign(1740, 130, '#f8f6f0', [['Modern College of Arts, Science and Commerce, Pune 5', F(92), '#b3282d', 0.56]]), [0, floor + 0.75, 1.67])
  a.add(box(9.2, 1.35, 0.2), pale, [0, floor * 2 + 0.72, 0.95]); a.add(plane(9, 1.2), sign(1080, 144, '#f8f6f0', [['मॉडर्न महाविद्यालय', `700 96px ${DEVA}`, '#b3282d', 0.54]]), [0, floor * 2 + 0.72, 1.07])
  // forecourt, wall and gate
  a.add(plane(W + 8, 8), flat('#b9ad98'), [0, 0.05, 5], [-Math.PI / 2, 0, 0])
  for (const s of [-1, 1]) { a.add(box(11.5, 1.2, 0.3), pale, [s * 10.2, 0.6, 8.6]); a.add(box(0.9, 2.4, 0.9), red, [s * 4.2, 1.2, 8.6]) }

  // --- MIT WPU, Kothrud: grey stone arcade, cream ribbed dome with a spire ---
  const b = new Batch([2.5, ground, -60], -0.06)
  const stone = flat('#8d9197'), light = flat('#b4b6b8'), deep = flat('#6d7177'), ivory = flat('#efe5cf'), rib = flat('#b98a6a'), gold = flat('#d9a441'), step = flat('#c9c5bb'), lawn = flat('#7f9a56'), hedge = flat('#4f6d3a')
  ivory.side = DoubleSide; ivory.emissive.set('#ffc98a'); lit.push([ivory, 0.32]); ivory.emissiveIntensity = 0
  const mw = 33, mh = 7.6, md = 12
  const arch = (s: Shape, x: number, y: number, w: number, h: number) => { const p = new Path(); p.moveTo(x - w / 2, y); p.lineTo(x - w / 2, y + h - w / 2); p.absarc(x, y + h - w / 2, w / 2, Math.PI, 0, true); p.lineTo(x + w / 2, y); p.closePath(); s.holes.push(p) }
  const wall = new Shape(); wall.moveTo(-mw / 2, 0); wall.lineTo(mw / 2, 0); wall.lineTo(mw / 2, mh); wall.lineTo(-mw / 2, mh); wall.closePath()
  for (let i = 0; i < 9; i++) arch(wall, (i - 4) * 2.45, 0.5, 1.75, 5.6)
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) for (const y of [0.9, 4.2]) arch(wall, s * (12.7 + i * 2.3), y, 1.25, 2.3)
  b.add(new ExtrudeGeometry(wall, { depth: 1.1, bevelEnabled: false, curveSegments: 10 }), stone)
  // the lit corridor behind the arches
  const inside = glow(paint(256, 64, (c, w, h) => { c.fillStyle = '#3f444b'; c.fillRect(0, 0, w, h); c.fillStyle = '#565c64'; for (let i = 0; i < 26; i++) c.fillRect(i * 10 + 2, 14, 5, 36); c.fillStyle = '#31363c'; c.fillRect(0, 31, w, 4) }),
    paint(16, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffdf9e'); g.addColorStop(1, '#a86a2c'); c.fillStyle = g; c.fillRect(0, 0, w, h) }), 0.85)
  b.add(plane(mw - 0.4, mh - 0.3), inside, [0, mh / 2, -0.5]); b.add(box(mw - 0.1, mh, md - 1), deep, [0, mh / 2, -md / 2 - 0.6])
  b.add(box(mw + 0.8, 0.45, md + 2.6), light, [0, mh + 0.2, -md / 2 + 0.7]); b.add(box(mw + 0.4, 0.7, 0.3), stone, [0, mh + 0.75, 1.5]); b.add(box(mw + 0.3, 0.22, 1.5), light, [0, 3.6 + mh * 0.42, 0.75])
  for (let i = 0; i < 10; i++) b.add(box(0.34, mh, 0.3), light, [(i - 4.5) * 2.45, mh / 2, 1.2])
  for (const s of [-1, 1]) b.add(box(1, mh + 1.2, 1.6), stone, [s * (mw / 2 - 0.3), mh / 2 + 0.5, 0.7])
  // dome
  const R = 5.6, base = mh + 0.4, dz = -5.2
  b.add(cyl(R + 0.7, R + 0.9, 1.5, 48), ivory, [0, base + 0.75, dz]); b.add(cyl(R + 1, R + 1, 0.3, 48), light, [0, base + 1.6, dz])
  for (let i = 0; i < 24; i++) { const t = (i / 24) * Math.PI * 2; b.add(box(0.7, 0.85, 0.1), deep, [Math.sin(t) * (R + 0.82), base + 0.75, dz + Math.cos(t) * (R + 0.82)], [0, t, 0]) }
  const curve = Array.from({ length: 25 }, (_, i) => { const u = (i / 24) * Math.PI * 0.5; return new Vector2(Math.max(0.01, Math.cos(u) * R * (1 + 0.05 * Math.sin(u * 2))), Math.pow(Math.sin(u), 0.95) * R * 1.04) })
  b.add(new LatheGeometry(curve, 48), ivory, [0, base + 1.7, dz])
  for (let i = 0; i < 20; i++) { const t = (i / 20) * Math.PI * 2; b.add(new TubeGeometry(new CatmullRomCurve3(curve.slice(0, 24).map((p) => new Vector3(Math.sin(t) * (p.x + 0.03), p.y, Math.cos(t) * (p.x + 0.03)))), 18, 0.085, 5), rib, [0, base + 1.7, dz]) }
  const top = base + 1.7 + R * 1.04
  b.add(cyl(0.75, 0.95, 0.6, 20), ivory, [0, top + 0.15, dz]); b.add(cyl(0.1, 0.55, 1, 16), gold, [0, top + 0.9, dz]); b.add(cyl(0.03, 0.09, 1.9, 8), gold, [0, top + 2.2, dz])
  // canopy, sign and steps
  b.add(box(9.4, 0.9, 5), ivory, [0, 5.0, 3.6]); b.add(box(10, 0.22, 5.5), light, [0, 5.55, 3.6])
  b.add(plane(9.1, 0.78), sign(1160, 100, '#efe5cf', [['MIT World Peace University', F(88), '#4a2a1c', 0.56]]), [0, 5.0, 6.12])
  for (const x of [-4.2, -1.9, 1.9, 4.2]) b.add(cyl(0.24, 0.28, 4.6, 14), ivory, [x, 2.3, 5.6])
  for (let i = 0; i < 7; i++) b.add(box(8.6 + i * 0.35, 0.16, 0.8), step, [0, 0.98 - i * 0.15, 6.4 + i * 0.42])
  b.add(box(9.5, 1.05, 5.2), step, [0, 0.52, 3.5])
  for (const s of [-1, 1]) { b.add(plane(11, 6.5), lawn, [s * 11, 0.06, 5.2], [-Math.PI / 2, 0, 0]); for (let i = 0; i < 6; i++) b.add(cyl(0.05, 0.62, 1.7, 7), hedge, [s * (6.6 + i * 1.8), 0.9, 7.4]) }

  const group = new Group()
  group.add(a.build(false, false), b.build(false, false))
  return { group, update(night: number) { for (const [m, p] of lit) m.emissiveIntensity = night * p } }
}
