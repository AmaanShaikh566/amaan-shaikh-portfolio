import { Group, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three'
import { Batch, box, cyl, paint, plane, std } from './kit'
import { Mats, tube } from './room'

/** The home gym on the balcony, with a cricket bat and a badminton racket leaning on the rail. */
export function buildTerrace(m: Mats) {
  const root = new Group(), b = new Batch()
  const LEDGE = 0.665, Z = -1.42 // top of the granite, just inside the rail
  const iron = std('#24262b', { roughness: 0.55, metalness: 0.3 }), steel = std('#c3c7cc', { roughness: 0.25, metalness: 0.8 })
  const red = std('#b3322c', { roughness: 0.5 }), yellow = std('#e8b13a', { roughness: 0.55 })

  /** Hex dumbbell lying along x. */
  const dumbbell = (x: number, y: number, z: number, s: number, turn: number, ring = red) => {
    const g = new Batch([x, y, z], turn)
    for (const k of [-1, 1]) {
      g.add(cyl(0.062 * s, 0.062 * s, 0.085 * s, 6), iron, [k * 0.105 * s, 0.054 * s, 0], [Math.PI / 6, 0, Math.PI / 2])
      g.add(cyl(0.032 * s, 0.032 * s, 0.004, 20), ring, [k * 0.149 * s, 0.054 * s, 0], [0, 0, Math.PI / 2])
    }
    g.add(cyl(0.016 * s, 0.016 * s, 0.15 * s, 14), steel, [0, 0.054 * s, 0], [0, 0, Math.PI / 2])
    root.add(g.build())
  }

  // --- On the ledge ---
  dumbbell(-0.16, LEDGE, Z, 1.15, 0.16); dumbbell(0.2, LEDGE, Z + 0.01, 1.15, -0.1)
  const bell = new LatheGeometry([[0.001, 0], [0.062, 0], [0.09, 0.035], [0.098, 0.085], [0.085, 0.135], [0.045, 0.165], [0.001, 0.17]].map((p) => new Vector2(...(p as [number, number]))), 28)
  b.add(bell, yellow, [0.55, LEDGE, Z]); b.add(new TorusGeometry(0.055, 0.014, 10, 26, Math.PI * 1.25), iron, [0.55, LEDGE + 0.185, Z], [0, 0.3, -Math.PI * 0.125])

  // Cricket bat: willow blade with a spine, cane handle in a rubber grip
  const bat = new Batch(), willow = std('#e2c48f', { roughness: 0.6 }), grip = std('#1f4fa3', { roughness: 0.85 })
  bat.add(box(0.108, 0.55, 0.026, 0.011), willow, [0, 0.275, 0]); bat.add(box(0.05, 0.47, 0.03, 0.013), willow, [0, 0.25, -0.017])
  bat.add(cyl(0.017, 0.044, 0.07, 18), willow, [0, 0.575, 0], [0, 0, 0], [1, 1, 0.42]); bat.add(cyl(0.0165, 0.0165, 0.29, 16), grip, [0, 0.735, 0])
  for (let i = 0; i < 9; i++) bat.add(new TorusGeometry(0.0168, 0.0016, 6, 18), grip, [0, 0.62 + i * 0.03, 0], [Math.PI / 2, 0, 0])
  bat.add(plane(0.092, 0.2), std('#ffffff', { roughness: 0.5, map: paint(128, 280, (c, w, h) => {
    c.fillStyle = '#b3322c'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4efe6'; c.fillRect(0, 34, w, 12); c.fillRect(0, h - 46, w, 12)
    c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.font = '700 74px Khand, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PUNE', 0, 6)
  }) }), [0, 0.42, 0.0136])
  bat.add(box(0.109, 0.022, 0.0275, 0.008), std('#5b4a35', { roughness: 0.9 }), [0, 0.011, 0])
  const batG = bat.build(); batG.position.set(-0.66, LEDGE, Z + 0.06); batG.rotation.set(-0.2, 0.12, -0.1); root.add(batG)

  // Badminton racket: oval head, strings, thin shaft
  const rk = new Batch(), frame = std('#d8402f', { roughness: 0.3, metalness: 0.3 })
  const strings = std('#ffffff', { transparent: true, roughness: 0.6, side: 2, map: paint(256, 330, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.beginPath(); c.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 2, 0, 0, 7); c.clip()
    c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 2.6; c.beginPath()
    for (let x = 8; x < w; x += 15) { c.moveTo(x, 0); c.lineTo(x, h) } for (let y = 6; y < h; y += 15) { c.moveTo(0, y); c.lineTo(w, y) }
    c.stroke()
  }) })
  rk.add(new TorusGeometry(0.1, 0.0055, 10, 48), frame, [0, 0.545, 0], [0, 0, 0], [1, 1.28, 1]); rk.add(plane(0.2, 0.256), strings, [0, 0.545, 0])
  rk.add(cyl(0.0042, 0.0042, 0.24, 10), m.black, [0, 0.297, 0]); rk.add(cyl(0.013, 0.015, 0.18, 8), std('#f0ede4', { roughness: 0.9 }), [0, 0.09, 0]); rk.add(cyl(0.006, 0.013, 0.03, 10), m.black, [0, 0.19, 0])
  const rkG = rk.build(); rkG.position.set(-0.44, LEDGE, Z + 0.05); rkG.rotation.set(-0.2, -0.1, 0.08); root.add(rkG)

  // Shuttlecock and a leather ball
  const cone = new LatheGeometry([[0.012, 0], [0.032, 0.058]].map((p) => new Vector2(...(p as [number, number]))), 16)
  b.add(cone, std('#fbfaf5', { roughness: 0.9, side: 2 }), [-0.32, LEDGE + 0.02, Z + 0.08], [1.25, 0.5, 0]); b.add(new SphereGeometry(0.0135, 16, 12), std('#f3ead6'), [-0.325, LEDGE + 0.016, Z + 0.07])
  b.add(new SphereGeometry(0.036, 24, 18), std('#8e1f23', { roughness: 0.32 }), [-0.83, LEDGE + 0.036, Z + 0.05]); b.add(new TorusGeometry(0.0362, 0.0012, 6, 32), std('#f0e6d2'), [-0.83, LEDGE + 0.036, Z + 0.05], [0.4, 0.5, 0])

  // --- On the floor: bench with a loaded bar, dumbbell rack, rolled mat ---
  const pad = std('#1d1f25', { roughness: 0.6 }), X = -0.92
  b.add(box(1.12, 0.085, 0.27, 0.03), pad, [X, 0.42, -0.62])
  for (const s of [-1, 1]) { b.add(box(0.05, 0.38, 0.05), iron, [X + s * 0.42, 0.2, -0.62]); b.add(box(0.05, 0.04, 0.46), iron, [X + s * 0.42, 0.025, -0.62]) }
  b.add(box(0.84, 0.045, 0.045), iron, [X, 0.2, -0.62])
  // uprights at the head of the bench hold the bar across it
  const bx = X - 0.44, by = 0.98
  for (const s of [-1, 1]) { b.add(box(0.05, 0.98, 0.05), red, [bx, 0.49, -0.62 + s * 0.3]); b.add(box(0.1, 0.03, 0.05), red, [bx + 0.04, by - 0.035, -0.62 + s * 0.3]); b.add(box(0.03, 0.09, 0.05), red, [bx + 0.08, by - 0.005, -0.62 + s * 0.3]) }
  b.add(cyl(0.014, 0.014, 1.3, 14), steel, [bx + 0.045, by, -0.62], [Math.PI / 2, 0, 0])
  for (const s of [-1, 1]) for (const [k, r, mat] of [[0.42, 0.19, iron], [0.465, 0.19, red], [0.505, 0.13, iron]] as const) {
    b.add(cyl(r, r, 0.036, 36), mat, [bx + 0.045, by, -0.62 + s * k], [Math.PI / 2, 0, 0]); b.add(cyl(r * 0.42, r * 0.42, 0.04, 24), steel, [bx + 0.045, by, -0.62 + s * k], [Math.PI / 2, 0, 0])
  }
  dumbbell(-0.3, 0, -0.98, 1.4, 0.5); dumbbell(-0.34, 0, -1.22, 1.4, 0.2, yellow)
  // spare plates and a mat
  for (let i = 0; i < 3; i++) b.add(cyl(0.17 - i * 0.02, 0.17 - i * 0.02, 0.035, 32), i === 1 ? red : iron, [0.2, 0.018 + i * 0.036, -1.2])
  b.add(cyl(0.065, 0.065, 0.62, 24), std('#5a4b9c', { roughness: 0.95 }), [0.3, 0.066, -0.72], [Math.PI / 2, 0, 0.25]); b.add(cyl(0.02, 0.02, 0.624, 14), m.black, [0.3, 0.066, -0.72], [Math.PI / 2, 0, 0.25])
  // skipping rope looped over the rail
  b.add(tube([[0.36, 1.14, -1.51], [0.34, 0.95, -1.49], [0.4, 0.8, -1.47], [0.47, 0.95, -1.49], [0.44, 1.14, -1.51]], 0.005, 40), yellow)
  for (const x of [0.36, 0.44]) b.add(cyl(0.012, 0.012, 0.12, 10), m.black, [x, 1.16, -1.5], [0.2, 0, 0])
  root.add(b.build())
  return root
}
