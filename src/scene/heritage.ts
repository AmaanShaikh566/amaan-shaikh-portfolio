import { BufferGeometry, ConeGeometry, ExtrudeGeometry, Group, IcosahedronGeometry, InstancedMesh, LatheGeometry, MeshLambertMaterial, Color, Object3D, Path, Shape, Vector2 } from 'three'
import { Batch, box, cyl, paint, plane, rng, worldUV } from './kit'

// Pune's landmarks behind the colleges, modelled from photographs. Closer together than on the map.
const DEVA = '"Kohinoor Devanagari", "Nirmala UI", "Noto Sans Devanagari", sans-serif'
export const HILL = { x: -27, z: -150, r: 56, h: 27 }
const smooth = (a: number, b: number, v: number) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k) }

export function buildHeritage(ground: number) {
  const group = new Group(), lit: [MeshLambertMaterial, number][] = []
  const flat = (color: string, glow = '', power = 0) => {
    const m = new MeshLambertMaterial({ color, toneMapped: false })
    if (glow) { m.emissive.set(glow); m.emissiveIntensity = 0; lit.push([m, power]) }
    return m
  }
  const arch = (w: number, h: number, point = 0) => {
    const p = new Path(), y = h - w / 2 - point
    p.moveTo(-w / 2, 0); p.lineTo(-w / 2, y)
    if (point) { p.quadraticCurveTo(-w / 2, y + w * 0.42, 0, h); p.quadraticCurveTo(w / 2, y + w * 0.42, w / 2, y) } else p.absarc(0, y, w / 2, Math.PI, 0, true)
    p.lineTo(w / 2, 0); p.closePath()
    return p
  }
  const slab = (w: number, h: number, d: number, holes: [Path, number, number][]) => {
    const s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath()
    for (const [p, x, y] of holes) s.holes.push(new Path(p.getPoints(8).map((v) => new Vector2(v.x + x, v.y + y))))
    return new ExtrudeGeometry(s, { depth: d, bevelEnabled: false })
  }

  // --- Shaniwar Wada: the Delhi gate between its two bastions ---
  const f = new Batch([-67, ground, -82], 0.5)
  const courses = (top: string, seam: string, tones: string[], bw: number, bh: number) => paint(512, 512, (c, w, h) => {
    const r = rng(19); c.fillStyle = seam; c.fillRect(0, 0, w, h)
    for (let y = 0, k = 0; y < h; y += bh, k++) for (let x = -bw; x < w; x += bw) { c.fillStyle = r() > 0.12 ? tones[Math.floor(r() * tones.length)] : top; c.fillRect(x + (k % 2) * bw * 0.5 + 1.5, y + 1.5, bw - 3, bh - 3) }
  }, [1, 1])
  const stoneMap = courses('#8f7f6b', '#5d5145', ['#87786a', '#7d6f62', '#94846f', '#8a7a66'], 64, 32), brickMap = courses('#a67e5e', '#7a5b45', ['#a27a5b', '#97704f', '#ab8363', '#9c7657'], 32, 16)
  const old = (map: typeof stoneMap) => { const m = new MeshLambertMaterial({ map, emissiveMap: map, emissive: '#ffb765', emissiveIntensity: 0, toneMapped: false }); lit.push([m, 0.75]); return m }
  const stone = old(stoneMap), brick = old(brickMap), wood = flat('#4c3122', '#ff9d4a', 0.18), dark = flat('#2b2019'), pale = flat('#c9b795', '#ffc27a', 0.5)
  const wrap = (g: BufferGeometry, u: number, v: number) => { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v); return g }
  const loops = (R: number, y: number, x: number, z: number, n: number) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; f.add(box(0.75, 1.1, 0.5), brick, [x + Math.sin(a) * R, y, z + Math.cos(a) * R], [0, a, 0]) } }
  for (const s of [-1, 1]) {
    const x = s * 8.6
    f.add(wrap(cyl(4.7, 5.3, 9, 24), 5, 1.6), stone, [x, 4.5, 0.6]); f.add(wrap(cyl(4.55, 4.7, 4.6, 24), 6, 1), brick, [x, 11.3, 0.6])
    f.add(cyl(4.95, 4.95, 0.4, 24), pale, [x, 9.05, 0.6]); f.add(cyl(4.85, 4.7, 0.4, 24), pale, [x, 13.6, 0.6]); loops(4.45, 14.3, x, 0.6, 18)
    for (let i = -2; i <= 2; i++) f.add(box(0.35, 0.8, 0.2), dark, [x + Math.sin(i * 0.5) * 4.68, 11.6, 0.6 + Math.cos(i * 0.5) * 4.68], [0, i * 0.5, 0])
    // curtain wall running back to the corners
    f.add(worldUV(box(17, 6, 2.4), 8), stone, [s * 21.4, 3, -1.8]); f.add(worldUV(box(17, 3, 1.8), 8), brick, [s * 21.4, 7.5, -1.8]); f.add(box(17, 0.3, 2.6), pale, [s * 21.4, 6.05, -1.8])
    for (let i = 0; i < 11; i++) f.add(box(0.9, 0.9, 0.6), brick, [s * (13.9 + i * 1.5), 9.4, -1.2])
    f.add(wrap(cyl(3.6, 4.2, 10, 20), 4, 1.8), stone, [s * 31, 5, -2.4]); loops(3.4, 10.4, s * 31, -2.4, 14)
  }
  // gate block, pointed arch and the spiked teak door
  f.add(worldUV(slab(9, 12.4, 3, [[arch(4.6, 8.6, 1.2), 0, 0.3]]), 8), stone, [0, 0, -0.6]); f.add(worldUV(box(9, 12.4, 4), 8), stone, [0, 6.2, -3])
  f.add(plane(4.8, 8.8), wood, [0, 4.6, 0.3]); f.add(box(0.14, 8.4, 0.1), dark, [0, 4.4, 0.36])
  for (let y = 0; y < 11; y++) for (const x of [-1.9, -1.35, -0.8, -0.3, 0.3, 0.8, 1.35, 1.9]) if (y < 9 || Math.abs(x) < 1.4) f.add(new ConeGeometry(0.09, 0.3, 5), dark, [x, 0.9 + y * 0.68, 0.45], [Math.PI / 2, 0, 0])
  const name = paint(640, 128, (c, w, h) => { c.fillStyle = '#4b3a86'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#fff'; c.font = `700 74px ${DEVA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('शनिवार वाडा', w / 2, h / 2 + 4) })
  const nm = new MeshLambertMaterial({ map: name, emissiveMap: name, emissive: '#ffffff', emissiveIntensity: 0, toneMapped: false }); lit.push([nm, 0.7])
  f.add(plane(4.4, 0.9), nm, [0, 9.75, 2.5])
  // timber balcony over the gate, with a tiled roof
  f.add(box(9.4, 0.4, 3.6), wood, [0, 12.2, 1]); for (let i = 0; i < 7; i++) f.add(box(0.28, 0.9, 1.1), wood, [(i - 3) * 1.4, 11.6, 2.3], [0.5, 0, 0])
  f.add(slab(9.2, 3.4, 0.25, [-2, -1, 0, 1, 2].map((i) => [arch(1.35, 2.3, 0.3), i * 1.72, 0.75] as [Path, number, number])), wood, [0, 12.4, 2.3])
  f.add(plane(9, 3.2), flat('#241a14', '#ffc070', 0.7), [0, 14, 1.6]); f.add(box(9.2, 0.1, 0.35), pale, [0, 13.1, 2.4]); f.add(box(9.2, 3.4, 3), brick, [0, 14.1, -1])
  f.add(cyl(0.6, 1, 0.8, 4), brick, [0, 16.2, 0], [0, Math.PI / 4, 0], [9.2, 1, 3.6])
  f.add(cyl(0.05, 0.07, 6, 6), pale, [0, 19.2, -1]); f.add(plane(2.4, 1.4), flat('#ef7d22', '#ef7d22', 0.35), [1.25, 21.3, -1]); f.add(plane(2.4, 1.4), flat('#ef7d22'), [1.25, 21.3, -1.02], [0, Math.PI, 0])
  f.add(plane(62, 13), flat('#b7a88c'), [0, 0.06, 9], [-Math.PI / 2, 0, 0])
  group.add(f.build(false, false))

  // --- Aga Khan Palace: white arcades under red tiled roofs ---
  const p = new Batch([-12, ground, -93], 0.06), white = flat('#ece8de', '#ffd9a0', 0.3), shade = flat('#c9c6bf', '#ffd9a0', 0.2), tile = flat('#a84f36'), room = flat('#4a4744', '#ffcf87', 0.95)
  const row = (w: number, n: number, y: number, h: number, z: number, x = 0) => {
    const st = w / n
    p.add(slab(w, h, 0.6, Array.from({ length: n }, (_, i) => [arch(st * 0.68, h * 0.8), (i - (n - 1) / 2) * st, 0.25] as [Path, number, number])), white, [x, y, z])
    p.add(plane(w - 0.3, h - 0.2), room, [x, y + h / 2, z - 0.5]); p.add(box(w + 0.7, 0.3, 1.5), shade, [x, y + h, z + 0.3]); p.add(box(w, 0.75, 0.14), shade, [x, y + 0.55, z + 0.5])
  }
  p.add(box(33, 12.6, 8), shade, [0, 6.3, -4.7])
  for (let k = 0; k < 3; k++) row(33, 13, k * 4.2, 4.2, 0)
  p.add(box(33.4, 0.9, 0.3), white, [0, 13.1, 0.6]); for (let i = 0; i < 12; i++) p.add(box(0.5, 1.3, 0.5), white, [(i - 5.5) * 3, 13.3, 0.6])
  for (const x of [-15.2, 15.2]) {
    for (let k = 0; k < 4; k++) row(5.4, 2, k * 4.2, 4.2, 2, x)
    p.add(box(5.4, 16.8, 5), white, [x, 8.4, -1.1]); for (const u of [-1, 1]) for (const v of [0, -5]) { p.add(cyl(0.35, 0.4, 2, 8), white, [x + u * 2.5, 17.6, 1.9 + v]); p.add(new ConeGeometry(0.5, 1, 8), tile, [x + u * 2.5, 19, 1.9 + v]) }
    const g = new ConeGeometry(4.3, 3, 4); g.rotateY(Math.PI / 4); p.add(g, tile, [x, 18.4, -0.6])
  }
  { const g = new ConeGeometry(5, 3.4, 4); g.rotateY(Math.PI / 4); p.add(box(6.4, 4, 6), white, [-3, 14.6, -4]); p.add(g, tile, [-3, 18.3, -4], [0, 0, 0], [1, 1, 0.95]) }
  row(12, 5, 0, 4.4, 6.5, -2); { const g = new ConeGeometry(1, 2.4, 4); g.rotateY(Math.PI / 4); p.add(g, tile, [-2, 5.7, 4], [0, 0, 0], [9.6, 1, 5.6]) }
  group.add(p.build(false, false))

  // --- Parvati hill, its long stair and the temple on top ---
  const { x: hx, z: hz, r: hr, h: hh } = HILL, n = rng(5), wob = Array.from({ length: 6 }, () => n() * 6)
  const height = (x: number, z: number) => {
    const d = Math.hypot(x, z * 1.15), a = Math.atan2(z, x)
    return hh * (1 - smooth(9, hr * (0.92 + 0.1 * Math.sin(a * 3 + wob[0]) + 0.06 * Math.sin(a * 5 + wob[1])), d)) + (d > 11 ? 0.9 * Math.sin(x * 0.35 + wob[2]) * Math.sin(z * 0.4 + wob[3]) * smooth(11, 20, d) : 0)
  }
  const land = plane(hr * 2.3, hr * 2.1, 44, 40); land.rotateX(-Math.PI / 2)
  const lp = land.attributes.position; for (let i = 0; i < lp.count; i++) lp.setY(i, height(lp.getX(i), lp.getZ(i)) - 0.4); land.computeVertexNormals()
  const hill = new Batch([hx, ground, hz]), soil = flat('#7f8257'); soil.flatShading = true
  hill.add(land, soil)
  const steps = flat('#cbbfa6', '#ffd08a', 0.55); let px = 14, pz = 46
  for (let i = 1; i <= 26; i++) { const k = i / 26, x = 14 + Math.sin(k * 5) * 5 - 12 * k, z = 46 - 37 * k; const ax = (x + px) / 2, az = (z + pz) / 2, y0 = height(px, pz), y1 = height(x, z); hill.add(box(1.8, 0.7, Math.hypot(x - px, z - pz, y1 - y0) + 0.5), steps, [ax, (y0 + y1) / 2 + 0.25, az], [Math.atan2(y1 - y0, Math.hypot(x - px, z - pz)), Math.atan2(px - x, pz - z), 0]); px = x; pz = z }
  const lime = flat('#f0e3c4', '#ffcf8a', 0.7), band = flat('#c2502e', '#ff8a4a', 0.45), saffron = flat('#e5a03c', '#ffb24a', 0.75), gold = flat('#f0c04a', '#ffcf5a', 0.9)
  hill.add(slab(17, 3.6, 0.8, [-3, -2, -1, 0, 1, 2, 3].map((i) => [arch(1.4, 2.6, 0.2), i * 2.2, 0.2] as [Path, number, number])), lime, [0, hh - 0.6, 7]); hill.add(plane(16, 3.2), dark, [0, hh + 1, 6.9]); hill.add(box(17, 3.6, 14), lime, [0, hh + 1.2, -0.4]); hill.add(box(17.4, 0.4, 15.4), band, [0, hh + 3.1, 0.3])
  const spire = (x: number, z: number, s: number) => {
    const y = hh + 3.2
    hill.add(cyl(2.5 * s, 2.7 * s, 3.2 * s, 8), lime, [x, y + 1.6 * s, z]); hill.add(cyl(2.9 * s, 2.9 * s, 0.35 * s, 8), band, [x, y + 3.3 * s, z])
    for (let i = 0; i < 4; i++) { const r = (2.3 - i * 0.48) * s, yy = y + (3.5 + i * 1.5) * s; hill.add(cyl(r * 0.82, r, 1.35 * s, 8), i % 2 ? lime : saffron, [x, yy + 0.67 * s, z]); hill.add(cyl(r * 0.95, r * 0.95, 0.2 * s, 8), band, [x, yy + 1.4 * s, z]) }
    hill.add(new IcosahedronGeometry(0.75 * s, 2), saffron, [x, y + 9.9 * s, z]); hill.add(new ConeGeometry(0.24 * s, 1.6 * s, 8), gold, [x, y + 11.2 * s, z])
  }
  spire(0, 0, 1); for (const s of [-1, 1]) { spire(s * 6.4, 4.4, 0.42); spire(s * 6.4, -4.4, 0.42) }
  group.add(hill.build(false, false))
  // scrub on the slopes
  const o = new Object3D(), tint = new Color(), bush = new InstancedMesh(new IcosahedronGeometry(1, 1), new MeshLambertMaterial({ flatShading: true, toneMapped: false }), 420)
  for (let i = 0; i < 420; i++) {
    const a = n() * Math.PI * 2, d = 14 + Math.sqrt(n()) * (hr - 12), x = Math.cos(a) * d, z = Math.sin(a) * d / 1.1, s = 1.2 + n() * 1.7
    o.position.set(hx + x, ground + height(x, z) + s * 0.35, hz + z); o.scale.set(s, s * 0.85, s); o.rotation.set(n(), n() * 6, 0); o.updateMatrix()
    bush.setMatrixAt(i, o.matrix); bush.setColorAt(i, tint.setHSL(0.2 + n() * 0.07, 0.26 + n() * 0.12, 0.2 + n() * 0.11))
  }
  bush.frustumCulled = false; group.add(bush)

  // --- Sinhagad on the skyline: the Sahyadri ridge with its flat top and mast ---
  const far = new Batch([0, ground, -400]), ridge = flat('#8d9484'); ridge.flatShading = true
  const rg = plane(900, 90, 90, 6); rg.rotateX(-Math.PI / 2)
  const rp = rg.attributes.position
  for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), k = 1 - Math.abs(rp.getZ(i)) / 45; const peak = 52 * (1 - smooth(26, 120, Math.abs(x + 150))) + 30 * (1 - smooth(20, 150, Math.abs(x - 170))) + 20 + 5 * Math.sin(x * 0.05) + 3 * Math.sin(x * 0.13 + 1); rp.setY(i, Math.pow(Math.max(0, k), 0.7) * peak) }
  rg.computeVertexNormals(); far.add(rg, ridge); far.add(cyl(0.3, 0.9, 30, 4), flat('#a08f88'), [-142, 78, 0])
  group.add(far.build(false, false))

  return { group, update(night: number) { for (const [m, k] of lit) m.emissiveIntensity = night * k } }
}
