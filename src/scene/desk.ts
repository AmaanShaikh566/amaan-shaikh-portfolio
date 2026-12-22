import { AdditiveBlending, BoxGeometry, Color, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, ShaderMaterial, Shape, Texture, TorusGeometry } from 'three'
import { Batch, box, cyl, paint, plane, rng, std, V3, worldUV } from './kit'
import { L, Mats, tube } from './room'
import * as tex from './textures'

/** A MacBook-style laptop. Origin at the hinge line, opening towards +z. */
export function buildLaptop(m: Mats, screen: Texture, open = 1.92) {
  const g = new Group(), b = new Batch(), silver = std('#c3c6cb', { roughness: 0.35, metalness: 0.7 })
  b.add(box(0.31, 0.012, 0.215, 0.005), silver, [0, 0.006, 0.108]); b.add(box(0.27, 0.002, 0.1), m.black, [0, 0.0125, 0.068]); b.add(box(0.12, 0.0015, 0.07), std('#aeb1b7', { roughness: 0.3, metalness: 0.6 }), [0, 0.0125, 0.168])
  const key = std('#24262c', { roughness: 0.7 })
  for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) b.add(box(0.0165, 0.003, 0.0155), key, [-0.124 + c * 0.0207, 0.0145, 0.028 + r * 0.0198])
  const tilt = -(open - Math.PI / 2), y = Math.cos(tilt), z = Math.sin(tilt)
  b.add(box(0.31, 0.205, 0.006, 0.003), silver, [0, 0.012 + 0.1025 * y, 0.1025 * z], [tilt, 0, 0]); b.add(plane(0.302, 0.197), m.gloss, [0, 0.012 + 0.1025 * y + 0.001, 0.1025 * z + 0.0036], [tilt, 0, 0])
  g.add(b.build())
  const s = new Mesh(plane(0.292, 0.183), new MeshBasicMaterial({ map: screen, toneMapped: false }))
  s.position.set(0, 0.012 + 0.1035 * y + 0.0014, 0.1035 * z + 0.0046); s.rotation.x = tilt
  g.add(s)
  return { group: g, glass: s.material }
}

export function buildDesk(m: Mats) {
  const root = new Group(); root.position.set(-0.95, 0, L); root.rotation.y = Math.PI
  const b = new Batch(), T = 0.76

  // Desk, pillar, cabinets
  b.add(worldUV(box(1.7, 0.075, 0.62, 0.004), 0.8), m.marble, [0, T - 0.0375, 0.31])
  b.add(worldUV(box(0.26, H2, 0.3), 0.9), m.wood, [0.5, H2 / 2, 0.15]); b.add(worldUV(box(0.3, T - 0.08, 0.42), 0.9), m.wood, [0.5, (T - 0.08) / 2, 0.21])
  b.add(worldUV(box(0.68, 0.36, 0.34), 0.8), m.marble, [0.03, 2.0, 0.17]); b.add(worldUV(box(1.7, 0.05, 0.34), 0.9), m.wood, [0, 2.21, 0.17])
   b.add(box(0.15, 0.075, 0.012, 0.004), m.gloss, [-1.0, 0.33, 0.008])

  // Curved monitor
  const MX = -0.23, MY = 1.09, MZ = 0.17, mw = 0.72, mh = 0.41, RAD = 1.5
  const bend = (w: number, h: number, z: number) => { const g = new PlaneGeometry(w, h, 32, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / RAD; p.setX(i, Math.sin(a) * RAD); p.setZ(i, z + (1 - Math.cos(a)) * RAD) } g.computeVertexNormals(); return g }
  b.add(bend(mw, mh, 0), m.gloss, [MX, MY, MZ])
  const shell = bend(mw, mh, -0.03); b.add(shell, std('#1a1b20', { side: DoubleSide }), [MX, MY, MZ]); for (const s of [-1, 1]) { b.add(box(mw, 0.008, 0.036), m.black, [MX, MY + s * (mh / 2), MZ + 0.004]); b.add(box(0.008, mh, 0.032), m.black, [MX + s * (mw / 2 - 0.003), MY, MZ + 0.028]) }
  b.add(box(0.05, 0.24, 0.03), m.black, [MX, 0.89, MZ - 0.04]); for (const s of [-1, 1]) b.add(box(0.3, 0.014, 0.028, 0.006), m.black, [MX + s * 0.13, T + 0.009, MZ + 0.05], [0, s * -0.55, 0])
  const bar = std('#2a2c33', { roughness: 0.3, metalness: 0.6 })
  b.add(cyl(0.012, 0.012, 0.42, 14), bar, [MX, MY + mh / 2 + 0.024, MZ + 0.035], [0, 0, Math.PI / 2]); b.add(box(0.06, 0.036, 0.05, 0.008), m.black, [MX, MY + mh / 2 + 0.02, MZ + 0.01])

  // Monitor glass: wipes from one project to the next
  const pics = [tex.wallpaper(), tex.talkingShop(), tex.credibila(), tex.museum()]
  const glass = new ShaderMaterial({
    uniforms: { a: { value: pics[0] }, b: { value: pics[0] }, k: { value: 0 }, power: { value: 1 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D a, b; uniform float k, power; varying vec2 v;
      void main(){
        float e = k * 1.7 - .35, m = smoothstep(e + .12, e - .12, v.x + (v.y - .5) * .25);
        vec3 c = mix(texture2D(a, v + vec2(k * .06, 0.)).rgb, texture2D(b, v - vec2((1. - k) * .06, 0.)).rgb, m);
        c += vec3(.95, .7, .2) * m * (1. - m) * 1.2;
        gl_FragColor = linearToOutputTexel(vec4(c * power, 1.));
      }`,
  })
  const screen = new Mesh(bend(mw - 0.022, mh - 0.026, 0.0015), glass); screen.position.set(MX, MY + 0.004, MZ); root.add(screen)

  // PS5 Slim: two curved plates around a black core
  const P: V3 = [-0.71, T, 0.27], px = P[0]
  const plate = (s: number) => {
    const sh = new Shape(); sh.moveTo(-0.105, 0.004); sh.quadraticCurveTo(0, -0.004, 0.105, 0.004); sh.lineTo(0.112, 0.37); sh.quadraticCurveTo(0.03, 0.352, -0.1, 0.362); sh.closePath()
    const g = new ExtrudeGeometry(sh, { depth: 0.012, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 2, curveSegments: 16 })
    g.rotateY(-Math.PI / 2)
    const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i) / 0.36, zz = q.getZ(i) / 0.11; q.setX(i, q.getX(i) + s * (0.029 + 0.008 * Math.pow(Math.abs(y - 0.45) * 1.8, 2)) + (s < 0 ? 0.012 : 0)) }
    g.computeVertexNormals(); return g
  }
  const pw = std('#eef0f3', { roughness: 0.38, side: DoubleSide }), tilt = 0.32
  for (const s of [-1, 1]) b.add(plate(s), pw, P, [0, tilt, 0])
  b.add(box(0.044, 0.352, 0.206, 0.012), m.gloss, [px, T + 0.176, P[2]], [0, tilt, 0])
  for (const s of [-1, 1]) b.add(box(0.03, 0.0025, 0.222), m.black, [px + s * 0.032 * Math.cos(tilt), T + 0.205, P[2] - s * 0.032 * Math.sin(tilt)], [0, tilt, 0])
  // disc slot, on the front edge of the right plate
  b.add(box(0.005, 0.12, 0.004), m.black, [px + 0.034 * Math.cos(tilt) + 0.112 * Math.sin(tilt), T + 0.1, P[2] - 0.034 * Math.sin(tilt) + 0.112 * Math.cos(tilt)], [0, tilt, 0])
  // controller, resting in front
  const cx = -0.53, cz = 0.44
  const pad = new Batch([cx, T + 0.004, cz], -0.35), sh = new Shape()
  sh.moveTo(0, 0.034); sh.lineTo(0.045, 0.034); sh.bezierCurveTo(0.075, 0.036, 0.082, 0, 0.086, -0.045); sh.bezierCurveTo(0.09, -0.078, 0.058, -0.078, 0.05, -0.05); sh.bezierCurveTo(0.042, -0.026, 0.03, -0.022, 0, -0.022)
  sh.bezierCurveTo(-0.03, -0.022, -0.042, -0.026, -0.05, -0.05); sh.bezierCurveTo(-0.058, -0.078, -0.09, -0.078, -0.086, -0.045); sh.bezierCurveTo(-0.082, 0, -0.075, 0.036, -0.045, 0.034); sh.closePath()
  const body = new ExtrudeGeometry(sh, { depth: 0.014, bevelSize: 0.007, bevelThickness: 0.009, bevelSegments: 5, curveSegments: 14 }); body.rotateX(-Math.PI / 2)
  pad.add(body, std('#d9dce4', { roughness: 0.42 }), [0, 0.01, 0]); pad.add(box(0.05, 0.003, 0.026, 0.0014), std('#dfe2e8', { roughness: 0.25 }), [0, 0.0345, -0.02]); pad.add(box(0.056, 0.006, 0.026, 0.002), m.black, [0, 0.0315, 0.012])
  for (const s of [-1, 1]) { pad.add(cyl(0.0125, 0.0125, 0.004, 20), m.black, [s * 0.026, 0.0345, 0.012]); pad.add(cyl(0.0105, 0.007, 0.011, 18), m.gloss, [s * 0.026, 0.0415, 0.012]); pad.add(box(0.0018, 0.0018, 0.028), std('#6fa8ff', { emissive: '#3f7dff', emissiveIntensity: 2 }), [s * 0.028, 0.034, -0.02]) }
  for (const [x, z] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { pad.add(cyl(0.0042, 0.0042, 0.003, 12), std('#c9cdd6'), [0.056 + x * 0.0115, 0.0345, -0.014 + z * 0.0115]); pad.add(box(x ? 0.011 : 0.0065, 0.003, x ? 0.0065 : 0.011, 0.001), std('#c9cdd6'), [-0.056 + x * 0.0095, 0.0345, -0.014 + z * 0.0095]) }
  root.add(pad.build())

  // Laptop flat on the desk beside the monitor, mouse on its own pad
  b.add(box(0.215, 0.004, 0.25, 0.002), std('#14151a', { roughness: 0.95 }), [0.055, T + 0.002, 0.455])
  const lap = buildLaptop(m, pics[0]); lap.group.position.set(0.335, T, 0.36); lap.group.rotation.y = -0.14; root.add(lap.group)
  const mouse = box(0.075, 0.046, 0.115, 0.022); b.add(mouse, std('#dcd6c8', { roughness: 0.6 }), [0.035, T + 0.026, 0.44], [0, 0.12, 0.12]); b.add(cyl(0.012, 0.012, 0.01, 16), m.metal, [0.03, T + 0.051, 0.41], [0, 0, 1.5])

  // Headphones on the pillar hook
  b.add(new TorusGeometry(0.075, 0.009, 8, 28, Math.PI), m.black, [0.42, 1.2, 0.36], [0, 0.35, 0]); for (const s of [-1, 1]) b.add(cyl(0.036, 0.036, 0.026, 20), m.black, [0.42 + s * 0.072, 1.18, 0.36 - s * 0.025], [0, 0.35, Math.PI / 2]); b.add(box(0.02, 0.02, 0.09), m.gloss, [0.42, 1.262, 0.33])

  // A few books within reach, spines left plain
  let by = T
  const page = std('#efe6d2', { roughness: 1 })
  for (const [skinColor, h, a] of [['#5c5a63', 0.032, 0.02], ['#34466b', 0.024, -0.03], ['#6d3a40', 0.034, 0.03], ['#b9b2a2', 0.026, -0.02], ['#4d6a60', 0.024, 0.1]] as const) {
    const skin = std(skinColor, { roughness: 0.75 }), w = 0.2 - h * 0.2, at: V3 = [0.72, by + h / 2, 0.47]
    b.add(box(w - 0.006, h - 0.005, 0.134), page, at, [0, a, 0]); for (const s of [-1, 1]) b.add(box(w, 0.0022, 0.14), skin, [at[0], at[1] + s * (h / 2 - 0.0011), at[2]], [0, a, 0])
    b.add(box(w, h, 0.003), skin, [at[0] + Math.sin(a) * 0.07, at[1], at[2] + Math.cos(a) * 0.07], [0, a, 0])
    by += h
  }

  // Tonight's novel, open beside the controller, and three more by the PS5
  const novel = new Batch([-0.742, T, 0.505], 0.16), leaf = (seed: number) => std('#ffffff', { roughness: 0.95, side: DoubleSide, map: paint(256, 384, (c, w, h) => {
    const r = rng(seed); c.fillStyle = '#f3ead7'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(52,44,38,.62)'
    for (let y = 40, k = 0; y < h - 40; y += 13, k++) { const end = r() > 0.82, x = k === 0 || end ? 42 : 28; c.fillRect(x, y, end ? 60 + r() * 90 : w - 28 - x, 4.5) }
  }) })
  for (const s of [-1, 1]) {
    const g = new PlaneGeometry(0.094, 0.142, 16, 1); g.rotateX(-Math.PI / 2)
    const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const u = (s * q.getX(i)) / 0.094 + 0.5; q.setX(i, q.getX(i) + s * 0.047); q.setY(i, 0.005 + 0.017 * Math.pow(Math.sin(Math.min(1, u * 1.02 + 0.06) * Math.PI), 0.55) * (1 - u * 0.35)) }
    g.computeVertexNormals(); novel.add(g, leaf(30 + s)); novel.add(box(0.098, 0.004, 0.15), std('#8a2f34', { roughness: 0.7 }), [s * 0.049, 0.002, 0]); novel.add(box(0.09, 0.008, 0.14), page, [s * 0.047, 0.007, 0])
  }
  novel.add(box(0.006, 0.0012, 0.16), std('#e0a93a'), [0.012, 0.0205, 0.012], [0, 0.06, 0])
  root.add(novel.build())
  let ny = T
  for (const [color, h, a] of [['#2f5d62', 0.026, 0.1], ['#c98a3a', 0.022, 0.02], ['#7b3b52', 0.03, 0.14]] as const) {
    const skin = std(color, { roughness: 0.7 }), at: V3 = [-0.565, ny + h / 2, 0.2]
    b.add(box(0.1, h - 0.004, 0.15), page, at, [0, a, 0]); for (const s of [-1, 1]) b.add(box(0.106, 0.002, 0.156), skin, [at[0], at[1] + s * (h / 2 - 0.001), at[2]], [0, a, 0])
    b.add(box(0.106, h, 0.003), skin, [at[0] + Math.sin(a) * 0.078, at[1], at[2] + Math.cos(a) * 0.078], [0, a, 0])
    ny += h
  }

  // Office chair, pushed back and turned a little
  const cb = new Batch([-0.72, 0, 1.12], 2.6), mesh = std('#1c1d22', { roughness: 0.85 })
  cb.add(box(0.48, 0.07, 0.46, 0.03), mesh, [0, 0.46, 0]); cb.add(cyl(0.026, 0.026, 0.3, 14), m.black, [0, 0.28, 0])
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; cb.add(box(0.3, 0.032, 0.045, 0.014), m.black, [Math.cos(a) * 0.15, 0.1, -Math.sin(a) * 0.15], [0, a, 0]); cb.add(cyl(0.03, 0.03, 0.04, 14), m.black, [Math.cos(a) * 0.29, 0.032, -Math.sin(a) * 0.29], [Math.PI / 2, 0, a]) }
  const back = new PlaneGeometry(0.44, 0.5, 14, 10), bp = back.attributes.position; for (let i = 0; i < bp.count; i++) { const u = bp.getX(i) / 0.22, v = bp.getY(i) / 0.25; bp.setZ(i, u * u * 0.05 - v * v * 0.03); bp.setX(i, bp.getX(i) * (1 - v * 0.08)) } back.computeVertexNormals()
  const net = paint(64, 64, (c, w, h) => { c.fillStyle = '#26272d'; c.fillRect(0, 0, w, h); c.fillStyle = '#0c0d10'; for (let i = 0; i < 8; i++) for (let k = 0; k < 8; k++) c.fillRect(i * 8 + (k % 2) * 4, k * 8, 4, 5) }, [5, 6])
  cb.add(back, std('#ffffff', { map: net, side: DoubleSide, roughness: 0.9 }), [0, 0.82, -0.22]); cb.add(box(0.05, 0.4, 0.03, 0.01), m.black, [0, 0.62, -0.26]); for (const s of [-1, 1]) { cb.add(tube([[s * 0.21, 0.58, -0.2], [s * 0.225, 0.82, -0.17], [s * 0.2, 1.06, -0.2]], 0.013), m.black); cb.add(tube([[s * 0.24, 0.47, 0.02], [s * 0.29, 0.52, 0.02], [s * 0.28, 0.67, 0.02]], 0.013), m.black); cb.add(box(0.06, 0.025, 0.24, 0.012), m.black, [s * 0.28, 0.685, 0.03]) }
  root.add(cb.build())

  // Keyboard: cream and purple caps
  const KX = -0.23, KZ = 0.47
  b.add(box(0.335, 0.026, 0.142, 0.008), std('#e3e0ea', { roughness: 0.25 }), [KX, T + 0.016, KZ], [0.06, 0, 0]); b.add(box(0.316, 0.01, 0.124, 0.002), std('#4a2f7a'), [KX, T + 0.027, KZ], [0.06, 0, 0])
  const rows: number[][] = [Array(16).fill(1), [...Array(13).fill(1), 2, 1], [1.5, ...Array(12).fill(1), 1.5, 1], [1.75, ...Array(11).fill(1), 2.25, 1], [2.25, ...Array(10).fill(1), 1.75, 1, 1], [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1, 1]]
  const count = rows.flat().length, caps = new InstancedMesh(capGeo(), std('#ffffff', { roughness: 0.6 }), count), o = new Object3D(), col = new Color()
  let n = 0
  rows.forEach((row, ri) => { let x = 0; row.forEach((kw, ci) => {
    const u = 0.0194, zz = (ri - 2.5) * 0.0198
    o.position.set(KX - 0.155 + (x + kw / 2) * u, T + 0.0375 - zz * 0.06 + (5 - ri) * 0.0005, KZ + zz); o.scale.set(kw * u - 0.0022, 1, 1); o.rotation.x = 0.06; o.updateMatrix(); caps.setMatrixAt(n, o.matrix)
    const purple = (ri === 0 && (ci === 0 || (ci > 4 && ci < 9))) || kw > 1.2 && kw < 3 || (ri > 0 && ci === row.length - 1) || (ri === 5 && ci > 3)
    caps.setColorAt(n++, col.set(purple ? '#6a3fa8' : '#efe8d8')); x += kw
  }) })
  caps.castShadow = caps.receiveShadow = true
  root.add(caps, b.build())

  // Soft light pools: under the light bar and behind the PS5
  const pool = (inner: string) => paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, inner); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 128, 128) })
  const halo = (t: Texture) => new MeshBasicMaterial({ map: t, blending: AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, toneMapped: false })
  const blue = halo(pool('#3f7dff')), warm = halo(pool('#ffbe78'))
  const ps = new Mesh(plane(1.1, 1.1), blue); ps.position.set(px, T + 0.24, 0.012)
  const wash = new Mesh(plane(1.5, 1.0), warm); wash.position.set(MX, MY + 0.02, 0.01)
  root.add(ps, wash)
  const led = new Mesh(new BoxGeometry(0.004, 0.33, 0.004), new MeshBasicMaterial({ color: '#8fc0ff', toneMapped: false })); led.position.set(px + 0.035, T + 0.185, P[2] + 0.1); root.add(led)

  return {
    group: root,
    update(t: number, glow: number) {
      // wallpaper, then one picture per project, then back to the wallpaper
      const steps: [number, number, number][] = [[4.45, 0, 1], [5.5, 1, 2], [6.5, 2, 3], [7.55, 3, 0]]
      let from = 0, to = 0, k = 0
      for (const [at, a, c] of steps) if (t > at - 0.2) { from = a; to = c; k = Math.min(1, (t - at + 0.2) / 0.4) }
      glass.uniforms.a.value = pics[from]; glass.uniforms.b.value = pics[to]; glass.uniforms.k.value = k; glass.uniforms.power.value = 0.8 + glow * 0.2
      blue.opacity = Math.max(0, Math.min(1, (t - 8.2) / 0.7)) * 0.42; warm.opacity = glow * 0.2
    },
  }
}
const H2 = 2.7
function capGeo() {
  const g = new BoxGeometry(1, 0.0095, 0.0176), p = g.attributes.position
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 0.84); p.setZ(i, p.getZ(i) * 0.8) }
  g.computeVertexNormals()
  return g
}
