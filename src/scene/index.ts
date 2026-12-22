import { AmbientLight, Color, DirectionalLight, Fog, HemisphereLight, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PMREMGenerator, PointLight, Scene, SpotLight, WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { buildCamera, Now } from '../journey'
import { buildCity } from './city'
import { buildDesk, buildLaptop } from './desk'
import { buildBalcony, buildBed, buildCurtains, buildShell, buildWardrobe, L, palette } from './room'
import { buildTerrace } from './terrace'
import { talkingShop } from './textures'

type Cam = ReturnType<ReturnType<typeof buildCamera>>
export type World = Awaited<ReturnType<typeof createWorld>>

const breathe = () => new Promise<void>((r) => setTimeout(r)) // keep scrolling smooth while we build

export async function createWorld(canvas: HTMLCanvasElement) {
  const gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  gl.toneMapping = NeutralToneMapping
  gl.shadowMap.enabled = true
  gl.shadowMap.type = PCFShadowMap
  gl.shadowMap.autoUpdate = false // nothing big moves, so shadows are drawn once
  const small = matchMedia('(max-width: 800px)').matches
  let ratio = Math.min(devicePixelRatio, small ? 1.75 : 2)

  const scene = new Scene(), camera = new PerspectiveCamera(50, 1, 0.03, 700)
  scene.fog = new Fog('#d9d4c9', 40, 420)
  const pm = new PMREMGenerator(gl)
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture
  pm.dispose()

  // Canvas textures need the display font
  await Promise.all([document.fonts.load('700 40px Khand'), document.fonts.load('600 40px Khand')]).catch(() => {})

  const m = palette(); await breathe()
  const city = buildCity(); await breathe()
  const curtains = buildCurtains(), balcony = buildBalcony(m); await breathe()
  balcony.add(buildTerrace(m)); await breathe()
  const shell = buildShell(m), wardrobe = buildWardrobe(m); await breathe()
  const bed = buildBed(m); await breathe()
  const desk = buildDesk(m); await breathe()
  const lap = buildLaptop(m, talkingShop())
  lap.group.position.set(bed.laptop.x, bed.laptop.y, bed.laptop.z); lap.group.rotation.y = bed.laptop.turn - 0.25; lap.group.translateZ(-0.1)
  bed.group.add(lap.group)
  scene.add(city.group, balcony, curtains.group, shell, wardrobe, bed.group, desk.group)

  // Lights
  const sun = new DirectionalLight('#fff', 3); sun.position.set(-3.2, 5.2, -5.6); sun.target.position.set(0.3, 0.6, 0.8); scene.add(sun.target)
  sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 })
  const hemi = new HemisphereLight('#dfe9f5', '#8c7660', 1), fill = new AmbientLight('#ffffff', 0.1)
  const lamp = new SpotLight('#ffdcae', 6, 7, 1.15, 0.9, 1.6); lamp.position.set(0.25, 2.66, 2.0); lamp.target.position.set(-0.6, 0, 3.0); scene.add(lamp.target)
  lamp.castShadow = true; lamp.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); lamp.shadow.bias = -0.0005; lamp.shadow.normalBias = 0.015; lamp.shadow.radius = 5; lamp.shadow.camera.near = 0.2
  const monitor = new PointLight('#9fc4ff', 0, 2.6, 1.8); monitor.position.set(-0.72, 1.12, L - 0.55)
  const bar = new PointLight('#ffd9a0', 0, 1.4, 1.6); bar.position.set(-0.72, 1.3, L - 0.36)
  const console5 = new PointLight('#4f86ff', 0, 1.6, 1.8); console5.position.set(-0.24, 1.05, L - 0.12)
  scene.add(sun, hemi, fill, lamp, monitor, bar, console5)

  let w = 1, h = 1
  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight
    gl.setPixelRatio(ratio); gl.setSize(w, h, false)
  }
  resize()
  gl.shadowMap.needsUpdate = true
  await gl.compileAsync(scene, camera).catch(() => {})

  const c = new Color(), look = { x: 0, y: 0 }
  const full = ratio
  let pace = 16, seen = 0, before = 0, settled = false

  function render(t: number, k: Cam, l: Now, pointer: { x: number; y: number }, time: number, frameMs: number) {
    look.x += (pointer.x - look.x) * 0.06; look.y += (pointer.y - look.y) * 0.06
    camera.position.set(k.x + look.x * 0.05, k.y - look.y * 0.03, k.z)
    camera.rotation.set(k.pitch - look.y * 0.025, -k.yaw - look.x * 0.045, 0, 'YXZ')

    // Upright phones: widen the lens, and lift the subject above the copy.
    const aspect = w / h, tall = aspect < 1
    const half = Math.tan((k.fov * Math.PI) / 360), middle = Math.abs(k.side) < 0.05
    camera.fov = (Math.atan(tall ? Math.min(half * 1.5, (half * (middle ? 0.72 : 0.78)) / aspect) : half * Math.max(1, 1.35 / aspect)) * 360) / Math.PI
    camera.aspect = aspect
    const mix = Math.min(1, Math.abs(k.side) / 0.12)
    camera.setViewOffset(w, h, tall ? 0 : -k.side * w, tall ? h * (0.17 * mix + 0.14 * Math.max(0, 1 - Math.abs(t - 8) * 1.6)) : 0, w, h)

    const night = Math.max(0, (l.glow - 0.55) / 0.45), day = Math.min(1, l.sunI / 1.5)
    ;(scene.fog as Fog).color.setRGB(l.low[0] / 255, l.low[1] / 255, l.low[2] / 255, 'srgb')
    sun.color.setRGB(l.sun[0] / 255, l.sun[1] / 255, l.sun[2] / 255, 'srgb'); sun.intensity = l.sunI
    hemi.color.set('#dfe9f5').lerp(c.set('#5c6bb8'), 1 - day); hemi.groundColor.set('#8c7660').lerp(c.set('#1c1f3a'), night * (1 - day)); hemi.intensity = l.hemi
    scene.environmentIntensity = 0.07 + day * 0.28
    lamp.intensity = l.room * 1.6
    monitor.intensity = l.glow * 0.75; bar.intensity = l.glow * 0.5
    console5.intensity = Math.max(0, Math.min(1, (t - 8.2) / 0.7)) * 0.22

    const outside = t < 3.2 || t > 9.2
    city.group.visible = outside
    if (outside) city.update(time, night, day)
    balcony.visible = curtains.group.visible = outside || t < 3.6
    desk.group.visible = t > 2.3 && t < 9.85
    bed.group.visible = t > 2.2 && t < 9.85
    if (outside) curtains.update(time)
    desk.update(t, l.glow)

    gl.render(scene, camera)

    // If the device cannot keep up, lower the resolution. If that does not help, the
    // frame rate is capped (battery saver, background tab), so go back to sharp and stop.
    if (!frameMs || frameMs > 120 || settled) return
    pace += (frameMs - pace) * 0.08
    if (++seen < 60) return
    seen = 0
    if (before && pace > before * 0.9) { ratio = full; settled = true; resize() }
    else if (pace > 22 && ratio > 1) { before = pace; ratio = Math.max(1, ratio - 0.4); resize() }
    else before = 0
  }
  return { render, resize, info: gl.info }
}
