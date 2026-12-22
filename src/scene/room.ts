import { BufferAttribute, CatmullRomCurve3, DoubleSide, ExtrudeGeometry, Shape, Group, Mesh, MeshStandardMaterial, PlaneGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three'
import { Batch, box, cyl, paint, plane, rng, std, V3, worldUV } from './kit'
import * as tex from './textures'

// Room: x -1.8..1.8, z 0 (balcony doors) .. 4.4 (desk wall), 2.7 high.
export const W = 1.8, L = 4.4, H = 2.7

export function palette() {
  const marble = std('#ffffff', { map: tex.marble(), roughness: 0.35 })
  const wood = std('#ffffff', { map: tex.greyWood(), roughness: 0.6 })
  return {
    marble, wood,
    cream: std('#e8dcc4', { roughness: 0.92 }),
    black: std('#17181c', { roughness: 0.5 }),
    gloss: std('#101116', { roughness: 0.18 }),
    metal: std('#b9bcc2', { roughness: 0.32, metalness: 0.85 }),
    white: std('#eeeeec', { roughness: 0.4 }),
  }
}
export type Mats = ReturnType<typeof palette>

/** Cloth hung over a rail: front fall, a round over the top, a short fall behind. */
export function hang(w: number, front: number, back: number, r: number, fold: number, seed: number) {
  const g = new PlaneGeometry(1, 1, 40, 30), p = g.attributes.position, rnd = rng(seed), a = rnd() * 6
  const total = front + Math.PI * r + back
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), s = (0.5 - p.getY(i)) * total
    let y: number, z: number, k: number
    if (s < back) { y = -(back - s); z = -r; k = (back - s) / back }
    else if (s < back + Math.PI * r) { const q = (s - back) / r; y = Math.sin(q) * r; z = -Math.cos(q) * r; k = 0 }
    else { k = (s - back - Math.PI * r) / front; y = -k * front; z = r }
    const wave = Math.sin(u * 17 + a) * 0.6 + Math.sin(u * 31 + a * 2 + k * 2) * 0.4
    p.setXYZ(i, u * w * (1 - k * 0.05) + Math.sin(k * 3 + a) * 0.012, y + Math.sin(u * 9 + a) * 0.014 * k, z + wave * fold * (0.2 + k))
  }
  g.computeVertexNormals()
  return g
}

export const tube = (pts: V3[], r: number, seg = 24) => new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), seg, r, 7)

export function buildBalcony(m: Mats) {
  const b = new Batch(), blue = std('#8ec3d6', { roughness: 0.95 }), plaster = std('#cfcac0', { roughness: 0.95 })
  const rail = std('#5d656b', { roughness: 0.45, metalness: 0.4 }), tile = std('#8d5a41', { roughness: 0.6 }), granite = std('#3b3d45', { roughness: 0.22 })
  const z = -1.55
  b.add(box(4.6, 0.12, 1.75), tile, [0, -0.06, -0.85])
  b.add(box(4.6, 0.62, 0.16), plaster, [0, 0.31, z]); b.add(box(4.6, 0.045, 0.36), granite, [0, 0.64, z - 0.02])
  for (const y of [0.86, 1.1]) b.add(box(4.6, 0.055, 0.05), rail, [0, y, z])
  b.add(box(0.34, 3, 0.42), plaster, [2.05, 1.5, z]); b.add(box(0.3, 3, 1.8), blue, [2.3, 1.5, -0.8]); b.add(box(0.3, 3, 1.8), blue, [-2.35, 1.5, -0.8])
  // curved slab of the balcony above
  const slab = new Shape(); slab.moveTo(-2.7, 0); slab.lineTo(-2.7, 1.2); slab.bezierCurveTo(-1.4, 1.8, 1.4, 1.8, 2.7, 1.2); slab.lineTo(2.7, 0); slab.closePath()
  b.add(new ExtrudeGeometry(slab, { depth: 0.34, bevelEnabled: false, curveSegments: 40 }), std('#a9a59d', { roughness: 0.95 }), [0, 3.0, 0], [-Math.PI / 2, 0, 0], [1, 1, -1])
  // next door's rounded balconies
  b.add(cyl(1.5, 1.5, 1.0, 28), plaster, [5.9, -2.8, -4.4]); b.add(cyl(1.1, 1.1, 2.1, 20), blue, [6.2, -1.3, -4.6]); b.add(cyl(1.5, 1.5, 1.0, 28), plaster, [5.9, 0, -4.4]) // kept low, clear of the name

  // exercise bike
  const B: V3 = [1.02, 0, -1.0]
  const at = (x: number, y: number, dz = 0): V3 => [B[0] + x, B[1] + y, B[2] + dz]
  b.add(cyl(0.26, 0.26, 0.09, 36), m.black, at(-0.18, 0.32), [Math.PI / 2, 0, 0]); b.add(new TorusGeometry(0.26, 0.016, 8, 40), rail, at(-0.18, 0.32, 0.05))
  b.add(cyl(0.05, 0.05, 0.13, 16), rail, at(-0.18, 0.32), [Math.PI / 2, 0, 0]); b.add(box(0.36, 0.2, 0.08, 0.04), m.black, at(0.08, 0.34))
  b.add(box(0.06, 0.05, 0.5, 0.02), m.black, at(-0.34, 0.03)); b.add(box(0.06, 0.05, 0.5, 0.02), m.black, at(0.42, 0.03)); b.add(tube([[-0.34, 0.05, 0], [0.05, 0.16, 0], [0.42, 0.05, 0]].map((q) => at(...(q as V3))), 0.024), m.black)
  b.add(tube([at(0.14, 0.4), at(0.27, 0.84)], 0.026), m.black); b.add(box(0.27, 0.07, 0.19, 0.034), m.gloss, at(0.29, 0.88), [0, 0, 0.08])
  for (const s of [-1, 1]) b.add(tube([at(-0.2, 0.55, s * 0.05), at(-0.2, 0.95, s * 0.12), at(-0.22, 1.14, s * 0.2), at(-0.32, 1.23, s * 0.22)], 0.017), m.black)
  return b.build()
}

/** Shell, floor, door and the soft dark corners that make the room feel solid. */
export function buildShell(m: Mats) {
  const g = new Group(), b = new Batch()
  const floorTex = tex.planks(); floorTex.repeat.set(1.9, 2.3)
  const floor = std('#f3ddc4', { map: floorTex, roughness: 0.42 })
  b.add(plane(W * 2, L), floor, [0, 0, L / 2], [-Math.PI / 2, 0, 0])
  b.add(plane(W * 2, L), std('#ece6da', { roughness: 0.95 }), [0, H, L / 2], [Math.PI / 2, 0, 0])
  b.add(plane(W * 2, H), m.cream, [0, H / 2, L], [0, Math.PI, 0])
  // west wall, with the window beside the desk
  const wz: [number, number, number, number][] = [[0, 2.95, 0, H], [3.72, L, 0, H], [2.95, 3.72, 0, 0.72], [2.95, 3.72, 2.15, H]]
  for (const [a, c, lo, hi] of wz) b.add(plane(c - a, hi - lo), m.cream, [-W, (lo + hi) / 2, (a + c) / 2], [0, Math.PI / 2, 0])
  for (const [zz, y, d, h] of [[2.95, 1.43, 0.05, 1.48], [3.72, 1.43, 0.05, 1.48], [3.335, 0.72, 0.8, 0.05], [3.335, 2.15, 0.8, 0.05]]) b.add(box(0.2, h, d), m.gloss, [-W - 0.07, y, zz])
  const blind = tex.drape(); const bl = std('#ffffff', { map: blind, roughness: 0.9, side: DoubleSide })
  for (let i = 0; i < 5; i++) b.add(box(0.03, 0.29, 0.72, 0.014), bl, [-W - 0.09, 0.9 + i * 0.283, 3.335], [0, 0, 0.05])
  // north wall around the balcony doors
  for (const [x, w] of [[-1.55, 0.5], [1.45, 0.7]]) b.add(worldUV(box(w, H, 0.12), 0.9), m.marble, [x, H / 2, -0.02])
  b.add(worldUV(box(W * 2, 0.32, 0.16), 0.9), m.marble, [0, H - 0.16, 0.02])
  b.add(box(0.05, 2.4, 0.08), m.gloss, [-1.28, 1.2, -0.04]); b.add(box(0.05, 2.4, 0.08), m.gloss, [1.08, 1.2, -0.04])
  // mirror cabinet and drawers
  b.add(box(0.36, 1.75, 0.1, 0.01), m.wood, [-1.58, 1.42, 0.12]); b.add(plane(0.31, 1.68), std('#dfe6dc', { roughness: 0.12, metalness: 0.5 }), [-1.58, 1.42, 0.172])
  for (let i = 0; i < 3; i++) { b.add(box(0.36, 0.165, 0.14, 0.008), m.wood, [-1.58, 0.1 + i * 0.172, 0.12]); b.add(box(0.1, 0.025, 0.02), m.metal, [-1.58, 0.12 + i * 0.172, 0.195]) }
  b.add(box(0.44, 1.9, 0.05), m.wood, [1.45, 1.55, 0.07])
  // skirting
  const skirt = std('#a9794f', { roughness: 0.55 })
  b.add(box(W * 2, 0.09, 0.02), skirt, [0, 0.045, L - 0.01]); b.add(box(0.02, 0.09, 1.55), skirt, [-W + 0.01, 0.045, 3.6])
  g.add(b.build())

  // painted-on corner shading
  const soft = paint(4, 64, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(26,18,20,.5)'); q.addColorStop(0.35, 'rgba(26,18,20,.15)'); q.addColorStop(1, 'rgba(26,18,20,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h) })
  const sm = std('#ffffff', { map: soft, transparent: true, depthWrite: false })
  const s = new Batch(), e = 0.004
  s.add(plane(W * 2, 0.5), sm, [0, H - 0.25, L - e], [0, Math.PI, 0]); s.add(plane(W * 2, 0.45), sm, [0, 0.225, L - e], [0, Math.PI, Math.PI])
  for (const k of [-1, 1]) s.add(plane(H, 0.5), sm, [k * (W - 0.25), H / 2, L - e], [0, Math.PI, k * -Math.PI / 2])
  s.add(plane(W * 2, 0.5), sm, [0, e, L - 0.25], [-Math.PI / 2, 0, Math.PI]); s.add(plane(L, 0.4), sm, [-W + 0.2, e, L / 2], [-Math.PI / 2, 0, Math.PI / 2])
  const sg = s.build(false, false); sg.renderOrder = 1
  g.add(sg)
  return g
}

/** Blackout curtains, drawn back. They sway a little in the breeze. */
export function buildCurtains() {
  const map = tex.drape(); map.repeat.set(1.6, 1)
  const mat = std('#d5cfca', { map, roughness: 0.62, metalness: 0.12, side: DoubleSide })
  const g = new Group(), halves: { p: BufferAttribute; base: Float32Array }[] = []
  for (const s of [-1, 1]) {
    const q = new PlaneGeometry(0.62, 2.34, 90, 14), p = q.attributes.position as BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / 0.62 + 0.5, v = 0.5 - p.getY(i) / 2.34
      p.setXYZ(i, s * (1.22 - u * 0.56 * (1 - Math.sin(v * 3) * 0.1)) - 0.1, 2.36 - v * 2.34, 0.17 + Math.sin(u * 44) * (0.028 + v * 0.03) + Math.sin(u * 13 + v) * 0.02)
    }
    q.computeVertexNormals()
    const mesh = new Mesh(q, mat)
    mesh.castShadow = mesh.receiveShadow = true
    g.add(mesh)
    halves.push({ p, base: Float32Array.from(p.array) })
  }
  return {
    group: g,
    update(time: number) {
      halves.forEach(({ p, base }, k) => {
        const a = p.array as Float32Array
        for (let i = 0; i < p.count; i++) {
          const fall = 1 - base[i * 3 + 1] / 2.36
          a[i * 3 + 2] = base[i * 3 + 2] + Math.sin(time * 0.9 + base[i * 3] * 3 + k) * 0.035 * fall * fall
        }
        p.needsUpdate = true
      })
    },
  }
}
/** East wall: quilted navy headboard, bed, tray table, door. Local axes face the room. */
export function buildBed(m: Mats) {
  const Z = 1.55 // bed centre along the wall
  const b = new Batch([W, 0, Z], -Math.PI / 2)
  // walls: marble strips, cream, recessed door
  const span = (x0: number, x1: number, mat: MeshStandardMaterial, z = 0) => b.add(worldUV(plane(x1 - x0, H), 0.9), mat, [(x0 + x1) / 2, H / 2, z])
  span(-1.55, -0.95, m.marble, 0.02); span(0.95, 1.4, m.marble, 0.02); span(2.35, 2.85, m.cream)
  b.add(worldUV(box(0.02, H, 0.3), 0.9), m.marble, [1.4, H / 2, -0.13]); b.add(plane(0.95, 0.5), m.cream, [1.875, H - 0.25, 0.0]); b.add(plane(0.3, 2.2), m.cream, [2.35, 1.1, -0.14], [0, -Math.PI / 2, 0])
  b.add(worldUV(box(0.95, 2.2, 0.04), 0.9), m.wood, [1.875, 1.1, -0.27]); for (const y of [0.4, 1.1, 1.9]) b.add(cyl(0.012, 0.012, 0.09, 8), std('#8a6a3c', { metalness: 0.7 }), [2.33, y, -0.24])
  b.add(box(1, 0.02, 0.34), m.wood, [1.875, -0.008, -0.15]); b.add(box(1, 0.06, 0.34), m.cream, [1.875, 2.21, -0.15])
  // clothes on the door
  const coat = std('#1b1b1f', { roughness: 1, side: DoubleSide }), shirt = std('#6f4f38', { roughness: 1, side: DoubleSide })
  b.add(hang(0.3, 0.98, 0.1, 0.05, 0.045, 3), coat, [1.62, 1.86, -0.16]); b.add(hang(0.24, 0.52, 0.1, 0.05, 0.04, 6), shirt, [1.86, 1.86, -0.16]); b.add(box(0.5, 0.03, 0.03), m.metal, [1.72, 1.92, -0.2])

  // quilted headboard
  const hw = 1.9, hh = H - 0.35, q = new PlaneGeometry(hw, hh, 150, 170), p = q.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = (p.getX(i) + 0.13) / 0.66, v = (p.getY(i) + 0.1) / 0.52
    const f = (n: number) => Math.abs(n - Math.floor(n) - 0.5) * 2
    const edge = 1 - Math.max(f(u + v), f(u - v))
    p.setZ(i, 0.075 * (1 - Math.pow(1 - Math.min(1, edge * 1.25), 3.2)))
  }
  q.computeVertexNormals()
  b.add(q, std('#434a74', { roughness: 0.52 }), [0, 0.35 + hh / 2, 0.02]); b.add(box(hw + 0.02, hh, 0.03), std('#1a2048'), [0, 0.35 + hh / 2, 0.012])

  // sheet draped over the mattress
  const bw = 1.78, bl = 2.0, top = 0.56, over = 0.4, nx = 90, nz = 90
  const s = new PlaneGeometry(1, 1, nx, nz), sp = s.attributes.position, su = s.attributes.uv, R = rng(5), k1 = R() * 6
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i) * (bw + over * 2), z = (0.5 - sp.getY(i)) * (bl + over) + 0.08
    const ox = Math.max(0, Math.abs(x) - bw / 2), oz = Math.max(0, z - bl), o = Math.hypot(ox, oz)
    const drop = Math.max(0, o - 0.03), wr = Math.sin(x * 9 + z * 4 + k1) * Math.sin(z * 6 - x * 3) * 0.006 + Math.sin(x * 21 + z * 15) * 0.0025
    const cx = Math.sign(x) * Math.min(Math.abs(x), bw / 2), fold = Math.sin((ox > oz ? z : x) * 24) * 0.02 * Math.min(1, drop * 4)
    sp.setXYZ(i, cx + (ox > 0 ? Math.sign(x) * (Math.min(ox, 0.03) + fold) : 0), top + (o ? -drop : wr) - Math.min(o, 0.03) * 0.4, Math.min(z, bl) + (oz > 0 ? Math.min(oz, 0.03) + fold : 0))
    su.setXY(i, x / 1.55 + 0.5, z / 1.55)
  }
  const idx = s.index!.array as Uint16Array; for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t }
  // plane was wound for +z; after folding it faces up only with this order
  s.computeVertexNormals()
  const upward = s.attributes.normal.getY(Math.floor(sp.count / 2)) > 0
  if (!upward) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t } s.computeVertexNormals() }
  b.add(s, std('#ffffff', { map: tex.bedsheet(), roughness: 0.92, side: DoubleSide }), [0, 0, 0])
  b.add(box(bw - 0.16, 0.24, bl - 0.2), m.wood, [0, 0.13, bl / 2 - 0.04])

  // pillows
  const pillow = (w: number, h: number, d: number) => {
    const g = new PlaneGeometry(w, h, 18, 18), a = g.attributes.position
    for (let i = 0; i < a.count; i++) { const u = (a.getX(i) / w) * 2, v = (a.getY(i) / h) * 2; a.setZ(i, d * Math.pow(Math.max(0, (1 - u * u) * (1 - v * v)), 0.42)); a.setXY(i, a.getX(i) * (1 - 0.06 * (1 - v * v) * u * u), a.getY(i) * (1 - 0.06 * (1 - u * u) * v * v)) }
    g.computeVertexNormals()
    return g
  }
  const pm = std('#ffffff', { map: tex.leafPillow(), roughness: 0.95, side: DoubleSide })
  b.add(pillow(0.48, 0.36, 0.09), pm, [0.45, 0.78, 0.2], [-0.42, 0, 0.12]); b.add(pillow(0.5, 0.4, 0.1), pm, [-0.36, 0.585, 1.02], [-Math.PI / 2, 0, 0.35])

  // tray table with a laptop on it
  const tx = 0.32, tz = 1.12, ta = -0.35
  const tray = paint(256, 128, (c, w, h) => { c.fillStyle = '#1b1c22'; c.fillRect(0, 0, w, h); const r = rng(2); for (let i = 0; i < 70; i++) { c.fillStyle = r() > 0.75 ? 'rgba(190,150,80,.35)' : 'rgba(120,124,140,.28)'; c.fillRect(0, r() * h, w, 1 + r() * 2) } })
  b.add(box(0.64, 0.022, 0.42, 0.01), std('#ffffff', { map: tray, roughness: 0.4 }), [tx, 0.8, tz], [0, ta, 0])
  for (const [x, z] of [[-0.26, -0.15], [0.26, -0.15], [-0.26, 0.15], [0.26, 0.15]]) b.add(cyl(0.011, 0.011, 0.24, 8), m.metal, [tx + x * Math.cos(ta) + z * Math.sin(ta), 0.68, tz - x * Math.sin(ta) + z * Math.cos(ta)])
  b.add(cyl(0.042, 0.036, 0.02, 24), m.gloss, [tx - 0.23, 0.815, tz + 0.05])

  // nightstands, bottle, switchboard
  for (const x of [-1.22, 1.2]) { b.add(worldUV(box(0.42, 0.4, 0.38, 0.008), 0.9), m.wood, [x, 0.22, 0.21]); b.add(box(0.43, 0.02, 0.39), m.gloss, [x, 0.43, 0.21]) }
  b.add(cyl(0.035, 0.035, 0.24, 18), std('#cfe0e4', { roughness: 0.08, transparent: true, opacity: 0.55 }), [1.3, 0.56, 0.22]); b.add(cyl(0.03, 0.03, 0.05, 18), std('#8f979c'), [1.3, 0.7, 0.22])
  b.add(cyl(0.024, 0.024, 0.11, 14), std('#dc7a45', { roughness: 0.3 }), [1.07, 0.495, 0.2]); b.add(cyl(0.032, 0.032, 0.1, 14), std('#d9c3a0', { roughness: 0.4 }), [1.18, 0.49, 0.28])
  b.add(box(0.2, 0.24, 0.02, 0.006), m.gloss, [1.18, 0.86, 0.03]); for (let i = 0; i < 6; i++) b.add(box(0.045, 0.055, 0.012, 0.004), m.black, [1.125 + (i % 3) * 0.055, 0.91 - Math.floor(i / 3) * 0.07, 0.042])
  return { group: b.build(), laptop: { x: tx, y: 0.812, z: tz, turn: ta } }
}

/** West wall: sliding wardrobe with frosted glass and gold lines. */
export function buildWardrobe(m: Mats) {
  const b = new Batch([-W, 0, 1.75], Math.PI / 2), w = 2.1, h = 2.25
  for (const [x, y, a, c] of [[-w / 2, h / 2, 0.12, h], [w / 2, h / 2, 0.12, h], [0, h, w + 0.12, 0.13], [0, 0.05, w, 0.1]]) b.add(worldUV(box(a, c, 0.18), 0.9), m.marble, [x, y, 0.07])
  const { map, mr } = tex.wardrobe()
  const door = std('#ffffff', { map, metalnessMap: mr, roughnessMap: mr, metalness: 0.45, roughness: 1 })
  const half = (x: number, z: number, u0: number) => { const g = plane(w / 2 - 0.03, h - 0.16), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setX(i, u0 + uv.getX(i) / 2); b.add(g, door, [x, h / 2 + 0.03, z]) }
  half(-w / 4 + 0.03, 0.12, 0); half(w / 4 - 0.03, 0.09, 0.5)
  b.add(worldUV(box(0.035, h - 0.14, 0.05), 0.9), m.marble, [0, h / 2 + 0.03, 0.12])
  return b.build()
}
