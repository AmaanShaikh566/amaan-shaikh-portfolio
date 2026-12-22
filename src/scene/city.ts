import { BoxGeometry, Color, ConeGeometry, Group, IcosahedronGeometry, InstancedMesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, SphereGeometry, Texture } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Batch, box, cyl, plane, rng } from './kit'
import { buildColleges } from './colleges'
import { buildHeritage, HILL } from './heritage'
import { facade, hoarding } from './textures'

const GROUND = -20

// City colours skip tone mapping so they fade into the CSS sky exactly.
const flat = (color: string, map?: Texture) => new MeshLambertMaterial({ color, map: map ?? null, toneMapped: false })

export function buildCity() {
  const root = new Group(), b = new Batch(), r = rng(77)
  const glowing: MeshLambertMaterial[] = []
  const skin = (wall: string, trim: string, rail: string, seed: number) => {
    const f = facade(wall, trim, rail, seed)
    const m = new MeshLambertMaterial({ map: f.map, emissiveMap: f.glow, emissive: '#ffffff', emissiveIntensity: 0, toneMapped: false })
    glowing.push(m)
    return m
  }
  const cream = skin('#d9d0bf', '#b7ab99', '#c4b8a6', 1), brown = skin('#7a6358', '#8d766a', '#a9998c', 2)
  const grey = skin('#9ca5ae', '#8a929b', '#b9bfc4', 3), yellow = skin('#d8c49a', '#b98f4e', '#caa15e', 4), white = skin('#dfdcd4', '#c3beb4', '#a8b3bb', 5)

  const block = (w: number, h: number, d: number, m: MeshLambertMaterial, x: number, y: number, z: number, turn = 0) => {
    const g = new BoxGeometry(w, h, d), uv = g.attributes.uv, n = g.attributes.normal
    const sv = Math.max(1, Math.round(h / 3)) / 8
    for (let i = 0; i < uv.count; i++) {
      if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, 0.004, 0.996)
      else uv.setXY(i, (uv.getX(i) * Math.max(1, Math.round((Math.abs(n.getX(i)) > 0.5 ? d : w) / 3))) / 8, uv.getY(i) * sv)
    }
    b.add(g, m, [x, y + h / 2, z], [0, turn, 0])
  }

  const trim = flat('#cfc6b6'), dark = flat('#6d5a50'), steel = flat('#8c979f'), road = flat('#7f7d7b'), earth = flat('#a89a80')

  // The tower across the road
  const T: [number, number] = [22.5, -86], G = GROUND - 0.5 // sunk behind its podium, so it stays below the name
  b.add(box(27, 5, 13), trim, [T[0] + 0.6, GROUND + 2.5, T[1] + 0.5]) // parking podium
  block(5, 32, 9, cream, T[0] - 6.4, G, T[1] + 1); block(5, 13, 9.1, grey, T[0] - 6.4, G, T[1] + 1.03)
  block(4.4, 34.5, 8, brown, T[0] - 1.9, G, T[1] - 1)
  block(5.4, 35, 9, cream, T[0] + 2.6, G, T[1] + 1.6)
  block(5, 32.5, 9, cream, T[0] + 7.6, G, T[1])
  for (const [x, y, w, z] of [[-6.4, 12, 5.3, 1], [7.6, 12.5, 5.3, 0]] as const) block(w, 5, 9.4, brown, T[0] + x, G + y + 15.2, T[1] + z)
  b.add(box(5.8, 1.2, 9.4), trim, [T[0] + 2.6, 15.1, T[1] + 1.6]); b.add(box(3, 2.4, 3), trim, [T[0] + 2.2, 16.7, T[1]])
  // real balconies, lined up with the painted ones behind them
  const parapet = flat('#c9beab')
  for (const [x, z, w, floor, n] of [[-6.4, 5.5, 5, 32 / 11, 11], [2.6, 6.1, 5.4, 35 / 12, 12], [7.6, 4.5, 5, 32.5 / 11, 11]] as const) for (let f = 1; f < n; f++) {
    const X = T[0] + x + w / 4, Y = G + f * floor
    b.add(box(2.3, 0.18, 1), trim, [X, Y, T[1] + z + 0.5]); b.add(box(2.3, 0.85, 0.08), parapet, [X, Y + 0.45, T[1] + z + 0.98])
    for (const s of [-1, 1]) b.add(box(0.08, 0.85, 1), parapet, [X + s * 1.11, Y + 0.45, T[1] + z + 0.5])
  }

  // Neighbours
  block(15, 21, 9, yellow, 45, GROUND, -92, -0.12); block(15, 23, 9, yellow, 62, GROUND, -96, -0.12); block(12, 18, 10, cream, 32, GROUND, -106)
  const skins = [cream, yellow, white, grey, white]
  for (let i = 0; i < 95; i++) {
    const z = -120 - r() * 270, x = (r() - 0.5) * (170 - z * 1.1), w = 9 + r() * 12
    const h = 10 + r() * r() * 34, d = 9 + r() * 6, skin = skins[Math.floor(r() * 5)], turn = (r() - 0.5) * 0.5
    if (Math.abs(x - HILL.x) < HILL.r + 12 && z > HILL.z - 60) continue // keep Parvati hill in view
    block(w, h, d, skin, x, GROUND, z, turn)
  }

  // Ground, road, sheds, phone mast
  b.add(plane(900, 700), earth, [0, GROUND, -340], [-Math.PI / 2, 0, 0])
  b.add(plane(260, 9), road, [0, GROUND + 0.03, -44], [-Math.PI / 2, 0, 0])
  b.add(box(260, 0.25, 0.5), trim, [0, GROUND + 0.12, -44])
  b.add(cyl(0.15, 0.6, 26, 4), steel, [42, GROUND + 13, -112]); b.add(cyl(0.9, 0.9, 1.8, 6), trim, [42, GROUND + 25, -112])

  const colleges = buildColleges(GROUND)
  const heritage = buildHeritage(GROUND)
  root.add(colleges.group, heritage.group)

  // Hoarding by the road
  const boards: MeshLambertMaterial[] = []
  const board = (x: number, y: number, z: number, big: string, small: string, bg: string, fg: string, s = 1) => {
    const map = hoarding(big, small, bg, fg)
    const m = new MeshLambertMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0, toneMapped: false })
    boards.push(m)
    b.add(plane(8 * s, 6 * s), m, [x, y, z + 0.2], [0, -0.16, 0]); b.add(box(8.3 * s, 6.3 * s, 0.25), dark, [x, y, z], [0, -0.16, 0])
    for (const k of [-2.4, 2.4]) b.add(box(0.26, y - GROUND, 0.26), steel, [x + k * s, (y + GROUND) / 2, z - 0.9])
  }
  board(25, -8, -50, 'पुणे', 'Born here', '#1d2350', '#f4efe6')

  root.add(b.build(false, false))

  // Trees
  const o = new Object3D(), tint = new Color()
  const puff = (r: number, x: number, y: number, z: number) => new IcosahedronGeometry(r, 2).translate(x, y, z)
  const crown = mergeGeometries([puff(0.72, 0, 0.1, 0), puff(0.5, 0.55, -0.1, 0.2), puff(0.48, -0.5, -0.05, 0.25), puff(0.46, 0.05, 0.62, -0.1), puff(0.45, -0.1, -0.05, -0.55)]), p = crown.attributes.position, tr = rng(8)
  const bump = new Map<string, number>()
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join()
    if (!bump.has(k)) bump.set(k, 0.9 + tr() * 0.2)
    const s = bump.get(k)!
    p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s)
  }
  crown.computeVertexNormals()
  const trees = new InstancedMesh(crown, new MeshLambertMaterial({ color: '#ffffff', flatShading: true, toneMapped: false }), 460)
  for (let i = 0; i < 460; i++) {
    const near = i < 300
    let x = near ? (r() - 0.5) * 130 : (r() - 0.5) * 300, z = near ? -28 - r() * 62 : -90 - r() * 130
    if (z < -37 && z > -52) z = z > -44 ? -34 + r() * 3 : -55 - r() * 4
    if (Math.abs(x - T[0]) < 15 && z < -76 && z > -96) x += 32
    if (x > -52 && x < 27 && z < -44 && z > -76) { x = x < -12 ? -54 - r() * 40 : 30 + r() * 40 } // keep the colleges clear
    // and the fort, the palace and the hill behind them
    if (x > -108 && x < -40 && z < -50 && z > -104) z = -31 - r() * 5
    else if (x > -90 && x < 14 && z < -76) x += x < -38 ? -75 : 75
    const s = 1.5 + r() * 2.2
    o.position.set(x, GROUND + s * 0.95, z); o.scale.set(s, s * (0.85 + r() * 0.4), s); o.rotation.set(0, r() * 6, 0); o.updateMatrix()
    trees.setMatrixAt(i, o.matrix); trees.setColorAt(i, tint.setHSL(0.18 + r() * 0.09, 0.24 + r() * 0.12, 0.2 + r() * 0.13))
  }
  trees.frustumCulled = false
  root.add(trees)

  const palms = new Batch(), trunk = flat('#8d7a62'), frond = flat('#7d8a4c')
  frond.side = 2
  for (const [x, z, h] of [[-39, -51.4, 8], [-20, -51.4, 8.5], [-47, -50.6, 7], [20.5, -51, 7], [-95, -52, 11], [36, -50, 8]]) {
    palms.add(cyl(0.16, 0.3, h, 6), trunk, [x, GROUND + h / 2, z])
    for (let k = 0; k < 11; k++) {
      const g = new ConeGeometry(0.42, 4.2, 4, 3); g.translate(0, 2.1, 0); g.scale(1, 1, 0.22)
      const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const v = q.getY(i); q.setZ(i, q.getZ(i) - v * v * 0.12) }
      g.rotateX(-1.05); g.computeVertexNormals(); palms.add(g, frond, [x, GROUND + h, z], [0, (k / 11) * Math.PI * 2, 0])
    }
  }
  root.add(palms.build(false, false))

  // Traffic, with headlights that come on at night
  const N = 14, cars = new InstancedMesh(new BoxGeometry(3.4, 1.4, 1.7), new MeshLambertMaterial({ toneMapped: false }), N)
  const lampMat = new MeshBasicMaterial({ color: '#ffe0a0', transparent: true, opacity: 0, toneMapped: false })
  const lamps = new InstancedMesh(new SphereGeometry(0.42, 8, 6), lampMat, N + 16)
  const fleet = Array.from({ length: N }, (_, i) => ({ x: r() * 150, v: 4 + r() * 5, dir: i % 2 ? 1 : -1 }))
  fleet.forEach((_, i) => cars.setColorAt(i, tint.set(['#e9e7e2', '#f2b632', '#4a5a72', '#b33b34', '#dcdcdc'][i % 5])))
  for (let i = 0; i < 16; i++) { o.position.set(-75 + i * 10, GROUND + 7.5, -39); o.scale.setScalar(1); o.rotation.set(0, 0, 0); o.updateMatrix(); lamps.setMatrixAt(N + i, o.matrix) }
  cars.frustumCulled = lamps.frustumCulled = false
  root.add(cars, lamps)

  return {
    group: root,
    update(time: number, night: number, day: number) {
      for (const m of glowing) m.emissiveIntensity = night * 1.15
      colleges.update(night); heritage.update(night)
      for (const m of boards) m.emissiveIntensity = 0.12 + night * 0.75 * (1 - day)
      lampMat.opacity = night
      fleet.forEach((c, i) => {
        const x = (((c.x + time * c.v) % 150) - 75) * c.dir
        o.scale.setScalar(1); o.rotation.set(0, 0, 0)
        o.position.set(x, GROUND + 0.8, -44 + c.dir * 2.2); o.updateMatrix(); cars.setMatrixAt(i, o.matrix)
        o.position.x += c.dir * 1.9; o.scale.setScalar(0.7); o.updateMatrix(); lamps.setMatrixAt(i, o.matrix)
      })
      cars.instanceMatrix.needsUpdate = lamps.instanceMatrix.needsUpdate = true
    },
  }
}
