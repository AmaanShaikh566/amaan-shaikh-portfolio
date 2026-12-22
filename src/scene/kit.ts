import {
  BoxGeometry, BufferGeometry, CanvasTexture, CylinderGeometry, Euler, Group, Material, Matrix4, Mesh,
  MeshStandardMaterial, MeshStandardMaterialParameters, PlaneGeometry, Quaternion, RepeatWrapping, SRGBColorSpace, Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export type V3 = [number, number, number]

/** Seeded random, so the room looks the same on every visit. */
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const std = (color: string | number, o: MeshStandardMaterialParameters = {}) =>
  new MeshStandardMaterial({ color, roughness: 0.7, fog: false, ...o })

export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, repeat?: [number, number]) {
  const el = document.createElement('canvas')
  el.width = w; el.height = h
  draw(el.getContext('2d')!, w, h)
  const t = new CanvasTexture(el)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  if (repeat) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(...repeat) }
  return t
}

export const box = (w: number, h: number, d: number, r = 0) =>
  r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new BoxGeometry(w, h, d)
export const plane = (w: number, h: number, sx = 1, sy = 1) => new PlaneGeometry(w, h, sx, sy)
export const cyl = (r1: number, r2: number, h: number, seg = 20, open = false) => new CylinderGeometry(r1, r2, h, seg, 1, open)

/** Map UVs from metres, so one texture has the same scale on every piece. */
export function worldUV(g: BufferGeometry, size: number) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i))
    if (ay > ax && ay > az) uv.setXY(i, p.getX(i) / size, p.getZ(i) / size)
    else if (ax > az) uv.setXY(i, p.getZ(i) / size, p.getY(i) / size)
    else uv.setXY(i, p.getX(i) / size, p.getY(i) / size)
  }
  return g
}

/** Collects static pieces and merges them into one mesh per material, to keep draw calls low. */
export class Batch {
  private parts = new Map<Material, BufferGeometry[]>()
  readonly group = new Group()
  private m = new Matrix4()
  private q = new Quaternion()
  constructor(at: V3 = [0, 0, 0], turn = 0) {
    this.group.position.set(...at)
    this.group.rotation.y = turn
  }
  add(g: BufferGeometry, mat: Material, at: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]) {
    let c = g.index ? g.toNonIndexed() : g.clone()
    for (const k of Object.keys(c.attributes)) if (!['position', 'normal', 'uv'].includes(k)) c.deleteAttribute(k)
    c.applyMatrix4(this.m.compose(new Vector3(...at), this.q.setFromEuler(new Euler(...rot)), new Vector3(...scale)))
    const list = this.parts.get(mat)
    list ? list.push(c) : this.parts.set(mat, [c])
    return this
  }
  build(cast = true, receive = true) {
    for (const [mat, list] of this.parts) {
      const mesh = new Mesh(mergeGeometries(list), mat)
      mesh.castShadow = cast && !mat.transparent
      mesh.receiveShadow = receive
      this.group.add(mesh)
    }
    this.parts.clear()
    return this.group
  }
}
